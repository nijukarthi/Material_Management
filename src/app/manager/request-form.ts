import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';

/** Slides 11 and 17: request material. Shows available stock and the shortage when stock is low. */
@Component({
  selector: 'app-request-form',
  imports: [FormsModule, Button, DatePicker, InputNumber, Message, Select, Textarea, Kpi],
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

      <div class="grid gap-4 sm:grid-cols-3">
        <div><label class="lbl">Required quantity</label>
          <p-inputnumber name="qty" class="w-full" [(ngModel)]="qty" [min]="0" /></div>
        <div><label class="lbl">Unit</label>
          <p-select name="unit" class="w-full" [options]="units()" optionLabel="unit" optionValue="unit" [(ngModel)]="unit" appendTo="body" /></div>
        <div><label class="lbl">Required date</label>
          <p-datepicker name="date" class="w-full" [(ngModel)]="neededBy" dateFormat="dd-M-yy" [minDate]="today" appendTo="body" /></div>
      </div>

      <div><label class="lbl">Reason / Remarks</label>
        <textarea pTextarea name="reason" rows="2" class="w-full" [(ngModel)]="reason"></textarea></div>

      @if (shortage() > 0) {
        <p-message severity="warn">Stock is low. You need {{ store.show(materialId(), shortage()) }} more.
          <a class="cursor-pointer font-bold underline" (click)="requestShortage()">Request only the shortage</a></p-message>
      }
      <p-button type="submit" label="Submit Request" size="large" styleClass="w-full !py-4 !text-lg" [disabled]="needed() <= 0 || !neededBy()" />
    </form>
  `
})
export class RequestForm {
  protected store = inject(Store);
  private router = inject(Router);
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

  protected requestShortage() {
    this.qty.set(this.shortage() / (this.units().find(u => u.unit === this.unit())?.factor ?? 1));
    this.reason.update(r => r || 'Shortage for next stage');
  }

  protected submit() {
    if (this.needed() <= 0 || !this.neededBy()) return;
    const id = this.store.submitRequest({ siteId: this.siteId(), materialId: this.materialId(), qty: this.needed(), neededBy: this.neededBy()!, reason: this.reason() });
    this.toast.add({ severity: 'success', summary: 'Request sent to owner', detail: `${id} is Pending` });
    this.router.navigateByUrl('/site/requests');
  }
}
