import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export const exportPDF = async (elementId, filename = 'Graduation_List.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    // The trick for high quality PDF with html2canvas and jspdf
    const canvas = await html2canvas(element, {
      scale: 2, // Higher scale for better resolution
      useCORS: true,
      backgroundColor: null, // Transparent to keep the DOM element's color
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Calculate PDF dimensions (A4 portrait)
    // 210 x 297 mm
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(filename);
  } catch (err) {
    console.error("Failed to generate PDF", err);
    throw err;
  }
};

/**
 * Handles multi-page PDF generation if nodes are separate.
 * Pass an array of HTML elements representing individual pages.
 */
export const exportMultiPagePDF = async (pageElements, filename = 'Graduation_List.pdf') => {
  if (!pageElements || pageElements.length === 0) return;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < pageElements.length; i++) {
    const el = pageElements[i];
    
    // We need to ensure the element is temporarily visible if it's hidden,
    // but usually in React we render them in a hidden printable container.
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0D1B3E', // enforce navy background
      logging: false,
      windowWidth: 800, // force a desktop width if needed
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Calculate height to maintain aspect ratio, but cap at A4 height
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    if (i > 0) {
      pdf.addPage();
    }
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
  }

  pdf.save(filename);
};
