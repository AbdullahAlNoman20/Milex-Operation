// "COTTON FABRIC, ZIPPER, BUTTON" → ['COTTON FABRIC', 'ZIPPER', 'BUTTON'] — one product per line in every document.
export const goodsLines = (text) => String(text || '').split(',').map((x) => x.trim()).filter(Boolean);
