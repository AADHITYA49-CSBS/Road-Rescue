import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/app.models';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NgOptimizedImage],
  template: `
    <div class="container page">
      <div class="auth-grid">
        <div class="card auth-banner">
          <img ngOptimizedImage src="assets/auth-roadside.jpg" alt="Roadside assistance along East Coast Road Chennai" class="auth-img" width="1200" height="260" priority />
          <div class="mt-2">
            <span class="page-eyebrow">{{ isAdminLogin ? 'Admin Portal' : 'Chennai Portal Access' }}</span>
            <h2 class="card-title" style="font-size: 22px;">
              {{ isAdminLogin ? 'Administrator Sign In' : 'Sign in to RoadRescue Chennai' }}
            </h2>
            <p class="muted">
              {{
                isAdminLogin
                  ? 'Manage customer accounts, provider approvals, service categories, and listings.'
                  : 'Access your Customer vehicle & assistance dashboard or your Service Provider portal.'
              }}
            </p>
          </div>
        </div>

        <div class="card">
          <h1 class="page-title" style="font-size: 24px;">
            {{ isAdminLogin ? 'Admin Login' : 'Account Login' }}
          </h1>
          <p class="page-subtitle mb-2">
            Sample-data mode: use any demo email below or register a new account.
          </p>

          @if (errorMsg()) {
            <div class="alert alert-error">{{ errorMsg() }}</div>
          }

          <form (ngSubmit)="submit()" class="form-grid">
            <div class="form-group full">
              <label class="form-label" for="loginEmail">Email Address</label>
              <input
                id="loginEmail"
                name="email"
                type="email"
                class="form-control"
                [(ngModel)]="email"
                placeholder="name@roadrescue.in"
                required
              />
            </div>

            <div class="form-group full">
              <label class="form-label" for="loginPassword">Password</label>
              <input
                id="loginPassword"
                name="password"
                type="password"
                class="form-control"
                [(ngModel)]="password"
                placeholder="Enter any demo passphrase"
                required
              />
            </div>

            <div class="form-group full">
              <button type="submit" class="btn btn-secondary" [disabled]="isSubmitting()">
                Sign In
              </button>
            </div>
          </form>

          <div class="demo-box mt-2">
            <div class="stat-label">Quick Demo Sign-In (Sample Data)</div>
            <div class="flex-row">
              @if (!isAdminLogin) {
                <button type="button" class="btn btn-outline btn-sm" (click)="demoLogin('CUSTOMER')">
                  Demo Customer
                </button>
                <button type="button" class="btn btn-outline btn-sm" (click)="demoLogin('PROVIDER')">
                  Demo Provider
                </button>
              }
              <button type="button" class="btn btn-soft btn-sm" (click)="demoLogin('ADMIN')">
                Demo Admin
              </button>
            </div>
          </div>

          @if (!isAdminLogin) {
            <p class="muted mt-2">
              New to RoadRescue Chennai?
              <a routerLink="/register" style="color: var(--secondary); font-weight: 700;">Register here</a>
            </p>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 24px;
        align-items: stretch;
      }
      .auth-img {
        width: 100%;
        height: 260px;
        object-fit: cover;
        border-radius: var(--radius-md);
      }
      .demo-box {
        padding: 14px;
        border-radius: var(--radius-lg);
        background: var(--surface-low);
        border: 1px solid var(--surface-highest);
      }
      @media (max-width: 820px) {
        .auth-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly isAdminLogin = Boolean(this.route.snapshot.data['adminOnly']);
  readonly errorMsg = signal('');
  readonly isSubmitting = signal(false);

  email = '';
  password = '';

  submit(): void {
    this.errorMsg.set('');
    this.isSubmitting.set(true);
    const result = this.auth.login(
      { email: this.email, password: this.password },
      this.isAdminLogin ? 'ADMIN' : undefined,
    );
    this.isSubmitting.set(false);
    if (!result.ok) {
      this.errorMsg.set(result.message);
    }
  }

  demoLogin(role: UserRole): void {
    this.auth.loginAsSampleRole(role);
  }
}
