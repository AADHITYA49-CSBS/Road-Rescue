import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="status-pill" [ngClass]="variantClass">{{ label || status }}</span>
  `,
  styles: [
    `
      .status-pill {
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        border-radius: var(--radius-full);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-transform: uppercase;
      }
      .pill-success {
        background: var(--success-bg);
        color: var(--success-dark);
      }
      .pill-warning {
        background: var(--warning-bg);
        color: var(--warning);
      }
      .pill-info {
        background: var(--surface-mid);
        color: var(--on-surface);
      }
      .pill-danger {
        background: var(--error-bg);
        color: var(--error-dark);
      }
    `,
  ],
})
export class StatusBadgeComponent {
  @Input({ required: true }) status = '';
  @Input() label = '';

  get variantClass(): string {
    const val = this.status.toUpperCase();
    if (['APPROVED', 'ACTIVE', 'COMPLETED', 'AVAILABLE'].includes(val)) {
      return 'pill-success';
    }
    if (['PENDING', 'UNAVAILABLE'].includes(val)) {
      return 'pill-warning';
    }
    if (['ACCEPTED', 'IN_PROGRESS'].includes(val)) {
      return 'pill-info';
    }
    return 'pill-danger';
  }
}
