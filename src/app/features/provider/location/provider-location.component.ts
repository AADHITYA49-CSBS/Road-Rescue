import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProviderService } from '../../../core/services/provider.service';
import { LeafletMapComponent } from '../../../shared/components/leaflet-map/leaflet-map.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';

@Component({
  selector: 'app-provider-location',
  standalone: true,
  imports: [CommonModule, FormsModule, LeafletMapComponent, SampleBannerComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Location</span>
          <h1 class="page-title">Manage Business Location</h1>
          <p class="page-subtitle">Update your Chennai workshop address and pin coordinates on OpenStreetMap.</p>
        </div>
      </div>

      <app-sample-banner />

      @if (savedNotice()) {
        <div class="alert alert-success">Business location updated cleanly.</div>
      }

      <div class="grid-2" style="align-items: start;">
        <form (ngSubmit)="saveLocation()" class="card form-grid">
          <div class="form-group full">
            <label class="form-label" for="provCorridor">Chennai Area / Corridor</label>
            <input id="provCorridor" name="corridor" class="form-control" [(ngModel)]="corridor" required />
          </div>

          <div class="form-group full">
            <label class="form-label" for="provAddress">Full Workshop Address</label>
            <textarea id="provAddress" name="address" class="form-control" [(ngModel)]="address" required></textarea>
          </div>

          <div class="form-group">
            <label class="form-label" for="provLat">Latitude</label>
            <input id="provLat" name="lat" type="number" step="0.0001" class="form-control" [(ngModel)]="lat" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="provLng">Longitude</label>
            <input id="provLng" name="lng" type="number" step="0.0001" class="form-control" [(ngModel)]="lng" required />
          </div>

          <div class="form-group full">
            <button type="submit" class="btn btn-secondary">Save Business Location</button>
          </div>
        </form>

        <div class="card">
          <h3 class="card-title">Set Workshop Pin</h3>
          <p class="muted mb-2">Click anywhere on the map to update your workshop latitude and longitude.</p>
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
export class ProviderLocationComponent {
  private readonly providerService = inject(ProviderService);
  readonly savedNotice = signal(false);

  private readonly prov = this.providerService.currentProvider();
  corridor = this.prov?.corridor ?? 'Guindy / Anna Salai';
  address = this.prov?.address ?? '';
  lat = this.prov?.lat ?? 13.0067;
  lng = this.prov?.lng ?? 80.2206;

  onPick(coords: { lat: number; lng: number }): void {
    this.lat = coords.lat;
    this.lng = coords.lng;
  }

  saveLocation(): void {
    this.providerService.updateLocation(this.corridor.trim(), this.address.trim(), this.lat, this.lng);
    this.savedNotice.set(true);
  }
}
