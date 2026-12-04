import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TableSearch, dateQ, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

@Component({
  selector: 'app-requests',
  imports: [DatePipe, FormsModule, RouterLink, Button, Select, TableModule, TableSearch, StatusTag],
  template: `
    <section class="card">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div class="w-48"><p-select class="w-full" [options]="filters" [(ngModel)]="filter" optionLabel="label" optionValue="value" /></div>
        <app-table-search [table]="dt" />
      </div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" [scrollable]="true">
        <ng-template #header>
          <tr><th>Request</th><th>Site</th><th>Material</th><th>Requested by</th><th>Date</th><th>Status</th><th></th></tr>
        </ng-template>
        <ng-template #body let-r>
          <tr>
            <td>{{ r.id }}</td><td>{{ store.siteName(r.siteId) }}</td>
            <td>{{ store.materialName(r.materialId) }} {{ store.show(r.materialId, r.qty) }}</td>
            <td>{{ r.requestedBy }}</td><td>{{ r.requestedAt | date: 'dd-MMM-yyyy' }}</td>
            <td><app-status-tag [value]="r.status" /></td>
            <td class="text-right">
              @if (r.status === 'Pending') { <p-button label="Review" size="small" [routerLink]="['/owner/requests', r.id]" /> }
            </td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class Requests {
  protected store = inject(Store);
  protected filters = [{ label: 'All requests', value: 'All' }, { label: 'Pending', value: 'Pending' }, { label: 'Approved', value: 'Approved' }, { label: 'Rejected', value: 'Rejected' }];
  protected filter = signal('All');
  protected rows = computed(() => withQ(this.store.requests().filter(r => this.filter() === 'All' || r.status === this.filter()),
    r => [r.id, this.store.siteName(r.siteId), this.store.materialName(r.materialId), this.store.show(r.materialId, r.qty), r.requestedBy, dateQ(r.requestedAt), r.status, r.ownerRemarks]));
}
