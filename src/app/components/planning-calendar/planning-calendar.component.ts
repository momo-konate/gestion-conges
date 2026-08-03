import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-planning-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './planning-calendar.component.html'
})
export class PlanningCalendarComponent {
  @Input() calendarDays: any[] = [];
  @Input() calendarDate!: Date;
  @Input() departements: any[] = [];
  @Input() selectedCalendarDepId: number | null = null;
  @Input() isAdmin: boolean = false;
  @Input() calendarDemandes: any[] = [];

  @Output() changeMonth = new EventEmitter<number>();
  @Output() changeFilterDep = new EventEmitter<number | null>();
  @Output() openMotif = new EventEmitter<string>();

  toNumber(val: any): number {
    return Number(val);
  }

  getCalendarMonthLabel(): string {
    const months = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    return `${months[this.calendarDate.getMonth()]} ${this.calendarDate.getFullYear()}`;
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  getDemandesForDay(dayDate: Date): any[] {
    const y = dayDate.getFullYear();
    const m = String(dayDate.getMonth() + 1).padStart(2, '0');
    const d = String(dayDate.getDate()).padStart(2, '0');
    const dayStr = `${y}-${m}-${d}`;

    return this.calendarDemandes.filter(demande => {
      const startStr = demande.dateDebut.substring(0, 10);
      const endStr = demande.dateFin.substring(0, 10);
      return dayStr >= startStr && dayStr <= endStr;
    });
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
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

  onFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.changeFilterDep.emit(value ? Number(value) : null);
  }
}
