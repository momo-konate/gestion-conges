import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

/**
 * J'ai conçu ce composant de modale pour les formulaires d'administration (création/édition d'employés, départements, types de congés).
 * Il regroupe l'ensemble des contrôles réactifs et des événements de soumission.
 */
@Component({
  selector: 'app-admin-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-form-modal.component.html'
})
export class AdminFormModalComponent {
  @Input() adminModalType: string = '';
  @Input() employeeForm!: FormGroup;
  @Input() depForm!: FormGroup;
  @Input() typeForm!: FormGroup;
  @Input() departements: any[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() submitEmployee = new EventEmitter<void>();
  @Output() submitDepartment = new EventEmitter<void>();
  @Output() submitType = new EventEmitter<void>();

  getAdminModalTitle(): string {
    switch (this.adminModalType) {
      case 'employee': return 'Nouveau collaborateur';
      case 'department': return 'Nouveau département';
      case 'dep-edit': return 'Modifier le département';
      case 'type': return 'Nouveau motif de congé';
      case 'type-edit': return 'Modifier le motif de congé';
      default: return '';
    }
  }
}
