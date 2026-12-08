import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { UIChart } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, numQ, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';

const BLUE = '#2f6690';
const ORANGE = '#f28c28';

const baseOptions = (legend = false) => ({
  maintainAspectRatio: false,
  plugins: { legend: { display: legend, position: 'bottom' as const } },
  scales: { x: { grid: { display: false } }, y: { beginAtZero: true } }
});

/** Slide 18: owner reports and analytics, with idle stock highlighted in purple */
@Component({
  selector: 'app-reports',
  imports: [DecimalPipe, RouterLink, Button, UIChart, TableModule, TableSearch, ColFilter, Kpi],
  template: `
    <div class="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      <app-kpi label="Construction sites" [value]="store.sites().length" />
      <app-kpi label="Steel received" [value]="steelTotal('Received')" />
      <app-kpi label="Steel consumed" [value]="steelTotal('Consumed')" />
      <app-kpi label="Steel in stock" [value]="steelStock()" />
      <app-kpi label="Pending requests" [value]="pending()" />
      <app-kpi label="Low-stock alerts" [value]="store.lowStock().length" tone="text-bad" />
    </div>

    <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <section class="card"><h2 class="card-title">Received vs consumed (Ton)</h2>
        <p-chart type="bar" [data]="receivedVsConsumed()" [options]="legendOptions" height="220px" /></section>
      <section class="card"><h2 class="card-title">Site-wise stock (Ton)</h2>
        <p-chart type="bar" [data]="siteStock()" [options]="options" height="220px" /></section>
      <section class="card"><h2 class="card-title">Usage by stage (Ton)</h2>
        <p-chart type="bar" [data]="byStage()" [options]="options" height="220px" /></section>
      <section class="card"><h2 class="card-title">Monthly usage (Ton)</h2>
        <p-chart type="line" [data]="monthly()" [options]="options" height="220px" /></section>
    </div>

    <section class="card mt-6">
      <h2 class="card-title">Current stock by site</h2>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="matRows()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Material</th>@for (s of store.sites(); track s.id) { <th class="text-center">{{ s.name }}</th> }
            <th class="text-center">All sites</th><th class="text-center">Received</th><th class="text-center">Used</th></tr>
          <tr><th><app-col-filter [table]="dt" field="name" /></th>@for (s of store.sites(); track s.id) { <th><app-col-filter [table]="dt" [field]="s.id" /></th> }
            <th><app-col-filter [table]="dt" field="all" /></th><th><app-col-filter [table]="dt" field="received" /></th><th><app-col-filter [table]="dt" field="used" /></th></tr>
        </ng-template>
        <ng-template #body let-m>
          <tr>
            <td class="font-semibold">{{ m.name }}</td>
            @for (s of store.sites(); track s.id) {
              <td class="text-center"
                [class]="store.isIdle(s.id, m.id) ? '!bg-idle-bg font-bold !text-idle' : store.isLow(s.id, m.id) ? 'font-bold !text-bad' : ''">
                {{ store.displayNum(m.id, store.available(s.id, m.id)) | number: '1.0-2' }}
              </td>
            }
            <td class="text-center font-bold">{{ store.displayNum(m.id, allStock(m.id)) | number: '1.0-2' }}</td>
            <td class="text-center">{{ store.displayNum(m.id, sum(m.id, 'Received')) | number: '1.0-2' }}</td>
            <td class="text-center">{{ store.displayNum(m.id, sum(m.id, 'Consumed')) | number: '1.0-2' }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
      <div class="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-idle-bg px-3 py-2 text-sm font-bold text-idle">
        <span class="inline-block size-4 rounded border border-idle bg-idle-bg"></span>
        <span class="flex-1">Not used for more than 1 month: can be transferred to another site</span>
        <p-button label="Transfer Stock" size="small" routerLink="/owner/transfer" styleClass="!bg-idle !border-idle !text-white" />
      </div>
    </section>
  `
})
export class Reports {
  protected store = inject(Store);
  protected options = baseOptions();
  protected legendOptions = baseOptions(true);

  protected mats = computed(() => this.store.materials().filter(m => m.id !== 'wire'));
  protected matRows = computed(() => withQ(this.mats(), m => {
    const num = (n: number) => numQ(this.store.displayNum(m.id, n));
    return {
      name: m.name,
      ...Object.fromEntries(this.store.sites().map(s => [s.id, num(this.store.available(s.id, m.id))])),
      all: num(this.allStock(m.id)), received: num(this.sum(m.id, 'Received')), used: num(this.sum(m.id, 'Consumed'))
    };
  }));
  protected pending = computed(() => this.store.requests().filter(r => r.status === 'Pending').length);

  protected sum = (mat: string, type: 'Received' | 'Consumed') =>
    this.store.txns().filter(t => t.materialId === mat && t.type === type).reduce((a, t) => a + t.qty, 0);
  protected allStock = (mat: string) => this.store.sites().reduce((a, s) => a + this.store.available(s.id, mat), 0);
  protected steelTotal = (type: 'Received' | 'Consumed') => this.store.showDisplay('steel', this.sum('steel', type));
  protected steelStock = computed(() => this.store.showDisplay('steel', this.allStock('steel')));

  private ton = (n: number) => Math.round((n / 1000) * 100) / 100;
  private labels = computed(() => this.store.sites().map(s => s.name.split(' ')[0]));

  protected receivedVsConsumed = computed(() => ({
    labels: this.labels(),
    datasets: [
      { label: 'Received', backgroundColor: BLUE, data: this.store.sites().map(s => this.ton(this.store.received(s.id, 'steel'))) },
      { label: 'Consumed', backgroundColor: ORANGE, data: this.store.sites().map(s => this.ton(this.store.consumed(s.id, 'steel'))) }
    ]
  }));
  protected siteStock = computed(() => ({
    labels: this.labels(),
    datasets: [{ label: 'Stock (Ton)', backgroundColor: BLUE, data: this.store.sites().map(s => this.ton(this.store.available(s.id, 'steel'))) }]
  }));
  protected byStage = computed(() => {
    const stages = ['Foundation', 'Basement', 'Ground Floor'];
    return {
      labels: stages,
      datasets: [{ label: 'Used (Ton)', backgroundColor: ORANGE,
        data: stages.map(st => this.ton(this.store.txns().filter(t => t.materialId === 'steel' && t.type === 'Consumed' && t.stage === st).reduce((a, t) => a + t.qty, 0))) }]
    };
  });
  protected monthly = computed(() => {
    const now = new Date();
    const months = [3, 2, 1, 0].map(i => new Date(now.getFullYear(), now.getMonth() - i, 1));
    return {
      labels: months.map(d => d.toLocaleString('en-US', { month: 'short' })),
      datasets: [{ label: 'Used (Ton)', borderColor: BLUE, backgroundColor: BLUE, tension: 0,
        data: months.map(d => this.ton(this.store.txns()
          .filter(t => t.materialId === 'steel' && t.type === 'Consumed' && t.at.getFullYear() === d.getFullYear() && t.at.getMonth() === d.getMonth())
          .reduce((a, t) => a + t.qty, 0))) }]
    };
  });
}
