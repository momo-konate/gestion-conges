import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { SoldeCongeService } from './solde-conge.service';
import { DemandeCongeService } from './demande-conge.service';
import { EmployeService } from './employe.service';
import { DepartementService } from './departement.service';
import { TypeCongeService } from './type-conge.service';
import { NotificationService } from './notification.service';
import { DashboardAdminService } from './dashboard-admin.service';
import { PdfExportService } from './pdf-export.service';
import { ExcelExportService } from './excel-export.service';

/**
 * J'ai créé cette façade (Facade Pattern) pour centraliser l'accès aux différents services métier (demandes, employés, départements, soldes, auth).
 * Elle offre une API unifiée aux composants de tableau de bord et découple totalement la vue de la logique complexe d'orchestration.
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardFacade {
  // J'injecte les services métiers et utilitaires requis via l'API inject() d'Angular
  private authService = inject(AuthService);
  private soldeService = inject(SoldeCongeService);
  private demandeService = inject(DemandeCongeService);
  private empService = inject(EmployeService);
  private depService = inject(DepartementService);
  private typeService = inject(TypeCongeService);
  private notification = inject(NotificationService);
  private router = inject(Router);
  public admin = inject(DashboardAdminService);
  private pdfExportService = inject(PdfExportService);
  private excelExportService = inject(ExcelExportService);

  exporterCongesValides() {
    this.pdfExportService.exportApprovedLeaves(this.demandeService.allDemandes());
  }

  exporterToutesDemandesExcel() {
    this.excelExportService.exportDemandesToExcel(this.demandeService.allDemandes());
  }

  exporterMesDemandesExcel() {
    this.excelExportService.exportDemandesToExcel(this.demandeService.demandes());
  }

  downloadJustificatif(id: number, filename: string) {
    this.demandeService.downloadJustificatif(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.notification.error('Erreur lors du téléchargement du justificatif.');
      }
    });
  }

  // Proxied Admin Form Groups and Signals
  get employeeForm() { return this.admin.employeeForm; }
  get depForm() { return this.admin.depForm; }
  get typeForm() { return this.admin.typeForm; }
  get adminModalType() { return this.admin.adminModalType; }
  get selectedItem() { return this.admin.selectedItem; }
  get editingSolde() { return this.admin.editingSolde; }
  get newJoursAcquis() { return this.admin.newJoursAcquis; }
  get currentEmployeeSolde() { return this.admin.currentEmployeeSolde; }

  // Proxied Admin Methods
  closeAdminModal() { this.admin.closeAdminModal(); }
  openAdminAddModal(type: string) { this.admin.openAdminAddModal(type); }
  openEditDepModal(dep: any) { this.admin.openEditDepModal(dep); }
  openEditTypeModal(type: any) { this.admin.openEditTypeModal(type); }
  submitEmployee() { this.admin.submitEmployee(() => this.refreshData()); }
  submitDepartment() { this.admin.submitDepartment(() => this.refreshData()); }
  submitType() { this.admin.submitType(() => this.refreshData()); }
  saveEmployeeSolde(empId: number) { this.admin.saveEmployeeSolde(empId, () => this.refreshData()); }
  deleteDepartment(id: number) { this.admin.deleteDepartment(id, () => this.refreshData()); }
  deleteType(id: number) { this.admin.deleteType(id, () => this.refreshData()); }
  disableEmployee(id: number) { this.admin.disableEmployee(id, () => this.refreshData()); }
  enableEmployee(id: number) { this.admin.enableEmployee(id, () => this.refreshData()); }

  // Core Data Signals from Services
  user = this.authService.currentUser;
  soldes = this.soldeService.soldes;
  demandes = this.demandeService.demandes;
  employes = this.empService.employes;
  allDetailedEmployes = this.empService.allDetailedEmployes;
  departements = this.depService.departements;
  types = this.typeService.types;

  // Local UI State Signals
  currentYear = new Date().getFullYear();
  activeTab = this.authService.activeTab;
  isModalOpen = signal<boolean>(false);
  employeId = signal<number | null>(null);
  selectedEmployeeDetail = signal<any | null>(null);
  selectedValidationMessage = signal<string | null>(null);
  selectedMotif = signal<string | null>(null);

  // Calendar Planning Signals
  calendarDate = signal<Date>(new Date());
  selectedCalendarDepId = signal<number | null>(null);
  searchTerm = signal<string>('');

  // Computeds
  isAdmin = computed(() => this.user()?.role === 'ADMIN');
  pendingCount = computed(() => this.demandeService.allDemandes().filter(d => d.statut === 'EN_ATTENTE').length);

  userDepartmentId = computed(() => {
    const currUser = this.user();
    if (!currUser) return null;
    const details = this.empService.allDetailedEmployes().find(
      e => e.utilisateurId === currUser.id || e.id === currUser.employeId
    );
    return details ? details.departementId : null;
  });

  calendarDemandes = computed(() => {
    const list = this.demandeService.allDemandes();
    const detailed = this.empService.allDetailedEmployes();
    const currentDepId = this.userDepartmentId();
    const adminMode = this.isAdmin();
    const selectedFilterDepId = this.selectedCalendarDepId();

    return list.filter(demande => {
      if (demande.statut !== 'APPROUVEE' && demande.statut !== 'EN_ATTENTE') return false;

      if (adminMode) {
        if (selectedFilterDepId) {
          const emp = detailed.find(e => e.id === demande.employeId);
          return emp ? emp.departementId === Number(selectedFilterDepId) : false;
        }
        return true;
      } else {
        if (!currentDepId) return false;
        const emp = detailed.find(e => e.id === demande.employeId);
        return emp ? emp.departementId === currentDepId : false;
      }
    });
  });

  calendarDays = computed(() => {
    const date = this.calendarDate();
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek < 0) startDayOfWeek = 6;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthDays - i),
        isCurrentMonth: false
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }

    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }

    return days;
  });

  filteredEmployes = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const list = this.employes();
    if (!term) return list;
    return list.filter(e => 
      e.nom.toLowerCase().includes(term) || 
      e.prenom.toLowerCase().includes(term) || 
      e.email.toLowerCase().includes(term)
    );
  });

  personalDemandes = computed(() => {
    const empId = this.employeId();
    if (!empId) return [];
    return [...this.demandes()]
      .filter(d => d.employeId === empId)
      .sort((a, b) => b.id - a.id);
  });

  allDemandes = computed(() => {
    const source = this.isAdmin() ? this.demandeService.allDemandes() : this.demandes();
    return [...source].sort((a, b) => b.id - a.id);
  });

  init() {
    this.admin.initForms();
    this.refreshData();
  }

  refreshData() {
    const currUser = this.user();
    if (currUser) {
      const empId = currUser.employeId || currUser.id;
      this.employeId.set(empId);
      
      this.soldeService.getByEmployeEtAnnee(empId, this.currentYear).subscribe();
      this.demandeService.listerParEmploye(empId).subscribe();

      this.empService.listerTousEmployes().subscribe();
      this.demandeService.listerToutes().subscribe();
      this.depService.listerTous().subscribe();

      if (currUser.role === 'ADMIN') {
        this.empService.listerTous().subscribe();
        this.typeService.listerTous().subscribe();
      }
    } else {
      this.router.navigate(['/login']);
    }
  }

  openRequestModal() {
    if (this.isAdmin()) {
      this.notification.error('Les administrateurs ne peuvent pas formuler de demandes de congé.');
      return;
    }
    this.isModalOpen.set(true);
  }

  closeRequestModal() {
    this.isModalOpen.set(false);
  }

  onRequestSuccess() {
    this.closeRequestModal();
    this.refreshData();
  }

  cancelRequest(id: number) {
    if (confirm('Souhaitez-vous vraiment annuler cette demande ?')) {
      this.demandeService.annuler(id).subscribe({
        next: () => this.refreshData()
      });
    }
  }

  approve(id: number) {
    const comment = prompt("Ajouter un message / commentaire pour le collaborateur (facultatif) :");
    if (comment === null) return;
    const managerId = this.employeId() || 1;
    const finalComment = comment.trim() || 'Demande acceptée par l\'administrateur.';
    
    this.demandeService.validerAvecCommentaire(id, managerId, 'APPROUVEE', finalComment).subscribe({
      next: () => this.refreshData(),
      error: (err: any) => {
        const errMsg = err.error?.erreur || err.error?.message || 'Erreur lors de la validation.';
        this.notification.error(errMsg);
      }
    });
  }

  reject(id: number) {
    const comment = prompt("Motif de refus / Message pour le collaborateur (obligatoire) :");
    if (comment === null) return;
    if (!comment.trim()) {
      this.notification.error('Un motif de refus est obligatoire.');
      return;
    }
    const managerId = this.employeId() || 1;
    
    this.demandeService.validerAvecCommentaire(id, managerId, 'REFUSEE', comment.trim()).subscribe({
      next: () => this.refreshData(),
      error: (err: any) => {
        const errMsg = err.error?.erreur || err.error?.message || 'Erreur lors du refus.';
        this.notification.error(errMsg);
      }
    });
  }

  showEmployeeDetails(user: any) {
    const details = this.empService.allDetailedEmployes().find(e => e.utilisateurId === user.id);
    const resolvedUser = details 
      ? { ...user, ...details } 
      : { ...user, poste: '-', departementNom: '-', managerNomComplet: '-', dateEmbauche: null, dateNaissance: null, sexe: '-' };
    
    this.selectedEmployeeDetail.set(resolvedUser);
    this.admin.editingSolde.set(false);
    this.admin.currentEmployeeSolde.set(null);

    const empId = resolvedUser.id || resolvedUser.employeId;
    if (empId) {
      this.soldeService.getByEmployeEtAnnee(empId, this.currentYear).subscribe({
        next: (response: any) => {
          const soldesList: any[] = Array.isArray(response) ? response : (response ? [response] : []);
          if (soldesList.length > 0) {
            this.admin.currentEmployeeSolde.set(soldesList[0]);
            this.admin.newJoursAcquis.set(soldesList[0].joursAcquis);
          } else {
            this.admin.currentEmployeeSolde.set({
              id: null,
              annee: this.currentYear,
              joursAcquis: 30,
              joursUtilises: 0,
              joursRestants: 30,
              employeId: empId
            });
            this.admin.newJoursAcquis.set(30);
          }
        }
      });
    }
  }

  startEditingSolde() {
    this.admin.startEditingSolde();
  }

  changeCalendarMonth(offset: number) {
    const current = this.calendarDate();
    const next = new Date(current.getFullYear(), current.getMonth() + offset, 1);
    this.calendarDate.set(next);
  }
}
