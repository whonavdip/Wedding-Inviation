import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { PaperFormat } from '../types/invitation';
import { PAPER_DIMENSIONS } from '../components/kankotri/KankotriPageRenderer';

export async function exportKankotriPdf(
  pageElements: HTMLElement[],
  paperFormatOrList: PaperFormat | PaperFormat[],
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

  const getDims = (idx: number) => {
    const fmt = Array.isArray(paperFormatOrList)
      ? paperFormatOrList[idx] || paperFormatOrList[0]
      : paperFormatOrList;
    return PAPER_DIMENSIONS[fmt];
  };

  const firstDims = getDims(0);
  const pdf = new jsPDF({
    orientation: firstDims.pdfWidthMm > firstDims.pdfHeightMm ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [firstDims.pdfWidthMm, firstDims.pdfHeightMm],
    compress: true,
  });

  for (let i = 0; i < pageElements.length; i++) {
    onProgress?.(i + 1, pageElements.length);
    const el = pageElements[i];
    const { pdfWidthMm, pdfHeightMm } = getDims(i);
    const orientation = pdfWidthMm > pdfHeightMm ? 'landscape' : 'portrait';
    const pageRect = el.getBoundingClientRect();

    // Capture clickable link coordinates (Google Maps directions & tel: phone numbers)
    const linkAnnotations: Array<{ xMm: number; yMm: number; wMm: number; hMm: number; url: string }> = [];
    if (pageRect.width > 0 && pageRect.height > 0) {
      el.querySelectorAll<HTMLElement>('[data-pdf-link]').forEach((linkEl) => {
        const url = linkEl.getAttribute('data-pdf-link');
        if (!url) return;
        const rect = linkEl.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const xMm = ((rect.left - pageRect.left) / pageRect.width) * pdfWidthMm;
        const yMm = ((rect.top - pageRect.top) / pageRect.height) * pdfHeightMm;
        const wMm = (rect.width / pageRect.width) * pdfWidthMm;
        const hMm = (rect.height / pageRect.height) * pdfHeightMm;

        linkAnnotations.push({ xMm, yMm, wMm, hMm, url });
      });
    }

    const canvas = await html2canvas(el, {
      scale: 2.5,
      useCORS: true,
      allowTaint: false,
      backgroundColor: null,
      logging: false,
      scrollX: 0,
      scrollY: 0,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    if (i > 0) {
      pdf.addPage([pdfWidthMm, pdfHeightMm], orientation);
    }
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidthMm, pdfHeightMm, undefined, 'FAST');

    // Overlay real clickable PDF link annotations for Map Directions & Click-to-Call
    for (const ann of linkAnnotations) {
      pdf.link(ann.xMm, ann.yMm, ann.wMm, ann.hMm, { url: ann.url });
    }
  }

  pdf.save(filename);
}
