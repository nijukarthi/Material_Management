import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Kpi } from '../shared/kpi';
import { TableSearch, ColFilter, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

/** Slide 10: site manager dashboard. Three large buttons, stock tiles, my requests. */
@Component({
  selector: 'app-home',
  imports: [FormsModule, Select, Kpi, RouterLink, TableModule, TableSearch, ColFilter, StatusTag],
  template: `
    <div class="mb-3 w-72"><p-select class="w-full" [options]="store.mySites()" optionLabel="name" optionValue="id" [(ngModel)]="siteId" aria-label="Site" /></div>
    <div class="mb-4 grid grid-cols-3 gap-3">
      <app-kpi label="Site budget" [value]="store.money(store.budget(siteId()))" />
      <app-kpi label="Budget used" [value]="store.money(store.spent(siteId()))" />
      <app-kpi label="Budget left" [value]="store.money(store.remaining(siteId()))" [tone]="store.remaining(siteId()) < 0 ? 'text-bad' : 'text-ok'" />
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <a routerLink="/site/request" class="big-btn bg-brand text-navy"><i class="pi pi-send mr-2"></i>Request Indent Quantity</a>
      <a routerLink="/site/receive" class="big-btn bg-navy text-white"><i class="pi pi-truck mr-2"></i>Receive Material</a>
      <a routerLink="/site/usage" class="big-btn bg-ok text-white"><i class="pi pi-wrench mr-2"></i>Record Usage</a>
    </div>

    <section class="card mt-6">
      <h2 class="card-title">Available stock</h2>
      <div class="grid grid-cols-2 gap-3 md:grid-cols-5">
        @for (m of tiles(); track m.id) {
          <div class="rounded-xl p-3 text-center" [class]="m.low ? 'bg-red-50' : 'bg-slate-100'">
            <div class="text-sm">{{ m.name }}</div>
            <div class="text-lg font-bold" [class]="m.low ? 'text-bad' : 'text-navy'">{{ m.text }}</div>
            <div class="text-xs font-bold" [class]="m.low ? 'text-bad' : 'text-ok'">{{ m.low ? 'LOW' : 'OK' }}</div>
          </div>
        }
      </div>
    </section>

    <section class="card mt-6">
      <h2 class="card-title">My requests</h2>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="5" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="requests()" size="small" [scrollable]="true">
        <ng-template #header><tr><th>Request</th><th>Material</th><th>Status</th></tr>
          <tr><th><app-col-filter [table]="dt" field="id" /></th><th><app-col-filter [table]="dt" field="material" /></th><th><app-col-filter [table]="dt" field="status" /></th></tr></ng-template>
        <ng-template #body let-r>
          <tr><td>{{ r.id }}</td><td>{{ store.materialName(r.materialId) }} {{ store.show(r.materialId, r.qty) }}</td><td><app-status-tag [value]="r.status" /></td></tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class Home {
  protected store = inject(Store);
  protected siteId = signal(this.store.mySites()[0].id);
  protected tiles = computed(() => this.store.materials().filter(m => m.id !== 'wire').map(m => ({
    id: m.id, name: m.name, text: this.store.show(m.id, this.store.available(this.siteId(), m.id)), low: this.store.isLow(this.siteId(), m.id)
  })));
  protected requests = computed(() => withQ(this.store.requests().filter(r => r.siteId === this.siteId()), r => ({ id: r.id, material: this.store.materialName(r.materialId) + ' ' + this.store.show(r.materialId, r.qty), status: r.status })));
}
