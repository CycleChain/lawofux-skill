/**
 * lawofux Example — Accessible Bulk-Actions Data Table (React + TypeScript + Ant Design v5)
 * Adapter: extensions/antd.md
 *
 * Before: cramped size="small" (24px) toolbars, static Modal.confirm dropping ConfigProvider theme,
 * transient message.error toasts wiping row selections on batch failure, Tooltip-only disabled states.
 * Principles: Fitts's Law (>=44x44px triggers & icon aria-label), Safe Destructive Confirm (autoFocusButton="cancel"),
 * Working Memory & Peak-End (selection preserved + persistent Alert with Retry), horizontal scroll safety + tabular-nums.
 */
import * as React from 'react';
import { Alert, App, Button, ConfigProvider, Space, Table, Tag, Typography } from 'antd';
import type { TableColumnsType, TableProps } from 'antd';

export interface InvoiceRow {
  id: string;
  customer: string;
  status: 'open' | 'overdue' | 'paid';
  amountCents: number;
  dueDate: string;
}

export interface BulkActionsTableProps {
  rows: readonly InvoiceRow[];
  loading?: boolean;
  onBulkArchive: (ids: string[]) => Promise<void>;
  onRefresh: () => void;
}

const touchBtnStyle: React.CSSProperties = { minHeight: 44, minWidth: 44 };
const tabularStyle: React.CSSProperties = { fontVariantNumeric: 'tabular-nums' };
const STATUS_META: Record<InvoiceRow['status'], { color: string; label: string }> = {
  open: { color: 'blue', label: 'Open' },
  overdue: { color: 'red', label: 'Overdue' },
  paid: { color: 'green', label: 'Paid' },
};

const formatUsd = (cents: number) =>
  (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function BulkActionsTableInner({ rows, loading = false, onBulkArchive, onRefresh }: BulkActionsTableProps) {
  const { modal } = App.useApp();
  const [selectedKeys, setSelectedKeys] = React.useState<React.Key[]>([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [batchError, setBatchError] = React.useState<string | null>(null);
  const [statusNote, setStatusNote] = React.useState('');

  const selectedIds = React.useMemo(() => selectedKeys.map(String), [selectedKeys]);
  const selectedCount = selectedIds.length;

  const executeArchive = React.useCallback(async (ids: string[]) => {
    setSubmitting(true);
    setBatchError(null);
    try {
      await onBulkArchive(ids);
      setSelectedKeys([]);
      setStatusNote(`Archived ${ids.length} ${ids.length === 1 ? 'invoice' : 'invoices'}.`);
    } catch (err) {
      // Working Memory: preserve selectedKeys on failure so users retry without re-selecting rows
      const detail = err instanceof Error ? err.message : 'Batch archive request failed.';
      setBatchError(`${detail} Your ${ids.length} selected ${ids.length === 1 ? 'row was' : 'rows were'} preserved.`);
    } finally {
      setSubmitting(false);
    }
  }, [onBulkArchive]);

  const confirmBulkArchive = () => {
    if (selectedCount === 0) return;
    const noun = selectedCount === 1 ? 'invoice' : 'invoices';
    // App.useApp().modal preserves ConfigProvider theme/locale; neutral Cancel receives default focus
    modal.confirm({
      title: `Archive ${selectedCount} selected ${noun}?`,
      content: `Archived ${noun} leave active billing runs and stay recoverable from audit history.`,
      okText: `Archive ${selectedCount} ${noun}`,
      cancelText: 'Cancel',
      autoFocusButton: 'cancel',
      okButtonProps: { danger: true, size: 'large', style: touchBtnStyle },
      cancelButtonProps: { size: 'large', style: touchBtnStyle },
      onOk: () => executeArchive(selectedIds),
    });
  };

  const columns: TableColumnsType<InvoiceRow> = React.useMemo(() => [
    { title: 'Invoice', dataIndex: 'id', key: 'id', render: (id: string) => <span style={tabularStyle}>{id}</span> },
    { title: 'Customer', dataIndex: 'customer', key: 'customer' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s: InvoiceRow['status']) => <Tag color={STATUS_META[s].color}>{STATUS_META[s].label}</Tag> },
    { title: 'Amount', dataIndex: 'amountCents', key: 'amountCents', align: 'right', render: (c: number) => <span style={tabularStyle}>{formatUsd(c)}</span> },
    { title: 'Due date', dataIndex: 'dueDate', key: 'dueDate', render: (d: string) => <span style={tabularStyle}>{d}</span> },
  ], []);

  const rowSelection: TableProps<InvoiceRow>['rowSelection'] = {
    selectedRowKeys: selectedKeys,
    onChange: setSelectedKeys,
    getCheckboxProps: (r) => ({ 'aria-label': `Select invoice ${r.id} for ${r.customer}` }),
  };

  return (
    <section aria-label="Workspace invoices">
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space wrap align="center" size="middle" style={{ justifyContent: 'space-between', width: '100%' }}>
          <Space wrap align="center" size="small">
            <Button type="primary" danger size="large" style={touchBtnStyle} disabled={selectedCount === 0 || submitting} loading={submitting} onClick={confirmBulkArchive}>
              Archive selected ({selectedCount})
            </Button>
            <Button size="large" style={touchBtnStyle} disabled={selectedCount === 0 || submitting} onClick={() => setSelectedKeys([])}>
              Clear selection
            </Button>
            <Button
              size="large" style={touchBtnStyle} aria-label="Refresh invoice list" disabled={loading || submitting} onClick={onRefresh}
              icon={<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M16 10a6 6 0 1 1-1.76-4.24M16 4v3.5h-3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            />
          </Space>
          {/* Inline status replaces Tooltip-only disabled explanations for touch and screen readers */}
          <Typography.Text type="secondary" role="status" aria-live="polite" style={tabularStyle}>
            {selectedCount === 0 ? (statusNote || 'Select one or more rows to enable bulk archive.') : `${selectedCount} of ${rows.length} selected`}
          </Typography.Text>
        </Space>

        {/* Persistent blocking error (never auto-hiding message.error alone) */}
        {batchError && (
          <Alert
            type="error" showIcon role="alert" message="Bulk archive did not complete" description={batchError}
            action={<Button size="large" style={touchBtnStyle} loading={submitting} onClick={() => executeArchive(selectedIds)}>Retry</Button>}
          />
        )}

        <Table<InvoiceRow>
          rowKey="id" size="middle" loading={loading} columns={columns} dataSource={[...rows]}
          rowSelection={rowSelection} scroll={{ x: 'max-content' }} pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      </Space>
    </section>
  );
}

export function BulkActionsTable(props: BulkActionsTableProps) {
  return (
    <ConfigProvider theme={{ token: { controlHeightLG: 44 } }}>
      <App><BulkActionsTableInner {...props} /></App>
    </ConfigProvider>
  );
}
