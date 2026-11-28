import { Injectable, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ServiceListing, ServiceProvider } from '../models/app.models';
import { AuthService } from './auth.service';
import { DiscoveryService } from './discovery.service';

@Injectable({ providedIn: 'root' })
export class ProviderService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly discovery = inject(DiscoveryService);

  // Planned Spring Boot endpoint: ${environment.apiBaseUrl}/provider
  private readonly apiBase = `${environment.apiBaseUrl}/provider`;

  readonly currentProvider = computed<ServiceProvider | null>(() => {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return null;
    return this.discovery.providers().find((p) => p.userId === userId) ?? null;
  });

  readonly myListings = computed<ServiceListing[]>(() => {
    const prov = this.currentProvider();
    if (!prov) return [];
    return this.discovery.listings().filter((l) => l.providerId === prov.id);
  });

  toggleAvailability(): void {
    const prov = this.currentProvider();
    if (!prov) return;
    // Future Spring Boot integration: this.http.patch(`${this.apiBase}/availability`, { available: !prov.available })
    const updated = this.discovery
      .providers()
      .map((p) => (p.id === prov.id ? { ...p, available: !p.available } : p));
    this.discovery.saveProviders(updated);
  }

  updateLocation(corridor: string, address: string, lat: number, lng: number): void {
    const prov = this.currentProvider();
    if (!prov) return;
    // Future Spring Boot integration: this.http.put(`${this.apiBase}/location`, { corridor, address, lat, lng })
    const updated = this.discovery
      .providers()
      .map((p) => (p.id === prov.id ? { ...p, corridor, address, lat, lng } : p));
    this.discovery.saveProviders(updated);
  }

  addListing(payload: { categoryId: string; title: string; description: string; price: number }): void {
    const prov = this.currentProvider();
    const category = this.discovery.categories().find((c) => c.id === payload.categoryId);
    if (!prov || !category) return;

    const created: ServiceListing = {
      id: `list-${Date.now()}`,
      providerId: prov.id,
      providerName: prov.businessName,
      categoryId: category.id,
      categoryName: category.name,
      title: payload.title.trim(),
      description: payload.description.trim(),
      price: Number(payload.price),
      active: true,
    };
    this.discovery.saveListings([...this.discovery.listings(), created]);
  }

  updateListing(updatedItem: ServiceListing): void {
    const updated = this.discovery
      .listings()
      .map((l) => (l.id === updatedItem.id ? updatedItem : l));
    this.discovery.saveListings(updated);
  }

  deleteListing(listingId: string): void {
    const updated = this.discovery.listings().filter((l) => l.id !== listingId);
    this.discovery.saveListings(updated);
  }
}
