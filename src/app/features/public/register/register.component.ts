import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page" style="max-width: 720px;">
      <div class="card">
        <span class="page-eyebrow">Create Account</span>
        <h1 class="page-title" style="font-size: 24px;">Register on RoadRescue Chennai</h1>
        <p class="page-subtitle mb-2">Choose whether you are registering as a Motorist (Customer) or Service Provider.</p>

        <div class="flex-row mb-2">
          <button
            type="button"
            class="btn btn-sm"
            [class.btn-primary]="accountType() === 'CUSTOMER'"
            [class.btn-outline]="accountType() !== 'CUSTOMER'"
            (click)="accountType.set('CUSTOMER')"
          >
            Customer Registration
          </button>
          <button
            type="button"
            class="btn btn-sm"
            [class.btn-primary]="accountType() === 'PROVIDER'"
            [class.btn-outline]="accountType() !== 'PROVIDER'"
            (click)="accountType.set('PROVIDER')"
          >
            Service Provider Registration
          </button>
        </div>

        @if (errorMsg()) {
          <div class="alert alert-error">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="submit()" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="regName">Full Name</label>
            <input id="regName" name="name" class="form-control" [(ngModel)]="name" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="regPhone">Phone Number</label>
            <input id="regPhone" name="phone" class="form-control" [(ngModel)]="phone" required />
          </div>

          @if (accountType() === 'PROVIDER') {
            <div class="form-group">
              <label class="form-label" for="bizName">Business / Workshop Name</label>
              <input id="bizName" name="businessName" class="form-control" [(ngModel)]="businessName" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="corridor">Chennai Area / Corridor</label>
              <input
                id="corridor"
                name="corridor"
                class="form-control"
                [(ngModel)]="corridor"
                placeholder="e.g. Guindy / OMR / Tambaram"
                required
              />
            </div>

            <div class="form-group full">
              <label class="form-label" for="address">Workshop Address</label>
              <input id="address" name="address" class="form-control" [(ngModel)]="address" required />
            </div>
          }

          <div class="form-group">
            <label class="form-label" for="regEmail">Email</label>
            <input id="regEmail" name="email" type="email" class="form-control" [(ngModel)]="email" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="regPass">Password</label>
            <input id="regPass" name="password" type="password" class="form-control" [(ngModel)]="password" required />
          </div>

          <div class="form-group full">
            <button type="submit" class="btn btn-secondary" [disabled]="isSubmitting()">
              {{ accountType() === 'CUSTOMER' ? 'Register as Customer' : 'Register as Service Provider' }}
            </button>
          </div>
        </form>

        <p class="muted mt-2">
          Already registered?
          <a routerLink="/login" style="color: var(--secondary); font-weight: 700;">Sign in</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);

  readonly accountType = signal<'CUSTOMER' | 'PROVIDER'>('CUSTOMER');
  readonly errorMsg = signal('');
  readonly isSubmitting = signal(false);

  name = '';
  phone = '';
  email = '';
  password = '';
  businessName = '';
  corridor = '';
  address = '';

  submit(): void {
    this.errorMsg.set('');
    this.isSubmitting.set(true);
    if (!this.name.trim() || !this.email.trim() || !this.phone.trim() || !this.password.trim()) {
      this.errorMsg.set('Please complete all required fields.');
      this.isSubmitting.set(false);
      return;
    }

    if (this.accountType() === 'CUSTOMER') {
      const res = this.auth.registerCustomer({
        name: this.name,
        email: this.email,
        phone: this.phone,
        password: this.password,
      });
      if (!res.ok) this.errorMsg.set(res.message);
      this.isSubmitting.set(false);
      return;
    }

    if (!this.businessName.trim() || !this.address.trim()) {
      this.errorMsg.set('Please provide your business name and Chennai address.');
      this.isSubmitting.set(false);
      return;
    }

    const res = this.auth.registerProvider({
      ownerName: this.name,
      businessName: this.businessName,
      email: this.email,
      phone: this.phone,
      corridor: this.corridor,
      address: this.address,
      password: this.password,
    });
    if (!res.ok) this.errorMsg.set(res.message);
    this.isSubmitting.set(false);
  }
}
