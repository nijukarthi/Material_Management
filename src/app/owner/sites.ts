import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TableSearch, dateQ, withQ } from '../shared/table-search';
import { SiteStatus } from '../core/models';
import { Store } from '../core/store';
import { StatusTag } from '../shared/status-tag';

/** Slide 8: owner creates a construction site */
@Component({
  selector: 'app-sites',
  imports: [DatePipe, FormsModule, Button, DatePicker, InputText, Select, TableModule, TableSearch, StatusTag],
  template: `
    <div class="grid gap-6 xl:grid-cols-2">
      <form class="card grid gap-4" (ngSubmit)="create()">
        <h2 class="card-title">New site</h2>
        <div><label class="lbl" for="name">Site name</label>
          <input pInputText id="name" name="name" class="w-full" [(ngModel)]="name" required /></div>
        <div><label class="lbl" for="loc">Site location</label>
          <input pInputText id="loc" name="loc" class="w-full" [(ngModel)]="location" required /></div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="lbl">Site manager</label>
            <p-select name="mgr" class="w-full" [options]="managers" [(ngModel)]="manager" placeholder="Select manager" appendTo="body" /></div>
          <div><label class="lbl">Project start date</label>
            <p-datepicker name="start" class="w-full" [(ngModel)]="startDate" dateFormat="dd-M-yy" appendTo="body" /></div>
        </div>
        <div><label class="lbl">Project status</label>
          <p-select name="status" class="w-full sm:w-1/2" [options]="statuses" [(ngModel)]="status" appendTo="body" /></div>
        <p-button type="submit" label="Create Site" size="large" [disabled]="!valid()" styleClass="w-full sm:w-64" />
      </form>

      <section class="card">
        <h2 class="card-title">All sites</h2>
        <div class="mb-3 flex justify-end"><app-table-search [table]="dt" /></div>
        <p-table [showGridlines]="true" #dt [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5, 10, 25, 50]" [globalFilterFields]="['_q']" [value]="rows()" size="small" [scrollable]="true">
          <ng-template #header><tr><th>Site</th><th>Location</th><th>Manager</th><th>Start</th><th>Status</th></tr></ng-template>
          <ng-template #body let-s>
            <tr><td class="font-semibold">{{ s.name }}</td><td>{{ s.location }}</td><td>{{ s.manager }}</td>
              <td>{{ s.startDate | date: 'dd-MMM-yyyy' }}</td><td><app-status-tag [value]="s.status" /></td></tr>
          </ng-template>
          <ng-template #emptymessage><tr><td colspan="99">No records found</td></tr></ng-template>
        </p-table>
      </section>
    </div>
  `
})
export class Sites {
  protected store = inject(Store);
  private toast = inject(MessageService);

  protected rows = computed(() => withQ(this.store.sites(), s => [s.name, s.location, s.manager, dateQ(s.startDate), s.status]));
  protected managers = ['Ravi Kumar', 'Anil Sharma', 'Prakash N', 'Imran Khan'];
  protected statuses: SiteStatus[] = ['Planning', 'Active', 'On hold', 'Completed'];
  protected name = signal('');
  protected location = signal('');
  protected manager = signal<string | null>(null);
  protected startDate = signal<Date | null>(new Date());
  protected status = signal<SiteStatus>('Active');
  protected valid = computed(() => !!this.name().trim() && !!this.location().trim() && !!this.manager() && !!this.startDate());

  protected create() {
    if (!this.valid()) return;
    this.store.createSite({
      name: this.name().trim(), location: this.location().trim(), manager: this.manager()!,
      startDate: this.startDate()!, status: this.status()
    });
    this.toast.add({ severity: 'success', summary: 'Site created', detail: this.name() });
    this.name.set(''); this.location.set(''); this.manager.set(null);
  }
}
