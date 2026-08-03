import { TestBed, ComponentFixture } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { DashboardFacade } from '../../services/dashboard.facade';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { describe, beforeEach, it, expect, vi } from 'vitest';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let facadeMock: any;

  beforeEach(() => {
    facadeMock = {
      init: vi.fn(),
      downloadJustificatif: vi.fn(),
      user: signal({ id: 1, email: 'admin@email.com', role: 'ADMIN' }),
      soldes: signal([]),
      demandes: signal([]),
      employes: signal([]),
      departements: signal([]),
      types: signal([]),
      activeTab: signal('validation'),
      isModalOpen: signal(false),
      employeId: signal(1),
      selectedEmployeeDetail: signal(null),
      selectedValidationMessage: signal(null),
      selectedMotif: signal(null),
      calendarDate: signal(new Date()),
      selectedCalendarDepId: signal(null),
      searchTerm: signal(''),
      isAdmin: signal(true),
      pendingCount: signal(0),
      userDepartmentId: signal(null),
      calendarDemandes: signal([]),
      calendarDays: signal([]),
      filteredEmployes: signal([]),
      personalDemandes: signal([]),
      allDemandes: signal([]),
      
      // Getter proxies defined directly on the mock facade for template bindings
      adminModalType: signal(''),
      selectedItem: signal(null),
      editingSolde: signal(false),
      newJoursAcquis: signal(30),
      currentEmployeeSolde: signal(null),
      employeeForm: { value: {}, invalid: false, reset: vi.fn() },
      depForm: { value: {}, invalid: false, reset: vi.fn() },
      typeForm: { value: {}, invalid: false, reset: vi.fn() },

      admin: {
        adminModalType: signal(''),
        selectedItem: signal(null),
        editingSolde: signal(false),
        newJoursAcquis: signal(30),
        currentEmployeeSolde: signal(null),
        employeeForm: { value: {}, invalid: false, reset: vi.fn() },
        depForm: { value: {}, invalid: false, reset: vi.fn() },
        typeForm: { value: {}, invalid: false, reset: vi.fn() }
      }
    };

    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: []
    })
    .overrideComponent(DashboardComponent, {
      set: {
        providers: [
          { provide: DashboardFacade, useValue: facadeMock }
        ],
        schemas: [NO_ERRORS_SCHEMA]
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call facade.init on ngOnInit', () => {
    fixture.detectChanges(); // triggers ngOnInit
    expect(facadeMock.init).toHaveBeenCalled();
  });
});
