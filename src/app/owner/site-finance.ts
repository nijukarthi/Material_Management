import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { MoneyEntry, STAGES } from '../core/models';
import { Store } from '../core/store';
import { Kpi } from '../shared/kpi';
import { MoneyFeed } from '../shared/money-feed';
import { StatusTag } from '../shared/status-tag';
import { ColFilter, TableSearch, dateQ, numQ, withQ } from '../shared/table-search';

/** Everything that happened at one site, down to each entry and rupee */
@Component({
  selector: 'app-site-finance',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, Button, InputNumber, Select, TableModule, Kpi, MoneyFeed, StatusTag, ColFilter, TableSearch],
  template: `
    <p-button label="Back" icon="pi pi-arrow-left" severity="secondary" [outlined]="true" size="small" styleClass="mb-4" routerLink="/owner/finance" />

    @if (site(); as s) {
      <p class="mb-3 text-lg font-bold text-navy">{{ s.name }} <span class="text-sm font-normal text-slate-500">{{ s.location }} | Site manager: {{ s.manager }}</span></p>

      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <app-kpi label="Budget" [value]="store.money(s.budget)" />
        <app-kpi label="Used (approved and delivered)" [value]="store.money(store.spent(s.id))" />
        <app-kpi label="Budget left" [value]="store.money(store.remaining(s.id))" [tone]="store.remaining(s.id) < 0 ? 'text-bad' : 'text-ok'" />
        <app-kpi label="Waiting for your approval" [value]="store.money(store.pendingValue(s.id))" tone="text-brand" />
        <app-kpi label="Value received on site" [value]="store.money(totals().received)" />
        <app-kpi label="Value consumed in work" [value]="store.money(totals().used)" />
        <app-kpi label="Value of stock on site" [value]="store.money(totals().stock)" />
        <app-kpi label="Auto-approved (within budget)" [value]="store.money(totals().auto)" />
      </div>

      <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_2fr]">
        <section class="card self-start">
          <h2 class="card-title">Where the budget went</h2>
          <p class="mb-3 text-sm" [class]="store.remaining(s.id) < 0 ? 'font-bold text-bad' : ''">{{ headline() }}</p>
          <dl class="text-sm">
            <div class="flex justify-between border-b border-slate-200 py-2 font-bold"><dt>Budget</dt><dd>{{ store.money(s.budget) }}</dd></div>
            @for (line of breakdown(); track line.label) {
              <div class="flex justify-between gap-3 border-b border-slate-100 py-2">
                <dt>{{ line.label }}<span class="block text-xs text-slate-500">{{ line.help }}</span></dt>
                <dd class="whitespace-nowrap" [class]="line.amount < 0 ? 'text-ok' : ''">{{ line.amount < 0 ? '+ ' : '- ' }}{{ store.money(line.amount < 0 ? -line.amount : line.amount) }}</dd>
              </div>
            }
            <div class="flex justify-between py-2 text-base font-bold" [class]="store.remaining(s.id) < 0 ? 'text-bad' : 'text-ok'">
              <dt>Budget left</dt><dd>{{ store.money(store.remaining(s.id)) }}</dd>
            </div>
          </dl>
        </section>
        <section class="card">
          <h2 class="card-title">What happened at this site</h2>
          <app-money-feed [entries]="trail()" />
        </section>
      </div>

      <section class="card mt-6 flex flex-wrap items-end gap-4">
        <div><label class="lbl" for="budget">Budget (₹)</label>
          <p-inputnumber inputId="budget" [(ngModel)]="budget" [min]="0" locale="en-IN" /></div>
        <div class="w-56"><label class="lbl">Site manager</label>
          <p-select class="w-full" [options]="store.managers" [(ngModel)]="manager" appendTo="body" /></div>
        <p-button label="Save changes" icon="pi pi-save" [disabled]="!changed()" (onClick)="save()" />
      </section>

      <section class="card mt-6">
        <h2 class="card-title">Material-wise money</h2>
        <div class="mb-3 flex justify-end"><app-table-search [table]="dt1" /></div>
        <p-table [showGridlines]="true" #dt1 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="materialRows()" size="small" [scrollable]="true">
          <ng-template #header>
            <tr><th>Material</th><th>Budget used</th><th>Received qty</th><th>Received value</th><th>Consumed qty</th><th>Consumed value</th><th>In stock</th><th>Stock value</th></tr>
            <tr>
              <th><app-col-filter [table]="dt1" field="name" /></th><th><app-col-filter [table]="dt1" field="spent" /></th>
              <th><app-col-filter [table]="dt1" field="receivedQty" /></th><th><app-col-filter [table]="dt1" field="received" /></th>
              <th><app-col-filter [table]="dt1" field="usedQty" /></th><th><app-col-filter [table]="dt1" field="used" /></th>
              <th><app-col-filter [table]="dt1" field="stockQty" /></th><th><app-col-filter [table]="dt1" field="stock" /></th>
            </tr>
          </ng-template>
          <ng-template #body let-m>
            <tr>
              <td class="font-semibold">{{ m.name }}</td>
              <td class="text-right font-bold">{{ store.money(m.spent) }}</td>
              <td class="text-right">{{ store.show(m.id, m.receivedQty) }}</td><td class="text-right">{{ store.money(m.received) }}</td>
              <td class="text-right">{{ store.show(m.id, m.usedQty) }}</td><td class="text-right">{{ store.money(m.used) }}</td>
              <td class="text-right">{{ store.show(m.id, m.stockQty) }}</td><td class="text-right">{{ store.money(m.stock) }}</td>
            </tr>
          </ng-template>
          <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        </p-table>
      </section>

      <section class="card mt-6">
        <h2 class="card-title">Stage-wise cost of material consumed</h2>
        <div class="mb-3 flex justify-end"><app-table-search [table]="dt2" /></div>
        <p-table [showGridlines]="true" #dt2 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="stageRows()" size="small" [scrollable]="true">
          <ng-template #header>
            <tr><th>Stage</th><th>Material</th><th>Quantity</th><th>Area (Sq Ft)</th><th>Cost</th><th>Cost per Sq Ft</th></tr>
            <tr>
              <th><app-col-filter [table]="dt2" field="stage" /></th><th><app-col-filter [table]="dt2" field="material" /></th>
              <th><app-col-filter [table]="dt2" field="qty" /></th><th><app-col-filter [table]="dt2" field="area" /></th>
              <th><app-col-filter [table]="dt2" field="cost" /></th><th><app-col-filter [table]="dt2" field="perSqFt" /></th>
            </tr>
          </ng-template>
          <ng-template #body let-r>
            <tr>
              <td class="font-semibold">{{ r.stage }}</td><td>{{ store.materialName(r.materialId) }}</td>
              <td class="text-right">{{ store.show(r.materialId, r.qty) }}</td><td class="text-right">{{ r.area | number }}</td>
              <td class="text-right font-bold">{{ store.money(r.cost) }}</td><td class="text-right">{{ store.money(r.perSqFt) }}</td>
            </tr>
          </ng-template>
          <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        </p-table>
      </section>

      <section class="card mt-6">
        <h2 class="card-title">Full register: every entry (newest first)</h2>
        <p class="mb-3 text-xs text-slate-500">"Budget effect" is what the entry added to or returned from the budget used. A delivery against an approved request shows ₹0 because the approval already counted it.</p>
        <div class="mb-3 flex justify-end"><app-table-search [table]="dt3" /></div>
        <p-table [showGridlines]="true" #dt3 [paginator]="true" [showCurrentPageReport]="true" currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="entries()" size="small" [scrollable]="true">
          <ng-template #header>
            <tr><th>Date and time</th><th>Entry</th><th>Reference / stage</th><th>Material</th><th>Quantity</th><th>Rate</th><th>Value</th><th>Budget effect</th><th>Budget left</th><th>By</th><th>Remarks / supplier</th></tr>
            <tr>
              <th><app-col-filter [table]="dt3" field="date" /></th><th><app-col-filter [table]="dt3" field="type" /></th>
              <th><app-col-filter [table]="dt3" field="ref" /></th><th><app-col-filter [table]="dt3" field="material" /></th>
              <th><app-col-filter [table]="dt3" field="qty" /></th><th><app-col-filter [table]="dt3" field="rate" /></th>
              <th><app-col-filter [table]="dt3" field="value" /></th><th><app-col-filter [table]="dt3" field="impact" /></th>
              <th><app-col-filter [table]="dt3" field="balance" /></th><th><app-col-filter [table]="dt3" field="by" /></th>
              <th><app-col-filter [table]="dt3" field="remarks" /></th>
            </tr>
          </ng-template>
          <ng-template #body let-t>
            <tr>
              <td>{{ t.at | date: 'dd-MMM-yyyy HH:mm' }}</td><td><app-status-tag [value]="t.type" /></td><td>{{ t.ref }}</td>
              <td>{{ store.materialName(t.materialId) }}</td><td class="text-right">{{ store.show(t.materialId, t.qty) }}</td>
              <td class="text-right">{{ store.money(t.rate) }}</td><td class="text-right">{{ store.money(t.value) }}</td>
              <td class="text-right font-bold" [class]="t.impact > 0 ? 'text-bad' : t.impact < 0 ? 'text-ok' : ''">{{ store.money(t.impact) }}</td>
              <td class="text-right" [class]="t.balance < 0 ? 'font-bold text-bad' : ''">{{ store.money(t.balance) }}</td>
              <td>{{ t.by }}</td><td>{{ t.remarks }}</td>
            </tr>
          </ng-template>
          <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        </p-table>
      </section>
    } @else {
      <p>Site not found.</p>
    }
  `
})
export class SiteFinance {
  protected store = inject(Store);
  private toast = inject(MessageService);

