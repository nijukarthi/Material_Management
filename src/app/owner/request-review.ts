import { DatePipe, Location } from '@angular/common';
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
    <p-button label="Back" icon="pi pi-arrow-left" severity="secondary" [outlined]="true" size="small" styleClass="mb-4" (onClick)="back()" />

    @if (req(); as r) {
      <p-message severity="warn" class="mb-4 block">
        New request from {{ r.requestedBy }}, {{ store.siteName(r.siteId) }} | {{ r.requestedAt | date: 'dd-MMM-yyyy, HH:mm' }}
      </p-message>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <app-kpi label="Requested" [value]="store.show(r.materialId, r.qty)" />
        <app-kpi label="Current site stock" [value]="store.show(r.materialId, stock())" [tone]="stock() < r.qty ? 'text-bad' : 'text-navy'" />
        <app-kpi label="Required by" [value]="(r.neededBy | date: 'dd-MMM')!" />
      </div>

      <div class="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <app-kpi label="Site budget" [value]="store.money(store.budget(r.siteId))" />
        <app-kpi label="Budget used" [value]="store.money(store.spent(r.siteId))" />
        <app-kpi [label]="'Request value @ ₹' + r.rate + ' per ' + unit()" [value]="store.money((qty() || 0) * r.rate)" />
        <app-kpi label="Left after approval" [value]="store.money(left())" [tone]="left() < 0 ? 'text-bad' : 'text-ok'" />
      </div>
      @if (r.status === 'Pending' && left() < 0) {
        <p-message severity="error" class="mt-4 block">Approving takes this site {{ store.money(-left()) }} over budget.
          <a class="font-bold underline" [routerLink]="['/owner/finance', r.siteId]">See the site's spending</a></p-message>
      }

      <section class="card mt-6 grid gap-4">
        <p class="text-sm text-slate-600">
          Material: <b>{{ store.materialName(r.materialId) }}</b> | Reason: {{ r.reason }}
        </p>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="lbl">Approved quantity ({{ unit() }}), can be changed</label>
            <p-inputnumber class="w-full" [(ngModel)]="qty" [min]="0" [useGrouping]="true" /></div>
          <div><label class="lbl" for="remarks">Owner remarks (required to reject)</label>
            <input pInputText id="remarks" class="w-full" [(ngModel)]="remarks" [invalid]="reasonMissing()" />
            @if (reasonMissing()) { <small class="mt-1 block text-bad" role="alert">Enter a reason to reject this request.</small> }
          </div>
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
  private rejectTried = signal(false);
  protected reasonMissing = computed(() => this.rejectTried() && !this.remarks().trim());
  private location = inject(Location);

  protected left = computed(() => {
    const r = this.req();
    if (!r) return 0;
    return this.store.remaining(r.siteId) - (r.status === 'Pending' ? (this.qty() || 0) * r.rate : 0);
  });

  constructor() {
    effect(() => { const r = this.req(); if (r) this.qty.set(r.qty); });
  }

  /** Previous screen; the request list if this page was opened directly */
  protected back() {
    const state = this.location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 1) > 1) this.location.back();
    else this.router.navigateByUrl('/owner/requests');
  }

  protected decide(status: 'Approved' | 'Rejected') {
    const r = this.req();
    if (!r) return;
    const remarks = this.remarks().trim();
    if (status === 'Rejected' && !remarks) {
      this.rejectTried.set(true);
      return;
    }
    this.store.decide(r.id, status, this.qty(), remarks);
    this.toast.add({ severity: status === 'Approved' ? 'success' : 'error', summary: `${r.id} ${status.toLowerCase()}` });
    this.router.navigateByUrl('/owner/requests');
  }
}
