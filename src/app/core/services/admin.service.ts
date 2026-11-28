import { Injectable, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ProviderApprovalStatus, ServiceCategory, ServiceListing } from '../models/app.models';
import { AuthService } from './auth.service';
import { DiscoveryService } from './discovery.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly discovery = inject(DiscoveryService);

  // Planned Spring Boot endpoint: ${environment.apiBaseUrl}/admin
  private readonly apiBase = `${environment.apiBaseUrl}/admin`;

  readonly customers = computed(() =>
    this.auth.users().filter((u) => u.role === 'CUSTOMER'),
  );

  readonly providers = this.discovery.providers;
  readonly categories = this.discovery.categories;
  readonly listings = this.discovery.listings;

  setCustomerStatus(userId: string, status: 'ACTIVE' | 'SUSPENDED'): void {
    // Future Spring Boot integration: this.http.patch(`${this.apiBase}/customers/${userId}/status`, { status })
    this.auth.updateUserStatus(userId, status);
  }

  setProviderApproval(providerId: string, approvalStatus: ProviderApprovalStatus): void {
    // Future Spring Boot integration: this.http.patch(`${this.apiBase}/providers/${providerId}/approval`, { approvalStatus })
    const updated = this.discovery
      .providers()
      .map((p) => (p.id === providerId ? { ...p, approvalStatus } : p));
    this.discovery.saveProviders(updated);
  }

  addCategory(payload: Omit<ServiceCategory, 'id'>): void {
    const created: ServiceCategory = {
      ...payload,
      id: `cat-${Date.now()}`,
    };
    this.discovery.saveCategories([...this.discovery.categories(), created]);
  }

  updateCategory(category: ServiceCategory): void {
    const updated = this.discovery
      .categories()
      .map((c) => (c.id === category.id ? category : c));
    this.discovery.saveCategories(updated);
  }

  deleteCategory(categoryId: string): void {
    const updated = this.discovery.categories().filter((c) => c.id !== categoryId);
    this.discovery.saveCategories(updated);
  }

  toggleListingActive(listing: ServiceListing): void {
    const updated = this.discovery
      .listings()
      .map((l) => (l.id === listing.id ? { ...l, active: !l.active } : l));
    this.discovery.saveListings(updated);
  }

  deleteListing(listingId: string): void {
    const updated = this.discovery.listings().filter((l) => l.id !== listingId);
    this.discovery.saveListings(updated);
  }
}
