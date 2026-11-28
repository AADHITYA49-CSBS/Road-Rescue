import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DiscoveryService } from '../../../core/services/discovery.service';
import { AuthService } from '../../../core/services/auth.service';
import { NgOptimizedImage } from '@angular/common';
import { LeafletMapComponent, MapMarkerItem } from '../../../shared/components/leaflet-map/leaflet-map.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NgOptimizedImage, LeafletMapComponent, SampleBannerComponent],
  template: `
    <section class="hero-section">
      <div class="container hero-grid">
        <div>
          <span class="page-eyebrow">Chennai Roadside Assistance Portal</span>
          <h1 class="hero-title">
            Stranded on the Road?<br />
            <span class="accent">We’ve Got You.</span>
          </h1>
          <p class="hero-subtitle">
            Find nearby mechanics, towing units, tyre puncture repair, battery jump-start, and emergency fuel assistance across Chennai corridors.
          </p>

          <div class="card search-card mt-2">
            <label class="form-label" for="heroLocation">Your Chennai Location / Corridor</label>
            <div class="search-row">
              <input
                id="heroLocation"
                type="text"
                class="form-control"
                [(ngModel)]="searchLocation"
                placeholder="e.g. Guindy, OMR Perungudi, Anna Salai"
              />
              <button type="button" class="btn btn-secondary" (click)="goToDiscovery()">
                <span class="material-symbols-outlined">search</span>
                Find Nearby Services
              </button>
            </div>
            <div class="flex-row mt-1">
              @for (spot of hotspots; track spot) {
                <button type="button" class="chip" (click)="searchLocation = spot">{{ spot }}</button>
              }
            </div>
          </div>

          <div class="flex-row mt-2">
            <a routerLink="/register" class="btn btn-primary">Create Account</a>
            <a routerLink="/login" class="btn btn-outline">Sign In (Customer / Provider)</a>
          </div>
        </div>

        <div class="hero-media card">
          <img ngOptimizedImage src="assets/hero-mechanic.jpg" alt="Chennai roadside assistance mechanic inspecting a vehicle engine" class="hero-img" width="1200" height="330" priority />
          <div class="hero-caption">
            <strong>RoadRescue Chennai</strong>
            <span class="muted">Customer, Service Provider &amp; Admin Portals</span>
          </div>
        </div>
      </div>
    </section>

    <section class="container page">
      <app-sample-banner />

      <div class="section-head">
        <div>
          <h2 class="section-title">Core Roadside Services</h2>
          <p class="muted">Select a service category to search sample Chennai providers and tariffs.</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" (click)="goToDiscovery()">
          Browse All Services
        </button>
      </div>

      <div class="grid-4">
        @for (cat of categories(); track cat.id) {
          <div class="card service-card">
            <div class="icon-box">
              <span class="material-symbols-outlined">{{ cat.icon }}</span>
            </div>
            <h3 class="card-title mt-1">{{ cat.name }}</h3>
            <p class="muted" style="flex: 1;">{{ cat.description }}</p>
            <div class="space-between mt-2">
              <span class="price-tag">Starts ₹{{ cat.baseStartingPrice }}</span>
              <button type="button" class="btn btn-primary btn-sm" (click)="goToDiscovery(cat.name)">
                Search
              </button>
            </div>
          </div>
        }
      </div>

      <div class="grid-2 mt-3" style="align-items: center;">
        <div>
          <h2 class="section-title">How RoadRescue Works</h2>
          <div class="steps-stack mt-2">
            <div class="card-soft">
              <strong>1. Register &amp; Add Your Vehicle</strong>
              <p class="muted mt-1">Save your car, two-wheeler, or commercial vehicle once for quick requests.</p>
            </div>
            <div class="card-soft">
              <strong>2. Find Nearby Mechanics on OpenStreetMap</strong>
              <p class="muted mt-1">Filter Towing, Puncture, Battery, or Fuel providers across Chennai.</p>
            </div>
            <div class="card-soft">
              <strong>3. Track Status &amp; Submit Review</strong>
              <p class="muted mt-1">Monitor request progress (Pending, Accepted, Completed) and rate the service.</p>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Sample Service Coverage (Chennai)</h3>
          <p class="muted mb-2">Interactive Leaflet + OpenStreetMap view showing sample approved providers.</p>
          <app-leaflet-map [markers]="mapMarkers()" height="300px" />
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hero-section {
        background: linear-gradient(180deg, var(--surface-low) 0%, var(--surface) 100%);
        border-bottom: 1px solid var(--surface-highest);
        padding: 40px 0;
      }
      .hero-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 28px;
        align-items: center;
      }
      .hero-title {
        margin: 0;
        font-size: clamp(32px, 4vw, 48px);
        font-weight: 800;
        line-height: 1.15;
        letter-spacing: -0.02em;
      }
      .hero-title .accent {
        color: var(--secondary);
      }
      .hero-subtitle {
        margin: 12px 0 0;
        font-size: 15px;
        color: var(--on-surface-variant);
        max-width: 560px;
      }
      .search-row {
        display: flex;
        gap: 10px;
        margin-top: 8px;
      }
      .hero-media {
        padding: 12px;
      }
      .hero-img {
        width: 100%;
        height: 330px;
        object-fit: cover;
        border-radius: var(--radius-md);
      }
      .hero-caption {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding-top: 10px;
        font-size: 13px;
      }
      .section-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;
      }
      .section-title {
        margin: 0;
        font-size: 24px;
        font-weight: 800;
        letter-spacing: -0.01em;
      }
      .service-card {
        display: flex;
        flex-direction: column;
      }
      .icon-box {
        width: 42px;
        height: 42px;
        border-radius: var(--radius-lg);
        background: var(--surface-mid);
        color: var(--secondary);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .price-tag {
        font-weight: 800;
        color: var(--on-surface);
        font-variant-numeric: tabular-nums;
      }
      .steps-stack {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      @media (max-width: 960px) {
        .hero-grid {
          grid-template-columns: 1fr;
        }
        .hero-title {
          font-size: 32px;
        }
      }
      @media (max-width: 600px) {
        .search-row {
          flex-direction: column;
        }
      }
    `,
  ],
})
export class LandingComponent {
  private readonly discovery = inject(DiscoveryService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  searchLocation = 'Guindy, Chennai';
  readonly hotspots = ['Guindy', 'OMR Perungudi', 'Adyar', 'Anna Salai'];

  readonly categories = this.discovery.activeCategories;

  readonly mapMarkers = computed<MapMarkerItem[]>(() =>
    this.discovery.approvedProviders().map((p) => ({
      id: p.id,
      title: p.businessName,
      subtitle: `${p.corridor} · ${p.available ? 'Available' : 'Unavailable'}`,
      lat: p.lat,
      lng: p.lng,
      available: p.available,
    })),
  );

  goToDiscovery(category?: string): void {
    const queryParams: Record<string, string> = {};
    if (category) queryParams['category'] = category;
    if (this.searchLocation.trim()) queryParams['q'] = this.searchLocation.trim();

    if (this.auth.currentRole() === 'CUSTOMER') {
      this.router.navigate(['/customer/services'], { queryParams });
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/customer/services' } });
    }
  }
}
