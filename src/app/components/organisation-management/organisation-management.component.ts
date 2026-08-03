import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-organisation-management',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './organisation-management.component.html'
})
export class OrganisationManagementComponent {
  @Input() departements: any[] = [];
  @Input() types: any[] = [];

  @Output() addDepartment = new EventEmitter<void>();
  @Output() editDepartment = new EventEmitter<any>();
  @Output() addType = new EventEmitter<void>();
  @Output() editType = new EventEmitter<any>();
  @Output() deleteType = new EventEmitter<number>();

  getDepChef(dep: any): string {
    const desc = dep.description || dep.telephone || '';
    if (desc && desc.startsWith('{') && desc.endsWith('}')) {
      try {
        const parsed = JSON.parse(desc);
        return parsed.chef || '-';
      } catch (e) {
        return '-';
      }
    }
    return dep.prenom || dep.chefNom || '-';
  }

  getDepDesc(dep: any): string {
    const desc = dep.description || dep.telephone || '';
    if (desc && desc.startsWith('{') && desc.endsWith('}')) {
      try {
        const parsed = JSON.parse(desc);
        return parsed.desc || '';
      } catch (e) {
        return desc;
      }
    }
    return desc;
  }
}
