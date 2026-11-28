import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AssistanceRequest, RequestStatus } from '../models/app.models';
import { SAMPLE_REQUESTS } from '../data/sample-data';
import { AuthService } from './auth.service';
import { DiscoveryService } from './discovery.service';

const STORAGE_REQUESTS_KEY = 'rr_sample_requests';

@Injectable({ providedIn: 'root' })
export class RequestService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly discovery = inject(DiscoveryService);

  // Planned Spring Boot endpoint: ${environment.apiBaseUrl}/requests
  private readonly apiBase = `${environment.apiBaseUrl}/requests`;

  readonly allRequests = signal<AssistanceRequest[]>(this.loadRequests());

  readonly customerRequests = computed(() => {
    const userId = this.auth.currentUser()?.id;
    return userId ? this.allRequests().filter((r) => r.customerId === userId) : [];
  });

  readonly providerRequests = computed(() => {
    const userId = this.auth.currentUser()?.id;
    const provider = this.discovery.providers().find((p) => p.userId === userId);
    if (!provider) return [];
    return this.allRequests().filter((r) => r.providerId === provider.id);
  });

  createRequest(
    payload: Omit<AssistanceRequest, 'id' | 'customerId' | 'customerName' | 'customerPhone' | 'status' | 'createdAt'>,
  ): AssistanceRequest | null {
    const user = this.auth.currentUser();
    if (!user) return null;

    // Future Spring Boot integration: this.http.post<AssistanceRequest>(this.apiBase, payload)
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const created: AssistanceRequest = {
      ...payload,
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone,
      status: 'PENDING',
      createdAt: formatted,
    };
    this.save([created, ...this.allRequests()]);
    return created;
  }

  updateStatus(requestId: string, status: RequestStatus): void {
    // Future Spring Boot integration: this.http.patch(`${this.apiBase}/${requestId}/status`, { status })
    this.save(this.allRequests().map((r) => (r.id === requestId ? { ...r, status } : r)));
  }

  submitReview(requestId: string, rating: number, reviewComment: string): void {
    // Future Spring Boot integration: this.http.post(`${this.apiBase}/${requestId}/review`, { rating, reviewComment })
    this.save(
      this.allRequests().map((r) =>
        r.id === requestId ? { ...r, rating, reviewComment: reviewComment.trim() } : r,
      ),
    );
  }

  private save(items: AssistanceRequest[]): void {
    this.allRequests.set(items);
    localStorage.setItem(STORAGE_REQUESTS_KEY, JSON.stringify(items));
  }

  private loadRequests(): AssistanceRequest[] {
    const raw = localStorage.getItem(STORAGE_REQUESTS_KEY);
    if (raw) return JSON.parse(raw) as AssistanceRequest[];
    localStorage.setItem(STORAGE_REQUESTS_KEY, JSON.stringify(SAMPLE_REQUESTS));
    return SAMPLE_REQUESTS;
  }
}
