import { Component, inject, signal, Input, Output, EventEmitter, OnInit, computed } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DemandeCongeService } from '../../services/demande-conge.service';
import { TypeCongeService } from '../../services/type-conge.service';
import { SoldeCongeService } from '../../services/solde-conge.service';
import { DemandeCongeRequest } from '../../models/conge.models';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-demande-modal',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './demande-modal.component.html',
  styleUrl: './demande-modal.component.css'
})
export class DemandeModalComponent implements OnInit {
  @Input() employeId!: number;
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private typeService = inject(TypeCongeService);
  private demandeService = inject(DemandeCongeService);
  private soldeService = inject(SoldeCongeService);
  private notification = inject(NotificationService);

  types = this.typeService.types;
  isLoading = signal<boolean>(false);
  computedDays = signal<number>(0);
  
  // File Upload state signals
  selectedFile = signal<File | null>(null);
  isDragging = signal<boolean>(false);

  availableBalance = computed(() => {
    const list = this.soldeService.soldes();
    if (list && list.length > 0) {
      return (list[0] as any).joursRestants ?? 30;
    }
    return 30;
  });

  form!: FormGroup;

  ngOnInit() {
    this.typeService.listerTous().subscribe();
    this.soldeService.getByEmployeEtAnnee(this.employeId, new Date().getFullYear()).subscribe();
    this.initForm();
  }

  private initForm() {
    const today = new Date().toISOString().split('T')[0];
    this.form = this.fb.group({
      typeId: ['', Validators.required],
      dateDebut: [today, Validators.required],
      dateFin: [today, Validators.required],
      motif: ['']
    }, { validators: this.dateLessThan('dateDebut', 'dateFin') });
  }

  private dateLessThan(startKey: string, endKey: string) {
    return (group: FormGroup): {[key: string]: any} | null => {
      const start = group.controls[startKey];
      const end = group.controls[endKey];
      if (start && end && new Date(start.value) > new Date(end.value)) {
        return { dateInvalid: true };
      }
      return null;
    };
  }

  calculateDays() {
    const startVal = this.form.get('dateDebut')?.value;
    const endVal = this.form.get('dateFin')?.value;
    
    if (startVal && endVal) {
      const start = new Date(startVal);
      const end = new Date(endVal);
      if (start <= end) {
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        this.computedDays.set(diffDays);
        return;
      }
    }
    this.computedDays.set(0);
  }

  // Drag and drop event handlers
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.validateAndSetFile(files[0]);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.validateAndSetFile(input.files[0]);
    }
  }

  removeSelectedFile() {
    this.selectedFile.set(null);
  }

  private validateAndSetFile(file: File) {
    // PDF or Image only
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      this.notification.error('Format de fichier invalide. Veuillez joindre un PDF ou une image (PNG, JPG, GIF).');
      return;
    }

    // Size limit 5MB
    if (file.size > 5 * 1024 * 1024) {
      this.notification.error('Le fichier est trop volumineux (maximum 5 Mo).');
      return;
    }

    this.selectedFile.set(file);
  }

  onClose() {
    this.close.emit();
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.isLoading.set(true);
    const formValue = this.form.value;
    
    // Validation du solde disponible
    const daysRequested = this.computedDays();
    const balance = this.availableBalance();
    if (daysRequested > balance) {
      this.notification.error(`Action impossible : solde insuffisant (solde restant : ${balance} jour(s), demande de ${daysRequested} jour(s)).`);
      this.isLoading.set(false);
      return;
    }

    const request: DemandeCongeRequest = {
      employeId: this.employeId,
      typeId: Number(formValue.typeId),
      dateDebut: formValue.dateDebut,
      dateFin: formValue.dateFin,
      motif: formValue.motif
    };

    this.demandeService.creer(request).subscribe({
      next: (res) => {
        const file = this.selectedFile();
        if (file) {
          this.demandeService.uploadJustificatif(res.id, file).subscribe({
            next: () => {
              this.isLoading.set(false);
              this.success.emit();
            },
            error: (err) => {
              this.isLoading.set(false);
              const errMsg = err.error?.erreur || err.error?.message || 'Erreur lors du téléversement du justificatif.';
              this.notification.error(errMsg);
              this.success.emit(); // Success anyway as leave request was created
            }
          });
        } else {
          this.isLoading.set(false);
          this.success.emit();
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        const errMsg = err.error?.erreur || err.error?.message || 'Erreur lors de la soumission de la demande.';
        this.notification.error(errMsg);
      }
    });
  }
}
