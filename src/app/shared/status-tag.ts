import { Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';

@Component({
  selector: 'app-status-tag',
  imports: [Tag],
  template: `<p-tag [value]="value()" [severity]="severity()" />`
})
export class StatusTag {
  value = input.required<string>();
  severity = computed<'success' | 'warn' | 'danger' | 'secondary'>(() => {
    const v = this.value();
    if (['Approved', 'Active', 'Received', 'Transfer in', 'OK'].includes(v)) return 'success';
    if (['Pending', 'Requested', 'Planning'].includes(v)) return 'warn';
    if (['Rejected', 'Low', 'Consumed', 'Transfer out'].includes(v)) return 'danger';
    return 'secondary';
  });
}
