import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfExportService {

  exportApprovedLeaves(leaves: any[]) {
    // 1. Filtrer uniquement les congés approuvés
    const approvedLeaves = leaves.filter(l => l.statut === 'APPROUVEE');

    if (approvedLeaves.length === 0) {
      alert('Aucun congé validé à exporter.');
      return;
    }

    // 2. Initialiser jsPDF
    const doc = new jsPDF();

    // 3. En-tête du document
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(17, 24, 39); // Gray 900
    doc.text('Rapport des Absences et Congés Validés', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128); // Gray 500
    
    const dateExport = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    doc.text(`Date d'exportation : ${dateExport}`, 14, 28);
    doc.text('Destinataire : Service de la Paie / RH', 14, 34);

    // Ligne de séparation
    doc.setDrawColor(229, 231, 235); // Gray 200
    doc.line(14, 38, 196, 38);

    // 4. En-têtes et données de la table
    const headers = [['Collaborateur', 'Type de congé', 'Date début', 'Date fin', 'Durée', 'Motif']];
    const data = approvedLeaves.map(l => [
      l.employeNomComplet,
      l.typeLibelle,
      this.formatDate(l.dateDebut),
      this.formatDate(l.dateFin),
      `${l.nombreJours} j`,
      l.motif || '-'
    ]);

    // 5. Rendu de la table avec jspdf-autotable
    autoTable(doc, {
      startY: 42,
      head: headers,
      body: data,
      theme: 'striped',
      headStyles: {
        fillColor: [17, 24, 39], // gray-900
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [55, 65, 81] // Gray 700
      },
      columnStyles: {
        0: { cellWidth: 40 }, // Collaborateur
        1: { cellWidth: 30 }, // Type
        2: { cellWidth: 25 }, // Date début
        3: { cellWidth: 25 }, // Date fin
        4: { cellWidth: 15 }, // Durée
        5: { cellWidth: 'auto' } // Motif
      },
      margin: { top: 42 },
      styles: {
        font: 'helvetica'
      }
    });

    // 6. Sauvegarder le fichier PDF
    const filename = `conges_valides_${new Date().toISOString().substring(0, 10)}.pdf`;
    doc.save(filename);
  }

  private formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
}
