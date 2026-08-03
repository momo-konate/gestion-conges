import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-details-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-details-modal.component.html'
})
export class EmployeeDetailsModalComponent {
  @Input() employeeDetail: any;
  @Input() currentEmployeeSolde: any;
  @Input() editingSolde: boolean = false;
  @Input() newJoursAcquis: number = 30;
  @Input() currentYear!: number;

  @Output() close = new EventEmitter<void>();
  @Output() saveSolde = new EventEmitter<number>();
  @Output() startEditingSolde = new EventEmitter<void>();
  @Output() cancelEditingSolde = new EventEmitter<void>();
  @Output() newJoursAcquisChange = new EventEmitter<number>();

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  onJoursAcquisInput(event: Event) {
    const val = Number((event.target as HTMLInputElement).value);
    this.newJoursAcquisChange.emit(val);
  }
}
