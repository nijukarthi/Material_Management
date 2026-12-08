import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, DateRange, dateQ, inRange, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';
import { MoneyFeed } from '../shared/money-feed';
import { StatusTag } from '../shared/status-tag';

/** Slide 7: owner dashboard */
@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, Button, DatePicker, FormsModule, TableModule, TableSearch, ColFilter, Kpi, MoneyFeed, StatusTag],
  template: `
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <app-kpi label="Active sites" [value]="activeSites()" />
      <app-kpi label="Pending requests" [value]="pending().length" />
      <app-kpi label="Low-stock alerts" [value]="store.lowStock().length" tone="text-bad" />
      <app-kpi label="Idle stock (over 1 month)" [value]="store.idleItems().length" tone="text-idle" />
    </div>

    <section class="card mt-6">
      <h2 class="card-title">My construction sites</h2>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt1" /></div>
      <p-table [showGridlines]="true" #dt1 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="siteRows()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Site</th><th>Site manager</th><th>Status</th><th>Alerts</th><th class="text-right">Budget left</th></tr>
          <tr><th><app-col-filter [table]="dt1" field="name" /></th><th><app-col-filter [table]="dt1" field="manager" /></th><th><app-col-filter [table]="dt1" field="status" /></th><th><app-col-filter [table]="dt1" field="alerts" /></th><th><app-col-filter [table]="dt1" field="left" /></th></tr>
        </ng-template>
        <ng-template #body let-s>
          <tr>
            <td class="font-semibold">{{ s.name }}</td>
            <td>{{ s.manager }}</td>
            <td><app-status-tag [value]="s.status" /></td>
            <td>
              @if (alerts(s.id) > 0) { <span class="font-bold text-bad">{{ alerts(s.id) }} low stock</span> }
              @else { <span class="text-slate-500">None</span> }
            </td>
            <td class="text-right"><a class="font-semibold underline" [class]="store.remaining(s.id) < 0 ? 'text-bad' : 'text-ok'" [routerLink]="['/owner/finance', s.id]">{{ store.money(store.remaining(s.id)) }}</a></td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>

    <section class="card mt-6">
      <h2 class="card-title">Latest money updates from all sites</h2>
      <app-money-feed [entries]="updates()" [showSite]="true" />
    </section>

    <section class="card mt-6">
      <h2 class="card-title">Pending requests</h2>
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p-datepicker class="w-full sm:w-72" styleClass="w-full" inputStyleClass="w-full" selectionMode="range" [(ngModel)]="range" dateFormat="dd-M-yy"
          placeholder="Requested date: from - to" ariaLabel="Requested date: from - to" [showIcon]="true" [showButtonBar]="true" [readonlyInput]="true" appendTo="body" />
        <app-table-search [table]="dt2" />
      </div>
      <p-table [showGridlines]="true" #dt2 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="pendingRows()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Request</th><th>Site</th><th>Material</th><th>Requested</th><th></th></tr>
          <tr><th><app-col-filter [table]="dt2" field="id" /></th><th><app-col-filter [table]="dt2" field="site" /></th><th><app-col-filter [table]="dt2" field="material" /></th><th><app-col-filter [table]="dt2" field="date" /></th><th></th></tr>
        </ng-template>
        <ng-template #body let-r>
          <tr>
            <td>{{ r.id }}</td>
            <td>{{ store.siteName(r.siteId) }}</td>
            <td>{{ store.materialName(r.materialId) }} {{ store.show(r.materialId, r.qty) }}</td>
            <td>{{ r.requestedAt | date: 'dd-MMM HH:mm' }}</td>
            <td class="text-right"><p-button label="Review" size="small" [routerLink]="['/owner/requests', r.id]" /></td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="5">{{ range() ? 'No pending requests for these dates' : 'No pending requests' }}</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class Dashboard {
  protected store = inject(Store);
  protected pending = computed(() => this.store.requests().filter(r => r.status === 'Pending'));
  protected updates = computed(() => [...this.store.moneyTrail().values()].flat());
  protected siteRows = computed(() => withQ(this.store.sites(), s => ({ name: s.name, manager: s.manager, status: s.status, alerts: this.alerts(s.id) > 0 ? this.alerts(s.id) + ' low stock' : 'None', left: this.store.money(this.store.remaining(s.id)) })));
  protected range = signal<DateRange>(null);
  protected pendingRows = computed(() => withQ(this.pending().filter(r => inRange(r.requestedAt, this.range())), r => ({ id: r.id, site: this.store.siteName(r.siteId), material: this.store.materialName(r.materialId) + ' ' + this.store.show(r.materialId, r.qty), date: dateQ(r.requestedAt) })));
  protected activeSites = computed(() => this.store.sites().filter(s => s.status === 'Active').length);
  protected alerts = (siteId: string) => this.store.lowStock().filter(l => l.siteId === siteId).length;
}
