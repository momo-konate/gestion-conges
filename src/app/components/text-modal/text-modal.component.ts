import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-text-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './text-modal.component.html'
})
export class TextModalComponent {
  @Input() title: string = '';
  @Input() message: string | null = '';

  @Output() close = new EventEmitter<void>();
}
