import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EmployeService } from './employe.service';
import { NotificationService } from './notification.service';
import { UserRequest, UserResponse, EmployeRequest, EmployeResponse } from '../models/conge.models';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';

describe('EmployeService', () => {
  let service: EmployeService;
  let httpMock: HttpTestingController;
  let notificationMock: any;

  beforeEach(() => {
    notificationMock = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EmployeService,
        { provide: NotificationService, useValue: notificationMock }
      ]
    });

    service = TestBed.inject(EmployeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should list all users and update employes signal', () => {
    const dummyUsers: UserResponse[] = [
      { id: 1, nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@email.com', telephone: '1234567890', actif: true, role: 'EMPLOYE' }
    ];

    service.listerTous().subscribe(data => {
      expect(data).toEqual(dummyUsers);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/utilisateurs');
    expect(req.request.method).toBe('GET');
    req.flush(dummyUsers);

    expect(service.employes()).toEqual(dummyUsers);
  });

  it('should list all detailed employes and update signal', () => {
    const dummyDetailed: any[] = [
      { id: 1, poste: 'Developpeur', dateEmbauche: '2026-01-01', utilisateur: {} }
    ];

    service.listerTousEmployes().subscribe(data => {
      expect(data).toEqual(dummyDetailed);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/employes');
    expect(req.request.method).toBe('GET');
    req.flush(dummyDetailed);

    expect(service.allDetailedEmployes()).toEqual(dummyDetailed);
  });

  it('should list employes by manager and update signal', () => {
    const dummyUsers: UserResponse[] = [
      { id: 2, nom: 'Martin', prenom: 'Sophie', email: 'sophie.martin@email.com', telephone: '0987654321', actif: true, role: 'EMPLOYE' }
    ];

    service.listerParManager(1).subscribe(data => {
      expect(data).toEqual(dummyUsers);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/employes/manager/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyUsers);

    expect(service.employes()).toEqual(dummyUsers);
  });

  it('should get employe by id', () => {
    const dummyUser: UserResponse = { id: 1, nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@email.com', telephone: '1234567890', actif: true, role: 'EMPLOYE' };

    service.getById(1).subscribe(data => {
      expect(data).toEqual(dummyUser);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/employes/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyUser);
  });

  it('should create user', () => {
    const request: UserRequest = { nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@email.com', motDePasse: 'pass', telephone: '123', role: 'EMPLOYE' };

    service.creerUtilisateur(request).subscribe(data => {
      expect(data).toEqual(request);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/utilisateurs');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(request);
  });

  it('should create employe and notify', () => {
    const request: EmployeRequest = { poste: 'Designer', sexe: 'M', dateNaissance: '1990-01-01', dateEmbauche: '2020-01-01', utilisateurId: 1, departementId: 1 };
    const response: EmployeResponse = { id: 1, poste: 'Designer', sexe: 'M', dateNaissance: '1990-01-01', dateEmbauche: '2020-01-01', utilisateurId: 1, departementId: 1, nomComplet: 'Jean Paul', departementNom: 'IT' };

    service.creerEmploye(request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/employes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Profil collaborateur créé avec succès.');
  });

  it('should modify employe and notify', () => {
    const request: EmployeRequest = { poste: 'Lead Designer', sexe: 'M', dateNaissance: '1990-01-01', dateEmbauche: '2020-01-01', utilisateurId: 1, departementId: 1 };
    const response: EmployeResponse = { id: 1, ...request, nomComplet: 'Jean Paul', departementNom: 'IT' };

    service.modifier(1, request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/employes/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(response);

    expect(notificationMock.success).toHaveBeenCalledWith('Profil collaborateur mis à jour.');
  });

  it('should delete employe and warn', () => {
    service.supprimer(1).subscribe();

    const req = httpMock.expectOne('http://localhost:8087/api/employes/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});

    expect(notificationMock.warning).toHaveBeenCalledWith('Collaborateur retiré.');
  });

  it('should deactivate user and notify', () => {
    service.desactiverUtilisateur(1).subscribe();

    const req = httpMock.expectOne('http://localhost:8087/api/utilisateurs/1/desactiver');
    expect(req.request.method).toBe('PUT');
    req.flush({});

    expect(notificationMock.success).toHaveBeenCalledWith('Statut de l\'utilisateur modifié.');
  });
});
