import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TypeCongeService } from './type-conge.service';
import { NotificationService } from './notification.service';
import { Response as ApiResponse } from '../models/conge.models';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';

describe('TypeCongeService', () => {
  let service: TypeCongeService;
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
        TypeCongeService,
        { provide: NotificationService, useValue: notificationMock }
      ]
    });

    service = TestBed.inject(TypeCongeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should list all types of leaves and update signal', () => {
    const dummyTypes: ApiResponse[] = [
      { id: 1, nom: 'PAYE', prenom: '', email: '', telephone: '', actif: true, role: 'EMPLOYE' }
    ];

    service.listerTous().subscribe(data => {
      expect(data).toEqual(dummyTypes);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/types-conge');
    expect(req.request.method).toBe('GET');
    req.flush(dummyTypes);

    expect(service.types()).toEqual(dummyTypes);
  });

  it('should get type conge by id', () => {
    const dummyType: ApiResponse = { id: 1, nom: 'PAYE', prenom: '', email: '', telephone: '', actif: true, role: 'EMPLOYE' };

    service.getById(1).subscribe(data => {
      expect(data).toEqual(dummyType);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/types-conge/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyType);
  });

  it('should create type conge and notify', () => {
    const request = { libelle: 'SICK', nombreJours: 25, description: 'Maladie' };
    const response: ApiResponse = { id: 2, nom: 'SICK', prenom: '', email: '', telephone: '', actif: true, role: 'EMPLOYE' };

    service.creer(request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/types-conge');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Type de congé créé avec succès.');
  });

  it('should modifier type conge and notify', () => {
    const request = { libelle: 'SICK UPDATED', nombreJours: 25, description: 'Maladie' };
    const response: ApiResponse = { id: 1, nom: 'SICK', prenom: '', email: '', telephone: '', actif: true, role: 'EMPLOYE' };

    service.modifier(1, request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/types-conge/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Type de congé mis à jour.');
  });

  it('should supprimer type conge and notify', () => {
    service.supprimer(1).subscribe();

    const req = httpMock.expectOne('http://localhost:8087/api/types-conge/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});

    expect(notificationMock.success).toHaveBeenCalledWith('Type de congé retiré.');
  });
});
