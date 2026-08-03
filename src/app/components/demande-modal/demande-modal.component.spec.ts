import { TestBed, ComponentFixture } from '@angular/core/testing';
import { DemandeModalComponent } from './demande-modal.component';
import { DemandeCongeService } from '../../services/demande-conge.service';
import { TypeCongeService } from '../../services/type-conge.service';
import { SoldeCongeService } from '../../services/solde-conge.service';
import { NotificationService } from '../../services/notification.service';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';

describe('DemandeModalComponent', () => {
  let component: DemandeModalComponent;
  let fixture: ComponentFixture<DemandeModalComponent>;
  let typeServiceMock: any;
  let demandeServiceMock: any;
  let soldeServiceMock: any;
  let notificationMock: any;

  beforeEach(() => {
    typeServiceMock = {
      types: vi.fn(() => []),
      listerTous: vi.fn(() => of([]))
    };
    demandeServiceMock = {
      creer: vi.fn(() => of({ id: 5 })),
      uploadJustificatif: vi.fn(() => of({}))
    };
    soldeServiceMock = {
      soldes: vi.fn(() => [{ joursRestants: 30 }]),
      getByEmployeEtAnnee: vi.fn(() => of([]))
    };
    notificationMock = {
      success: vi.fn(),
      error: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, DemandeModalComponent],
      providers: [
        { provide: TypeCongeService, useValue: typeServiceMock },
        { provide: DemandeCongeService, useValue: demandeServiceMock },
        { provide: SoldeCongeService, useValue: soldeServiceMock },
        { provide: NotificationService, useValue: notificationMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DemandeModalComponent);
    component = fixture.componentInstance;
    component.employeId = 10;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept valid file types and sizes', () => {
    const file = new File(['file content'], 'medical.pdf', { type: 'application/pdf' });
    
    // Simulate dropping file
    const dropEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        files: [file] as any
      }
    } as any;

    component.onDrop(dropEvent);
    expect(component.selectedFile()).toEqual(file);
  });

  it('should reject invalid file types', () => {
    const file = new File(['text content'], 'invalid.txt', { type: 'text/plain' });
    const dropEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        files: [file] as any
      }
    } as any;

    component.onDrop(dropEvent);
    expect(component.selectedFile()).toBeNull();
    expect(notificationMock.error).toHaveBeenCalledWith('Format de fichier invalide. Veuillez joindre un PDF ou une image (PNG, JPG, GIF).');
  });

  it('should upload justification file after request creation', () => {
    const file = new File(['content'], 'medical.pdf', { type: 'application/pdf' });
    component.selectedFile.set(file);

    component.form.patchValue({
      typeId: '1',
      dateDebut: '2026-08-10',
      dateFin: '2026-08-12',
      motif: 'Rendez-vous médical'
    });
    component.computedDays.set(3);

    component.onSubmit();

    expect(demandeServiceMock.creer).toHaveBeenCalled();
    expect(demandeServiceMock.uploadJustificatif).toHaveBeenCalledWith(5, file);
  });
});
