import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Message } from 'primeng/message';
import { Store } from '../core/store';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Button, Card, InputText, Password, Message],
  template: `
    <div class="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <p-card class="w-full max-w-sm">
        <ng-template #header>
          <div class="rounded-t-xl bg-white px-6 pb-2 pt-6 text-center">
            <img src="logo.png" alt="Cloute Technologies Pvt Ltd" class="mx-auto h-16 w-auto" />
            <div class="mt-3 text-lg font-bold text-navy">SiteStock</div>
            <div class="text-xs text-slate-500">Material management portal</div>
          </div>
        </ng-template>
        <form (ngSubmit)="submit()" class="flex flex-col gap-4">
          <div><label class="lbl" for="user">Username</label>
            <input pInputText id="user" name="user" class="w-full" autocomplete="username" [(ngModel)]="username" required /></div>
          <div><label class="lbl" for="pass">Password</label>
            <p-password inputId="pass" name="pass" [(ngModel)]="password" [feedback]="false" [toggleMask]="true"
              styleClass="w-full" inputStyleClass="w-full" autocomplete="current-password" required /></div>
          @if (error()) { <p-message severity="error" [text]="error()" /> }
          <p-button type="submit" label="Login" icon="pi pi-sign-in" styleClass="w-full" />
          <div class="text-xs text-slate-500">
            Demo: owner / owner123 &nbsp;|&nbsp; manager / manager123
          </div>
        </form>
      </p-card>
    </div>
  `
})
export class Login {
  private store = inject(Store);
  private router = inject(Router);
  protected username = '';
  protected password = '';
  protected error = signal('');

  protected submit() {
    if (!this.store.login(this.username, this.password)) {
      this.error.set('Invalid username or password');
      return;
    }
    this.router.navigateByUrl(this.store.home());
  }
}
