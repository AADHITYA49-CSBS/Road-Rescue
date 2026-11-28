import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceProvider } from '../../../core/models/app.models';
import { AdminService } from '../../../core/services/admin.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-providers',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Admin · Providers</span>
          <h1 class="page-title">Manage &amp; Approve Service Providers</h1>
          <p class="page-subtitle">Approve or reject provider registrations and manage existing workshops.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Business</th>
              <th>Owner</th>
              <th>Corridor &amp; Address</th>
              <th>Phone</th>
              <th>Approval</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of providers(); track p.id) {
              <tr>
                <td>
                  <div><strong>{{ p.businessName }}</strong></div>
                  <div class="muted">{{ p.email }}</div>
                </td>
                <td>{{ p.ownerName }}</td>
                <td>
                  <div><strong>{{ p.corridor }}</strong></div>
                  <div class="muted">{{ p.address }}</div>
                </td>
                <td>{{ p.phone }}</td>
                <td><app-status-badge [status]="p.approvalStatus" /></td>
                <td>
                  <div class="flex-row">
                    @if (p.approvalStatus !== 'APPROVED') {
                      <button type="button" class="btn btn-success btn-sm" (click)="approve(p.id)">
                        Approve
                      </button>
                    }
                    @if (p.approvalStatus !== 'REJECTED') {
                      <button type="button" class="btn btn-danger btn-sm" (click)="pendingReject.set(p)">
                        Reject
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <app-confirm-dialog
        [open]="pendingReject() !== null"
        title="Reject Provider Registration"
        [message]="'Reject ' + (pendingReject()?.businessName || '') + '?'"
        confirmText="Reject"
        [danger]="true"
        (confirmed)="confirmReject()"
        (cancelled)="pendingReject.set(null)"
      />
    </div>
  `,
})
export class AdminProvidersComponent {
  private readonly admin = inject(AdminService);
  readonly providers = this.admin.providers;
  readonly pendingReject = signal<ServiceProvider | null>(null);

  approve(providerId: string): void {
    this.admin.setProviderApproval(providerId, 'APPROVED');
  }

  confirmReject(): void {
    const target = this.pendingReject();
    if (target) {
      this.admin.setProviderApproval(target.id, 'REJECTED');
    }
    this.pendingReject.set(null);
  }
}
