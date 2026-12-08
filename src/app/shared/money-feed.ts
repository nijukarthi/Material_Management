import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { MoneyEntry } from '../core/models';
import { Store } from '../core/store';

const STEP = 8;

/** Money updates in plain sentences, newest first, grouped by day */
@Component({
  selector: 'app-money-feed',
  imports: [RouterLink, Button],
  template: `
    <div class="mb-3 flex flex-wrap gap-2">
      <p-button label="Everything" size="small" [outlined]="moneyOnly()" (onClick)="show(false)" />
      <p-button label="Only budget changes" size="small" [outlined]="!moneyOnly()" (onClick)="show(true)" />
    </div>

    @for (day of days(); track day.label) {
      <h3 class="mb-1 mt-3 text-xs font-bold uppercase text-slate-500">{{ day.label }}</h3>
      <ul class="divide-y divide-slate-100">
        @for (u of day.items; track u.id) {
          <li class="flex items-start gap-3 py-2">
            <i class="pi mt-1" [class]="u.icon"></i>
            <div class="min-w-0 flex-1">
              <div class="text-sm">{{ u.text }}</div>
              <div class="text-xs text-slate-500">
                {{ u.time }}
                @if (showSite()) { | <a class="underline" [routerLink]="['/owner/finance', u.siteId]">{{ store.siteName(u.siteId) }}</a> }
                @if (u.note) { | Note: {{ u.note }} }
              </div>
            </div>
            <div class="shrink-0 text-right">
              @if (u.impact > 0) { <div class="text-sm font-bold text-bad">{{ store.money(u.impact) }} taken from budget</div> }
              @else if (u.impact < 0) { <div class="text-sm font-bold text-ok">{{ store.money(-u.impact) }} returned to budget</div> }
              @else { <div class="text-sm text-slate-500">No budget change</div> }
              <div class="text-xs" [class]="u.balance < 0 ? 'font-bold text-bad' : 'text-slate-500'">
                {{ u.balance < 0 ? 'Over budget by ' + store.money(-u.balance) : 'Budget left ' + store.money(u.balance) }}
              </div>
            </div>
          </li>
        }
      </ul>
    } @empty {
      <p class="text-sm text-slate-500">No updates yet.</p>
    }

    @if (filtered().length > limit()) {
      <p-button label="Show older updates" [text]="true" size="small" styleClass="mt-2" (onClick)="more()" />
    }
  `
})
export class MoneyFeed {
  protected store = inject(Store);
  readonly entries = input.required<MoneyEntry[]>();
  readonly showSite = input(false);

  protected moneyOnly = signal(false);
  protected limit = signal(STEP);
  protected filtered = computed(() => this.entries()
    .filter(t => !this.moneyOnly() || t.impact !== 0)
    .sort((a, b) => b.at.getTime() - a.at.getTime() || b.id - a.id));

  protected days = computed(() => {
    const days: { label: string; items: (MoneyEntry & { icon: string; text: string; time: string; note: string })[] }[] = [];
    for (const t of this.filtered().slice(0, this.limit())) {
      const label = this.dayLabel(t.at);
      if (days.at(-1)?.label !== label) days.push({ label, items: [] });
      days.at(-1)!.items.push({ ...t, ...this.describe(t), time: t.at.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) });
    }
    return days;
  });

  protected show(moneyOnly: boolean) { this.moneyOnly.set(moneyOnly); this.limit.set(STEP); }
  protected more() { this.limit.update(n => n + STEP); }

  private dayLabel(d: Date) {
    const today = new Date();
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  /** One entry as a sentence: who did what, how much, worth how much */
  private describe(t: MoneyEntry) {
    const what = `${this.store.show(t.materialId, t.qty)} of ${this.store.materialName(t.materialId)}`;
    const worth = `worth ${this.store.money(t.value)}`;
    const request = this.store.requests().find(r => r.id === t.ref);
    const note = t.remarks ?? '';
    switch (t.type) {
      case 'Requested':
        return { icon: 'pi-send text-brand', text: `${t.by} asked for ${what}, ${worth} (${t.ref}).`, note: request?.reason ?? note };
      case 'Approved':
        return t.by === 'System'
          ? { icon: 'pi-check-circle text-ok', text: `${t.ref} was approved automatically because it was within budget: ${what}, ${worth}.`, note: '' }
          : { icon: 'pi-check-circle text-ok', text: `${t.by} approved ${t.ref}: ${what}, ${worth}.`, note };
      case 'Rejected':
        // a rejected entry carries the quantity box of the review screen, so describe the request itself
        return { icon: 'pi-times-circle text-bad', text: `${t.by} rejected ${t.ref} for ${this.store.materialName(t.materialId)}.`, note };
      case 'Received':
        return {
          icon: 'pi-truck text-navy',
          text: `${t.by} received ${what}, ${worth}${request ? ` against ${t.ref}` : ' without a request'}.`,
          note: note && `Supplier ${note}`
        };
      case 'Consumed':
        return { icon: 'pi-wrench text-slate-500', text: `${t.by} used ${what}, ${worth}, in ${t.stage} work.`, note };
      case 'Transfer in':
        return { icon: 'pi-arrow-down-left text-ok', text: `${what}, ${worth}, was transferred in.`, note };
      default:
        return { icon: 'pi-arrow-up-right text-bad', text: `${what}, ${worth}, was transferred out.`, note };
    }
  }
}
