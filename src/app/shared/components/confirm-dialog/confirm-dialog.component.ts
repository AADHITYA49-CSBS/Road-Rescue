import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open) {
      <div class="modal-backdrop" (click)="cancelled.emit()">
        <div class="modal-card card" (click)="$event.stopPropagation()" role="dialog" aria-modal="true">
          <h3 class="card-title">{{ title }}</h3>
          <p class="muted">{{ message }}</p>
          <div class="flex-row mt-2" style="justify-content: flex-end;">
            <button type="button" class="btn btn-outline btn-sm" (click)="cancelled.emit()">
              {{ cancelText }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              [class.btn-danger]="danger"
              [class.btn-secondary]="!danger"
              (click)="confirmed.emit()"
            >
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(13, 28, 46, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 1000;
      }
      .modal-card {
        width: 100%;
        max-width: 420px;
        box-shadow: var(--shadow-md);
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to continue?';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';
  @Input() danger = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
