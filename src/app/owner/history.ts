import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, dateQ, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

/** Slide 20: every material movement with date, time and user (audit trail) */
@Component({
  selector: 'app-history',
  imports: [DatePipe, FormsModule, Button, Select, TableModule, TableSearch, ColFilter, StatusTag],
  template: `
    <div class="mb-3 flex flex-wrap items-center gap-3">
      <p-select [options]="siteOptions()" [(ngModel)]="site" optionLabel="label" optionValue="value" class="w-56" />
      <p-select [options]="materialOptions()" [(ngModel)]="material" optionLabel="label" optionValue="value" class="w-52" />
      <span class="flex-1"></span>
      <p-button label="Export Excel" icon="pi pi-file-excel" (onClick)="exportCsv()" />
    </div>
    <section class="card !p-0">
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="searchRows()" [scrollable]="true" size="small">
        <ng-template #header>
          <tr><th>Date and time</th><th>Site</th><th>Material</th><th>Transaction</th><th>Reference / stage</th><th class="text-right">Quantity</th><th>Entered by</th></tr>
          <tr><th><app-col-filter [table]="dt" field="date" /></th><th><app-col-filter [table]="dt" field="site" /></th><th><app-col-filter [table]="dt" field="material" /></th><th><app-col-filter [table]="dt" field="type" /></th><th><app-col-filter [table]="dt" field="ref" /></th><th><app-col-filter [table]="dt" field="qty" /></th><th><app-col-filter [table]="dt" field="by" /></th></tr>
        </ng-template>
        <ng-template #body let-t>
          <tr>
            <td>{{ t.at | date: 'dd-MMM HH:mm' }}</td><td>{{ store.siteName(t.siteId) }}</td><td>{{ store.materialName(t.materialId) }}</td>
            <td><app-status-tag [value]="t.type" /></td><td>{{ t.ref }}</td>
            <td class="text-right">{{ store.show(t.materialId, t.qty) }}</td><td>{{ t.by }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>
    <p class="mt-2 text-xs text-slate-500">Entries are never overwritten: corrections are added as new, named records.</p>
  `
})
export class History {
  protected store = inject(Store);
  protected site = signal('all');
  protected material = signal('all');
  protected siteOptions = computed(() => [{ label: 'Site: All', value: 'all' }, ...this.store.sites().map(s => ({ label: s.name, value: s.id }))]);
  protected materialOptions = computed(() => [{ label: 'Material: All', value: 'all' }, ...this.store.materials().map(m => ({ label: m.name, value: m.id }))]);

  protected rows = computed(() => this.store.txns()
    .filter(t => (this.site() === 'all' || t.siteId === this.site()) && (this.material() === 'all' || t.materialId === this.material()))
    .sort((a, b) => b.at.getTime() - a.at.getTime()));

  protected searchRows = computed(() => withQ(this.rows(), t => ({ date: dateQ(t.at), site: this.store.siteName(t.siteId), material: this.store.materialName(t.materialId), type: t.type, ref: [t.ref, t.stage].join(' '), qty: this.store.show(t.materialId, t.qty), by: t.by, remarks: t.remarks })));

  protected exportCsv() {
    const head = ['Date', 'Site', 'Material', 'Transaction', 'Reference', 'Quantity', 'Entered by'];
    const lines = this.rows().map(t => [t.at.toISOString(), this.store.siteName(t.siteId), this.store.materialName(t.materialId), t.type, t.ref, t.qty, t.by].join(','));
    const url = URL.createObjectURL(new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'material-history.csv'; a.click();
    URL.revokeObjectURL(url);
  }
}
