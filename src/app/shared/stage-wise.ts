import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TableSearch, withQ } from './table-search';
import { Store } from '../core/store';
import { STAGES, Stage } from '../core/models';

/** Slide 15: stage-wise consumption. Each stage has its own "Area Covered"; planned vs actual has remarks. */
@Component({
  selector: 'app-stage-wise',
  imports: [FormsModule, InputText, Select, TableModule, TableSearch],
  template: `
    <div class="mb-4 w-72"><p-select class="w-full" [options]="store.mySites()" optionLabel="name" optionValue="id" [(ngModel)]="siteId" /></div>

    <section class="card">
      <h2 class="card-title">Material used in each stage</h2>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt1" /></div>
      <p-table [showGridlines]="true" #dt1 [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr>
            <th>Material</th>
            <th>Received Qty</th>
            @for (s of stages; track s) {
              <th class="text-center">{{ s }}</th>
              <th class="text-center">Area Covered</th>
            }
            <th class="text-center">Total used</th><th class="text-center">Available</th>
          </tr>
        </ng-template>
        <ng-template #body let-r>
          <tr>
            <td class="font-semibold">{{ r.name }} ({{ r.unit }})</td>
            <td class="!bg-green-50 font-bold text-ok">{{ r.received }}</td>
            @for (c of r.cells; track c.stage) {
              <td class="text-center">{{ c.qty }}</td>
              <td class="!bg-area-bg text-center font-bold">{{ c.area }}</td>
            }
            <td class="text-center">{{ r.total }}</td>
            <td class="text-center font-bold" [class]="r.low ? 'text-bad' : ''">{{ r.available }}</td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
      </p-table>
    </section>

    <section class="card mt-6">
      <h2 class="card-title">Steel: planned vs actual, area covered and remarks</h2>
      <div class="mb-3 flex justify-end"><app-table-search [table]="dt2" /></div>
      <p-table [showGridlines]="true" #dt2 [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [rowTrackBy]="trackStage" [value]="steelRows()" size="small" [scrollable]="true">
        <ng-template #header>
          <tr><th>Stage</th><th>Area Covered</th><th>Planned</th><th>Used</th><th>Result</th><th class="min-w-56">Remarks</th></tr>
        </ng-template>
        <ng-template #body let-r>
          <tr>
            <td class="font-semibold">{{ r.stage }}</td>
            <td class="!bg-area-bg font-bold">{{ r.area }}</td>
            <td>{{ r.planned }} KG</td>
            <td>{{ r.used }} KG</td>
            <td>
              @if (r.used > r.planned) { <span class="font-bold text-bad">Excess {{ r.used - r.planned }} KG</span> }
              @else if (r.stage === lastStage) { <span class="font-bold text-amber-600">In progress</span> }
              @else { <span class="font-bold text-ok">Within plan</span> }
            </td>
            <td><input pInputText class="w-full" placeholder="Add remarks" [ngModel]="remark(r.stage)" (ngModelChange)="setRemark(r.stage, $event)" /></td>
          </tr>
        </ng-template>
        <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        <ng-template #footer>
          <tr class="font-bold"><td>Total</td><td>{{ steelTotals().area }}</td><td>{{ steelTotals().planned }} KG</td><td>{{ steelTotals().used }} KG</td><td></td><td></td></tr>
        </ng-template>
      </p-table>
    </section>
  `
})
export class StageWise {
  protected store = inject(Store);
  protected stages = STAGES;
  protected lastStage: Stage = 'Ground Floor';
  protected siteId = signal(this.store.mySites()[0].id);
  private f = (n: number) => n.toLocaleString('en-US');

  protected rows = computed(() => withQ(this.store.materials().filter(m => this.store.received(this.siteId(), m.id) > 0).map(m => ({
    name: m.name, unit: m.baseUnit,
    received: this.f(this.store.received(this.siteId(), m.id)),
    cells: STAGES.map(s => { const u = this.store.stageUsage(this.siteId(), m.id, s); return { stage: s, qty: this.f(u.qty), area: this.f(u.area) }; }),
    total: this.f(this.store.consumed(this.siteId(), m.id)),
    available: this.f(this.store.available(this.siteId(), m.id)),
    low: this.store.isLow(this.siteId(), m.id)
  })), r => [r.name, r.unit, r.received, ...r.cells.flatMap(c => [c.stage, c.qty, c.area]), r.total, r.available]));

  private steelBase = computed(() => STAGES.map(s => {
    const u = this.store.stageUsage(this.siteId(), 'steel', s);
    return { stage: s, area: this.f(u.area), areaNum: u.area, planned: this.store.plans()[s] ?? 0, used: u.qty };
  }));
  protected steelRows = computed(() => withQ(this.steelBase(), r => [
    r.stage, r.area, r.planned + ' KG', r.used + ' KG',
    r.used > r.planned ? 'Excess ' + (r.used - r.planned) + ' KG' : r.stage === this.lastStage ? 'In progress' : 'Within plan',
    this.remark(r.stage)
  ]));
  protected trackStage = (_: number, r: { stage: string }) => r.stage;
  protected steelTotals = computed(() => {
    const r = this.steelBase();
    return { area: this.f(r.reduce((a, x) => a + x.areaNum, 0)), planned: r.reduce((a, x) => a + x.planned, 0), used: r.reduce((a, x) => a + x.used, 0) };
  });

  protected remark = (stage: string) => this.store.remarks()[stage] ?? '';
  protected setRemark(stage: string, text: string) {
    this.store.remarks.update(m => ({ ...m, [stage]: text }));
  }
}
