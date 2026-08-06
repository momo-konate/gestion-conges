import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let notificationMock: any;

  beforeEach(() => {
    // Clear localStorage to start fresh
    localStorage.clear();

    notificationMock = {
      success: vi.fn(),
      error: vi.fn(),
      info: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: NotificationService, useValue: notificationMock }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with logged out state', () => {
    expect(service.isLoggedIn()).toBeFalsy();
    expect(service.userRole()).toBeNull();
  });

  it('should login and set session', () => {
    const dummyResponse = {
      token: 'header.eyJzdWIiOiJ0ZXN0QGVtYWlsLmNvbSIsInJvbGUiOiJFTVBMT1lFIiwiaWF0IjoxNzg1NzY4NTkyLCJleHAiOjE3ODU4NTQ5OTJ9.signature',
      id: 2,
      nom: 'Dupont',
      prenom: 'Jean',
      email: 'test@email.com',
      role: 'EMPLOYE' as const
    };

    service.login({ email: 'test@email.com', motDePasse: 'password' }).subscribe(res => {
      expect(res).toEqual(dummyResponse);
    });

    const req = httpMock.expectOne('http://localhost:8087/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(dummyResponse);

    expect(service.isLoggedIn()).toBeTruthy();
    expect(service.userRole()).toBe('EMPLOYE');
    expect(service.token()).toBe(dummyResponse.token);
    expect(localStorage.getItem('token')).toBe(dummyResponse.token);
  });

  it('should logout and clear session', () => {
    // Pre-populate session
    localStorage.setItem('token', 'some-token');
    localStorage.setItem('currentUser', JSON.stringify({ email: 'test@email.com', role: 'EMPLOYE' }));

    // Trigger loadSession to populate signals
    service['loadSession']();

    expect(service.isLoggedIn()).toBeTruthy();

    service.logout();

    expect(service.isLoggedIn()).toBeFalsy();
    expect(service.token()).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
