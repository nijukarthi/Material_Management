import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { STAGES, Stage } from '../core/models';
import { Store } from '../core/store';
import { TableModule } from 'primeng/table';
import { ColFilter, TableSearch, DateRange, dateQ, inRange, numQ, withQ } from '../shared/table-search';

/** Slide 14: the most important screen. Site, stage, material, used quantity, area covered, Save. */
@Component({
  selector: 'app-usage',
  imports: [FormsModule, Button, InputNumber, Message, Select, DatePicker, DatePipe, DecimalPipe, TableModule, ColFilter, TableSearch],
  template: `
    <form class="card mx-auto grid max-w-3xl gap-4" (ngSubmit)="save()">
      <div><label class="lbl">Site</label>
        <p-select name="site" class="w-full" [options]="store.mySites()" optionLabel="name" optionValue="id" [(ngModel)]="siteId" appendTo="body" /></div>
      <div><label class="lbl">Construction stage</label>
        <p-select name="stage" class="w-full" [options]="stages" [(ngModel)]="stage" appendTo="body" /></div>
      <div><label class="lbl">Material</label>
        <p-select name="mat" class="w-full" [options]="store.materials()" optionLabel="name" optionValue="id" [(ngModel)]="materialId" appendTo="body" /></div>

      <div class="grid gap-4 sm:grid-cols-3">
        <div><label class="lbl">Used quantity ({{ unit() }})</label><p-inputnumber name="qty" class="w-full" [(ngModel)]="qty" [min]="0" /></div>
        <div><label class="lbl">Area covered (Sq Ft)</label><p-inputnumber name="area" class="w-full" [(ngModel)]="area" [min]="0" /></div>
        <div><label class="lbl">Per Sq Ft used (auto)</label>
          <div class="flex h-10 items-center rounded-md border border-ok bg-green-50 px-3 font-bold text-ok">{{ perSqFt() }} {{ unit() }}</div></div>
      </div>

      @if (tooMuch()) {
        <p-message severity="error">Only {{ store.show(materialId(), available()) }} available. Usage above stock needs an authorised adjustment.</p-message>
      } @else {
        <p-message severity="success">Available: {{ store.show(materialId(), available()) }} | After saving: {{ store.show(materialId(), available() - qty()) }}</p-message>
      }
      <p-button type="submit" label="Save" size="large" styleClass="w-full !py-4 !text-lg" [disabled]="qty() <= 0 || tooMuch()" />
    </form>

    <section class="card mt-6">
      <h2 class="card-title">Previous usage entries</h2>
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p-datepicker class="w-full sm:w-72" styleClass="w-full" inputStyleClass="w-full" selectionMode="range" [(ngModel)]="range" dateFormat="dd-M-yy"
          placeholder="Usage date: from - to" ariaLabel="Usage date: from - to" [showIcon]="true" [showButtonBar]="true" [readonlyInput]="true" appendTo="body" />
        <app-table-search [table]="dt" />
      </div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="history()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Date and time</th><th>Site</th><th>Stage</th><th>Material</th><th>Used quantity</th><th>Area (Sq Ft)</th><th>Per Sq Ft</th><th>Entered by</th></tr>
          <tr><th><app-col-filter [table]="dt" field="date" /></th><th><app-col-filter [table]="dt" field="site" /></th><th><app-col-filter [table]="dt" field="stage" /></th><th><app-col-filter [table]="dt" field="material" /></th><th><app-col-filter [table]="dt" field="qty" /></th><th><app-col-filter [table]="dt" field="area" /></th><th><app-col-filter [table]="dt" field="perSqFt" /></th><th><app-col-filter [table]="dt" field="by" /></th></tr>
        </ng-template>
        <ng-template #body let-r>
          <tr>
            <td>{{ r.at | date: 'dd-MMM-yyyy HH:mm' }}</td>
            <td>{{ store.siteName(r.siteId) }}</td>
            <td>{{ r.stage }}</td>
            <td>{{ store.materialName(r.materialId) }}</td>
            <td class="text-right">{{ store.show(r.materialId, r.qty) }}</td>
            <td class="text-right">{{ r.area | number }}</td>
            <td class="text-right">{{ r.area ? (r.qty / r.area | number: '1.0-2') : '' }}</td>
            <td>{{ r.by }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">{{ range() ? 'No entries for these dates' : 'No entries found' }}</td></tr></ng-template>
      </p-table>
    </section>
  `
})
export class Usage {
  protected store = inject(Store);
  private toast = inject(MessageService);
  protected stages = [...STAGES];

  protected siteId = signal(this.store.mySites()[0].id);
  protected stage = signal<Stage>('Ground Floor');
  protected materialId = signal('steel');
  protected qty = signal(0);
  protected area = signal(1000);

  protected unit = computed(() => this.store.material(this.materialId())?.baseUnit ?? '');
  protected available = computed(() => this.store.available(this.siteId(), this.materialId()));
  protected tooMuch = computed(() => this.qty() > this.available());
  protected perSqFt = computed(() => (this.area() > 0 ? Math.round((this.qty() / this.area()) * 100) / 100 : 0));

  protected range = signal<DateRange>(null);
  protected history = computed(() => {
    const mine = this.store.mySites().map(s => s.id);
    const rows = this.store.txns().filter(t => t.type === 'Consumed' && mine.includes(t.siteId) && inRange(t.at, this.range()))
      .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id);
    return withQ(rows, t => ({
      date: dateQ(t.at), site: this.store.siteName(t.siteId), stage: t.stage, material: this.store.materialName(t.materialId),
      qty: this.store.show(t.materialId, t.qty), area: numQ(t.area ?? 0),
      perSqFt: t.area ? Math.round((t.qty / t.area) * 100) / 100 : '', by: t.by
    }));
  });

  protected save() {
    const r = this.store.recordUsage({ siteId: this.siteId(), materialId: this.materialId(), stage: this.stage(), qty: this.qty(), area: this.area() });
    this.toast.add({ severity: r.ok ? 'success' : 'error', summary: r.ok ? 'Saved' : 'Not saved', detail: r.message });
    if (r.ok) this.qty.set(0);
  }
}
