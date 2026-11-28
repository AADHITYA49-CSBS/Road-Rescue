import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceListing } from '../../../core/models/app.models';
import { AdminService } from '../../../core/services/admin.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-listings',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Admin · Listings</span>
          <h1 class="page-title">Manage Service Listings</h1>
          <p class="page-subtitle">Review, enable/disable, or remove service listings published by providers.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Service Title</th>
              <th>Category</th>
              <th>Provider</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (item of listings(); track item.id) {
              <tr>
                <td>
                  <div><strong>{{ item.title }}</strong></div>
                  <div class="muted">{{ item.description }}</div>
                </td>
                <td><span class="chip">{{ item.categoryName }}</span></td>
                <td>{{ item.providerName }}</td>
                <td><strong>₹{{ item.price }}</strong></td>
                <td>
                  <app-status-badge [status]="item.active ? 'ACTIVE' : 'SUSPENDED'" [label]="item.active ? 'Active' : 'Paused'" />
                </td>
                <td>
                  <div class="flex-row">
                    <button type="button" class="btn btn-outline btn-sm" (click)="admin.toggleListingActive(item)">
                      {{ item.active ? 'Pause' : 'Enable' }}
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(item)">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <app-confirm-dialog
        [open]="pendingDelete() !== null"
        title="Delete Service Listing"
        [message]="'Remove listing ' + (pendingDelete()?.title || '') + '?'"
        confirmText="Delete"
        [danger]="true"
        (confirmed)="confirmDelete()"
        (cancelled)="pendingDelete.set(null)"
      />
    </div>
  `,
})
export class AdminListingsComponent {
  readonly admin = inject(AdminService);
  readonly listings = this.admin.listings;
  readonly pendingDelete = signal<ServiceListing | null>(null);

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (target) this.admin.deleteListing(target.id);
    this.pendingDelete.set(null);
  }
}
