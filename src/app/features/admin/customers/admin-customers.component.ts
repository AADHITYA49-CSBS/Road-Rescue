import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../../core/models/app.models';
import { AdminService } from '../../../core/services/admin.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Admin · Users</span>
          <h1 class="page-title">Manage Customers</h1>
          <p class="page-subtitle">View registered customer accounts and update account status.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="card mb-2">
        <label class="form-label" for="custSearch">Search Customers</label>
        <input
          id="custSearch"
          type="text"
          class="form-control mt-1"
          style="max-width: 380px;"
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
          placeholder="Search by name, email or phone..."
        />
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (c of filtered(); track c.id) {
              <tr>
                <td><strong>{{ c.name }}</strong></td>
                <td>{{ c.email }}</td>
                <td>{{ c.phone }}</td>
                <td><app-status-badge [status]="c.status" /></td>
                <td>
                  <button
                    type="button"
                    class="btn btn-sm"
                    [class.btn-danger]="c.status === 'ACTIVE'"
                    [class.btn-success]="c.status === 'SUSPENDED'"
                    (click)="pendingToggle.set(c)"
                  >
                    {{ c.status === 'ACTIVE' ? 'Suspend' : 'Activate' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <app-confirm-dialog
        [open]="pendingToggle() !== null"
        title="Update Customer Status"
        [message]="
          (pendingToggle()?.status === 'ACTIVE' ? 'Suspend ' : 'Activate ') + (pendingToggle()?.name || '') + '?'
        "
        confirmText="Confirm"
        [danger]="pendingToggle()?.status === 'ACTIVE'"
        (confirmed)="confirmToggle()"
        (cancelled)="pendingToggle.set(null)"
      />
    </div>
  `,
})
export class AdminCustomersComponent {
  private readonly admin = inject(AdminService);
  readonly query = signal('');
  readonly pendingToggle = signal<User | null>(null);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.admin.customers().filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q),
    );
  });

  confirmToggle(): void {
    const user = this.pendingToggle();
    if (user) {
      this.admin.setCustomerStatus(user.id, user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE');
    }
    this.pendingToggle.set(null);
  }
}
