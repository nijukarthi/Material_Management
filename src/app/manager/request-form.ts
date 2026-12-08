import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';
import { StatusTag } from '../shared/status-tag';
import { TableModule } from 'primeng/table';
import { ColFilter, TableSearch, DateRange, dateQ, inRange, withQ } from '../shared/table-search';

/** Slides 11 and 17: request material. Shows available stock and the shortage when stock is low. */
@Component({
  selector: 'app-request-form',
  imports: [FormsModule, Button, DatePicker, InputNumber, Message, Select, Textarea, Kpi, DatePipe, TableModule, StatusTag, ColFilter, TableSearch],
  template: `
    <form class="card mx-auto grid max-w-3xl gap-4" (ngSubmit)="submit()">
      <div class="grid gap-4 sm:grid-cols-2">
        <div><label class="lbl">Site</label>
          <p-select name="site" class="w-full" [options]="store.mySites()" optionLabel="name" optionValue="id" [(ngModel)]="siteId" appendTo="body" /></div>
        <div><label class="lbl">Select material</label>
          <p-select name="mat" class="w-full" [options]="store.materials()" optionLabel="name" optionValue="id" [(ngModel)]="materialId" (onChange)="unit.set(units()[0].unit)" appendTo="body" /></div>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <app-kpi label="Available" [value]="store.show(materialId(), available())" />
        <app-kpi label="Needed" [value]="store.show(materialId(), needed())" />
        <app-kpi label="Shortage" [value]="store.show(materialId(), shortage())" [tone]="shortage() > 0 ? 'text-bad' : 'text-ok'" />
      </div>

      <div class="grid grid-cols-3 gap-3">
        <app-kpi label="Budget left" [value]="store.money(left())" [tone]="left() < 0 ? 'text-bad' : 'text-navy'" />
        <app-kpi [label]="'This request @ ₹' + rate() + ' per ' + baseUnit()" [value]="store.money(value())" />
        <app-kpi label="Left after request" [value]="store.money(left() - value())" [tone]="within() ? 'text-ok' : 'text-bad'" />
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <div><label class="lbl">Required quantity</label>
          <p-inputnumber name="qty" class="w-full" [(ngModel)]="qty" [min]="0" /></div>
        <div><label class="lbl">Unit</label>
          <p-select name="unit" class="w-full" [options]="units()" optionLabel="unit" optionValue="unit" [(ngModel)]="unit" appendTo="body" /></div>
        <div><label class="lbl">Required date</label>
          <p-datepicker name="date" class="w-full" [(ngModel)]="neededBy" dateFormat="dd-M-yy" [minDate]="today" appendTo="body" /></div>
      </div>

      <div><label class="lbl" for="reason">Reason / Remarks{{ reasonRequired() ? ' (required: beyond budget)' : '' }}</label>
        <textarea pTextarea id="reason" name="reason" rows="2" class="w-full" [(ngModel)]="reason" [invalid]="reasonMissing()" [attr.aria-required]="reasonRequired()"></textarea>
        @if (reasonMissing()) { <small class="mt-1 block text-bad" role="alert">Enter a reason. The owner needs it to approve a request beyond budget.</small> }
      </div>

      @if (shortage() > 0) {
        <p-message severity="warn">Stock is low. You need {{ store.show(materialId(), shortage()) }} more.
          <a class="cursor-pointer font-bold underline" (click)="requestShortage()">Request only the shortage</a></p-message>
      }
      @if (needed() > 0) {
        @if (within()) { <p-message severity="success">Within budget: this request will be approved immediately.</p-message> }
        @else { <p-message severity="error">Beyond budget by {{ store.money(value() - left()) }}: this request goes to the owner for approval.</p-message> }
      }
      <p-button type="submit" [label]="within() ? 'Submit Request' : 'Send for Owner Approval'" size="large" styleClass="w-full !py-4 !text-lg" [disabled]="needed() <= 0 || !neededBy()" />
    </form>

    <section class="card mt-6">
      <h2 class="card-title">My previous indent requests</h2>
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p-datepicker class="w-full sm:w-72" styleClass="w-full" inputStyleClass="w-full" selectionMode="range" [(ngModel)]="range" dateFormat="dd-M-yy"
          placeholder="Requested date: from - to" ariaLabel="Requested date: from - to" [showIcon]="true" [showButtonBar]="true" [readonlyInput]="true" appendTo="body" />
        <app-table-search [table]="dt" />
      </div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="history()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Request</th><th>Requested on</th><th>Site</th><th>Material</th><th>Quantity</th><th>Value</th><th>Required by</th><th>Status</th><th>Approved by</th><th>Reason</th><th>Owner remarks</th></tr>
          <tr><th><app-col-filter [table]="dt" field="id" /></th><th><app-col-filter [table]="dt" field="date" /></th><th><app-col-filter [table]="dt" field="site" /></th><th><app-col-filter [table]="dt" field="material" /></th><th><app-col-filter [table]="dt" field="qty" /></th><th><app-col-filter [table]="dt" field="value" /></th><th><app-col-filter [table]="dt" field="needed" /></th><th><app-col-filter [table]="dt" field="status" /></th><th><app-col-filter [table]="dt" field="approval" /></th><th><app-col-filter [table]="dt" field="reason" /></th><th><app-col-filter [table]="dt" field="remarks" /></th></tr>
        </ng-template>
        <ng-template #body let-r>
          <tr>
            <td>{{ r.id }}</td>
            <td>{{ r.requestedAt | date: 'dd-MMM-yyyy HH:mm' }}</td>
            <td>{{ store.siteName(r.siteId) }}</td>
            <td>{{ store.materialName(r.materialId) }}</td>
            <td class="text-right">{{ store.show(r.materialId, r.qty) }}</td>
            <td class="text-right">{{ store.money(r.qty * r.rate) }}</td>
            <td>{{ r.neededBy | date: 'dd-MMM-yyyy' }}</td>
            <td><app-status-tag [value]="r.status" /></td>
            <td>{{ store.approvalText(r) }}</td>
            <td>{{ r.reason }}</td>
            <td>{{ r.ownerRemarks }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">{{ range() ? 'No entries for these dates' : 'No entries found' }}</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class RequestForm {
  protected store = inject(Store);
  private toast = inject(MessageService);
  protected today = new Date();

  protected siteId = signal(this.store.mySites()[0].id);
  protected materialId = signal('steel');
  protected qty = signal(1);
  protected unit = signal('Ton');
  protected neededBy = signal<Date | null>(null);
  protected reason = signal('');

  protected units = computed(() => this.store.material(this.materialId())?.units ?? []);
  protected needed = computed(() => this.store.toBase(this.materialId(), this.qty(), this.unit()));
  protected available = computed(() => this.store.available(this.siteId(), this.materialId()));
  protected shortage = computed(() => Math.max(0, this.needed() - this.available()));

  protected rate = computed(() => this.store.material(this.materialId())?.rate ?? 0);
  protected baseUnit = computed(() => this.store.material(this.materialId())?.baseUnit ?? '');
  protected value = computed(() => this.needed() * this.rate());
  protected left = computed(() => this.store.remaining(this.siteId()));
  protected within = computed(() => this.rate() > 0 && this.value() <= this.left());

  protected reasonRequired = computed(() => this.needed() > 0 && !this.within());
  private submitTried = signal(false);
  protected reasonMissing = computed(() => this.submitTried() && this.reasonRequired() && !this.reason().trim());

  protected range = signal<DateRange>(null);
  protected history = computed(() => {
    const mine = this.store.mySites().map(s => s.id);
    const rows = this.store.requests().filter(r => mine.includes(r.siteId) && inRange(r.requestedAt, this.range()))
      .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime());
    return withQ(rows, r => ({
      id: r.id, date: dateQ(r.requestedAt), site: this.store.siteName(r.siteId), material: this.store.materialName(r.materialId),
      qty: this.store.show(r.materialId, r.qty), value: this.store.money(r.qty * r.rate), needed: dateQ(r.neededBy),
      status: r.status, approval: this.store.approvalText(r), reason: r.reason, remarks: r.ownerRemarks
    }));
  });

  protected requestShortage() {
    this.qty.set(this.shortage() / (this.units().find(u => u.unit === this.unit())?.factor ?? 1));
    this.reason.update(r => r || 'Shortage for next stage');
  }

  protected submit() {
    if (this.needed() <= 0 || !this.neededBy()) return;
    if (this.reasonRequired() && !this.reason().trim()) {
      this.submitTried.set(true);
      return;
    }
    const { id, autoApproved } = this.store.submitRequest({ siteId: this.siteId(), materialId: this.materialId(), qty: this.needed(), neededBy: this.neededBy()!, reason: this.reason().trim() });
    this.toast.add({ severity: 'success', summary: autoApproved ? 'Approved: within budget' : 'Sent to owner', detail: `${id} is ${autoApproved ? 'Approved' : 'Pending'}` });
    this.qty.set(1);
    this.neededBy.set(null);
    this.reason.set('');
    this.submitTried.set(false);
  }
}
