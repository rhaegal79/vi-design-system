import type { FrameworkTab } from './snippets';
import type { ViTableDensity } from '../../packages/tables';

export interface TableSnippetOptions {
  dataset: 'wallet' | 'workspace';
  density: ViTableDensity;
  selectable: boolean;
  striped: boolean;
  radius: number;
}

export function buildTableSnippet(
  framework: FrameworkTab,
  opts: TableSnippetOptions
): string {
  const { dataset, density, selectable, striped, radius } = opts;
  const caption =
    dataset === 'wallet'
      ? 'Workspace access members and invitations'
      : 'Releases, files, and billing methods';

  if (framework === 'react') {
    return `import {
  ViTable,
  ViTableCellText,
  ViTableCellStatus,
  ${dataset === 'workspace' ? 'ViTableCellIdentity,\n  ViTableCellFile,\n  ViTableCellPayment,\n  ViTableCellTags,\n  ViTableCellMetric,\n  ViTableCellProgress,\n  ViTableCellToggle,\n  ' : ''}ViTableCellActions
} from '@vi/tables';

<ViTable
  caption="${caption}"
  density="${density}"${selectable ? '\n  selectable' : ''}${striped ? '\n  striped' : ''}
  columns={columns}
  rows={paginatedRows}
  getRowId={(row) => row.id}
  sort={sort}
  onSortChange={setSort}
  activeFilters={activeFilters}
  onClearAllFilters={clearAllFilters}
  pagination={{
    page,
    pageSize,
    totalItems: filtered.length,
    onPageChange: setPage,
    onPageSizeChange: setPageSize
  }}
/>`;
  }

  if (framework === 'vue') {
    return `<script setup lang="ts">
import { ViTable } from '@vi/tables/vue';
</script>

<template>
  <ViTable
    caption="${caption}"
    density="${density}"${selectable ? '\n    selectable' : ''}${striped ? '\n    striped' : ''}
    :radius="${radius}"
    :columns="columns"
    :rows="paginatedRows"
    :active-filters="activeFilters"
    :pagination="{ page, pageSize, totalItems }"
    @sort-change="onSort"
    @clear-filters="clearAllFilters"
    @page-change="page = $event"
  />
</template>`;
  }

  if (framework === 'angular') {
    return `<vi-table
  caption="${caption}"
  density="${density}"${selectable ? '\n  [selectable]="true"' : ''}${striped ? '\n  [striped]="true"' : ''}
  [radius]="${radius}"
  [columns]="columns"
  [rows]="paginatedRows"
  [activeFilters]="activeFilters"
  [pagination]="pagination"
  (sortChange)="onSort($event)"
  (clearAllFilters)="clearAllFilters()"
></vi-table>`;
  }

  if (framework === 'tailwind') {
    return `<div class="rounded-[${radius}px] bg-[var(--card-bg)] p-5 flex flex-col gap-4 [container-type:inline-size]">
  <!-- Header toolbar -->
  <div class="flex flex-wrap items-center justify-between gap-3">
    <slot name="toolbar-left" />
    <slot name="toolbar-right" />
  </div>

  <!-- Applied filters strip -->
  <div class="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[var(--stage-bg)] px-3 py-2">
    <slot name="active-filters" />
  </div>

  <!-- Scrollable responsive table -->
  <div tabindex="0" role="region" aria-label="${caption}" class="overflow-x-auto rounded-[14px]">
    <table class="w-full min-w-[680px] border-separate border-spacing-0 text-left text-[13.5px]">
      <thead class="sticky top-0 bg-[var(--stage-bg)]">...</thead>
      <tbody>...</tbody>
    </table>
  </div>

  <!-- Footer -->
  <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
    <slot name="footer" />
  </div>
</div>`;
  }

  if (framework === 'framer') {
    return `import { addPropertyControls, ControlType } from 'framer';
import { ViTable } from '@vi/tables';

export function ViTableBlock(props) {
  return (
    <ViTable
      caption="${caption}"
      density={props.density}
      selectable={props.selectable}
      striped={props.striped}
      radius={props.radius}
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
    />
  );
}

addPropertyControls(ViTableBlock, {
  density: { type: ControlType.Enum, options: ['comfortable', 'compact'], defaultValue: '${density}' },
  selectable: { type: ControlType.Boolean, defaultValue: ${selectable} },
  striped: { type: ControlType.Boolean, defaultValue: ${striped} },
  radius: { type: ControlType.Number, min: 0, max: 32, defaultValue: ${radius} }
});`;
  }

  // vanilla HTML / CSS
  return `<div class="vi-table-shell" style="--vi-table-radius: ${radius}px">
  <div class="vi-table-toolbar">
    <div class="vi-table-toolbar-left">...</div>
    <div class="vi-table-toolbar-right">...</div>
  </div>
  <div class="vi-table-active-filters">...</div>
  <div class="vi-table-scroll" tabindex="0" role="region" aria-labelledby="vi-table-cap">
    <table class="vi-table vi-table--${density}${striped ? ' vi-table--striped' : ''}">
      <caption id="vi-table-cap" class="vi-sr-only">${caption}</caption>
      <thead><tr>...</tr></thead>
      <tbody><tr>...</tr></tbody>
    </table>
  </div>
  <div class="vi-table-footer">...</div>
</div>`;
}
