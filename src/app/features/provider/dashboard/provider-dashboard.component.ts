import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProviderService } from '../../../core/services/provider.service';
import { RequestService } from '../../../core/services/request.service';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-provider-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Service Provider Portal</span>
          <h1 class="page-title">{{ provider()?.businessName || 'Provider Dashboard' }}</h1>
          <p class="page-subtitle">
            {{ provider()?.corridor }} · {{ provider()?.address }}
          </p>
        </div>

        @if (provider(); as prov) {
          <div class="flex-row">
            <app-status-badge [status]="prov.approvalStatus" />
            <button
              type="button"
              class="btn"
              [class.btn-success]="prov.available"
              [class.btn-outline]="!prov.available"
              (click)="providerService.toggleAvailability()"
            >
              {{ prov.available ? 'Available for Requests (On)' : 'Unavailable (Off)' }}
            </button>
          </div>
        }
      </div>

      <app-sample-banner />

      @if (provider()?.approvalStatus === 'PENDING') {
        <div class="alert alert-info">
          <strong>Approval Pending:</strong> Your workshop registration is awaiting Admin approval before appearing in public search.
        </div>
      }

      <div class="grid-3 mb-3">
        <div class="card">
          <div class="stat-label">My Service Listings</div>
          <div class="stat-value">{{ listings().length }}</div>
          <a routerLink="/provider/services" class="btn btn-soft btn-sm mt-2">Manage Services</a>
        </div>

        <div class="card">
          <div class="stat-label">Incoming / Active Requests</div>
          <div class="stat-value">{{ activeRequestsCount() }}</div>
          <a routerLink="/provider/requests" class="btn btn-soft btn-sm mt-2">View Requests</a>
        </div>

        <div class="card">
          <div class="stat-label">Completed Requests</div>
          <div class="stat-value">{{ completedRequestsCount() }}</div>
          <a routerLink="/provider/requests" class="btn btn-soft btn-sm mt-2">Completed History</a>
        </div>
      </div>

      <div class="card">
        <div class="space-between">
          <div>
            <h2 class="card-title">Business Location</h2>
            <p class="muted">
              Coordinates: {{ provider()?.lat }}, {{ provider()?.lng }} ({{ provider()?.corridor }})
            </p>
          </div>
          <a routerLink="/provider/location" class="btn btn-primary btn-sm">Update Location</a>
        </div>
      </div>
    </div>
  `,
})
export class ProviderDashboardComponent {
  readonly providerService = inject(ProviderService);
  private readonly requestService = inject(RequestService);

  readonly provider = this.providerService.currentProvider;
  readonly listings = this.providerService.myListings;
  readonly requests = this.requestService.providerRequests;

  readonly activeRequestsCount = computed(
    () => this.requests().filter((r) => r.status === 'PENDING' || r.status === 'ACCEPTED').length,
  );
  readonly completedRequestsCount = computed(
    () => this.requests().filter((r) => r.status === 'COMPLETED').length,
  );
}
