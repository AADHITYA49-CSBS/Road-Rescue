import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NgOptimizedImage } from '@angular/common';

interface NavLinkItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgOptimizedImage],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <a routerLink="/" class="brand" (click)="closeMenu()">
          <img ngOptimizedImage src="assets/logo.jpg" alt="RoadRescue Chennai Logo" class="brand-logo" width="36" height="36" priority />
          <div class="brand-text">
            <span class="brand-title">ROADRESCUE</span>
            <span class="brand-sub">Chennai Rapid Transit</span>
          </div>
        </a>

        <nav class="nav-links" [class.open]="menuOpen()">
          @for (item of links(); track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.path === '/' }"
              class="nav-link"
              (click)="closeMenu()"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="nav-actions">
          @if (auth.currentUser(); as user) {
            <span class="role-badge">{{ user.role }}</span>
            <button type="button" class="btn btn-outline btn-sm" (click)="logout()">
              <span class="material-symbols-outlined" style="font-size: 18px;">logout</span>
              Logout
            </button>
          } @else {
            <a routerLink="/login" class="btn btn-outline btn-sm" (click)="closeMenu()">Login</a>
            <a routerLink="/register" class="btn btn-secondary btn-sm" (click)="closeMenu()">Register</a>
          }

          <button
            type="button"
            class="menu-toggle btn btn-soft btn-sm"
            aria-label="Toggle navigation"
            (click)="menuOpen.set(!menuOpen())"
          >
            <span class="material-symbols-outlined">{{ menuOpen() ? 'close' : 'menu' }}</span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: [
    `
      .navbar {
        position: sticky;
        top: 0;
        z-index: 500;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--surface-highest);
        box-shadow: 0 1px 6px rgba(13, 28, 46, 0.05);
      }
      .navbar-inner {
        min-height: 72px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        padding-top: 8px;
        padding-bottom: 8px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-shrink: 0;
      }
      .brand-logo {
        width: 40px;
        height: 40px;
        border-radius: var(--radius-lg);
        object-fit: cover;
        box-shadow: var(--shadow-sm);
      }
      .brand-text {
        display: flex;
        flex-direction: column;
      }
      .brand-title {
        font-size: 17px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--on-surface);
        line-height: 1.1;
      }
      .brand-sub {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--secondary);
      }
      .nav-links {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .nav-link {
        padding: 9px 13px;
        border-radius: var(--radius-lg);
        font-size: 13px;
        font-weight: 600;
        color: var(--on-surface-variant);
        transition: background-color 0.15s ease, color 0.15s ease;
      }
      .nav-link:hover {
        background: var(--surface-mid);
        color: var(--on-surface);
      }
      .nav-link.active {
        background: var(--surface-high);
        color: var(--on-surface);
        font-weight: 700;
      }
      .nav-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .role-badge {
        padding: 4px 10px;
        border-radius: var(--radius-full);
        background: var(--surface-low);
        border: 1px solid var(--surface-highest);
        font-size: 11px;
        font-weight: 700;
        color: var(--on-surface);
      }
      .menu-toggle {
        display: none;
      }

      @media (max-width: 960px) {
        .menu-toggle {
          display: inline-flex;
        }
        .nav-links {
          display: none;
          width: 100%;
          order: 3;
          flex-direction: column;
          align-items: stretch;
          padding-top: 8px;
          border-top: 1px solid var(--surface-mid);
        }
        .nav-links.open {
          display: flex;
        }
        .role-badge {
          display: none;
        }
      }
    `,
  ],
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly menuOpen = signal(false);

  readonly links = computed<NavLinkItem[]>(() => {
    const role = this.auth.currentRole();
    if (role === 'CUSTOMER') {
      return [
        { label: 'Dashboard', path: '/customer/dashboard' },
        { label: 'My Vehicles', path: '/customer/vehicles' },
        { label: 'Nearby Services', path: '/customer/services' },
        { label: 'Request Help', path: '/customer/request' },
        { label: 'My Requests', path: '/customer/requests' },
      ];
    }
    if (role === 'PROVIDER') {
      return [
        { label: 'Dashboard', path: '/provider/dashboard' },
        { label: 'My Services', path: '/provider/services' },
        { label: 'Business Location', path: '/provider/location' },
        { label: 'Requests', path: '/provider/requests' },
      ];
    }
    if (role === 'ADMIN') {
      return [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'Customers', path: '/admin/customers' },
        { label: 'Providers', path: '/admin/providers' },
        { label: 'Categories', path: '/admin/categories' },
        { label: 'Listings', path: '/admin/listings' },
      ];
    }
    return [
      { label: 'Home', path: '/' },
      { label: 'Admin Login', path: '/admin/login' },
    ];
  });

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
  }
}
