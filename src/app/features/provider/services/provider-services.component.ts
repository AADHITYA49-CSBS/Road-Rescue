import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceListing } from '../../../core/models/app.models';
import { DiscoveryService } from '../../../core/services/discovery.service';
import { ProviderService } from '../../../core/services/provider.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-provider-services',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Service Catalog</span>
          <h1 class="page-title">Manage Offered Services</h1>
          <p class="page-subtitle">Add, update, or remove roadside assistance services and rates.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="grid-2" style="align-items: start;">
        <div class="card">
          <h2 class="card-title">{{ editingItem() ? 'Edit Service' : 'Add Service Listing' }}</h2>
          <form (ngSubmit)="save()" class="form-grid mt-2">
            <div class="form-group">
              <label class="form-label" for="svcCat">Category</label>
              <select id="svcCat" name="categoryId" class="form-control" [(ngModel)]="categoryId" required>
                @for (cat of categories(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="svcPrice">Price (INR ₹)</label>
              <input id="svcPrice" name="price" type="number" class="form-control" [(ngModel)]="price" required />
            </div>

            <div class="form-group full">
              <label class="form-label" for="svcTitle">Service Title</label>
              <input
                id="svcTitle"
                name="title"
                class="form-control"
                [(ngModel)]="title"
                placeholder="e.g. 12V Battery Jump-Start"
                required
              />
            </div>

            <div class="form-group full">
              <label class="form-label" for="svcDesc">Description</label>
              <textarea id="svcDesc" name="description" class="form-control" [(ngModel)]="description" required></textarea>
            </div>

            <div class="form-group full">
              <div class="flex-row">
                <button type="submit" class="btn btn-secondary">
                  {{ editingItem() ? 'Save Changes' : 'Add Service' }}
                </button>
                @if (editingItem()) {
                  <button type="button" class="btn btn-outline" (click)="reset()">Cancel</button>
                }
              </div>
            </div>
          </form>
        </div>

        <div class="card">
          <h2 class="card-title">My Listings ({{ listings().length }})</h2>
          @if (listings().length === 0) {
            <p class="muted mt-1">No services added yet.</p>
          } @else {
            <div class="list-stack mt-2">
              @for (item of listings(); track item.id) {
                <div class="card-soft">
                  <div class="space-between">
                    <div>
                      <span class="chip">{{ item.categoryName }}</span>
                      <h3 class="card-title mt-1">{{ item.title }}</h3>
                    </div>
                    <app-status-badge [status]="item.active ? 'ACTIVE' : 'SUSPENDED'" [label]="item.active ? 'Active' : 'Paused'" />
                  </div>
                  <p class="muted mt-1">{{ item.description }}</p>
                  <div class="space-between mt-2">
                    <strong>₹{{ item.price }}</strong>
                    <div class="flex-row">
                      <button type="button" class="btn btn-outline btn-sm" (click)="edit(item)">Edit</button>
                      <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(item)">Delete</button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>

      <app-confirm-dialog
        [open]="pendingDelete() !== null"
        title="Delete Service Listing"
        [message]="'Delete ' + (pendingDelete()?.title || '') + '?'"
        confirmText="Delete"
        [danger]="true"
        (confirmed)="confirmDelete()"
        (cancelled)="pendingDelete.set(null)"
      />
    </div>
  `,
  styles: [
    `
      .list-stack {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
    `,
  ],
})
export class ProviderServicesComponent {
  private readonly discovery = inject(DiscoveryService);
  private readonly providerService = inject(ProviderService);

  readonly categories = this.discovery.activeCategories;
  readonly listings = this.providerService.myListings;
  readonly editingItem = signal<ServiceListing | null>(null);
  readonly pendingDelete = signal<ServiceListing | null>(null);

  categoryId = this.categories()[0]?.id ?? 'cat-towing';
  title = '';
  description = '';
  price = 350;

  save(): void {
    if (!this.title.trim() || !this.description.trim()) return;
    const editing = this.editingItem();
    const cat = this.categories().find((c) => c.id === this.categoryId);

    if (editing && cat) {
      this.providerService.updateListing({
        ...editing,
        categoryId: cat.id,
        categoryName: cat.name,
        title: this.title.trim(),
        description: this.description.trim(),
        price: Number(this.price),
      });
    } else {
      this.providerService.addListing({
        categoryId: this.categoryId,
        title: this.title,
        description: this.description,
        price: this.price,
      });
    }
    this.reset();
  }

  edit(item: ServiceListing): void {
    this.editingItem.set(item);
    this.categoryId = item.categoryId;
    this.title = item.title;
    this.description = item.description;
    this.price = item.price;
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (target) {
      this.providerService.deleteListing(target.id);
    }
    this.pendingDelete.set(null);
  }

  reset(): void {
    this.editingItem.set(null);
    this.categoryId = this.categories()[0]?.id ?? 'cat-towing';
    this.title = '';
    this.description = '';
    this.price = 350;
  }
}
