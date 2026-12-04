import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { STAGES, Stage } from '../core/models';
import { Store } from '../core/store';

/** Slide 14: the most important screen. Site, stage, material, used quantity, area covered, Save. */
@Component({
  selector: 'app-usage',
  imports: [FormsModule, Button, InputNumber, Message, Select],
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

  protected save() {
    const r = this.store.recordUsage({ siteId: this.siteId(), materialId: this.materialId(), stage: this.stage(), qty: this.qty(), area: this.area() });
    this.toast.add({ severity: r.ok ? 'success' : 'error', summary: r.ok ? 'Saved' : 'Not saved', detail: r.message });
    if (r.ok) this.qty.set(0);
  }
}