  id = input.required<string>(); // bound from the :id route param
  protected site = computed(() => this.store.site(this.id()));
  protected budget = signal(0);
  protected manager = signal('');
  protected changed = computed(() => {
    const s = this.site();
    return !!s && this.budget() > 0 && !!this.manager() && (this.budget() !== s.budget || this.manager() !== s.manager);
  });

  protected trail = computed(() => this.store.moneyTrail().get(this.id()) ?? []);

  protected headline = computed(() => {
    const budget = this.store.budget(this.id()), left = this.store.remaining(this.id());
    if (left < 0) return `This site is over budget by ${this.store.money(-left)}.`;
    const percent = budget ? Math.round((this.store.spent(this.id()) / budget) * 100) : 0;
    return `${percent}% of the budget is used. ${this.store.money(left)} is still free to spend.`;
  });

  /** The lines add up to the budget used */
  protected breakdown = computed(() => {
    const sum = (match: (t: MoneyEntry) => boolean) => this.trail().filter(match).reduce((a, t) => a + t.impact, 0);
    const direct = (t: MoneyEntry) => t.type === 'Received' && t.ref === 'Delivery';
    return [
      { label: 'Approved requests', help: 'Material approved automatically or by you', amount: sum(t => t.type === 'Approved') },
      { label: 'Deliveries without a request', help: 'Received directly at site', amount: sum(direct) },
      { label: 'Extra delivered', help: 'More than the approved quantity', amount: sum(t => t.type === 'Received' && !direct(t)) },
      { label: 'Transfers between sites', help: 'Material moved in minus moved out', amount: sum(t => t.type === 'Transfer in' || t.type === 'Transfer out') }
    ];
  });

