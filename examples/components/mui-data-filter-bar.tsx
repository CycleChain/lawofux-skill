/**
 * lawofux Example — Accessible Faceted Data Filter Bar (React + TypeScript + MUI)
 * Adapter: extensions/mui.md
 *
 * Before: 18 cramped dropdowns (Choice Overload), size="small" icon traps, Snackbar-only query errors wiping filters.
 * Principles: Hick's Law / Choice Overload (bounded facets + active Chips + Clear all), Fitts's Law (>=44x44px IconButton),
 * Working Memory & Peak-End (preserved query/filters + persistent Alert with Retry), tabular-nums aria-live summary.
 */
import * as React from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, IconButton, Stack, TextField, Typography,
} from '@mui/material';

export interface FilterFacet {
  id: string;
  label: string;
}

export interface DataFilterState {
  query: string;
  selectedFacetIds: readonly string[];
}

export interface DataFilterBarProps {
  facets: readonly FilterFacet[];
  state: DataFilterState;
  totalCount: number;
  loading?: boolean;
  error?: string | null;
  onChange: (next: DataFilterState) => void;
  onRetry: () => void;
}

const touchTargetSx = { minWidth: 44, minHeight: 44 } as const;

export function DataFilterBar({
  facets, state, totalCount, loading = false, error = null, onChange, onRetry,
}: DataFilterBarProps) {
  const activeFacets = React.useMemo(
    () => facets.filter((f) => state.selectedFacetIds.includes(f.id)),
    [facets, state.selectedFacetIds],
  );
  const trimmedQuery = state.query.trim();
  const activeCount = activeFacets.length + (trimmedQuery ? 1 : 0);

  const toggleFacet = (id: string) => {
    const exists = state.selectedFacetIds.includes(id);
    const selectedFacetIds = exists
      ? state.selectedFacetIds.filter((item) => item !== id)
      : [...state.selectedFacetIds, id];
    onChange({ ...state, selectedFacetIds });
  };
  const clearQuery = () => onChange({ ...state, query: '' });
  const clearAll = () => onChange({ query: '', selectedFacetIds: [] });

  return (
    <Box component="section" aria-label="Filter results" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
        <TextField
          id="data-filter-search"
          label="Search records"
          value={state.query}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...state, query: e.target.value })}
          placeholder="Name, invoice ID, or owner"
          helperText="Search text and filters stay preserved if a query fails."
          fullWidth
          size="medium"
        />
        <Stack direction="row" spacing={1} alignItems="center" sx={{ pt: { sm: 0.75 } }}>
          <IconButton type="button" aria-label="Clear search query" onClick={clearQuery} disabled={!state.query || loading} sx={touchTargetSx}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </IconButton>
          <IconButton type="button" aria-label="Refresh filtered results" onClick={onRetry} disabled={loading} sx={touchTargetSx}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M16 10a6 6 0 1 1-1.76-4.24M16 4v3.5h-3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IconButton>
        </Stack>
      </Stack>

      {/* Hick's Law / Choice Overload: bounded primary facets instead of multi-dropdown walls */}
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" role="group" aria-label="Quick filters">
        {facets.map((facet) => {
          const selected = state.selectedFacetIds.includes(facet.id);
          return (
            <Chip
              key={facet.id}
              label={facet.label}
              clickable
              color={selected ? 'primary' : 'default'}
              variant={selected ? 'filled' : 'outlined'}
              aria-pressed={selected}
              onClick={() => toggleFacet(facet.id)}
              sx={{ minHeight: 44, px: 0.75 }}
            />
          );
        })}
      </Stack>

      {activeCount > 0 && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" aria-label="Active filters">
          {trimmedQuery && <Chip label={`Query: ${trimmedQuery}`} onDelete={clearQuery} sx={{ minHeight: 44 }} />}
          {activeFacets.map((facet) => (
            <Chip key={facet.id} label={facet.label} onDelete={() => toggleFacet(facet.id)} sx={{ minHeight: 44 }} />
          ))}
          <Button type="button" variant="text" onClick={clearAll} disabled={loading} sx={touchTargetSx}>
            Clear all
          </Button>
        </Stack>
      )}

      {/* Persistent error recovery (never Snackbar-only); query & filter selections stay intact */}
      {error && (
        <Alert
          severity="error"
          role="alert"
          action={<Button type="button" color="inherit" onClick={onRetry} disabled={loading} sx={touchTargetSx}>Retry</Button>}
        >
          {error} Your search query and selected filters were preserved.
        </Alert>
      )}

      <Stack direction="row" spacing={1} alignItems="center" role="status" aria-live="polite">
        {loading && <CircularProgress size={16} aria-hidden="true" />}
        <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {loading
            ? 'Updating results...'
            : `${totalCount.toLocaleString()} ${totalCount === 1 ? 'result' : 'results'} · ${activeCount} active ${activeCount === 1 ? 'filter' : 'filters'}`}
        </Typography>
      </Stack>
    </Box>
  );
}
