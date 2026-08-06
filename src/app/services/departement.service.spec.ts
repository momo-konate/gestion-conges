import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DepartementService } from './departement.service';
import { NotificationService } from './notification.service';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';

describe('DepartementService', () => {
  let service: DepartementService;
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
        DepartementService,
        { provide: NotificationService, useValue: notificationMock }
      ]
    });

    service = TestBed.inject(DepartementService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should list all departements and update signal', () => {
    const dummyDepartements: any[] = [
      { id: 1, nom: 'IT', description: 'Technologie' }
    ];

    service.listerTous().subscribe(data => {
      expect(data).toEqual(dummyDepartements);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/departements');
    expect(req.request.method).toBe('GET');
    req.flush(dummyDepartements);

    expect(service.departements()).toEqual(dummyDepartements);
  });

  it('should get a departement by id', () => {
    const dummyDepartement = { id: 1, nom: 'IT', description: 'Technologie' };

    service.getById(1).subscribe(data => {
      expect(data).toEqual(dummyDepartement);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/departements/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyDepartement);
  });

  it('should create a departement and notify', () => {
    const request = { nom: 'HR', description: 'Human Resources' };
    const response = { id: 2, ...request };

    service.creer(request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/departements');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Département créé avec succès.');
  });

  it('should update a departement and notify', () => {
    const request = { nom: 'IT Devs', description: 'Tech Development' };
    const response = { id: 1, ...request };

    service.modifier(1, request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/departements/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Département mis à jour avec succès.');
  });

  it('should delete a departement and notify', () => {
    service.supprimer(1).subscribe();

    const req = httpMock.expectOne('http://localhost:8087/api/departements/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});

    expect(notificationMock.success).toHaveBeenCalledWith('Département supprimé.');
  });
});
