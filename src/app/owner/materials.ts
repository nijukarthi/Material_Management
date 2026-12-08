import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, withQ } from '../shared/table-search';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

/** Slide 9: material master (materials and their measurement units) */
@Component({
  selector: 'app-materials',
  imports: [FormsModule, Button, Dialog, InputNumber, InputText, TableModule, TableSearch, ColFilter, StatusTag],
  template: `
    <section class="card">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <span class="text-sm text-slate-500">{{ store.materials().length }} materials</span>
        <app-table-search [table]="dt" />
        <p-button label="Add Material" icon="pi pi-plus" (onClick)="open.set(true)" />
      </div>
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" [scrollable]="true">
        <ng-template #header>
          <tr><th>Material</th><th>Stock unit</th><th>Entry units allowed</th><th>Low-stock level</th><th>Status</th><th>Rate (₹ per stock unit)</th></tr>
          <tr><th><app-col-filter [table]="dt" field="name" /></th><th><app-col-filter [table]="dt" field="unit" /></th><th><app-col-filter [table]="dt" field="units" /></th><th><app-col-filter [table]="dt" field="level" /></th><th><app-col-filter [table]="dt" field="status" /></th><th><app-col-filter [table]="dt" field="rate" /></th></tr>
        </ng-template>
        <ng-template #body let-m>
          <tr>
            <td class="font-semibold">{{ m.name }}</td>
            <td>{{ m.displayUnit }}</td>
            <td>{{ unitList(m) }}</td>
            <td>{{ store.show(m.id, m.lowLevel) }}</td>
            <td><app-status-tag [value]="m.active ? 'Active' : 'Inactive'" /></td>
            <td><p-inputnumber [ngModel]="m.rate" (onBlur)="setRate(m.id, $event)" [min]="0" [maxFractionDigits]="2" locale="en-IN" [ariaLabel]="'Rate for ' + m.name" /> / {{ m.baseUnit }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>

    <p-dialog header="Add Material" [(visible)]="open" [modal]="true" [style]="{ width: '24rem' }">
      <div class="grid gap-4">
        <div><label class="lbl">Material name</label><input pInputText class="w-full" [(ngModel)]="name" /></div>
        <div><label class="lbl">Unit (KG, Bags, Pcs, cu ft)</label><input pInputText class="w-full" [(ngModel)]="unit" /></div>
        <div><label class="lbl">Rate (₹ per unit)</label><p-inputnumber class="w-full" [(ngModel)]="rate" [min]="0" [maxFractionDigits]="2" locale="en-IN" /></div>
        <div><label class="lbl">Low-stock level</label><p-inputnumber class="w-full" [(ngModel)]="level" [min]="0" /></div>
        <p-button label="Save" styleClass="w-full" [disabled]="!name() || !unit() || !(rate() > 0)" (onClick)="save()" />
      </div>
    </p-dialog>
  `
})
export class Materials {
  protected store = inject(Store);
  protected open = signal(false);
  protected name = signal('');
  protected unit = signal('');
  protected level = signal(0);
  protected rate = signal(0);

  protected rows = computed(() => withQ(this.store.materials(), m => ({ name: m.name, unit: m.displayUnit, units: this.unitList(m), level: this.store.show(m.id, m.lowLevel), status: m.active ? 'Active' : 'Inactive', rate: m.rate })));
  protected unitList = (m: { units: { unit: string }[] }) => m.units.map(u => u.unit).join(', ');

  protected save() {
    this.store.addMaterial(this.name().trim(), this.unit().trim(), this.level(), this.rate());
    this.name.set(''); this.unit.set(''); this.level.set(0); this.rate.set(0); this.open.set(false);
  }

  /** A new rate applies to future requests; existing entries keep the rate they were made at */
  protected setRate(id: string, e: Event) {
    const value = Number((e.target as HTMLInputElement).value.replace(/,/g, ''));
    if (value > 0) this.store.setRate(id, value);
  }
}
