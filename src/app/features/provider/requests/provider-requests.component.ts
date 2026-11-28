import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssistanceRequest } from '../../../core/models/app.models';
import { RequestService } from '../../../core/services/request.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-provider-requests',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Assistance Queue</span>
          <h1 class="page-title">Customer Assistance Requests</h1>
          <p class="page-subtitle">Accept or reject incoming requests, mark active jobs complete, and view completed history.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="flex-row mb-2">
        <button
          type="button"
          class="btn btn-sm"
          [class.btn-primary]="activeTab() === 'INCOMING'"
          [class.btn-outline]="activeTab() !== 'INCOMING'"
          (click)="activeTab.set('INCOMING')"
        >
          Incoming &amp; Active ({{ incomingRequests().length }})
        </button>
        <button
          type="button"
          class="btn btn-sm"
          [class.btn-primary]="activeTab() === 'COMPLETED'"
          [class.btn-outline]="activeTab() !== 'COMPLETED'"
          (click)="activeTab.set('COMPLETED')"
        >
          Completed ({{ completedRequests().length }})
        </button>
      </div>

      @if (visibleRequests().length === 0) {
        <div class="card">
          <p class="muted">No requests in this view.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Service &amp; Issue</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (req of visibleRequests(); track req.id) {
                <tr>
                  <td><strong>{{ req.id }}</strong></td>
                  <td>
                    <div><strong>{{ req.customerName }}</strong></div>
                    <div class="muted">{{ req.customerPhone }}</div>
                  </td>
                  <td>{{ req.vehicleLabel }}</td>
                  <td>
                    <div><strong>{{ req.serviceTitle }}</strong></div>
                    <div class="muted">{{ req.issueDescription }}</div>
                  </td>
                  <td>{{ req.locationText }}</td>
                  <td><app-status-badge [status]="req.status" /></td>
                  <td>
                    @if (req.status === 'PENDING') {
                      <div class="flex-row">
                        <button type="button" class="btn btn-success btn-sm" (click)="accept(req.id)">Accept</button>
                        <button type="button" class="btn btn-danger btn-sm" (click)="pendingReject.set(req)">Reject</button>
                      </div>
                    } @else if (req.status === 'ACCEPTED') {
                      <button type="button" class="btn btn-primary btn-sm" (click)="complete(req.id)">
                        Mark Completed
                      </button>
                    } @else if (req.rating) {
                      <span><strong>{{ req.rating }}/5 ★</strong> — {{ req.reviewComment }}</span>
                    } @else {
                      <span class="muted">No further actions</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <app-confirm-dialog
        [open]="pendingReject() !== null"
        title="Reject Request"
        [message]="'Reject assistance request ' + (pendingReject()?.id || '') + '?'"
        confirmText="Reject Request"
        [danger]="true"
        (confirmed)="confirmReject()"
        (cancelled)="pendingReject.set(null)"
      />
    </div>
  `,
})
export class ProviderRequestsComponent {
  private readonly requestService = inject(RequestService);

  readonly activeTab = signal<'INCOMING' | 'COMPLETED'>('INCOMING');
  readonly pendingReject = signal<AssistanceRequest | null>(null);

  readonly incomingRequests = computed(() =>
    this.requestService
      .providerRequests()
      .filter((r) => r.status === 'PENDING' || r.status === 'ACCEPTED'),
  );

  readonly completedRequests = computed(() =>
    this.requestService
      .providerRequests()
      .filter((r) => r.status === 'COMPLETED' || r.status === 'REJECTED'),
  );

  readonly visibleRequests = computed(() =>
    this.activeTab() === 'INCOMING' ? this.incomingRequests() : this.completedRequests(),
  );

  accept(requestId: string): void {
    this.requestService.updateStatus(requestId, 'ACCEPTED');
  }

  complete(requestId: string): void {
    this.requestService.updateStatus(requestId, 'COMPLETED');
  }

  confirmReject(): void {
    const target = this.pendingReject();
    if (target) {
      this.requestService.updateStatus(target.id, 'REJECTED');
    }
    this.pendingReject.set(null);
  }
}
