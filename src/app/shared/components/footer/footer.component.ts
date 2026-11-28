import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, NgOptimizedImage],
  template: `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="flex-row">
              <img ngOptimizedImage src="assets/logo.jpg" alt="RoadRescue Chennai Logo" class="footer-logo" width="36" height="36" priority />
              <span class="footer-title">ROADRESCUE CHENNAI</span>
            </div>
            <p class="muted mt-1" style="max-width: 400px;">
              Roadside assistance discovery and dispatch portal across Chennai corridors — Guindy, OMR, ECR, Anna Salai, and GST Road.
            </p>
          </div>

          <div>
            <h4 class="footer-heading">Core Services</h4>
            <ul class="footer-list">
              <li><a routerLink="/customer/services">Towing &amp; Recovery</a></li>
              <li><a routerLink="/customer/services">Puncture &amp; Tyre Help</a></li>
              <li><a routerLink="/customer/services">Battery Jump-Start</a></li>
              <li><a routerLink="/customer/services">Fuel Delivery</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Portals</h4>
            <ul class="footer-list">
              <li><a routerLink="/login">Customer Login</a></li>
              <li><a routerLink="/register">Provider Registration</a></li>
              <li><a routerLink="/admin/login">Admin Console</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2026 RoadRescue Chennai · Academic / Demo Frontend</span>
          <span class="helpline">24x7 Demo Helpline: 1800-425-ROAD</span>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .site-footer {
        background: var(--surface-white);
        border-top: 1px solid var(--surface-highest);
        margin-top: auto;
        padding: 36px 0 24px;
      }
      .footer-grid {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr;
        gap: 32px;
        padding-bottom: 24px;
      }
      .footer-logo {
        width: 36px;
        height: 36px;
        border-radius: var(--radius-lg);
        object-fit: cover;
      }
      .footer-title {
        font-size: 16px;
        font-weight: 800;
        color: var(--on-surface);
        letter-spacing: -0.01em;
      }
      .footer-heading {
        margin: 0 0 10px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--on-surface);
      }
      .footer-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 13px;
        color: var(--on-surface-variant);
      }
      .footer-list a:hover {
        color: var(--secondary);
      }
      .footer-bottom {
        border-top: 1px solid var(--surface-mid);
        padding-top: 16px;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 12px;
        font-size: 13px;
        color: var(--on-surface-variant);
      }
      .helpline {
        font-weight: 700;
        color: var(--secondary);
      }
      @media (max-width: 768px) {
        .footer-grid {
          grid-template-columns: 1fr;
          gap: 20px;
        }
      }
    `,
  ],
})
export class FooterComponent {}
