import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SampleBannerComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Admin Console</span>
          <h1 class="page-title">Administration Dashboard</h1>
          <p class="page-subtitle">Manage customers, provider approvals, service categories, and service listings.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="grid-4 mb-3">
        <div class="card">
          <div class="stat-label">Customers</div>
          <div class="stat-value">{{ admin.customers().length }}</div>
          <a routerLink="/admin/customers" class="btn btn-soft btn-sm mt-2">Manage Customers</a>
        </div>

        <div class="card">
          <div class="stat-label">Pending Approvals</div>
          <div class="stat-value">{{ pendingProvidersCount() }}</div>
          <a routerLink="/admin/providers" class="btn btn-secondary btn-sm mt-2">Review Providers</a>
        </div>

        <div class="card">
          <div class="stat-label">Service Categories</div>
          <div class="stat-value">{{ admin.categories().length }}</div>
          <a routerLink="/admin/categories" class="btn btn-soft btn-sm mt-2">Manage Categories</a>
        </div>

        <div class="card">
          <div class="stat-label">Service Listings</div>
          <div class="stat-value">{{ admin.listings().length }}</div>
          <a routerLink="/admin/listings" class="btn btn-soft btn-sm mt-2">Manage Listings</a>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Quick Administrative Actions</h2>
        <div class="flex-row mt-2">
          <a routerLink="/admin/providers" class="btn btn-primary btn-sm">Approve / Reject Providers</a>
          <a routerLink="/admin/customers" class="btn btn-outline btn-sm">Customer Directory</a>
          <a routerLink="/admin/categories" class="btn btn-outline btn-sm">Service Categories</a>
          <a routerLink="/admin/listings" class="btn btn-outline btn-sm">Service Listings</a>
        </div>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent {
  readonly admin = inject(AdminService);

  readonly pendingProvidersCount = computed(
    () => this.admin.providers().filter((p) => p.approvalStatus === 'PENDING').length,
  );
}
