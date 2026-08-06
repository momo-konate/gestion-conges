import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DemandeCongeService } from './demande-conge.service';
import { NotificationService } from './notification.service';
import { DemandeCongeRequest, DemandeCongeResponse } from '../models/conge.models';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';

describe('DemandeCongeService', () => {
  let service: DemandeCongeService;
  let httpMock: HttpTestingController;
  let notificationMock: any;

  beforeEach(() => {
    notificationMock = {
      success: vi.fn(),
      error: vi.fn(),
      info: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DemandeCongeService,
        { provide: NotificationService, useValue: notificationMock }
      ]
    });

    service = TestBed.inject(DemandeCongeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all leave requests and set allDemandes signal', () => {
    const dummyDemandes: DemandeCongeResponse[] = [
      { id: 1, employeId: 10, typeId: 1, dateDebut: '2026-08-10', dateFin: '2026-08-15', nombreJours: 5, statut: 'EN_ATTENTE', motif: 'Vacances', dateDemande: '2026-08-01', employeNomComplet: 'Jean Dupont', typeLibelle: 'Congé Payé' }
    ];

    service.listerToutes().subscribe(data => {
      expect(data).toEqual(dummyDemandes);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/demandes-conge');
    expect(req.request.method).toBe('GET');
    req.flush(dummyDemandes);

    expect(service.allDemandes()).toEqual(dummyDemandes);
  });

  it('should get requests by employee and set demandes signal', () => {
    const dummyDemandes: DemandeCongeResponse[] = [
      { id: 2, employeId: 10, typeId: 2, dateDebut: '2026-09-01', dateFin: '2026-09-02', nombreJours: 1, statut: 'APPROUVEE', motif: 'Rendez-vous', dateDemande: '2026-08-02', employeNomComplet: 'Jean Dupont', typeLibelle: 'RTT' }
    ];

    service.listerParEmploye(10).subscribe(data => {
      expect(data).toEqual(dummyDemandes);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/demandes-conge/employe/10');
    expect(req.request.method).toBe('GET');
    req.flush(dummyDemandes);

    expect(service.demandes()).toEqual(dummyDemandes);
  });

  it('should create a leave request and trigger notification', () => {
    const request: DemandeCongeRequest = { employeId: 10, typeId: 1, dateDebut: '2026-08-10', dateFin: '2026-08-15', motif: 'Vacances' };
    const response: DemandeCongeResponse = { id: 1, ...request, nombreJours: 5, statut: 'EN_ATTENTE', dateDemande: '2026-08-03', employeNomComplet: 'Jean Dupont', typeLibelle: 'Congé Payé' };

    service.creer(request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/demandes-conge');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Votre demande de congé a été enregistrée avec succès.');
  });

  it('should cancel a request and trigger notification', () => {
    service.annuler(5).subscribe();

    const req = httpMock.expectOne('http://localhost:8087/api/demandes-conge/5/annuler');
    expect(req.request.method).toBe('PUT');
    req.flush({});

    expect(notificationMock.success).toHaveBeenCalledWith('La demande de congé a été annulée.');
  });

  it('should validate request with comment and trigger notification', () => {
    service.validerAvecCommentaire(5, 1, 'APPROUVEE', 'Bonnes vacances').subscribe();

    const req = httpMock.expectOne('http://localhost:8087/api/validations');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ demandeId: 5, managerId: 1, decision: 'APPROUVEE', commentaire: 'Bonnes vacances' });
    req.flush({});

    expect(notificationMock.success).toHaveBeenCalledWith('Demande de congé approuvée.');
  });

  it('should upload justification file and trigger notification', () => {
    const file = new File(['justificatif content'], 'justificatif.pdf', { type: 'application/pdf' });
    const response: DemandeCongeResponse = {
      id: 5,
      employeId: 10,
      typeId: 1,
      dateDebut: '2026-08-10',
      dateFin: '2026-08-15',
      nombreJours: 5,
      statut: 'EN_ATTENTE',
      dateDemande: '2026-08-03',
      employeNomComplet: 'Jean Dupont',
      typeLibelle: 'Congé Payé',
      motif: 'Vacances'
    };

    service.uploadJustificatif(5, file).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/demandes-conge/5/justificatif');
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTruthy();
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Justificatif téléversé avec succès.');
  });
});
