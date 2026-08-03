import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SoldeCongeService } from './solde-conge.service';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';

describe('SoldeCongeService', () => {
  let service: SoldeCongeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SoldeCongeService]
    });

    service = TestBed.inject(SoldeCongeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get soldes by employee and year and set soldes signal', () => {
    const dummySolde = { id: 1, employeId: 10, annee: 2026, joursAcquis: 30, joursRestants: 25, joursUtilises: 5 };

    service.getByEmployeEtAnnee(10, 2026).subscribe(data => {
      expect(data).toEqual(dummySolde);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/soldes-conge/employe/10/annee/2026');
    expect(req.request.method).toBe('GET');
    req.flush(dummySolde);

    expect(service.soldes()).toEqual([dummySolde]);
  });

  it('should create a solde', () => {
    const request = { employeId: 10, annee: 2026, joursAcquis: 30, joursRestants: 30, joursUtilises: 0 };
    const response = { id: 2, ...request };

    service.creer(request).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/soldes-conge');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(response);
  });

  it('should update a solde', () => {
    const request = { id: 1, employeId: 10, annee: 2026, joursAcquis: 30, joursRestants: 20, joursUtilises: 10 };

    service.modifier(1, request).subscribe(data => {
      expect(data).toEqual(request);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/soldes-conge/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(request);
  });
});
