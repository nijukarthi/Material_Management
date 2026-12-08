import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { Button } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Drawer } from 'primeng/drawer';
import { Store } from '../core/store';

interface NavItem { label: string; link: string; icon: string }

const OWNER_NAV: NavItem[] = [
  { label: 'Dashboard', link: '/owner/dashboard', icon: 'pi-home' },
  { label: 'Sites', link: '/owner/sites', icon: 'pi-building' },
  { label: 'Site Finance', link: '/owner/finance', icon: 'pi-indian-rupee' },
  { label: 'Materials', link: '/owner/materials', icon: 'pi-box' },
  { label: 'Requests', link: '/owner/requests', icon: 'pi-inbox' },
  { label: 'Stock', link: '/owner/stock', icon: 'pi-database' },
  { label: 'Stage-wise', link: '/owner/stage-wise', icon: 'pi-sitemap' },
  { label: 'Reports', link: '/owner/reports', icon: 'pi-chart-bar' },
  { label: 'Transfer', link: '/owner/transfer', icon: 'pi-arrow-right-arrow-left' },
  { label: 'History', link: '/owner/history', icon: 'pi-history' }
];

const MANAGER_NAV: NavItem[] = [
  { label: 'Home', link: '/site/home', icon: 'pi-home' },
  { label: 'Request Indent Quantity', link: '/site/request', icon: 'pi-send' },
  { label: 'Receive Material', link: '/site/receive', icon: 'pi-truck' },
  { label: 'Record Usage', link: '/site/usage', icon: 'pi-wrench' },
  { label: 'My Stock', link: '/site/stock', icon: 'pi-database' },
  { label: 'Stage-wise', link: '/site/stage-wise', icon: 'pi-sitemap' },
  { label: 'My Requests', link: '/site/requests', icon: 'pi-list' }
];

@Component({
  selector: 'app-shell',
  imports: [NgTemplateOutlet, RouterOutlet, RouterLink, RouterLinkActive, Button, ConfirmDialog, Drawer],
  providers: [ConfirmationService],
  template: `
    <div class="flex min-h-screen">
      <!-- Sidebar (desktop) -->
      <aside class="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto bg-navy text-white lg:flex">
        <ng-container [ngTemplateOutlet]="menu" />
      </aside>

      <!-- Sidebar (mobile) -->
      <p-drawer [(visible)]="drawer" styleClass="!bg-navy !text-white [&_.p-drawer-content]:flex [&_.p-drawer-content]:flex-col" [style]="{ width: '15rem' }">
        <ng-container [ngTemplateOutlet]="menu" />
      </p-drawer>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <p-button class="lg:hidden" icon="pi pi-bars" [text]="true" severity="secondary" (onClick)="drawer.set(true)" aria-label="Menu" />
          <h1 class="flex-1 truncate text-xl font-bold text-navy">{{ title() }}</h1>
          <span class="hidden text-sm text-slate-500 sm:inline">{{ store.user().name }}</span>
          <p-button label="Logout" icon="pi pi-sign-out" size="small" severity="secondary" [outlined]="true" (onClick)="logout()" />
        </header>
        <main class="flex-1 p-4 md:p-6">
          @if (store.mySites().length) { <router-outlet /> }
          @else { <p class="card">No construction site is assigned to you yet. Ask the owner to assign one.</p> }
        </main>
      </div>
    </div>

    <p-confirmdialog [style]="{ width: '22rem' }" />

    <ng-template #menu>
      <div class="px-5 pb-4 pt-5">
        <div class="text-xl font-bold text-brand">SiteStock</div>
        <div class="text-xs">{{ store.role() === 'owner' ? 'Owner / Admin' : 'Site Manager' }}</div>
      </div>
      <nav class="flex flex-col gap-1 px-3">
        @for (n of nav(); track n.link) {
          <a [routerLink]="n.link" routerLinkActive="!bg-brand !text-navy font-bold" (click)="drawer.set(false)"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white hover:bg-white/10">
            <i class="pi {{ n.icon }}"></i>{{ n.label }}
          </a>
        }
      </nav>
      <footer class="mt-auto px-4 pb-4 pt-6">
        <div class="rounded-lg bg-white p-2"><img src="logo.png" alt="Cloute Technologies Pvt Ltd" class="mx-auto h-9 w-auto" /></div>
        <div class="mt-2 text-center text-[11px] leading-tight text-slate-300">
          &copy; {{ year }} Cloute Technologies Pvt Ltd<br />All rights reserved
        </div>
      </footer>
    </ng-template>
  `
})
export class Shell {
  protected store = inject(Store);
  private router = inject(Router);
  private confirm = inject(ConfirmationService);

  protected drawer = signal(false);
  protected year = new Date().getFullYear();
  protected nav = computed(() => (this.store.role() === 'owner' ? OWNER_NAV : MANAGER_NAV));

  /** Page title comes from the route's data.title */
  protected title = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let r = this.router.routerState.snapshot.root;
        while (r.firstChild) r = r.firstChild;
        return (r.data['title'] as string) ?? '';
      })
    ),
    { initialValue: '' }
  );

  protected logout() {
    this.confirm.confirm({
      header: 'Confirm logout',
      message: 'Are you sure you want to log out?',
      icon: 'pi pi-sign-out',
      acceptButtonProps: { label: 'Logout' },
      rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
      defaultFocus: 'reject',
      accept: () => {
        this.store.logout();
        this.router.navigateByUrl('/login');
      }
    });
  }
}
