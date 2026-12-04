import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';

/** Slide 12 (owner) and slide 17 (owner side): review, change quantity, approve or reject */
@Component({
  selector: 'app-request-review',
  imports: [DatePipe, FormsModule, RouterLink, Button, InputNumber, InputText, Message, Kpi],
  template: `
    @if (req(); as r) {
      <p-message severity="warn" class="mb-4 block">
        New request from {{ r.requestedBy }}, {{ store.siteName(r.siteId) }} | {{ r.requestedAt | date: 'dd-MMM-yyyy, HH:mm' }}
      </p-message>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <app-kpi label="Requested" [value]="store.show(r.materialId, r.qty)" />
        <app-kpi label="Current site stock" [value]="store.show(r.materialId, stock())" [tone]="stock() < r.qty ? 'text-bad' : 'text-navy'" />
        <app-kpi label="Required by" [value]="(r.neededBy | date: 'dd-MMM')!" />
      </div>

      <section class="card mt-6 grid gap-4">
        <p class="text-sm text-slate-600">
          Material: <b>{{ store.materialName(r.materialId) }}</b> | Reason: {{ r.reason }}
        </p>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="lbl">Approved quantity ({{ unit() }}), can be changed</label>
            <p-inputnumber class="w-full" [(ngModel)]="qty" [min]="0" [useGrouping]="true" /></div>
          <div><label class="lbl">Owner remarks</label><input pInputText class="w-full" [(ngModel)]="remarks" /></div>
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <p-button label="Approve" icon="pi pi-check" severity="success" size="large" styleClass="w-full" [disabled]="!qty() || r.status !== 'Pending'" (onClick)="decide('Approved')" />
          <p-button label="Reject" icon="pi pi-times" severity="danger" size="large" styleClass="w-full" [disabled]="r.status !== 'Pending'" (onClick)="decide('Rejected')" />
        </div>
      </section>
    } @else {
      <p>Request not found. <a routerLink="/owner/requests" class="text-brand underline">Back to requests</a></p>
    }
  `
})
export class RequestReview {
  protected store = inject(Store);
  private router = inject(Router);
  private toast = inject(MessageService);

  id = input.required<string>(); // bound from the :id route param (withComponentInputBinding)
  protected req = computed(() => this.store.requests().find(r => r.id === this.id()));
  protected stock = computed(() => { const r = this.req(); return r ? this.store.available(r.siteId, r.materialId) : 0; });
  protected unit = computed(() => this.store.material(this.req()?.materialId ?? '')?.baseUnit ?? '');
  protected qty = signal(0);
  protected remarks = signal('');

  constructor() {
    effect(() => { const r = this.req(); if (r) this.qty.set(r.qty); });
  }

  protected decide(status: 'Approved' | 'Rejected') {
    const r = this.req();
    if (!r) return;
    this.store.decide(r.id, status, this.qty(), this.remarks());
    this.toast.add({ severity: status === 'Approved' ? 'success' : 'error', summary: `${r.id} ${status.toLowerCase()}` });
    this.router.navigateByUrl('/owner/requests');
  }
}
