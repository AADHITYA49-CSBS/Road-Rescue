import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Vehicle } from '../models/app.models';
import { SAMPLE_VEHICLES } from '../data/sample-data';
import { AuthService } from './auth.service';

const STORAGE_VEHICLES_KEY = 'rr_sample_vehicles';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  // Planned Spring Boot REST endpoint: ${environment.apiBaseUrl}/vehicles
  private readonly apiBase = `${environment.apiBaseUrl}/vehicles`;

  private readonly allVehicles = signal<Vehicle[]>(this.loadVehicles());

  readonly customerVehicles = computed(() => {
    const userId = this.auth.currentUser()?.id;
    return userId ? this.allVehicles().filter((v) => v.customerId === userId) : [];
  });

  addVehicle(data: Omit<Vehicle, 'id' | 'customerId'>): void {
    const customerId = this.auth.currentUser()?.id;
    if (!customerId) return;

    // Future Spring Boot integration: this.http.post<Vehicle>(this.apiBase, data)
    const created: Vehicle = {
      ...data,
      id: `veh-${Date.now()}`,
      customerId,
    };
    this.save([...this.allVehicles(), created]);
  }

  updateVehicle(updatedVehicle: Vehicle): void {
    // Future Spring Boot integration: this.http.put<Vehicle>(`${this.apiBase}/${updatedVehicle.id}`, updatedVehicle)
    this.save(this.allVehicles().map((v) => (v.id === updatedVehicle.id ? updatedVehicle : v)));
  }

  deleteVehicle(vehicleId: string): void {
    // Future Spring Boot integration: this.http.delete(`${this.apiBase}/${vehicleId}`)
    this.save(this.allVehicles().filter((v) => v.id !== vehicleId));
  }

  private save(items: Vehicle[]): void {
    this.allVehicles.set(items);
    localStorage.setItem(STORAGE_VEHICLES_KEY, JSON.stringify(items));
  }

  private loadVehicles(): Vehicle[] {
    const raw = localStorage.getItem(STORAGE_VEHICLES_KEY);
    if (raw) return JSON.parse(raw) as Vehicle[];
    localStorage.setItem(STORAGE_VEHICLES_KEY, JSON.stringify(SAMPLE_VEHICLES));
    return SAMPLE_VEHICLES;
  }
}
