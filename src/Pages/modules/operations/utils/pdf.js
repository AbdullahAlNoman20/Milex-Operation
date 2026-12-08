// src/Pages/modules/operations/utils/pdf.js
// Downloads a rendered document as a PDF: ONE landscape A4 page per document (every [data-fit] block is one page).
export const downloadElementAsPdf = async (el, fileName = 'document') => {
  if (!el) throw new Error('Nothing to download');
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const M = 22; // margin in pt
  const blocks = [...el.querySelectorAll('[data-fit]')];
  const targets = blocks.length ? blocks : [el.querySelector(':scope > .doc-page') || el];
  for (let i = 0; i < targets.length; i += 1) {
    const canvas = await html2canvas(targets[i], { scale: 2, backgroundColor: '#ffffff', useCORS: true });
    // contain: keep the proportions, never spill to a second page
    const k = Math.min((pageW - 2 * M) / canvas.width, (pageH - 2 * M) / canvas.height);
    const w = canvas.width * k; const h = canvas.height * k;
    if (i > 0) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', (pageW - w) / 2, M, w, h);
  }
  pdf.save(`${fileName}.pdf`);
};
