import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AssistanceRequest } from '../../../core/models/app.models';
import { RequestService } from '../../../core/services/request.service';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-customer-requests',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Status &amp; History</span>
          <h1 class="page-title">My Assistance Requests</h1>
          <p class="page-subtitle">View current request statuses, full request history, and submit ratings for completed jobs.</p>
        </div>
        <a routerLink="/customer/request" class="btn btn-secondary">New Request</a>
      </div>

      <app-sample-banner />

      @if (requests().length === 0) {
        <div class="card">
          <p class="muted">You have not created any requests yet.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Service</th>
                <th>Vehicle</th>
                <th>Provider</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th>Rating &amp; Review</th>
              </tr>
            </thead>
            <tbody>
              @for (req of requests(); track req.id) {
                <tr>
                  <td><strong>{{ req.id }}</strong></td>
                  <td>
                    <div><strong>{{ req.serviceTitle }}</strong></div>
                    <div class="muted">{{ req.categoryName }}</div>
                  </td>
                  <td>{{ req.vehicleLabel }}</td>
                  <td>{{ req.providerName }}</td>
                  <td>{{ req.locationText }}</td>
                  <td>{{ req.createdAt }}</td>
                  <td><app-status-badge [status]="req.status" /></td>
                  <td>
                    @if (req.rating) {
                      <div><strong>{{ req.rating }} / 5 ★</strong></div>
                      <div class="muted">{{ req.reviewComment }}</div>
                    } @else if (req.status === 'COMPLETED') {
                      <button type="button" class="btn btn-primary btn-sm" (click)="openReview(req)">
                        Rate Service
                      </button>
                    } @else {
                      <span class="muted">Available after completion</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (reviewing(); as target) {
        <div class="card mt-3" style="max-width: 560px;">
          <h2 class="card-title">Submit Rating &amp; Review ({{ target.id }})</h2>
          <p class="muted">{{ target.serviceTitle }} — {{ target.providerName }}</p>

          <form (ngSubmit)="saveReview()" class="form-grid mt-2">
            <div class="form-group full">
              <label class="form-label" for="ratingSelect">Star Rating (1 to 5)</label>
              <select id="ratingSelect" name="rating" class="form-control" [(ngModel)]="ratingValue">
                <option [ngValue]="5">5 - Excellent</option>
                <option [ngValue]="4">4 - Good</option>
                <option [ngValue]="3">3 - Average</option>
                <option [ngValue]="2">2 - Fair</option>
                <option [ngValue]="1">1 - Poor</option>
              </select>
            </div>

            <div class="form-group full">
              <label class="form-label" for="reviewComment">Review Comment</label>
              <textarea
                id="reviewComment"
                name="reviewComment"
                class="form-control"
                [(ngModel)]="reviewComment"
                placeholder="Share your feedback about the response and service..."
                required
              ></textarea>
            </div>

            <div class="form-group full">
              <div class="flex-row">
                <button type="submit" class="btn btn-secondary">Submit Review</button>
                <button type="button" class="btn btn-outline" (click)="reviewing.set(null)">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      }
    </div>
  `,
})
export class CustomerRequestsComponent {
  private readonly requestService = inject(RequestService);

  readonly requests = this.requestService.customerRequests;
  readonly reviewing = signal<AssistanceRequest | null>(null);

  ratingValue = 5;
  reviewComment = '';

  openReview(req: AssistanceRequest): void {
    this.reviewing.set(req);
    this.ratingValue = 5;
    this.reviewComment = '';
  }

  saveReview(): void {
    const target = this.reviewing();
    if (!target || !this.reviewComment.trim()) return;
    this.requestService.submitReview(target.id, this.ratingValue, this.reviewComment);
    this.reviewing.set(null);
  }
}
