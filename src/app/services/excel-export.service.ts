import { Injectable, inject } from '@angular/core';
import * as XLSX from 'xlsx';
import { DemandeCongeResponse } from '../models/conge.models';
import { NotificationService } from './notification.service';

/**
 * J'ai développé ce service d'exportation Excel pour générer et télécharger des feuilles de calcul (.xlsx)
 * récapitulant l'ensemble des demandes de congés enregistrées dans l'application.
 */
@Injectable({
  providedIn: 'root'
})
export class ExcelExportService {
  private notification = inject(NotificationService);

  // Je génère un fichier Excel récapitulatif de l'ensemble des demandes de congé
  exportDemandesToExcel(demandes: DemandeCongeResponse[]): void {
    if (!demandes || demandes.length === 0) {
      this.notification.error('Aucune demande de congé à exporter.');
      return;
    }

    // 1. Je prépare les données structurées pour la feuille Excel avec en-têtes explicites
    const dataToExport = demandes.map(d => ({
      'ID Demande': d.id,
      'Collaborateur': d.employeNomComplet || '-',
      'Type de Congé': d.typeLibelle || '-',
      'Date Demande': this.formatDate(d.dateDemande),
      'Date Début': this.formatDate(d.dateDebut),
      'Date Fin': this.formatDate(d.dateFin),
      'Nombre de Jours': d.nombreJours,
      'Statut': this.formatStatut(d.statut),
      'Motif': d.motif || '-',
      'Commentaire Validation': d.commentaireValidation || '-',
      'Valideur / Manager': d.validationManagerNom || '-'
    }));

    // 2. Je crée la feuille de calcul et le classeur Excel
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);

    // J'ajuste la largeur des colonnes pour une lisibilité optimale dans Microsoft Excel
    worksheet['!cols'] = [
      { wch: 12 }, // ID
      { wch: 25 }, // Collaborateur
      { wch: 20 }, // Type
      { wch: 15 }, // Date Demande
      { wch: 15 }, // Date Début
      { wch: 15 }, // Date Fin
      { wch: 16 }, // Nombre de Jours
      { wch: 15 }, // Statut
      { wch: 30 }, // Motif
      { wch: 30 }, // Commentaire Validation
      { wch: 25 }  // Valideur / Manager
    ];

    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Demandes_de_Conges');

    // 3. Je génère et déclenche le téléchargement du fichier .xlsx
    const fileName = `Export_Toutes_Demandes_Conges_${new Date().toISOString().substring(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    this.notification.success('L\'exportation Excel de toutes les demandes a été réalisée avec succès.');
  }

  // Je formate les chaînes de date au format français DD/MM/YYYY
  private formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  // Je formate les statuts sous une forme lisible
  private formatStatut(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE': return 'En attente';
      case 'APPROUVEE': return 'Approuvée';
      case 'REFUSEE': return 'Refusée';
      case 'ANNULEE': return 'Annulée';
      default: return statut || '-';
    }
  }
}
