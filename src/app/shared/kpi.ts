import { Component, input } from '@angular/core';

@Component({
  selector: 'app-kpi',
  template: `
    <div class="card !p-3">
      <div class="text-2xl font-bold" [class]="tone()">{{ value() }}</div>
      <div class="text-xs text-slate-500">{{ label() }}</div>
    </div>`
})
export class Kpi {
  label = input.required<string>();
  value = input.required<string | number>();
  tone = input('text-navy');
}
