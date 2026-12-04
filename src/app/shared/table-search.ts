import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Table } from 'primeng/table';

/** Search box that drives a p-table's global filter (give the table `[globalFilterFields]="['_q']"`) */
@Component({
  selector: 'app-table-search',
  imports: [FormsModule, IconField, InputIcon, InputText],
  template: `
    <p-iconfield class="block w-full sm:w-72">
      <p-inputicon class="pi pi-search" />
      <input pInputText class="w-full" placeholder="Search all fields" [ngModel]="text()" (ngModelChange)="search($event)" />
    </p-iconfield>
  `
})
export class TableSearch {
  readonly table = input.required<Table>();
  protected text = signal('');

  protected search(v: string) {
    this.text.set(v);
    this.table().filterGlobal(v, 'contains');
  }
}

/** Adds one searchable text field (`_q`) holding every value shown in the row */
export const withQ = <T extends object>(rows: T[], fields: (r: T) => unknown[]): (T & { _q: string })[] =>
  rows.map(r => ({ ...r, _q: fields(r).filter(v => v !== null && v !== undefined).join(' ') }));

/** Dates are searchable as shown on screen (03-Dec-2026) and as "03 Dec 2026", plus time */
export const dateQ = (d?: Date | null) => {
  if (!d) return '';
  const p = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return `${p} ${p.replace(/ /g, '-')} ${d.toTimeString().slice(0, 5)}`;
};
