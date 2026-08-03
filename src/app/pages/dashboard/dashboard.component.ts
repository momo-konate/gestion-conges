import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DemandeModalComponent } from '../../components/demande-modal/demande-modal.component';
import { LeaveBalancesComponent } from '../../components/leave-balances/leave-balances.component';
import { PersonalHistoryComponent } from '../../components/personal-history/personal-history.component';
import { LeaveValidationComponent } from '../../components/leave-validation/leave-validation.component';
import { EmployeeManagementComponent } from '../../components/employee-management/employee-management.component';
import { OrganisationManagementComponent } from '../../components/organisation-management/organisation-management.component';
import { PlanningCalendarComponent } from '../../components/planning-calendar/planning-calendar.component';
import { EmployeeDetailsModalComponent } from '../../components/employee-details-modal/employee-details-modal.component';
import { AdminFormModalComponent } from '../../components/admin-form-modal/admin-form-modal.component';
import { TextModalComponent } from '../../components/text-modal/text-modal.component';
import { DashboardFacade } from '../../services/dashboard.facade';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DemandeModalComponent,
    LeaveBalancesComponent,
    PersonalHistoryComponent,
    LeaveValidationComponent,
    EmployeeManagementComponent,
    OrganisationManagementComponent,
    PlanningCalendarComponent,
    EmployeeDetailsModalComponent,
    AdminFormModalComponent,
    TextModalComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  providers: [DashboardFacade]
})
export class DashboardComponent implements OnInit {
  public facade = inject(DashboardFacade);

  ngOnInit() {
    this.facade.init();
  }
}
