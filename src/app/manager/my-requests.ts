import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, dateQ, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

@Component({
  selector: 'app-my-requests',
  imports: [DatePipe, RouterLink, Button, TableModule, TableSearch, ColFilter, StatusTag],
  template: `
    <section class="card">
      <div class="mb-3 flex justify-end"><p-button label="New Request" icon="pi pi-plus" routerLink="/site/request" /></div>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" [scrollable]="true">
        <ng-template #header><tr><th>Request</th><th>Material</th><th>Date</th><th>Status</th><th>Owner remarks</th><th>Value</th><th>Approved by</th></tr>
          <tr><th><app-col-filter [table]="dt" field="id" /></th><th><app-col-filter [table]="dt" field="material" /></th><th><app-col-filter [table]="dt" field="date" /></th><th><app-col-filter [table]="dt" field="status" /></th><th><app-col-filter [table]="dt" field="remarks" /></th><th><app-col-filter [table]="dt" field="value" /></th><th><app-col-filter [table]="dt" field="approval" /></th></tr></ng-template>
        <ng-template #body let-r>
          <tr><td>{{ r.id }}</td><td>{{ store.materialName(r.materialId) }} {{ store.show(r.materialId, r.approvedQty ?? r.qty) }}</td>
            <td>{{ r.requestedAt | date: 'dd-MMM-yyyy' }}</td><td><app-status-tag [value]="r.status" /></td><td>{{ r.ownerRemarks }}</td><td class="text-right">{{ store.money((r.approvedQty ?? r.qty) * r.rate) }}</td><td>{{ store.approvalText(r) }}</td></tr>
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
    return withQ(this.store.requests().filter(r => ids.includes(r.siteId)), r => ({ id: r.id, material: this.store.materialName(r.materialId) + ' ' + this.store.show(r.materialId, r.approvedQty ?? r.qty), date: dateQ(r.requestedAt), status: r.status, remarks: r.ownerRemarks, value: this.store.money((r.approvedQty ?? r.qty) * r.rate), approval: this.store.approvalText(r) }));
  });
}
