import { jsPDF } from 'jspdf';
import { buildGraduationListPages, splitEntriesIntoColumns } from './graduationList.js';

const COLORS = {
  navy: '#1A1A2E',
  orange: '#FA5104',
  white: '#FFFFFF',
  muted: '#D7DCE8',
};

const PAGE = {
  width: 210,
  height: 297,
  marginX: 16,
  footerY: 282,
};

export function createGraduationListPdf({ sections, settings, logoDataUrl, logoAspectRatio }) {
  const pages = buildGraduationListPages(sections, settings);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  pages.forEach((page, index) => {
    if (index > 0) doc.addPage();
    renderGraduationPage(doc, page, settings, logoDataUrl, logoAspectRatio);
  });

  return doc;
}

export function pdfFilename(settings) {
  const suffix = settings.ceremonySubtitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `graduation-list${suffix ? `-${suffix}` : ''}.pdf`;
}

function renderGraduationPage(doc, page, settings, logoDataUrl, logoAspectRatio) {
  paintBackground(doc);
  const bannerY = page.isFirstPage ? 76 : 20;
  const listStartY = page.isFirstPage ? 98 : 44;

  if (page.isFirstPage) {
    renderHeader(doc, settings, logoDataUrl, logoAspectRatio);
  }

  renderCourseBanner(doc, page.courseName, bannerY);
  renderNames(doc, page, settings, listStartY);
  renderFooter(doc, page, logoDataUrl, logoAspectRatio);
}

function paintBackground(doc) {
  doc.setFillColor(COLORS.navy);
  doc.rect(0, 0, PAGE.width, PAGE.height, 'F');
}

function renderHeader(doc, settings, logoDataUrl, logoAspectRatio) {
  const logoBoxWidth = 58;
  const logoBoxHeight = 25;
  doc.setFillColor(COLORS.white);
  doc.roundedRect(PAGE.marginX, 15, logoBoxWidth, logoBoxHeight, 1.5, 1.5, 'F');
  renderLogo(
    doc,
    logoDataUrl,
    PAGE.marginX + 3,
    18,
    logoBoxWidth - 6,
    logoBoxHeight - 6,
    logoAspectRatio,
  );

  const rightX = PAGE.width - PAGE.marginX;
  const textMaxWidth = PAGE.width - PAGE.marginX * 2 - logoBoxWidth - 6;

  doc.setTextColor(COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(settings.schoolName.length > 18 ? 19 : 22);
  doc.text(settings.schoolName.toUpperCase(), rightX, 23, { align: 'right', maxWidth: textMaxWidth });

  doc.setTextColor(COLORS.orange);
  doc.setFontSize(16);
  doc.text(settings.eventTitle.toUpperCase(), rightX, 33, { align: 'right', maxWidth: textMaxWidth });

  doc.setTextColor(COLORS.white);
  doc.setFontSize(10);
  doc.text(settings.ceremonySubtitle.toUpperCase(), rightX, 42, {
    align: 'right',
    maxWidth: textMaxWidth,
  });

  doc.setDrawColor(COLORS.orange);
  doc.setLineWidth(0.8);
  doc.line(PAGE.marginX, 58, PAGE.width - PAGE.marginX, 58);
}

function renderCourseBanner(doc, courseName, y) {
  doc.setFillColor(COLORS.orange);
  doc.rect(PAGE.marginX, y, PAGE.width - PAGE.marginX * 2, 13, 'F');
  doc.setTextColor(COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(courseName.toUpperCase(), PAGE.width / 2, y + 8.8, {
    align: 'center',
    maxWidth: PAGE.width - PAGE.marginX * 2 - 8,
  });
}

function renderNames(doc, page, settings, startY) {
  const fontSizePt = Math.max(6, settings.fontSizePx * 0.75);
  const lineHeightMm = fontSizePt * 0.3528 + settings.lineSpacingPx * 0.2646;
  const columnGap = page.columns === 2 ? 10 : 8;
  const usableWidth = PAGE.width - PAGE.marginX * 2;
  const columnWidth = (usableWidth - columnGap * (page.columns - 1)) / page.columns;
  const columns = splitEntriesIntoColumns(page.entries, page.columns);

  columns.forEach((column, columnIndex) => {
    const x = PAGE.marginX + columnIndex * (columnWidth + columnGap);
    column.forEach((entry, rowIndex) => {
      const y = startY + rowIndex * lineHeightMm;
      drawNumber(doc, entry.number, x, y, fontSizePt);
      drawFittedText(doc, entry.name, x + 10, y, columnWidth - 10, fontSizePt);
    });
  });
}

function drawNumber(doc, number, x, y, fontSizePt) {
  doc.setTextColor(COLORS.orange);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(fontSizePt);
  doc.text(`${number} .`, x, y);
}

/** Shrinks the font (down to 6.5pt) until the name fits its column. */
function drawFittedText(doc, text, x, y, maxWidth, fontSizePt) {
  let nextFontSize = fontSizePt;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(nextFontSize);
  while (doc.getTextWidth(text) > maxWidth && nextFontSize > 6.5) {
    nextFontSize -= 0.5;
    doc.setFontSize(nextFontSize);
  }

  doc.setTextColor(COLORS.white);
  doc.text(text, x, y, { maxWidth });
  doc.setFontSize(fontSizePt);
}

function renderFooter(doc, page, logoDataUrl, logoAspectRatio) {
  doc.setDrawColor(COLORS.orange);
  doc.setLineWidth(0.4);
  doc.line(PAGE.marginX, PAGE.footerY - 9, PAGE.width - PAGE.marginX, PAGE.footerY - 9);

  doc.setTextColor(COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Page ${page.sectionPage} of ${page.sectionPageCount}`, PAGE.marginX, PAGE.footerY);

  const logoBoxWidth = 24;
  const logoBoxX = PAGE.width - PAGE.marginX - logoBoxWidth;
  doc.setFillColor(COLORS.white);
  doc.roundedRect(logoBoxX, PAGE.footerY - 6, logoBoxWidth, 8, 1, 1, 'F');
  renderLogo(doc, logoDataUrl, logoBoxX + 1, PAGE.footerY - 5.2, logoBoxWidth - 2, 6.4, logoAspectRatio);
}

function renderLogo(doc, logoDataUrl, x, y, width, height, aspectRatio) {
  if (!logoDataUrl) return;
  try {
    const fitted = fitLogoIntoBox(width, height, aspectRatio);
    doc.addImage(
      logoDataUrl,
      imageFormatFromDataUrl(logoDataUrl),
      x + (width - fitted.width) / 2,
      y + (height - fitted.height) / 2,
      fitted.width,
      fitted.height,
    );
  } catch {
    // PDF generation should still complete if a custom logo file is malformed.
  }
}

export function fitLogoIntoBox(boxWidth, boxHeight, aspectRatio) {
  if (!aspectRatio || !Number.isFinite(aspectRatio) || aspectRatio <= 0) {
    return { width: boxWidth, height: boxHeight };
  }

  const boxRatio = boxWidth / boxHeight;
  if (aspectRatio > boxRatio) {
    return { width: boxWidth, height: boxWidth / aspectRatio };
  }

  return { width: boxHeight * aspectRatio, height: boxHeight };
}

function imageFormatFromDataUrl(dataUrl) {
  return dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')
    ? 'JPEG'
    : 'PNG';
}
