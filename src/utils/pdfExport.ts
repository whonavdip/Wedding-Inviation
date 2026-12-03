import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { PaperFormat } from '../types/invitation';
import { PAPER_DIMENSIONS } from '../components/kankotri/KankotriPageRenderer';

export async function exportKankotriPdf(
  pageElements: HTMLElement[],
  paperFormat: PaperFormat,
  filename: string,
  onProgress?: (current: number, total: number) => void,
): Promise<void> {
  if (pageElements.length === 0) {
    throw new Error('No Kankotri pages available to export.');
  }

  // Ensure Gujarati & display Google Fonts are completely loaded before rasterizing
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const { pdfWidthMm, pdfHeightMm } = PAPER_DIMENSIONS[paperFormat];
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pdfWidthMm, pdfHeightMm],
    compress: true,
  });

  for (let i = 0; i < pageElements.length; i++) {
    onProgress?.(i + 1, pageElements.length);
    const el = pageElements[i];
    const canvas = await html2canvas(el, {
      scale: 2.5,
      useCORS: true,
      allowTaint: false,
      backgroundColor: null,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    if (i > 0) {
      pdf.addPage([pdfWidthMm, pdfHeightMm], 'portrait');
    }
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidthMm, pdfHeightMm, undefined, 'FAST');
  }

  pdf.save(filename);
}
