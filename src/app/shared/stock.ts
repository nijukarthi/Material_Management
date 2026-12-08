import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, dateQ, withQ } from './table-search';
import { Store } from '../core/store';
import { Kpi } from './kpi';
import { StatusTag } from './status-tag';

/** Slide 16 (stock calculation) and the manager's "My Stock": Opening + Received - Used = Available */
@Component({
  selector: 'app-stock',
  imports: [DatePipe, FormsModule, Message, Select, TableModule, TableSearch, ColFilter, Kpi, StatusTag],
  template: `
    <div class="mb-4 flex flex-wrap gap-3">
      <p-select [options]="store.mySites()" optionLabel="name" optionValue="id" [(ngModel)]="siteId" class="w-64" />
      <p-select [options]="store.materials()" optionLabel="name" optionValue="id" [(ngModel)]="materialId" class="w-56" />
    </div>

    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <app-kpi label="Opening stock" [value]="store.show(materialId(), 0)" />
      <app-kpi label="Received" [value]="'+ ' + store.show(materialId(), received())" tone="text-ok" />
      <app-kpi label="Used" [value]="'- ' + store.show(materialId(), used())" tone="text-brand" />
      <app-kpi label="Available" [value]="store.show(materialId(), store.available(siteId(), materialId()))"
        [tone]="store.isLow(siteId(), materialId()) ? 'text-bad' : 'text-navy'" />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-2">
      <section class="card">
        <h2 class="card-title">{{ store.materialName(materialId()) }} ledger</h2>
        <div class="mb-3 flex justify-end"><app-table-search [table]="dt1" /></div>
        <p-table [showGridlines]="true" #dt1 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="ledger()" size="small" [scrollable]="true">
          <ng-template #header><tr><th>Date</th><th>Description</th><th class="text-right">Quantity</th><th class="text-right">Balance</th></tr>
          <tr><th><app-col-filter [table]="dt1" field="date" /></th><th><app-col-filter [table]="dt1" field="text" /></th><th><app-col-filter [table]="dt1" field="qty" /></th><th><app-col-filter [table]="dt1" field="balance" /></th></tr></ng-template>
          <ng-template #body let-r>
            <tr><td>{{ r.at | date: 'dd-MMM' }}</td><td>{{ r.text }}</td>
              <td class="text-right" [class]="r.delta < 0 ? 'text-bad' : 'text-ok'">{{ r.delta > 0 ? '+' : '' }}{{ r.delta }}</td>
              <td class="text-right font-semibold">{{ r.balance }}</td></tr>
          </ng-template>
          <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        </p-table>
      </section>

      <section class="card">
        <h2 class="card-title">Material-wise stock</h2>
        <div class="mb-3 flex justify-end"><app-table-search [table]="dt2" /></div>
        <p-table [showGridlines]="true" #dt2 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="matRows()" size="small" [scrollable]="true">
          <ng-template #header><tr><th>Material</th><th>Received</th><th>Used</th><th>Available</th><th>Status</th></tr>
          <tr><th><app-col-filter [table]="dt2" field="name" /></th><th><app-col-filter [table]="dt2" field="received" /></th><th><app-col-filter [table]="dt2" field="used" /></th><th><app-col-filter [table]="dt2" field="available" /></th><th><app-col-filter [table]="dt2" field="status" /></th></tr></ng-template>
          <ng-template #body let-m>
            <tr>
              <td class="font-semibold">{{ m.name }}</td>
              <td>{{ store.show(m.id, store.received(siteId(), m.id)) }}</td>
              <td>{{ store.show(m.id, store.consumed(siteId(), m.id)) }}</td>
              <td>{{ store.show(m.id, store.available(siteId(), m.id)) }}</td>
              <td><app-status-tag [value]="store.isLow(siteId(), m.id) ? 'Low' : 'OK'" /></td>
            </tr>
          </ng-template>
          <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        </p-table>
        <p-message severity="error" class="mt-4 block">
          Usage above available stock is blocked, unless an authorised adjustment is made.
        </p-message>
      </section>
    </div>
  `
})
export class Stock {
  protected store = inject(Store);
  protected siteId = signal(this.store.mySites()[0].id);
  protected materialId = signal('steel');

  protected received = computed(() => this.store.received(this.siteId(), this.materialId()));
  protected used = computed(() => this.store.consumed(this.siteId(), this.materialId()));

  protected matRows = computed(() => withQ(this.store.materials(), m => ({
    name: m.name,
    received: this.store.show(m.id, this.store.received(this.siteId(), m.id)),
    used: this.store.show(m.id, this.store.consumed(this.siteId(), m.id)),
    available: this.store.show(m.id, this.store.available(this.siteId(), m.id)),
    status: this.store.isLow(this.siteId(), m.id) ? 'Low' : 'OK'
  })));

  protected ledger = computed(() => {
    let balance = 0;
    const rows = this.store.txns()
      .filter(t => t.siteId === this.siteId() && t.materialId === this.materialId() && ['Received', 'Consumed', 'Transfer in', 'Transfer out'].includes(t.type))
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .map(t => {
        const delta = t.type === 'Received' || t.type === 'Transfer in' ? t.qty : -t.qty;
        balance += delta;
        return { at: t.at, text: t.type === 'Consumed' ? `${t.stage} used` : t.type, delta, balance };
      });
    return withQ([{ at: null as Date | null, text: 'Opening stock', delta: 0, balance: 0 }, ...rows], r => ({ date: dateQ(r.at), text: r.text, qty: (r.delta > 0 ? '+' : '') + r.delta, balance: r.balance }));
  });
}
