function normalize(value) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

async function createOcrWorker() {
  const { createWorker } = await import('tesseract.js');
  return createWorker('eng', 1, { workerPath: '/ocr/worker.min.js', corePath: '/ocr/core', langPath: '/ocr/lang' });
}

export async function verifyPromoImage(file, promoCode) {
  const worker = await createOcrWorker();
  try {
    const { data } = await worker.recognize(file, {}, { blocks: true });
    const lines = (data.blocks || []).flatMap((block) => (block.paragraphs || []).flatMap((paragraph) => paragraph.lines || []));
    const code = normalize(promoCode);
    const matches = lines.filter((line) => normalize(line.text) === code);
    if (!matches.length) return { ok: false, message: `Le code ${promoCode} n'a pas été reconnu. Vérifie que la capture est nette et montre le champ rempli.` };
    const labeled = matches.some((match) => lines.some((line) => {
      if (line === match) return false;
      const label = normalize(line.text);
      const closeAbove = line.bbox && match.bbox && line.bbox.y1 <= match.bbox.y0 && match.bbox.y0 - line.bbox.y1 < Math.max(100, (match.bbox.y1 - match.bbox.y0) * 5);
      return closeAbove && /CODEPROMO|PROMOCODE|BONUSCODE|CODEBONUS/.test(label);
    }));
    return labeled ? { ok: true } : { ok: false, message: 'Le code a été lu, mais le libellé du champ promo n’a pas été repéré. Ajoute une capture où le champ apparaît clairement.' };
  } finally { await worker.terminate(); }
}

export async function verifyDepositImage() {
  return { ok: true };
}