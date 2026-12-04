import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { FileUpload } from 'primeng/fileupload';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { Store } from '../core/store';

/** Slide 13: confirm a delivery. This is the only place stock goes up. */
@Component({
  selector: 'app-receive',
  imports: [FormsModule, Button, DatePicker, FileUpload, InputNumber, InputText, Message, Select],
  template: `
    <form class="card mx-auto grid max-w-3xl gap-4" (ngSubmit)="confirm()">
      <div class="grid gap-4 sm:grid-cols-2">
        <div><label class="lbl">Site</label>
          <p-select name="site" class="w-full" [options]="store.mySites()" optionLabel="name" optionValue="id" [(ngModel)]="siteId" appendTo="body" /></div>
        <div><label class="lbl">Approved request (optional)</label>
          <p-select name="req" class="w-full" [options]="openRequests()" optionLabel="label" optionValue="id" [(ngModel)]="requestId" [showClear]="true" placeholder="Select request" appendTo="body" /></div>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div><label class="lbl">Material</label>
          <p-select name="mat" class="w-full" [options]="store.materials()" optionLabel="name" optionValue="id" [(ngModel)]="materialId" (onChange)="unit.set(units()[0].unit)" appendTo="body" /></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="lbl">Received quantity</label><p-inputnumber name="qty" class="w-full" [(ngModel)]="qty" [min]="0" /></div>
          <div><label class="lbl">Unit</label><p-select name="unit" class="w-full" [options]="units()" optionLabel="unit" optionValue="unit" [(ngModel)]="unit" appendTo="body" /></div>
        </div>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div><label class="lbl">Received date</label><p-datepicker name="date" class="w-full" [(ngModel)]="date" dateFormat="dd-M-yy" [maxDate]="today" appendTo="body" /></div>
        <div><label class="lbl">Supplier name (optional)</label><input pInputText name="sup" class="w-full" [(ngModel)]="supplier" /></div>
      </div>
      <p-fileupload mode="basic" chooseLabel="Upload invoice or delivery photo (optional)" accept="image/*,application/pdf" [maxFileSize]="5000000" [auto]="false" chooseIcon="pi pi-upload" />

      <p-message severity="success">
        Stock after saving: {{ store.show(materialId(), current()) }} + {{ store.show(materialId(), base()) }} = {{ store.show(materialId(), current() + base()) }}
      </p-message>
      <p-button type="submit" label="Confirm Received" size="large" styleClass="w-full !py-4 !text-lg" [disabled]="base() <= 0" />
    </form>
  `
})
export class Receive {
  protected store = inject(Store);
  private router = inject(Router);
  private toast = inject(MessageService);
  protected today = new Date();

  protected siteId = signal(this.store.mySites()[0].id);
  protected requestId = signal<string | null>(null);
  protected materialId = signal('steel');
  protected qty = signal(0);
  protected unit = signal('KG');
  protected date = signal<Date>(new Date());
  protected supplier = signal('');

  protected units = computed(() => this.store.material(this.materialId())?.units ?? []);
  protected base = computed(() => this.store.toBase(this.materialId(), this.qty(), this.unit()));
  protected current = computed(() => this.store.available(this.siteId(), this.materialId()));
  protected openRequests = computed(() => this.store.requests()
    .filter(r => r.siteId === this.siteId() && r.status === 'Approved' && !r.received)
    .map(r => ({ id: r.id, label: `${r.id}: ${this.store.materialName(r.materialId)} ${this.store.show(r.materialId, r.approvedQty ?? r.qty)}` })));

  constructor() {
    // picking an approved request pre-fills material and quantity
    effect(() => {
      const r = this.store.requests().find(x => x.id === this.requestId());
      if (!r) return;
      this.materialId.set(r.materialId);
      const m = this.store.material(r.materialId);
      this.unit.set(m?.baseUnit ?? '');
      this.qty.set(r.approvedQty ?? r.qty);
    });
  }

  protected confirm() {
    if (this.base() <= 0) return;
    this.store.receive({ siteId: this.siteId(), materialId: this.materialId(), qty: this.base(), date: this.date(), supplier: this.supplier(), requestId: this.requestId() ?? undefined });
    this.toast.add({ severity: 'success', summary: 'Stock updated', detail: `${this.store.show(this.materialId(), this.base())} received` });
    this.router.navigateByUrl('/site/stock');
  }
}
