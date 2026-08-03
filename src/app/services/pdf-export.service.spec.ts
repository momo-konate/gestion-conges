import { TestBed } from '@angular/core/testing';
import { PdfExportService } from './pdf-export.service';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const mJsPDF = {
  setFont: vi.fn(),
  setFontSize: vi.fn(),
  setTextColor: vi.fn(),
  text: vi.fn(),
  setDrawColor: vi.fn(),
  line: vi.fn(),
  save: vi.fn(),
};

// Mock jsPDF using a class to allow instantiate with 'new' keyword
vi.mock('jspdf', () => {
  return {
    jsPDF: class {
      setFont = mJsPDF.setFont;
      setFontSize = mJsPDF.setFontSize;
      setTextColor = mJsPDF.setTextColor;
      text = mJsPDF.text;
      setDrawColor = mJsPDF.setDrawColor;
      line = mJsPDF.line;
      save = mJsPDF.save;
    }
  };
});

// Mock jspdf-autotable
vi.mock('jspdf-autotable', () => {
  return {
    default: vi.fn()
  };
});

describe('PdfExportService', () => {
  let service: PdfExportService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PdfExportService]
    });
    service = TestBed.inject(PdfExportService);
    window.alert = vi.fn(); // Mock window.alert

    // Clear mocks before each test
    vi.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should alert and return if no approved leaves', () => {
    const leaves = [
      { id: 1, statut: 'EN_ATTENTE' },
      { id: 2, statut: 'REFUSEE' }
    ];

    service.exportApprovedLeaves(leaves);

    expect(window.alert).toHaveBeenCalledWith('Aucun congé validé à exporter.');
  });

  it('should call jsPDF and autoTable when there are approved leaves', () => {
    const leaves = [
      { id: 1, statut: 'APPROUVEE', employeNomComplet: 'Jean Dupont', typeLibelle: 'RTT', dateDebut: '2026-08-01', dateFin: '2026-08-02', nombreJours: 1, motif: 'Perso' },
      { id: 2, statut: 'EN_ATTENTE' } // Should be filtered out
    ];

    service.exportApprovedLeaves(leaves);

    expect(mJsPDF.save).toHaveBeenCalled();
    expect(autoTable).toHaveBeenCalled();
  });
});
