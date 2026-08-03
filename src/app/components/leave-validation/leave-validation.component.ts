import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-leave-validation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leave-validation.component.html'
})
export class LeaveValidationComponent {
  @Input() allDemandes: any[] = [];

  @Output() approve = new EventEmitter<number>();
  @Output() reject = new EventEmitter<number>();
  @Output() openMotif = new EventEmitter<string>();
  @Output() openValidationMessage = new EventEmitter<string>();
  @Output() exportPdf = new EventEmitter<void>();
  @Output() exportExcel = new EventEmitter<void>();
  @Output() downloadJustificatif = new EventEmitter<{ id: number, filename: string }>();

  hasApprovedLeaves(): boolean {
    return this.allDemandes.some(d => d.statut === 'APPROUVEE');
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'EN_ATTENTE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'APPROUVEE':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'REFUSEE':
        return 'bg-red-50 text-red-750 border-red-150';
      case 'ANNULEE':
        return 'bg-gray-50 text-gray-500 border-gray-250';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'APPROUVEE': return 'Approuvée';
      case 'REFUSEE': return 'Refusée';
      case 'ANNULEE': return 'Annulée';
      default: return status;
    }
  }
}
