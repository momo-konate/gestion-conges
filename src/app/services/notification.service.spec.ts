import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [NotificationService]
    });
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a toast and automatically remove it after duration', () => {
    service.success('Connexion réussie');

    let currentToasts = service.toasts();
    expect(currentToasts.length).toBe(1);
    expect(currentToasts[0].message).toBe('Connexion réussie');
    expect(currentToasts[0].type).toBe('success');

    // Fast-forward time
    vi.advanceTimersByTime(4000);

    currentToasts = service.toasts();
    expect(currentToasts.length).toBe(0);
  });

  it('should allow manually removing a toast', () => {
    service.info('Info toast');
    service.warning('Warning toast');

    let currentToasts = service.toasts();
    expect(currentToasts.length).toBe(2);

    const firstToastId = currentToasts[0].id;
    service.remove(firstToastId);

    currentToasts = service.toasts();
    expect(currentToasts.length).toBe(1);
    expect(currentToasts[0].message).toBe('Warning toast');
  });

  it('should support error and warning methods', () => {
    service.error('Erreur!');
    service.warning('Alerte!');

    const currentToasts = service.toasts();
    expect(currentToasts[0].type).toBe('error');
    expect(currentToasts[1].type).toBe('warning');
  });
});
