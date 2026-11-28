import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DiscoveryService } from '../../../core/services/discovery.service';
import { VehicleService } from '../../../core/services/vehicle.service';
import { RequestService } from '../../../core/services/request.service';
import { LeafletMapComponent } from '../../../shared/components/leaflet-map/leaflet-map.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';

@Component({
  selector: 'app-customer-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule, LeafletMapComponent, SampleBannerComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">New Request</span>
          <h1 class="page-title">Request Roadside Assistance</h1>
          <p class="page-subtitle">Choose your vehicle, service listing, and breakdown location on the map.</p>
        </div>
      </div>

      <app-sample-banner />

      @if (errorMsg()) {
        <div class="alert alert-error">{{ errorMsg() }}</div>
      }

      <div class="grid-2" style="align-items: start;">
        <form (ngSubmit)="submit()" class="card form-grid">
          <div class="form-group full">
            <label class="form-label" for="reqVehicle">Select Vehicle</label>
            <select id="reqVehicle" name="vehicleId" class="form-control" [(ngModel)]="vehicleId" required>
              <option value="">-- Choose your vehicle --</option>
              @for (v of vehicles(); track v.id) {
                <option [value]="v.id">{{ v.makeModel }} ({{ v.registrationNumber }})</option>
              }
            </select>
          </div>

          <div class="form-group full">
            <label class="form-label" for="reqListing">Select Service & Provider</label>
            <select id="reqListing" name="listingId" class="form-control" [(ngModel)]="listingId" required>
              <option value="">-- Choose service --</option>
              @for (l of activeListings; track l.id) {
                <option [value]="l.id">{{ l.categoryName }}: {{ l.title }} — {{ l.providerName }} (₹{{ l.price }})</option>
              }
            </select>
          </div>

          <div class="form-group full">
            <label class="form-label" for="reqLoc">Breakdown Location / Landmark in Chennai</label>
            <input
              id="reqLoc"
              name="locationText"
              class="form-control"
              [(ngModel)]="locationText"
              placeholder="e.g. Near Kathipara Flyover, Guindy"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="reqLat">Latitude</label>
            <input id="reqLat" name="lat" type="number" step="0.0001" class="form-control" [(ngModel)]="lat" />
          </div>

          <div class="form-group">
            <label class="form-label" for="reqLng">Longitude</label>
            <input id="reqLng" name="lng" type="number" step="0.0001" class="form-control" [(ngModel)]="lng" />
          </div>

          <div class="form-group full">
            <label class="form-label" for="reqDesc">Issue Description</label>
            <textarea
              id="reqDesc"
              name="issueDescription"
              class="form-control"
              [(ngModel)]="issueDescription"
              placeholder="Describe the vehicle breakdown..."
              required
            ></textarea>
          </div>

          <div class="form-group full">
            <button type="submit" class="btn btn-secondary" [disabled]="isSubmitting()">
              Submit Assistance Request
            </button>
          </div>
        </form>

        <div class="card">
          <h3 class="card-title">Pin Breakdown Location</h3>
          <p class="muted mb-2">Click on the OpenStreetMap canvas to update latitude and longitude.</p>
          <app-leaflet-map
            [interactive]="true"
            [centerLat]="lat"
            [centerLng]="lng"
            [selectedLat]="lat"
            [selectedLng]="lng"
            height="360px"
            (locationPicked)="onPick($event)"
          />
        </div>
      </div>
    </div>
  `,
})
export class CustomerRequestFormComponent {
  private readonly discovery = inject(DiscoveryService);
  private readonly vehicleService = inject(VehicleService);
  private readonly requestService = inject(RequestService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly vehicles = this.vehicleService.customerVehicles;
  readonly activeListings = this.discovery.listings().filter((l) => l.active);
  readonly errorMsg = signal('');
  readonly isSubmitting = signal(false);

  vehicleId = this.vehicles()[0]?.id ?? '';
  listingId = this.route.snapshot.queryParamMap.get('listingId') ?? this.activeListings[0]?.id ?? '';
  locationText = 'Guindy Industrial Estate, Chennai';
  lat = 13.0067;
  lng = 80.2206;
  issueDescription = '';

  onPick(coords: { lat: number; lng: number }): void {
    this.lat = coords.lat;
    this.lng = coords.lng;
  }

  submit(): void {
    this.errorMsg.set('');
    this.isSubmitting.set(true);
    const vehicle = this.vehicles().find((v) => v.id === this.vehicleId);
    const listing = this.activeListings.find((l) => l.id === this.listingId);

    if (!vehicle) {
      this.errorMsg.set('Please add or select a vehicle first.');
      this.isSubmitting.set(false);
      return;
    }
    if (!listing || !this.locationText.trim() || !this.issueDescription.trim()) {
      this.errorMsg.set('Please complete all request details.');
      this.isSubmitting.set(false);
      return;
    }

    this.requestService.createRequest({
      providerId: listing.providerId,
      providerName: listing.providerName,
      vehicleId: vehicle.id,
      vehicleLabel: `${vehicle.makeModel} (${vehicle.registrationNumber})`,
      categoryName: listing.categoryName,
      serviceTitle: listing.title,
      locationText: this.locationText.trim(),
      lat: this.lat,
      lng: this.lng,
      issueDescription: this.issueDescription.trim(),
    });

    this.router.navigate(['/customer/requests']);
    this.isSubmitting.set(false);
  }
}
