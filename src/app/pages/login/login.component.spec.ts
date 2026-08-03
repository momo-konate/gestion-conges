import { TestBed, ComponentFixture } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceMock: any;
  let routerMock: any;

  beforeEach(() => {
    authServiceMock = {
      login: vi.fn()
    };
    routerMock = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, LoginComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have an invalid form initially', () => {
    expect(component.loginForm.valid).toBeFalsy();
  });

  it('should navigate to dashboard on successful login', () => {
    authServiceMock.login.mockReturnValue(of({}));
    component.loginForm.patchValue({ email: 'test@email.com', motDePasse: 'password123' });

    expect(component.loginForm.valid).toBeTruthy();
    component.onSubmit();

    expect(authServiceMock.login).toHaveBeenCalledWith({ email: 'test@email.com', motDePasse: 'password123' });
    expect(component.isLoading()).toBeFalsy();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should show error message on failed login', () => {
    const errorResponse = { error: { erreur: 'Mauvais identifiants' } };
    authServiceMock.login.mockReturnValue(throwError(() => errorResponse));
    component.loginForm.patchValue({ email: 'test@email.com', motDePasse: 'password123' });

    component.onSubmit();

    expect(component.isLoading()).toBeFalsy();
    expect(component.errorMessage()).toBe('Mauvais identifiants');
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});
