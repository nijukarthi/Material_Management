import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TableModule } from 'primeng/table';
import { TableSearch, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

/** Slide 10: site manager dashboard. Three large buttons, stock tiles, my requests. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, TableModule, TableSearch, StatusTag],
  template: `
    <p class="mb-3 text-lg font-bold text-navy">{{ site().name }}</p>

    <div class="grid gap-3 sm:grid-cols-3">
      <a routerLink="/site/request" class="big-btn bg-brand text-navy"><i class="pi pi-send mr-2"></i>Request Material</a>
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
      <p-table [showGridlines]="true" #dt [paginator]="true" [rows]="5" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="requests()" size="small" [scrollable]="true">
        <ng-template #header><tr><th>Request</th><th>Material</th><th>Status</th></tr></ng-template>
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
  protected site = computed(() => this.store.mySites()[0]);
  protected tiles = computed(() => this.store.materials().filter(m => m.id !== 'wire').map(m => ({
    id: m.id, name: m.name, text: this.store.show(m.id, this.store.available(this.site().id, m.id)), low: this.store.isLow(this.site().id, m.id)
  })));
  protected requests = computed(() => withQ(this.store.requests().filter(r => r.siteId === this.site().id), r => [r.id, this.store.materialName(r.materialId), this.store.show(r.materialId, r.qty), r.status]));
}
