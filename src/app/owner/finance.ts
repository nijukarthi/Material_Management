import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';
import { ColFilter, TableSearch, withQ } from '../shared/table-search';

/** Budget against spending for every site */
@Component({
  selector: 'app-finance',
  imports: [RouterLink, Button, TableModule, Kpi, ColFilter, TableSearch],
  template: `
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <app-kpi label="Total budget" [value]="store.money(total().budget)" />
      <app-kpi label="Used (approved and delivered)" [value]="store.money(total().spent)" />
      <app-kpi label="Budget left" [value]="store.money(total().budget - total().spent)" [tone]="total().budget < total().spent ? 'text-bad' : 'text-ok'" />
      <app-kpi label="Waiting for your approval" [value]="store.money(total().pending)" tone="text-brand" />
    </div>

    <section class="card mt-6">
      <h2 class="card-title">Site-wise budget</h2>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Site</th><th>Site manager</th><th>Budget</th><th>Used</th><th>Left</th><th>Used %</th><th>Waiting approval</th><th></th></tr>
          <tr>
            <th><app-col-filter [table]="dt" field="name" /></th><th><app-col-filter [table]="dt" field="manager" /></th>
            <th><app-col-filter [table]="dt" field="budget" /></th><th><app-col-filter [table]="dt" field="spent" /></th>
            <th><app-col-filter [table]="dt" field="left" /></th><th><app-col-filter [table]="dt" field="percent" /></th>
            <th><app-col-filter [table]="dt" field="pending" /></th><th></th>
          </tr>
        </ng-template>
        <ng-template #body let-s>
          <tr>
            <td class="font-semibold">{{ s.name }}</td>
            <td>{{ s.manager }}</td>
            <td class="text-right">{{ store.money(s.budget) }}</td>
            <td class="text-right">{{ store.money(s.spent) }}</td>
            <td class="text-right font-bold" [class]="s.left < 0 ? 'text-bad' : 'text-ok'">{{ store.money(s.left) }}</td>
            <td>
              <div class="flex items-center gap-2">
                <div class="h-2 w-24 overflow-hidden rounded bg-slate-200">
                  <div class="h-full" [class]="s.percent > 100 ? 'bg-bad' : s.percent >= 80 ? 'bg-brand' : 'bg-ok'" [style.width.%]="s.percent > 100 ? 100 : s.percent"></div>
                </div>
                <span>{{ s.percent }}%</span>
              </div>
            </td>
            <td class="text-right">{{ store.money(s.pending) }}</td>
            <td class="text-right"><p-button label="Details" size="small" [routerLink]="['/owner/finance', s.id]" /></td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class Finance {
  protected store = inject(Store);

  private sites = computed(() => this.store.sites().map(s => {
    const spent = this.store.spent(s.id);
    return {
      id: s.id, name: s.name, manager: s.manager, budget: s.budget, spent, left: s.budget - spent,
      percent: s.budget ? Math.round((spent / s.budget) * 100) : 0, pending: this.store.pendingValue(s.id)
    };
  }));
  protected rows = computed(() => withQ(this.sites(), s => ({
    name: s.name, manager: s.manager, budget: this.store.money(s.budget), spent: this.store.money(s.spent),
    left: this.store.money(s.left), percent: s.percent + '%', pending: this.store.money(s.pending)
  })));
  protected total = computed(() => this.sites().reduce(
    (a, s) => ({ budget: a.budget + s.budget, spent: a.spent + s.spent, pending: a.pending + s.pending }),
    { budget: 0, spent: 0, pending: 0 }));
}
