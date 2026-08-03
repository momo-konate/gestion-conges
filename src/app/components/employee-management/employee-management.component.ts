import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-management.component.html'
})
export class EmployeeManagementComponent {
  @Input() filteredEmployes: any[] = [];
  @Input() searchTerm: string = '';
  @Input() currentUserId: number | undefined;

  @Output() details = new EventEmitter<any>();
  @Output() disable = new EventEmitter<number>();
  @Output() addEmployee = new EventEmitter<void>();
  @Output() searchChange = new EventEmitter<string>();

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchChange.emit(input.value);
  }
}
