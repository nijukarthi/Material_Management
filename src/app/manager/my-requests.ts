import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TableSearch, dateQ, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

@Component({
  selector: 'app-my-requests',
  imports: [DatePipe, RouterLink, Button, TableModule, TableSearch, StatusTag],
  template: `
    <section class="card">
      <div class="mb-3 flex justify-end"><p-button label="New Request" icon="pi pi-plus" routerLink="/site/request" /></div>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" [scrollable]="true">
        <ng-template #header><tr><th>Request</th><th>Material</th><th>Date</th><th>Status</th><th>Owner remarks</th></tr></ng-template>
        <ng-template #body let-r>
          <tr><td>{{ r.id }}</td><td>{{ store.materialName(r.materialId) }} {{ store.show(r.materialId, r.approvedQty ?? r.qty) }}</td>
            <td>{{ r.requestedAt | date: 'dd-MMM-yyyy' }}</td><td><app-status-tag [value]="r.status" /></td><td>{{ r.ownerRemarks }}</td></tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class MyRequests {
  protected store = inject(Store);
  protected rows = computed(() => {
    const ids = this.store.mySites().map(s => s.id);
    return withQ(this.store.requests().filter(r => ids.includes(r.siteId)), r => [r.id, this.store.materialName(r.materialId), this.store.show(r.materialId, r.approvedQty ?? r.qty), dateQ(r.requestedAt), r.status, r.ownerRemarks]);
  });
}
