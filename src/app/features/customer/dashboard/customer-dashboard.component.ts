import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { VehicleService } from '../../../core/services/vehicle.service';
import { RequestService } from '../../../core/services/request.service';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Customer Portal</span>
          <h1 class="page-title">Welcome, {{ auth.currentUser()?.name }}</h1>
          <p class="page-subtitle">Manage your vehicles, search nearby Chennai mechanics, and track assistance requests.</p>
        </div>
        <div class="flex-row">
          <a routerLink="/customer/services" class="btn btn-outline">Find Nearby Services</a>
          <a routerLink="/customer/request" class="btn btn-secondary">Request Roadside Help</a>
        </div>
      </div>

      <app-sample-banner />

      <div class="grid-3 mb-3">
        <div class="card">
          <div class="stat-label">Registered Vehicles</div>
          <div class="stat-value">{{ vehicles().length }}</div>
          <a routerLink="/customer/vehicles" class="btn btn-soft btn-sm mt-2">Manage Vehicles</a>
        </div>

        <div class="card">
          <div class="stat-label">Active Requests</div>
          <div class="stat-value">{{ activeCount() }}</div>
          <a routerLink="/customer/requests" class="btn btn-soft btn-sm mt-2">View Request Status</a>
        </div>

        <div class="card">
          <div class="stat-label">Completed Requests</div>
          <div class="stat-value">{{ completedCount() }}</div>
          <a routerLink="/customer/requests" class="btn btn-soft btn-sm mt-2">History &amp; Reviews</a>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="space-between mb-2">
            <h2 class="card-title" style="margin: 0;">Recent Assistance Requests</h2>
            <a routerLink="/customer/requests" class="muted" style="font-weight: 700;">View All</a>
          </div>
          @if (requests().length === 0) {
            <p class="muted">No roadside requests submitted yet.</p>
          } @else {
            @for (req of requests().slice(0, 3); track req.id) {
              <div class="item-row">
                <div>
                  <strong>{{ req.serviceTitle }}</strong>
                  <div class="muted">{{ req.providerName }} · {{ req.locationText }}</div>
                </div>
                <app-status-badge [status]="req.status" />
              </div>
            }
          }
        </div>

        <div class="card">
          <div class="space-between mb-2">
            <h2 class="card-title" style="margin: 0;">My Vehicles</h2>
            <a routerLink="/customer/vehicles" class="muted" style="font-weight: 700;">Add / Edit</a>
          </div>
          @if (vehicles().length === 0) {
            <p class="muted">No vehicles added yet.</p>
          } @else {
            @for (v of vehicles(); track v.id) {
              <div class="item-row">
                <div>
                  <strong>{{ v.makeModel }}</strong>
                  <div class="muted">{{ v.registrationNumber }} · {{ v.type }}</div>
                </div>
                <span class="chip">{{ v.fuelType }}</span>
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .item-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid var(--surface-mid);
      }
      .item-row:last-child {
        border-bottom: none;
      }
    `,
  ],
})
export class CustomerDashboardComponent {
  readonly auth = inject(AuthService);
  private readonly vehicleService = inject(VehicleService);
  private readonly requestService = inject(RequestService);

  readonly vehicles = this.vehicleService.customerVehicles;
  readonly requests = this.requestService.customerRequests;

  readonly activeCount = computed(
    () => this.requests().filter((r) => r.status === 'PENDING' || r.status === 'ACCEPTED').length,
  );
  readonly completedCount = computed(
    () => this.requests().filter((r) => r.status === 'COMPLETED').length,
  );
}
