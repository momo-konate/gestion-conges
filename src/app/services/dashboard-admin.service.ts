import { Injectable, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { EmployeService } from './employe.service';
import { DepartementService } from './departement.service';
import { TypeCongeService } from './type-conge.service';
import { SoldeCongeService } from './solde-conge.service';
import { NotificationService } from './notification.service';
import { Request as ApiRequest } from '../models/conge.models';

/**
 * J'ai conçu ce service d'administration pour gérer la logique de modale, les formulaires réactifs
 * et les flux d'administration des employés, départements, types de congé et soldes.
 * Il applique le principe SRP en isolant l'état administratif des composants d'affichage.
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardAdminService {
  // J'injecte les services métier et le constructeur de formulaires réactifs
  private empService = inject(EmployeService);
  private depService = inject(DepartementService);
  private typeService = inject(TypeCongeService);
  private soldeService = inject(SoldeCongeService);
  private notification = inject(NotificationService);
  private fb = inject(FormBuilder);

  // Je gère les Signals d'état de l'interface d'administration
  adminModalType = signal<string>('');
  selectedItem = signal<any>(null);
  editingSolde = signal<boolean>(false);
  newJoursAcquis = signal<number>(30);
  currentEmployeeSolde = signal<any | null>(null);

  // Form Groups
  employeeForm!: FormGroup;
  depForm!: FormGroup;
  typeForm!: FormGroup;

  startEditingSolde() {
    const solde = this.currentEmployeeSolde();
    if (solde) {
      this.newJoursAcquis.set(solde.joursAcquis);
    }
    this.editingSolde.set(true);
  }

  initForms() {
    this.employeeForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required],
      role: ['EMPLOYE', Validators.required],
      motDePasse: ['password123', [Validators.required, Validators.minLength(8)]],
      dateNaissance: ['1990-01-01', Validators.required],
      dateEmbauche: [new Date().toISOString().split('T')[0], Validators.required],
      sexe: ['Homme', Validators.required],
      poste: ['Collaborateur', Validators.required],
      departementId: ['', Validators.required]
    });

    this.depForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      telephone: ['']
    });

    this.typeForm = this.fb.group({
      nom: ['', Validators.required],
      actif: [25, [Validators.required, Validators.min(1)]],
      telephone: ['']
    });
  }

  openAdminAddModal(type: string) {
    this.adminModalType.set(type);
  }

  closeAdminModal() {
    this.adminModalType.set('');
    this.selectedItem.set(null);
    this.employeeForm.reset({
      role: 'EMPLOYE',
      motDePasse: 'password123',
      dateNaissance: '1990-01-01',
      dateEmbauche: new Date().toISOString().split('T')[0],
      sexe: 'Homme',
      poste: 'Collaborateur',
      departementId: ''
    });
    this.depForm.reset();
    this.typeForm.reset({ actif: 25 });
  }

  submitEmployee(onSuccess: () => void) {
    if (this.employeeForm.invalid) return;
    const formVal = this.employeeForm.value;

    const userReq: ApiRequest = {
      nom: formVal.nom,
      prenom: formVal.prenom,
      email: formVal.email,
      motDePasse: formVal.motDePasse,
      telephone: formVal.telephone,
      role: formVal.role
    };

    this.empService.creerUtilisateur(userReq).pipe(
      switchMap(createRes => {
        const userId = createRes.utilisateur.id;
        const empReq = {
          utilisateurId: userId,
          dateEmbauche: formVal.dateEmbauche,
          dateNaissance: formVal.dateNaissance,
          sexe: formVal.sexe,
          poste: formVal.poste,
          departementId: Number(formVal.departementId)
        };
        return this.empService.creerEmploye(empReq);
      })
    ).subscribe({
      next: () => {
        this.closeAdminModal();
        onSuccess();
      },
      error: (err) => {
        console.error('Erreur lors de la création du collaborateur:', err);
        this.notification.error(err.error?.erreur || 'Erreur lors de la création du collaborateur.');
      }
    });
  }

  submitDepartment(onSuccess: () => void) {
    if (this.depForm.invalid) return;
    const chefVal = this.depForm.value.prenom || '';
    const descVal = this.depForm.value.telephone || '';
    const serializedData = JSON.stringify({ chef: chefVal, desc: descVal });

    const req = {
      nom: this.depForm.value.nom,
      prenom: chefVal || 'Departement',
      telephone: serializedData,
      email: `dep_${Date.now()}@entreprise.com`,
      motDePasse: 'password123',
      role: 'EMPLOYE',
      chefNom: chefVal || 'Departement',
      description: serializedData
    };

    const selected = this.selectedItem();
    if (this.adminModalType() === 'dep-edit' && selected) {
      this.depService.modifier(selected.id, req).subscribe({
        next: () => {
          this.closeAdminModal();
          onSuccess();
          this.notification.success('Département modifié avec succès');
        },
        error: (err) => {
          this.notification.error(err.error?.erreur || 'Erreur lors de la modification du département');
        }
      });
    } else {
      this.depService.creer(req).subscribe({
        next: () => {
          this.closeAdminModal();
          onSuccess();
          this.notification.success('Département créé avec succès');
        },
        error: (err) => {
          this.notification.error(err.error?.erreur || 'Erreur lors de la création du département');
        }
      });
    }
  }

  openEditDepModal(dep: any) {
    this.selectedItem.set(dep);
    this.adminModalType.set('dep-edit');
    this.depForm.patchValue({
      nom: dep.nom,
      prenom: this.getDepChef(dep),
      telephone: this.getDepDesc(dep)
    });
  }

  deleteDepartment(id: number, onSuccess: () => void) {
    if (confirm('Souhaitez-vous vraiment supprimer ce département ?')) {
      this.depService.supprimer(id).subscribe({
        next: () => {
          onSuccess();
          this.notification.success('Département supprimé avec succès');
        },
        error: (err) => {
          this.notification.error(err.error?.erreur || 'Erreur lors de la suppression du département');
        }
      });
    }
  }

  getDepChef(dep: any): string {
    const desc = dep.description || dep.telephone || '';
    if (desc && desc.startsWith('{') && desc.endsWith('}')) {
      try {
        const parsed = JSON.parse(desc);
        return parsed.chef || '-';
      } catch (e) {
        return '-';
      }
    }
    return dep.prenom || dep.chefNom || '-';
  }

  getDepDesc(dep: any): string {
    const desc = dep.description || dep.telephone || '';
    if (desc && desc.startsWith('{') && desc.endsWith('}')) {
      try {
        const parsed = JSON.parse(desc);
        return parsed.desc || '';
      } catch (e) {
        return desc;
      }
    }
    return desc;
  }

  submitType(onSuccess: () => void) {
    if (this.typeForm.invalid) return;
    const req = {
      nom: this.typeForm.value.nom,
      prenom: 'Type',
      telephone: this.typeForm.value.telephone || 'Description',
      email: `type_${Date.now()}@entreprise.com`,
      motDePasse: 'password123',
      role: 'EMPLOYE',
      libelle: this.typeForm.value.nom,
      nombreJours: Number(this.typeForm.value.actif || 25),
      description: this.typeForm.value.telephone || ''
    };

    const selected = this.selectedItem();
    if (this.adminModalType() === 'type-edit' && selected) {
      this.typeService.modifier(selected.id, req).subscribe({
        next: () => {
          this.closeAdminModal();
          onSuccess();
          this.notification.success('Motif de congé modifié avec succès');
        },
        error: (err) => {
          this.notification.error(err.error?.erreur || 'Erreur lors de la modification du motif de congé');
        }
      });
    } else {
      this.typeService.creer(req).subscribe({
        next: () => {
          this.closeAdminModal();
          onSuccess();
          this.notification.success('Motif de congé créé avec succès');
        },
        error: (err) => {
          this.notification.error(err.error?.erreur || 'Erreur lors de la création du motif de congé');
        }
      });
    }
  }

  openEditTypeModal(type: any) {
    this.selectedItem.set(type);
    this.adminModalType.set('type-edit');
    this.typeForm.patchValue({
      nom: type.nom || type.libelle,
      actif: type.nombreJours || (type.actif ? 30 : 15),
      telephone: type.description || type.telephone || ''
    });
  }

  deleteType(id: number, onSuccess: () => void) {
    if (confirm('Souhaitez-vous vraiment supprimer ce motif de congé ?')) {
      this.typeService.supprimer(id).subscribe({
        next: () => {
          onSuccess();
          this.notification.success('Motif de congé supprimé avec succès');
        },
        error: (err) => {
          this.notification.error(err.error?.erreur || 'Erreur lors de la suppression du motif de congé');
        }
      });
    }
  }

  disableEmployee(id: number, onSuccess: () => void) {
    if (confirm('Désactiver / Retirer ce collaborateur ? Ce dernier ne pourra plus se connecter.')) {
      this.empService.desactiverUtilisateur(id).subscribe({
        next: () => onSuccess(),
        error: (err) => this.notification.error(err.error?.erreur || 'Erreur lors de la désactivation')
      });
    }
  }

  enableEmployee(id: number, onSuccess: () => void) {
    if (confirm('Réactiver / Rajouter ce collaborateur ?')) {
      this.empService.desactiverUtilisateur(id).subscribe({
        next: () => onSuccess(),
        error: (err) => this.notification.error(err.error?.erreur || 'Erreur lors de la réactivation')
      });
    }
  }

  saveEmployeeSolde(empId: number, onSuccess: () => void) {
    const solde = this.currentEmployeeSolde();
    if (!solde) return;

    const requestBody = {
      employeId: empId,
      annee: new Date().getFullYear(),
      joursAcquis: this.newJoursAcquis()
    };

    if (solde.id) {
      this.soldeService.modifier(solde.id, requestBody).subscribe({
        next: (updatedSolde) => {
          this.currentEmployeeSolde.set(updatedSolde);
          this.editingSolde.set(false);
          this.notification.success('Le solde de congés a été mis à jour.');
          onSuccess();
        },
        error: (err) => {
          const errMsg = err.error?.erreur || err.error?.message || 'Erreur lors de la modification du solde.';
          this.notification.error(errMsg);
        }
      });
    } else {
      this.soldeService.creer(requestBody).subscribe({
        next: (createdSolde) => {
          this.currentEmployeeSolde.set(createdSolde);
          this.editingSolde.set(false);
          this.notification.success('Le solde de congés a été initialisé.');
          onSuccess();
        },
        error: (err) => {
          const errMsg = err.error?.erreur || err.error?.message || 'Erreur lors de la création du solde.';
          this.notification.error(errMsg);
        }
      });
    }
  }
}
