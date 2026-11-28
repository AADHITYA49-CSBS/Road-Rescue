import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceCategory } from '../../../core/models/app.models';
import { AdminService } from '../../../core/services/admin.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent, SampleBannerComponent, StatusBadgeComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Admin · Categories</span>
          <h1 class="page-title">Manage Service Categories</h1>
          <p class="page-subtitle">Configure roadside service categories such as Towing, Puncture, Battery, and Fuel.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="grid-2" style="align-items: start;">
        <div class="card">
          <h2 class="card-title">{{ editing() ? 'Edit Category' : 'Add Service Category' }}</h2>
          <form (ngSubmit)="save()" class="form-grid mt-2">
            <div class="form-group">
              <label class="form-label" for="catName">Category Name</label>
              <input id="catName" name="name" class="form-control" [(ngModel)]="name" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="catPrice">Base Starting Price (₹)</label>
              <input id="catPrice" name="price" type="number" class="form-control" [(ngModel)]="baseStartingPrice" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="catIcon">Material Icon Name</label>
              <input id="catIcon" name="icon" class="form-control" [(ngModel)]="icon" placeholder="e.g. build" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="catActive">Status</label>
              <select id="catActive" name="active" class="form-control" [(ngModel)]="active">
                <option [ngValue]="true">Active</option>
                <option [ngValue]="false">Inactive</option>
              </select>
            </div>

            <div class="form-group full">
              <label class="form-label" for="catDesc">Description</label>
              <textarea id="catDesc" name="description" class="form-control" [(ngModel)]="description" required></textarea>
            </div>

            <div class="form-group full">
              <div class="flex-row">
                <button type="submit" class="btn btn-secondary">
                  {{ editing() ? 'Save Changes' : 'Add Category' }}
                </button>
                @if (editing()) {
                  <button type="button" class="btn btn-outline" (click)="reset()">Cancel</button>
                }
              </div>
            </div>
          </form>
        </div>

        <div class="card">
          <h2 class="card-title">Categories ({{ categories().length }})</h2>
          <div class="list-stack mt-2">
            @for (cat of categories(); track cat.id) {
              <div class="card-soft">
                <div class="space-between">
                  <div class="flex-row">
                    <span class="material-symbols-outlined" style="color: var(--secondary);">{{ cat.icon }}</span>
                    <strong>{{ cat.name }}</strong>
                  </div>
                  <app-status-badge [status]="cat.active ? 'ACTIVE' : 'SUSPENDED'" [label]="cat.active ? 'Active' : 'Inactive'" />
                </div>
                <p class="muted mt-1">{{ cat.description }}</p>
                <div class="space-between mt-2">
                  <span>Base ₹{{ cat.baseStartingPrice }}</span>
                  <div class="flex-row">
                    <button type="button" class="btn btn-outline btn-sm" (click)="edit(cat)">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(cat)">Delete</button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirm-dialog
        [open]="pendingDelete() !== null"
        title="Delete Category"
        [message]="'Delete category ' + (pendingDelete()?.name || '') + '?'"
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
export class AdminCategoriesComponent {
  private readonly admin = inject(AdminService);
  readonly categories = this.admin.categories;
  readonly editing = signal<ServiceCategory | null>(null);
  readonly pendingDelete = signal<ServiceCategory | null>(null);

  name = '';
  description = '';
  baseStartingPrice = 299;
  icon = 'build';
  active = true;

  save(): void {
    if (!this.name.trim() || !this.description.trim()) return;
    const current = this.editing();
    if (current) {
      this.admin.updateCategory({
        ...current,
        name: this.name.trim(),
        description: this.description.trim(),
        baseStartingPrice: Number(this.baseStartingPrice),
        icon: this.icon.trim() || 'build',
        active: this.active,
      });
    } else {
      this.admin.addCategory({
        name: this.name.trim(),
        description: this.description.trim(),
        baseStartingPrice: Number(this.baseStartingPrice),
        icon: this.icon.trim() || 'build',
        active: this.active,
      });
    }
    this.reset();
  }

  edit(cat: ServiceCategory): void {
    this.editing.set(cat);
    this.name = cat.name;
    this.description = cat.description;
    this.baseStartingPrice = cat.baseStartingPrice;
    this.icon = cat.icon;
    this.active = cat.active;
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (target) this.admin.deleteCategory(target.id);
    this.pendingDelete.set(null);
  }

  reset(): void {
    this.editing.set(null);
    this.name = '';
    this.description = '';
    this.baseStartingPrice = 299;
    this.icon = 'build';
    this.active = true;
  }
}
