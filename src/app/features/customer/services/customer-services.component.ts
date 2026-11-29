import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GeofencingService } from '../../../../core/services/geofencing.service';
import { DiscoveryService } from '../../../../core/services/discovery.service';
import { LeafletMapComponent, MapMarkerItem } from '../../../shared/components/leaflet-map/leaflet-map.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-customer-services',
  standalone: true,
  imports: [CommonModule, FormsModule, LeafletMapComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Nearby Discovery</span>
          <h1 class="page-title">Find Mechanics &amp; Roadside Services</h1>
          <p class="page-subtitle">Search Towing, Puncture, Battery, and Fuel listings across Chennai on OpenStreetMap.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="card mb-3">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label" for="svcSearch">Search by Area, Service or Provider</label>
            <input
              id="svcSearch"
              type="text"
              class="form-control"
              [ngModel]="searchText()"
              (ngModelChange)="searchText.set($event)"
              placeholder="e.g. Guindy, OMR, towing, battery..."
            />
          </div>

          <div class="form-group">
            <label class="form-label">Filter by Category</label>
            <div class="flex-row">
              <button
                type="button"
                class="chip"
                [class.active]="selectedCategory() === 'ALL'"
                (click)="selectedCategory.set('ALL')"
              >
                All
              </button>
              @for (cat of categories(); track cat.id) {
                <button
                  type="button"
                  class="chip"
                  [class.active]="selectedCategory() === cat.name"
                  (click)="selectedCategory.set(cat.name)"
                >
                  {{ cat.name }}
                </button>
              }
            </div>
          </div>
        </div>
      </div>

<div class="discovery-grid">
        <div class="listings-col">
          @if (filteredListings().length === 0) {
            <div class="card">
              <p class="muted">No matching services found. Try clearing your search filter.</p>
            </div>
          } @else {
            @for (item of filteredListings(); track item.listing.id) {
              <div class="card">
                <div class="space-between">
                  <div>
                    <span class="chip">{{ item.listing.categoryName }}</span>
                    <h3 class="card-title mt-1">{{ item.listing.title }}</h3>
                  </div>
                  @if (item.provider) {
                    <app-status-badge
                      [status]="item.provider.available ? 'AVAILABLE' : 'UNAVAILABLE'"
                      [label]="item.provider.available ? 'Available' : 'Unavailable'"
                    />
                  }
                </div>
                <p class="muted mt-1">{{ item.listing.description }}</p>
                @if (item.provider) {
                  <div class="muted mt-1">
                    <strong>{{ item.provider.businessName }}</strong> · {{ item.provider.corridor }} · {{ item.provider.phone }}
                  </div>
                }
                <div class="space-between mt-2">
                  <strong style="font-size: 16px;">₹{{ item.listing.price }}</strong>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="requestService(item.listing.id)">
                    Request Assistance
                  </button>
                </div>
              }
            }
          }
        </div>

        <div class="card mt-3">
          <h3 class="card-title">Nearby Mechanics (@@ nearbyProviders().length @@)</h3>
          <p class="muted mb-2">Showing providers within @@ searchRadius() @@ km</p>
          <div class="flex-row mb-2">
            <button
              type="button"
              class="chip [class.active]="searchRadius() === 10'"
              (click)="searchRadius.set(10)"
            >
              10 km
            </button>
            <button
              type="button"
              class="chip [class.active]="searchRadius() === 20'"
              (click)="searchRadius.set(20)"
            >
              20 km
            </button>
            <button
              type="button"
              class="chip [class.active]="searchRadius() === 50'"
              (click)="searchRadius.set(50)"
            >
              50 km
            </button>
          </div>
          @if (nearbyProviders().length > 0) {
            <div class="row mt-3">
              @for (item of nearbyProviders(); track item.provider.id) {
                <div class="col-6 mb-2">
                  <div class="card small">
                    <div class="card-body">
                      <h6 class="card-title">{{ item.provider.businessName }}</h6>
                      <p class="card-text">
                        <strong>{{ item.distanceKm }} km away</strong>
                      </p>
                      <p class="card-text small text-muted">
                        {{ item.provider.corridor }}
                      </p>
                      <button
                        type="button"
                        class="btn btn-sm btn-primary w-100"
                        (click)="requestService(item.provider.id)"
                      >
                        Request Assistance
                      </button>
                    </p>
                  </div>
                </div>
              }
            </div>
          } @else {
            <p class="muted mt-2">No providers within @@ searchRadius() @@ km. Try adjusting the radius or searching by area.</p>
          }
        </div>

        <div class="card">
          <h3 class="card-title">Nearby Mechanics Map</h3>
          <p class="muted mb-2">Sample Chennai provider pins via Leaflet + OpenStreetMap.</p>
          <app-leaflet-map
            [markers]="mapMarkers()"
            (locationPicked)="onUserLocationSet($event.lat, $event.lng)"
            height="420px"
          />
        </div>
      </div>
    `,
  styles: [
    `
      .discovery-grid {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        gap: 20px;
        align-items: start;
      }
      .listings-col {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      @media (max-width: 960px) {
        .discovery-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class CustomerServicesComponent {
  private readonly discovery = inject(DiscoveryService);
  private readonly geofencing = inject(GeofencingService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = this.discovery.activeCategories;
  readonly searchText = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly selectedCategory = signal(this.route.snapshot.queryParamMap.get('category') ?? 'ALL');

  readonly nearbyProviders = signal<{ provider: ServiceProvider; distanceKm: number }[]>([]);
  readonly searchRadius = signal<number>(20);

  readonly filteredListings = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const cat = this.selectedCategory();
    const providers = this.discovery.approvedProviders();

    return this.discovery
      .listings()
      .filter((l) => l.active)
      .map((listing) => ({
        listing,
        provider: providers.find((p) => p.id === listing.providerId),
      }))
      .filter(({ listing, provider }) => {
        if (!provider) return false;
        if (cat !== 'ALL' && listing.categoryName !== cat) return false;
        if (!q) return true;
        return (
          listing.title.toLowerCase().includes(q) ||
          listing.categoryName.toLowerCase().includes(q) ||
          provider.businessName.toLowerCase().includes(q) ||
          provider.corridor.toLowerCase().includes(q) ||
          provider.address.toLowerCase().includes(q)
        );
      });
  });

  readonly mapMarkers = computed<MapMarkerItem[]>(() => {
    const visibleProviderIds = new Set(this.filteredListings().map((x) => x.listing.providerId));
    return this.discovery
      .approvedProviders()
      .filter((p) => visibleProviderIds.size === 0 || visibleProviderIds.has(p.id))
      .map((p) => ({
        id: p.id,
        title: p.businessName,
        subtitle: `${p.corridor} · ${p.phone}`,
        lat: p.lat,
        lng: p.lng,
        available: p.available,
      }));
  });

  requestService(listingId: string): void {
    this.router.navigate(['/customer/request'], { queryParams: { listingId } });
  }

  /** Calculate and set nearby providers based on user location */
  onUserLocationSet(lat: number, lng: number): void {
    this.nearbyProviders.set(this.geofencing.getNearbyProviders(lat, lng, this.searchRadius()));
  }
}
