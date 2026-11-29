import { Injectable, signal, inject } from '@angular/core';
import { ServiceProvider } from '../models/app.models';
import { DiscoveryService } from './discovery.service';

const EARTH_RADIUS_KM = 6371;

/**
 * Geofencing service for calculating distances between user location
 * and provider locations, and filtering providers within a radius.
 *
 * Uses the Haversine formula to calculate the great-circle distance
 * between two points on a sphere given their longitudes and latitudes.
 *
 * All provider coordinates in the app are based on real Chennai transit corridors.
 */
@Injectable({ providedIn: 'root' })
export class GeofencingService {
  private readonly discovery = inject(DiscoveryService);

  /**
   * Calculate the distance between two points using the Haversine formula.
   *
   * @param lat1 Latitude of point 1 in decimal degrees
   * @param lng1 Longitude of point 1 in decimal degrees
   * @param lat2 Latitude of point 2 in decimal degrees
   * @param lng2 Longitude of point 2 in decimal degrees
   * @returns Distance in kilometers between the two points
   */
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) / Math.PI) * 180;
    return EARTH_RADIUS_KM * (c * Math.PI) / 180;
  }

  /**
   * Get providers within a specified radius kilometers from the user's location.
   *
   * @param userLat User's latitude in decimal degrees
   * @param userLng User's longitude in decimal degrees
   * @param radiusKm Search radius in kilometers (default: 20km)
   * @returns Array of providers within the specified radius, sorted by distance (closest first)
   */
  getNearbyProviders(
    userLat: number,
    userLng: number,
    radiusKm: number = 20,
  ): { provider: ServiceProvider; distanceKm: number }[] {
    const allProviders = this.discovery.providers();

    const providersWithDistance = allProviders.map((provider) => {
      const distance = this.calculateDistance(
        userLat,
        userLng,
        provider.lat,
        provider.lng,
      );
      return { provider, distanceKm: Math.round(distance * 100) / 100 };
    });

    // Filter by radius and sort by distance (closest first)
    return providersWithDistance
      .filter((item: { provider: ServiceProvider; distanceKm: number }) => item.distanceKm <= radiusKm)
      .sort((a: { distanceKm: number }, b: { distanceKm: number }) => a.distanceKm - b.distanceKm);
  }
}