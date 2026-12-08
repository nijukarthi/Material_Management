import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TableSearch, ColFilter, numQ, withQ } from '../shared/table-search';
import { IdleItem } from '../core/models';
import { Store } from '../core/store';

const QTY_FILTERS = [
  { label: 'Qty: Any', value: 'any' },
  { label: 'Under 100', value: 'lt100' },
  { label: '100 to 1,000', value: 'mid' },
  { label: 'Over 1,000', value: 'gt1000' }
];

/** Slide 19: move material not used for more than 1 month to another site, with search and filters */
@Component({
  selector: 'app-transfer',
  imports: [FormsModule, Button, InputNumber, InputText, Message, Select, TableModule, TableSearch, ColFilter],
  template: `
    <p class="mb-3 text-sm text-slate-600">Material not used for more than 1 month (purple) can be moved to a site that needs it.</p>

    <!-- search + filters -->
    <div class="mb-3 flex flex-wrap gap-3">
      <app-table-search [table]="dt" />
      <p-select [options]="siteOptions()" [(ngModel)]="siteFilter" optionLabel="label" optionValue="value" class="w-48" />
      <p-select [options]="materialOptions()" [(ngModel)]="materialFilter" optionLabel="label" optionValue="value" class="w-52" />
      <p-select [options]="qtyFilters" [(ngModel)]="qtyFilter" optionLabel="label" optionValue="value" class="w-44" />
    </div>

    <section class="card !p-0">
      <p-table [showGridlines]="true" #dt [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="items()" dataKey="key" selectionMode="single" [(selection)]="selected" [scrollable]="true">
        <ng-template #header>
          <tr><th class="w-12"></th><th>From site</th><th>Material</th><th>Quantity</th><th>Not used for</th><th>Status</th></tr>
          <tr><th></th><th><app-col-filter [table]="dt" field="site" /></th><th><app-col-filter [table]="dt" field="material" /></th><th><app-col-filter [table]="dt" field="qty" /></th><th><app-col-filter [table]="dt" field="days" /></th><th><app-col-filter [table]="dt" field="status" /></th></tr>
        </ng-template>
        <ng-template #body let-i>
          <tr [pSelectableRow]="i">
            <td><p-tableRadioButton [value]="i" /></td>
            <td>{{ i.siteName }}</td><td>{{ i.materialName }}</td>
            <td>{{ i.qty.toLocaleString('en-US') }} {{ i.unit }}</td>
            <td class="!bg-idle-bg font-bold !text-idle">{{ i.days }} days</td>
            <td [class]="selected()?.key === i.key ? 'font-bold text-ok' : ''">{{ selected()?.key === i.key ? 'Selected' : 'Available' }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="6">No idle material matches your search</td></tr></ng-template>
      </p-table>
    </section>

    @if (selected(); as s) {
      <section class="card mt-4 grid gap-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="lbl">Transfer to site</label>
            <p-select class="w-full" [options]="targets()" optionLabel="name" optionValue="id" [(ngModel)]="toSite" placeholder="Select site" appendTo="body" /></div>
          <div><label class="lbl">Quantity to transfer ({{ s.unit }})</label>
            <p-inputnumber class="w-full" [(ngModel)]="qty" [min]="1" [max]="s.qty" /></div>
        </div>
        <div><label class="lbl">Remarks</label><input pInputText class="w-full" [(ngModel)]="remarks" /></div>

        @if (toSite() && qty() > 0) {
          <p-message severity="success">
            After transfer: {{ s.siteName }} {{ s.qty - qty() }} {{ s.unit }} | {{ store.siteName(toSite()!) }}
            {{ store.available(toSite()!, s.materialId) + qty() }} {{ s.unit }}
          </p-message>
        }
        <div class="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <p-button label="Transfer Material" size="large" styleClass="w-full" [disabled]="!toSite() || qty() < 1 || qty() > s.qty" (onClick)="transfer(s)" />
          <p-button label="Cancel" size="large" severity="secondary" [outlined]="true" styleClass="w-full" (onClick)="selected.set(null)" />
        </div>
      </section>
    }
  `
})
export class Transfer {
  protected store = inject(Store);
  private toast = inject(MessageService);
  protected qtyFilters = QTY_FILTERS;

  protected siteFilter = signal('all');
  protected materialFilter = signal('all');
  protected qtyFilter = signal('any');

  protected selected = signal<IdleItem | null>(null);
  protected toSite = signal<string | null>(null);
  protected qty = signal(0);
  protected remarks = signal('');

  protected siteOptions = computed(() => [{ label: 'Site: All', value: 'all' }, ...this.store.sites().map(s => ({ label: s.name, value: s.id }))]);
  protected materialOptions = computed(() => [{ label: 'Material: All', value: 'all' }, ...this.store.materials().map(m => ({ label: m.name, value: m.id }))]);
  protected targets = computed(() => this.store.sites().filter(s => s.id !== this.selected()?.siteId));

  protected items = computed(() => {
    const list = this.store.idleItems().filter(i => {
      if (this.siteFilter() !== 'all' && i.siteId !== this.siteFilter()) return false;
      if (this.materialFilter() !== 'all' && i.materialId !== this.materialFilter()) return false;
      const f = this.qtyFilter();
      if (f === 'lt100' && i.qty >= 100) return false;
      if (f === 'mid' && (i.qty < 100 || i.qty > 1000)) return false;
      if (f === 'gt1000' && i.qty <= 1000) return false;
      return true;
    });
    return withQ(list, i => ({ site: i.siteName, material: i.materialName, qty: numQ(i.qty) + ' ' + i.unit, days: i.days + ' days', status: this.selected()?.key === i.key ? 'Selected' : 'Available' }));
  });

  constructor() {
    // default the quantity to the full idle stock when a row is picked
    effect(() => { const s = this.selected(); this.qty.set(s ? s.qty : 0); this.toSite.set(null); });
  }

  protected transfer(s: IdleItem) {
    const to = this.toSite();
    if (!to) return;
    const ref = this.store.transfer({ fromSite: s.siteId, toSite: to, materialId: s.materialId, qty: this.qty(), remarks: this.remarks() });
    this.toast.add({ severity: 'success', summary: `${ref} done`, detail: `${this.qty()} ${s.unit} ${s.materialName} moved to ${this.store.siteName(to)}` });
    this.selected.set(null);
    this.remarks.set('');
  }
}
