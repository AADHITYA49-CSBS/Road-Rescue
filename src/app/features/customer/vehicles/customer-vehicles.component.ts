import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Vehicle, VehicleType } from '../../../core/models/app.models';
import { VehicleService } from '../../../core/services/vehicle.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SampleBannerComponent } from '../../../shared/components/sample-banner/sample-banner.component';

@Component({
  selector: 'app-customer-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent, SampleBannerComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <span class="page-eyebrow">Garage</span>
          <h1 class="page-title">My Vehicles</h1>
          <p class="page-subtitle">Add, edit, or delete vehicles for faster roadside assistance requests.</p>
        </div>
      </div>

      <app-sample-banner />

      <div class="grid-2" style="align-items: start;">
        <div class="card">
          <h2 class="card-title">{{ editingId() ? 'Edit Vehicle' : 'Add New Vehicle' }}</h2>
          <form (ngSubmit)="saveVehicle()" class="form-grid mt-2">
            <div class="form-group">
              <label class="form-label" for="vType">Vehicle Type</label>
              <select id="vType" name="type" class="form-control" [(ngModel)]="form.type">
                <option value="Car / SUV">Car / SUV</option>
                <option value="Two-Wheeler">Two-Wheeler</option>
                <option value="Auto-Rickshaw">Auto-Rickshaw</option>
                <option value="Van / LCV">Van / LCV</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="vFuel">Fuel Type</label>
              <select id="vFuel" name="fuelType" class="form-control" [(ngModel)]="form.fuelType">
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
              </select>
            </div>

            <div class="form-group full">
              <label class="form-label" for="vModel">Make &amp; Model</label>
              <input
                id="vModel"
                name="makeModel"
                class="form-control"
                [(ngModel)]="form.makeModel"
                placeholder="e.g. Hyundai Creta SX"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="vReg">Registration Number</label>
              <input
                id="vReg"
                name="registrationNumber"
                class="form-control"
                [(ngModel)]="form.registrationNumber"
                placeholder="e.g. TN-07-BW-2041"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="vYear">Year</label>
              <input id="vYear" name="year" type="number" class="form-control" [(ngModel)]="form.year" required />
            </div>

            <div class="form-group full">
              <div class="flex-row">
                <button type="submit" class="btn btn-secondary">
                  {{ editingId() ? 'Save Changes' : 'Add Vehicle' }}
                </button>
                @if (editingId()) {
                  <button type="button" class="btn btn-outline" (click)="resetForm()">Cancel</button>
                }
              </div>
            </div>
          </form>
        </div>

        <div class="card">
          <h2 class="card-title">Saved Vehicles ({{ vehicles().length }})</h2>
          @if (vehicles().length === 0) {
            <p class="muted mt-1">No vehicles registered yet. Use the form to add one.</p>
          } @else {
            <div class="vehicle-list mt-2">
              @for (v of vehicles(); track v.id) {
                <div class="card-soft space-between">
                  <div>
                    <strong>{{ v.year }} {{ v.makeModel }}</strong>
                    <div class="muted">{{ v.registrationNumber }} · {{ v.type }} · {{ v.fuelType }}</div>
                  </div>
                  <div class="flex-row">
                    <button type="button" class="btn btn-outline btn-sm" (click)="startEdit(v)">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="pendingDelete.set(v)">Delete</button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>

      <app-confirm-dialog
        [open]="pendingDelete() !== null"
        title="Delete Vehicle"
        [message]="'Remove ' + (pendingDelete()?.makeModel || '') + ' from your garage?'"
        confirmText="Delete"
        [danger]="true"
        (confirmed)="confirmDelete()"
        (cancelled)="pendingDelete.set(null)"
      />
    </div>
  `,
  styles: [
    `
      .vehicle-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
    `,
  ],
})
export class CustomerVehiclesComponent {
  private readonly vehicleService = inject(VehicleService);

  readonly vehicles = this.vehicleService.customerVehicles;
  readonly editingId = signal<string | null>(null);
  readonly pendingDelete = signal<Vehicle | null>(null);

  form: {
    type: VehicleType;
    makeModel: string;
    registrationNumber: string;
    fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
    year: number;
  } = {
    type: 'Car / SUV',
    makeModel: '',
    registrationNumber: '',
    fuelType: 'Petrol',
    year: 2023,
  };

  saveVehicle(): void {
    if (!this.form.makeModel.trim() || !this.form.registrationNumber.trim()) return;

    const editId = this.editingId();
    if (editId) {
      const existing = this.vehicles().find((v) => v.id === editId);
      if (existing) {
        this.vehicleService.updateVehicle({ ...existing, ...this.form });
      }
    } else {
      this.vehicleService.addVehicle(this.form);
    }
    this.resetForm();
  }

  startEdit(v: Vehicle): void {
    this.editingId.set(v.id);
    this.form = {
      type: v.type,
      makeModel: v.makeModel,
      registrationNumber: v.registrationNumber,
      fuelType: v.fuelType,
      year: v.year,
    };
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (target) {
      this.vehicleService.deleteVehicle(target.id);
      if (this.editingId() === target.id) {
        this.resetForm();
      }
    }
    this.pendingDelete.set(null);
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form = {
      type: 'Car / SUV',
      makeModel: '',
      registrationNumber: '',
      fuelType: 'Petrol',
      year: 2023,
    };
  }
}
