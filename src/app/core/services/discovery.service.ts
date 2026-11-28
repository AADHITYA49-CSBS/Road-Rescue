import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ServiceCategory, ServiceListing, ServiceProvider } from '../models/app.models';
import { SAMPLE_CATEGORIES, SAMPLE_LISTINGS, SAMPLE_PROVIDERS } from '../data/sample-data';

const STORAGE_CATEGORIES_KEY = 'rr_sample_categories';
const STORAGE_PROVIDERS_KEY = 'rr_sample_providers';
const STORAGE_LISTINGS_KEY = 'rr_sample_listings';

@Injectable({ providedIn: 'root' })
export class DiscoveryService {
  private readonly http = inject(HttpClient);

  // Planned Spring Boot PostGIS endpoints:
  // GET ${environment.apiBaseUrl}/categories
  // GET ${environment.apiBaseUrl}/providers/nearby?lat=...&lng=...&category=...
  private readonly apiBase = environment.apiBaseUrl;

  readonly categories = signal<ServiceCategory[]>(this.loadCategories());
  readonly providers = signal<ServiceProvider[]>(this.loadProviders());
  readonly listings = signal<ServiceListing[]>(this.loadListings());

  readonly approvedProviders = computed(() =>
    this.providers().filter((p) => p.approvalStatus === 'APPROVED'),
  );

  readonly activeCategories = computed(() => this.categories().filter((c) => c.active));

  refreshFromStorage(): void {
    this.categories.set(this.loadCategories());
    this.providers.set(this.loadProviders());
    this.listings.set(this.loadListings());
  }

  saveCategories(items: ServiceCategory[]): void {
    this.categories.set(items);
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(items));
  }

  saveProviders(items: ServiceProvider[]): void {
    this.providers.set(items);
    localStorage.setItem(STORAGE_PROVIDERS_KEY, JSON.stringify(items));
  }

  saveListings(items: ServiceListing[]): void {
    this.listings.set(items);
    localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(items));
  }

  private loadCategories(): ServiceCategory[] {
    const raw = localStorage.getItem(STORAGE_CATEGORIES_KEY);
    if (raw) return JSON.parse(raw) as ServiceCategory[];
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(SAMPLE_CATEGORIES));
    return SAMPLE_CATEGORIES;
  }

  private loadProviders(): ServiceProvider[] {
    const raw = localStorage.getItem(STORAGE_PROVIDERS_KEY);
    if (raw) return JSON.parse(raw) as ServiceProvider[];
    localStorage.setItem(STORAGE_PROVIDERS_KEY, JSON.stringify(SAMPLE_PROVIDERS));
    return SAMPLE_PROVIDERS;
  }

  private loadListings(): ServiceListing[] {
    const raw = localStorage.getItem(STORAGE_LISTINGS_KEY);
    if (raw) return JSON.parse(raw) as ServiceListing[];
    localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(SAMPLE_LISTINGS));
    return SAMPLE_LISTINGS;
  }
}
