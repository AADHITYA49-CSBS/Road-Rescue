import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ServiceProvider, User, UserRole } from '../models/app.models';
import { SAMPLE_PROVIDERS, SAMPLE_USERS } from '../data/sample-data';

const STORAGE_USERS_KEY = 'rr_sample_users';
const STORAGE_PROVIDERS_KEY = 'rr_sample_providers';
const STORAGE_SESSION_KEY = 'rr_current_user';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterCustomerPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface RegisterProviderPayload {
  ownerName: string;
  businessName: string;
  email: string;
  phone: string;
  corridor: string;
  address: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  // Planned Spring Boot endpoint base: ${environment.apiBaseUrl}/auth
  private readonly apiBase = `${environment.apiBaseUrl}/auth`;

  readonly users = signal<User[]>(this.loadUsers());
  readonly currentUser = signal<User | null>(this.loadSession());

  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly currentRole = computed<UserRole | null>(() => this.currentUser()?.role ?? null);

  login(payload: LoginPayload, expectedRole?: UserRole): { ok: boolean; message: string } {
    if (!environment.useSampleData) {
      // Future Spring Boot integration:
      // this.http.post<{ user: User; token: string }>(`${this.apiBase}/login`, payload)
      return { ok: false, message: 'Backend API integration is disabled.' };
    }

    const email = payload.email.trim().toLowerCase();
    if (!email || !payload.password.trim()) {
      return { ok: false, message: 'Please enter both email and password.' };
    }

    const found = this.users().find((u) => u.email.toLowerCase() === email);
    if (!found) {
      return { ok: false, message: 'No account found for that email address.' };
    }
    if (found.status === 'SUSPENDED') {
      return { ok: false, message: 'This account is suspended. Contact Admin.' };
    }
    if (expectedRole && found.role !== expectedRole) {
      return { ok: false, message: `This login page is restricted to ${expectedRole} accounts.` };
    }

    this.setSession(found);
    this.redirectByRole(found.role);
    return { ok: true, message: 'Signed in successfully.' };
  }

  loginAsSampleRole(role: UserRole): void {
    const found = this.users().find((u) => u.role === role && u.status === 'ACTIVE');
    if (!found) return;
    this.setSession(found);
    this.redirectByRole(found.role);
  }

  registerCustomer(payload: RegisterCustomerPayload): { ok: boolean; message: string } {
    if (!environment.useSampleData) {
      // Future Spring Boot integration:
      // this.http.post<User>(`${this.apiBase}/register/customer`, payload)
      return { ok: false, message: 'Backend API integration is disabled.' };
    }

    const email = payload.email.trim().toLowerCase();
    if (this.users().some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, message: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: `cust-${Date.now()}`,
      name: payload.name.trim(),
      email,
      phone: payload.phone.trim(),
      role: 'CUSTOMER',
      status: 'ACTIVE',
    };

    const updated = [...this.users(), newUser];
    this.users.set(updated);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updated));
    this.setSession(newUser);
    this.redirectByRole('CUSTOMER');
    return { ok: true, message: 'Customer account created.' };
  }

  registerProvider(payload: RegisterProviderPayload): { ok: boolean; message: string } {
    if (!environment.useSampleData) {
      // Future Spring Boot integration:
      // this.http.post<User>(`${this.apiBase}/register/provider`, payload)
      return { ok: false, message: 'Backend API integration is disabled.' };
    }

    const email = payload.email.trim().toLowerCase();
    if (this.users().some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, message: 'An account with this email already exists.' };
    }

    const userId = `prov-user-${Date.now()}`;
    const newUser: User = {
      id: userId,
      name: payload.ownerName.trim(),
      email,
      phone: payload.phone.trim(),
      role: 'PROVIDER',
      status: 'ACTIVE',
    };

    const newProvider: ServiceProvider = {
      id: `prov-${Date.now()}`,
      userId,
      businessName: payload.businessName.trim(),
      ownerName: payload.ownerName.trim(),
      phone: payload.phone.trim(),
      email,
      corridor: payload.corridor.trim() || 'Chennai Metro',
      address: payload.address.trim(),
      lat: 13.0827,
      lng: 80.2707,
      available: false,
      approvalStatus: 'PENDING',
    };

    const updatedUsers = [...this.users(), newUser];
    this.users.set(updatedUsers);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updatedUsers));

    const existingProviders: ServiceProvider[] = JSON.parse(
      localStorage.getItem(STORAGE_PROVIDERS_KEY) || JSON.stringify(SAMPLE_PROVIDERS),
    );
    localStorage.setItem(STORAGE_PROVIDERS_KEY, JSON.stringify([...existingProviders, newProvider]));

    this.setSession(newUser);
    this.redirectByRole('PROVIDER');
    return {
      ok: true,
      message: 'Provider registration submitted (Pending Admin approval).',
    };
  }

  logout(): void {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/']);
  }

  updateUserStatus(userId: string, status: 'ACTIVE' | 'SUSPENDED'): void {
    const updated = this.users().map((u) => (u.id === userId ? { ...u, status } : u));
    this.users.set(updated);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updated));
  }

  redirectByRole(role: UserRole): void {
    if (role === 'ADMIN') {
      this.router.navigate(['/admin/dashboard']);
    } else if (role === 'PROVIDER') {
      this.router.navigate(['/provider/dashboard']);
    } else {
      this.router.navigate(['/customer/dashboard']);
    }
  }

  private setSession(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
  }

  private loadUsers(): User[] {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (raw) {
      return JSON.parse(raw) as User[];
    }
    const sanitized = SAMPLE_USERS.map(({ id, name, email, phone, role, status }) => ({
      id,
      name,
      email,
      phone,
      role,
      status,
    }));
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(sanitized));
    return sanitized;
  }

  private loadSession(): User | null {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
