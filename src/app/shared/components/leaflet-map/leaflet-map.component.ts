import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import * as L from 'leaflet';

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle?: string;
  lat: number;
  lng: number;
  available?: boolean;
}

@Component({
  selector: 'app-leaflet-map',
  standalone: true,
  template: `
    <div class="map-shell">
      <div #mapContainer class="map-canvas" [style.height]="height"></div>
      <div class="map-caption">
        <span>OpenStreetMap · Chennai</span>
        @if (interactive) {
          <span>Click anywhere on the map to set coordinates</span>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .map-shell {
        border: 1px solid var(--surface-highest);
        border-radius: var(--radius-lg);
        overflow: hidden;
        background: var(--surface-low);
      }
      .map-canvas {
        width: 100%;
        min-height: 260px;
      }
      .map-caption {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        font-size: 12px;
        color: var(--on-surface-variant);
        background: var(--surface-white);
        border-top: 1px solid var(--surface-mid);
      }
    `,
  ],
})
export class LeafletMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;

  @Input() centerLat = 13.0067;
  @Input() centerLng = 80.2206;
  @Input() zoom = 12;
  @Input() height = '340px';
  @Input() markers: MapMarkerItem[] = [];
  @Input() interactive = false;
  @Input() selectedLat?: number;
  @Input() selectedLng?: number;

  @Output() locationPicked = new EventEmitter<{ lat: number; lng: number }>();
  @Output() markerSelected = new EventEmitter<string>();

  private map?: L.Map;
  private markerLayer?: L.LayerGroup;
  private pickedMarker?: L.Marker;

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;
    if (changes['markers']) {
      this.renderMarkers();
    }
    if (changes['selectedLat'] || changes['selectedLng']) {
      this.renderPickedPin();
    }
    if (changes['centerLat'] || changes['centerLng']) {
      this.map.setView([this.centerLat, this.centerLng], this.zoom);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [this.centerLat, this.centerLng],
      zoom: this.zoom,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.markerLayer = L.layerGroup().addTo(this.map);
    this.renderMarkers();
    this.renderPickedPin();

    if (this.interactive) {
      this.map.on('click', (event: L.LeafletMouseEvent) => {
        const lat = Number(event.latlng.lat.toFixed(5));
        const lng = Number(event.latlng.lng.toFixed(5));
        this.selectedLat = lat;
        this.selectedLng = lng;
        this.renderPickedPin();
        this.locationPicked.emit({ lat, lng });
      });
    }
  }

  private createPinIcon(color: string): L.DivIcon {
    return L.divIcon({
      className: 'rr-map-pin',
      html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
  }

  private renderMarkers(): void {
    if (!this.markerLayer) return;
    this.markerLayer.clearLayers();

    for (const item of this.markers) {
      const color = item.available === false ? '#76777d' : '#a73a00';
      const marker = L.marker([item.lat, item.lng], {
        icon: this.createPinIcon(color),
      });
      const safeTitle = this.escapeHtml(item.title);
      const safeSub = item.subtitle ? `<br/><small>${this.escapeHtml(item.subtitle)}</small>` : '';
      marker.bindPopup(`<strong>${safeTitle}</strong>${safeSub}`);
      marker.on('click', () => this.markerSelected.emit(item.id));
      marker.addTo(this.markerLayer);
    }
  }

  private renderPickedPin(): void {
    if (!this.map) return;
    if (this.pickedMarker) {
      this.pickedMarker.remove();
      this.pickedMarker = undefined;
    }
    if (this.selectedLat != null && this.selectedLng != null) {
      this.pickedMarker = L.marker([this.selectedLat, this.selectedLng], {
        icon: this.createPinIcon('#0d1c2e'),
      })
        .bindPopup('Selected Location')
        .addTo(this.map);
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }
}
