import { TestBed } from '@angular/core/testing';
import { DashboardFacade } from './dashboard.facade';
import { AuthService } from './auth.service';
import { SoldeCongeService } from './solde-conge.service';
import { DemandeCongeService } from './demande-conge.service';
import { EmployeService } from './employe.service';
import { DepartementService } from './departement.service';
import { TypeCongeService } from './type-conge.service';
import { NotificationService } from './notification.service';
import { DashboardAdminService } from './dashboard-admin.service';
import { PdfExportService } from './pdf-export.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';

describe('DashboardFacade', () => {
  let facade: DashboardFacade;
  let authServiceMock: any;
  let soldeServiceMock: any;
  let demandeServiceMock: any;
  let empServiceMock: any;
  let depServiceMock: any;
  let typeServiceMock: any;
  let notificationMock: any;
  let adminServiceMock: any;
  let pdfExportServiceMock: any;
  let routerMock: any;

  beforeEach(() => {
    authServiceMock = {
      currentUser: vi.fn(() => ({ id: 1, email: 'admin@email.com', role: 'ADMIN' })),
      activeTab: vi.fn(() => 'validation')
    };
    soldeServiceMock = {
      soldes: vi.fn(() => []),
      getByEmployeEtAnnee: vi.fn(() => of([]))
    };
    demandeServiceMock = {
      demandes: vi.fn(() => []),
      allDemandes: vi.fn(() => []),
      listerParEmploye: vi.fn(() => of([])),
      listerToutes: vi.fn(() => of([])),
      annuler: vi.fn(() => of({})),
      validerAvecCommentaire: vi.fn(() => of({})),
      downloadJustificatif: vi.fn(() => of(new Blob()))
    };
    empServiceMock = {
      employes: vi.fn(() => []),
      allDetailedEmployes: vi.fn(() => []),
      listerTousEmployes: vi.fn(() => of([])),
      listerTous: vi.fn(() => of([]))
    };
    depServiceMock = {
      departements: vi.fn(() => []),
      listerTous: vi.fn(() => of([]))
    };
    typeServiceMock = {
      types: vi.fn(() => []),
      listerTous: vi.fn(() => of([]))
    };
    notificationMock = {
      success: vi.fn(),
      error: vi.fn()
    };
    adminServiceMock = {
      initForms: vi.fn(),
      closeAdminModal: vi.fn(),
      openAdminAddModal: vi.fn()
    };
    pdfExportServiceMock = {
      exportApprovedLeaves: vi.fn()
    };
    routerMock = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        DashboardFacade,
        { provide: AuthService, useValue: authServiceMock },
        { provide: SoldeCongeService, useValue: soldeServiceMock },
        { provide: DemandeCongeService, useValue: demandeServiceMock },
        { provide: EmployeService, useValue: empServiceMock },
        { provide: DepartementService, useValue: depServiceMock },
        { provide: TypeCongeService, useValue: typeServiceMock },
        { provide: NotificationService, useValue: notificationMock },
        { provide: DashboardAdminService, useValue: adminServiceMock },
        { provide: PdfExportService, useValue: pdfExportServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    facade = TestBed.inject(DashboardFacade);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should proxy close and open modals to admin service', () => {
    facade.openAdminAddModal('employee');
    expect(adminServiceMock.openAdminAddModal).toHaveBeenCalledWith('employee');

    facade.closeAdminModal();
    expect(adminServiceMock.closeAdminModal).toHaveBeenCalled();
  });

  it('should delegate PDF export to pdfExportService', () => {
    facade.exporterCongesValides();
    expect(pdfExportServiceMock.exportApprovedLeaves).toHaveBeenCalled();
  });

  it('should call downloadJustificatif on the service and trigger document download', () => {
    // Mock global URL methods
    const originalCreateObjectURL = window.URL.createObjectURL;
    const originalRevokeObjectURL = window.URL.revokeObjectURL;
    window.URL.createObjectURL = vi.fn(() => 'blob:url');
    window.URL.revokeObjectURL = vi.fn();

    facade.downloadJustificatif(5, 'file.pdf');

    expect(demandeServiceMock.downloadJustificatif).toHaveBeenCalledWith(5);
    expect(window.URL.createObjectURL).toHaveBeenCalled();

    // Restore URL methods
    window.URL.createObjectURL = originalCreateObjectURL;
    window.URL.revokeObjectURL = originalRevokeObjectURL;
  });
});
