import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sample-banner',
  standalone: true,
  template: `
    <div class="alert alert-info" role="status">
      <span class="material-symbols-outlined">info</span>
      <div>
        <strong>Sample Data Mode:</strong> {{ message }}
      </div>
    </div>
  `,
})
export class SampleBannerComponent {
  @Input() message =
    'Displayed records, map markers, and statuses use clearly labelled sample data until connected to the Spring Boot + PostgreSQL/PostGIS backend.';
}