  protected materialRows = computed(() => {
    const rows = this.store.materials().map(m => {
      const mine = this.trail().filter(t => t.materialId === m.id);
      const sum = (types: string[], pick: (t: (typeof mine)[number]) => number) =>
        mine.filter(t => types.includes(t.type)).reduce((a, t) => a + pick(t), 0);
      const stockQty = this.store.available(this.id(), m.id);
      return {
        id: m.id, name: m.name, spent: mine.reduce((a, t) => a + t.impact, 0),
        receivedQty: sum(['Received', 'Transfer in'], t => t.qty), received: sum(['Received', 'Transfer in'], t => t.value),
        usedQty: sum(['Consumed'], t => t.qty), used: sum(['Consumed'], t => t.value),
        stockQty, stock: stockQty * m.rate
      };
    }).filter(r => r.spent || r.receivedQty || r.stockQty);
    return withQ(rows, r => ({
      name: r.name, spent: this.store.money(r.spent),
      receivedQty: this.store.show(r.id, r.receivedQty), received: this.store.money(r.received),
      usedQty: this.store.show(r.id, r.usedQty), used: this.store.money(r.used),
      stockQty: this.store.show(r.id, r.stockQty), stock: this.store.money(r.stock)
    }));
  });

  protected stageRows = computed(() => {
    const rows = STAGES.flatMap(stage => this.store.materials().map(m => {
      const mine = this.trail().filter(t => t.type === 'Consumed' && t.stage === stage && t.materialId === m.id);
      const area = mine.reduce((a, t) => a + (t.area ?? 0), 0);
      const cost = mine.reduce((a, t) => a + t.value, 0);
      return { stage, materialId: m.id, qty: mine.reduce((a, t) => a + t.qty, 0), area, cost, perSqFt: area ? cost / area : 0 };
    })).filter(r => r.qty > 0);
    return withQ(rows, r => ({
      stage: r.stage, material: this.store.materialName(r.materialId), qty: this.store.show(r.materialId, r.qty),
      area: numQ(r.area), cost: this.store.money(r.cost), perSqFt: this.store.money(r.perSqFt)
    }));
  });

  protected entries = computed(() => withQ([...this.trail()].reverse(), t => ({
    date: dateQ(t.at), type: t.type, ref: t.ref, material: this.store.materialName(t.materialId),
    qty: this.store.show(t.materialId, t.qty), rate: this.store.money(t.rate), value: this.store.money(t.value),
    impact: this.store.money(t.impact), balance: this.store.money(t.balance), by: t.by, remarks: t.remarks
  })));

  protected totals = computed(() => {
    const sum = (key: 'received' | 'used' | 'stock') => this.materialRows().reduce((a, r) => a + r[key], 0);
    const auto = this.store.requests().filter(r => r.siteId === this.id() && r.autoApproved)
      .reduce((a, r) => a + (r.approvedQty ?? 0) * r.rate, 0);
    return { received: sum('received'), used: sum('used'), stock: sum('stock'), auto };
  });

  constructor() {
    // load the editable fields when the page opens on a site
    effect(() => {
      const id = this.id();
      untracked(() => {
        const s = this.store.site(id);
        this.budget.set(s?.budget ?? 0);
        this.manager.set(s?.manager ?? '');
      });
    });
  }

  protected save() {
    this.store.updateSite(this.id(), { budget: this.budget(), manager: this.manager() });
    this.toast.add({ severity: 'success', summary: 'Site updated', detail: this.site()?.name });
  }
}
