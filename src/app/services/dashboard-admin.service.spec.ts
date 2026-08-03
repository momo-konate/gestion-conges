import { TestBed } from '@angular/core/testing';
import { DashboardAdminService } from './dashboard-admin.service';
import { EmployeService } from './employe.service';
import { DepartementService } from './departement.service';
import { TypeCongeService } from './type-conge.service';
import { SoldeCongeService } from './solde-conge.service';
import { NotificationService } from './notification.service';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { describe, beforeEach, it, expect, vi } from 'vitest';

describe('DashboardAdminService', () => {
  let service: DashboardAdminService;
  let empServiceMock: any;
  let depServiceMock: any;
  let typeServiceMock: any;
  let soldeServiceMock: any;
  let notificationMock: any;

  beforeEach(() => {
    empServiceMock = {
      creerUtilisateur: vi.fn(),
      creerEmploye: vi.fn(),
      desactiverUtilisateur: vi.fn()
    };
    depServiceMock = {
      creer: vi.fn(),
      modifier: vi.fn(),
      supprimer: vi.fn()
    };
    typeServiceMock = {
      creer: vi.fn(),
      modifier: vi.fn(),
      supprimer: vi.fn()
    };
    soldeServiceMock = {
      creer: vi.fn(),
      modifier: vi.fn()
    };
    notificationMock = {
      success: vi.fn(),
      error: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      providers: [
        DashboardAdminService,
        FormBuilder,
        { provide: EmployeService, useValue: empServiceMock },
        { provide: DepartementService, useValue: depServiceMock },
        { provide: TypeCongeService, useValue: typeServiceMock },
        { provide: SoldeCongeService, useValue: soldeServiceMock },
        { provide: NotificationService, useValue: notificationMock }
      ]
    });

    service = TestBed.inject(DashboardAdminService);
    service.initForms();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open and close admin modals and reset forms', () => {
    service.openAdminAddModal('employee');
    expect(service.adminModalType()).toBe('employee');

    service.closeAdminModal();
    expect(service.adminModalType()).toBe('');
    expect(service.selectedItem()).toBeNull();
  });

  it('should initialize editing solde with current solde values', () => {
    service.currentEmployeeSolde.set({ id: 1, joursAcquis: 22 });
    service.startEditingSolde();

    expect(service.editingSolde()).toBeTruthy();
    expect(service.newJoursAcquis()).toBe(22);
  });
});
