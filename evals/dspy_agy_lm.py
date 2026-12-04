"""Custom DSPy BaseLM adapter backed by the local `agy` CLI (no API key required).

Works with `dspy.Predict`, `dspy.ChainOfThought`, `dspy.GEPA` (as both student LM
and `reflection_lm`), and `dspy.MIPROv2` via isolated single-turn `--print=...`
invocations with `--disable-slash-commands`.
"""

from __future__ import annotations

import os
import re
import subprocess
import tempfile
import time
from types import SimpleNamespace
from typing import Any

import dspy

EFFORT_SUFFIX_RE = re.compile(r"-(?:low|medium|high|xhigh|max)$", re.IGNORECASE)

EVAL_PREAMBLE = (
    "[DSPY EVALUATION MODE: Reply directly in plain text matching the exact format "
    "requested below. Do not call tools, run shell commands, read local files, or "
    "load installed skills.]"
)


def _format_messages(
    prompt: str | None,
    messages: list[dict[str, Any]] | None,
) -> str:
    if messages:
        parts: list[str] = [EVAL_PREAMBLE]
        for msg in messages:
            role = str(msg.get("role", "user")).upper()
            content = msg.get("content", "")
            if isinstance(content, list):
                content = "\n".join(
                    item.get("text", "") if isinstance(item, dict) else str(item)
                    for item in content
                )
            parts.append(f"<{role}>\n{content}\n</{role}>")
        return "\n\n".join(parts)
    return f"{EVAL_PREAMBLE}\n\n{prompt or ''}"


class AgyLM(dspy.BaseLM):
    """DSPy BaseLM subclass delegating chat/text completions to the local `agy` CLI."""

    def __init__(
        self,
        model: str = "gemini-4-hydrogen-low",
        *,
        effort: str | None = None,
        timeout_sec: int = 150,
        agy_bin: str | None = None,
        retries: int = 1,
        cache: bool = True,
        **kwargs: Any,
    ) -> None:
        super().__init__(model=model, model_type="chat", cache=cache, **kwargs)
        self.effort = effort
        self.timeout_sec = max(30, int(timeout_sec))
        self.agy_bin = agy_bin or os.environ.get("AGY_BIN", "agy")
        self.retries = max(0, int(retries))
        self._mem_cache: dict[tuple[str, str | None, str, Any], str] = {}

    def _build_args(self, rendered_prompt: str) -> list[str]:
        args = [
            self.agy_bin,
            "--disable-slash-commands",
            "--output-format",
            "text",
            "--print-timeout",
            f"{self.timeout_sec}s",
            "--model",
            self.model,
        ]
        # agy >= 1.5.24 rejects --effort when the model ID already encodes an effort suffix.
        if self.effort and not EFFORT_SUFFIX_RE.search(self.model or ""):
            args.extend(["--effort", self.effort])
        args.append(f"--print={rendered_prompt}")
        return args

    def _run_cli(self, rendered_prompt: str) -> str:
        args = self._build_args(rendered_prompt)
        last_err: Exception | None = None
        for attempt in range(self.retries + 1):
            try:
                with tempfile.TemporaryDirectory(prefix="lawofux-dspy-agy-") as tmp_cwd:
                    proc = subprocess.run(
                        args,
                        cwd=tmp_cwd,
                        capture_output=True,
                        text=True,
                        timeout=self.timeout_sec + 25,
                        check=False,
                    )
                if proc.returncode == 0 and proc.stdout.strip():
                    return proc.stdout.strip()
                err_msg = (proc.stderr or proc.stdout or f"exit {proc.returncode}").strip()
                last_err = RuntimeError(f"agy CLI failed ({self.model}): {err_msg[:300]}")
            except Exception as exc:
                last_err = exc
            if attempt < self.retries:
                time.sleep(2.0 * (attempt + 1))
        raise RuntimeError(str(last_err)) from last_err

    def forward(
        self,
        prompt: str | None = None,
        messages: list[dict[str, Any]] | None = None,
        **kwargs: Any,
    ) -> Any:
        rendered = _format_messages(prompt, messages)
        rollout_id = kwargs.get("rollout_id", self.kwargs.get("rollout_id"))
        cache_key = (self.model, self.effort, rendered, rollout_id)

        if self.cache and cache_key in self._mem_cache:
            text = self._mem_cache[cache_key]
        else:
            text = self._run_cli(rendered)
            if self.cache and len(self._mem_cache) < 2048:
                self._mem_cache[cache_key] = text

        # Approximate token counts for DSPy history/usage tracking (usage must be dict-convertible).
        prompt_tok = max(1, len(rendered) // 4)
        comp_tok = max(1, len(text) // 4)
        return SimpleNamespace(
            model=self.model,
            choices=[SimpleNamespace(message=SimpleNamespace(content=text))],
            usage={
                "prompt_tokens": prompt_tok,
                "completion_tokens": comp_tok,
                "total_tokens": prompt_tok + comp_tok,
            },
        )
