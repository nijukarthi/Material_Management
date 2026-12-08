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

/** From/to calendar value: nothing picked, only a start day, or both ends */
export type DateRange = (Date | null)[] | null;

/** Whole days, both ends included; a single picked day means just that day */
export const inRange = (d: Date, range: DateRange) => {
  const [from, to] = range ?? [];
  if (!from) return true;
  const start = new Date(from).setHours(0, 0, 0, 0);
  const end = new Date(to ?? from).setHours(23, 59, 59, 999);
  return d.getTime() >= start && d.getTime() <= end;
};

/** Search box under a column heading; filters the table on that column's text (`_f.<field>`) */
@Component({
  selector: 'app-col-filter',
  imports: [InputText],
  template: `
    <input pInputText pSize="small" type="search" class="w-full min-w-24 font-normal" placeholder="Search"
      [attr.aria-label]="'Search column ' + field()" (input)="search($event)" />
  `
})
export class ColFilter {
  readonly table = input.required<Table>();
  readonly field = input.required<string>();

  protected search(e: Event) {
    this.table().filter((e.target as HTMLInputElement).value, '_f.' + this.field(), 'contains');
  }
}

/** Adds the searchable text of a row: one entry per column (`_f`) and all of them together (`_q`) */
export const withQ = <T extends object>(rows: T[], fields: (r: T) => Record<string, unknown>) =>
  rows.map(r => {
    const _f = Object.fromEntries(Object.entries(fields(r)).map(([k, v]) => [k, String(v ?? '')]));
    return { ...r, _f, _q: Object.values(_f).join(' ') };
  });

/** Numbers are searchable with and without thousands separators (1,200 and 1200) */
export const numQ = (n: number) => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${n}`;

/** Dates are searchable as shown on screen (03-Dec-2026) and as "03 Dec 2026", plus time */
export const dateQ = (d?: Date | null) => {
  if (!d) return '';
  const p = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return `${p} ${p.replace(/ /g, '-')} ${d.toTimeString().slice(0, 5)}`;
};
