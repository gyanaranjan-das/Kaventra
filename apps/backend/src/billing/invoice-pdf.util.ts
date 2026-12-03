import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';

export interface InvoicePdfLineItem {
  description: string;
  quantity?: number;
  amount: number;
}

export interface InvoicePdfData {
  invoiceNumber: string;
  status: string;
  currency: string;
  amountDue: number;
  amountPaid: number;
  issuedAt: Date;
  paidAt?: Date | null;
  organizationName: string;
  billingEmail?: string | null;
  lineItems: InvoicePdfLineItem[];
}

interface DecodedPngImage {
  width: number;
  height: number;
  rgbCompressed: Buffer;
  alphaCompressed: Buffer;
}

let cachedLogo: DecodedPngImage | null | undefined;

function loadKaventraLogo(): DecodedPngImage | null {
  if (cachedLogo !== undefined) return cachedLogo;

  const candidates = [
    path.resolve(process.cwd(), 'apps/web-workspace/public/kaventra-logo.png'),
    path.resolve(process.cwd(), '../web-workspace/public/kaventra-logo.png'),
    path.resolve(__dirname, '../../../../../apps/web-workspace/public/kaventra-logo.png'),
    path.resolve(__dirname, '../../../../apps/web-workspace/public/kaventra-logo.png'),
  ];

  const logoPath = candidates.find((p) => fs.existsSync(p));
  if (!logoPath) {
    cachedLogo = null;
    return null;
  }

  try {
    const png = fs.readFileSync(logoPath);
    if (png.length < 33 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
      cachedLogo = null;
      return null;
    }

    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    const bitDepth = png[24];
    const colorType = png[25];
    const interlace = png[28];

    // Expect 8-bit non-interlaced RGBA (colorType 6)
    if (bitDepth !== 8 || colorType !== 6 || interlace !== 0) {
      cachedLogo = null;
      return null;
    }

    const idatChunks: Buffer[] = [];
    let offset = 8;
    while (offset + 8 <= png.length) {
      const length = png.readUInt32BE(offset);
      const type = png.subarray(offset + 4, offset + 8).toString('ascii');
      const dataStart = offset + 8;
      const dataEnd = dataStart + length;
      if (dataEnd + 4 > png.length) break;
      if (type === 'IDAT') {
        idatChunks.push(png.subarray(dataStart, dataEnd));
      } else if (type === 'IEND') {
        break;
      }
      offset = dataEnd + 4;
    }

    const raw = zlib.inflateSync(Buffer.concat(idatChunks));
    const bpp = 4;
    const stride = width * bpp;
    const unfiltered = Buffer.alloc(height * stride);

    for (let y = 0; y < height; y++) {
      const inRowStart = y * (stride + 1);
      const filterType = raw[inRowStart];
      const outRowStart = y * stride;

      for (let x = 0; x < stride; x++) {
        const val = raw[inRowStart + 1 + x];
        const a = x >= bpp ? unfiltered[outRowStart + x - bpp] : 0;
        const b = y > 0 ? unfiltered[outRowStart - stride + x] : 0;
        const c = x >= bpp && y > 0 ? unfiltered[outRowStart - stride + x - bpp] : 0;

        let recon = val;
        if (filterType === 1) recon = (val + a) & 0xff;
        else if (filterType === 2) recon = (val + b) & 0xff;
        else if (filterType === 3) recon = (val + Math.floor((a + b) / 2)) & 0xff;
        else if (filterType === 4) {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
          recon = (val + pr) & 0xff;
        }
        unfiltered[outRowStart + x] = recon;
      }
    }

    const rgb = Buffer.alloc(width * height * 3);
    const alpha = Buffer.alloc(width * height);
    for (let i = 0, p = 0, aIdx = 0; i < unfiltered.length; i += 4, p += 3, aIdx++) {
      rgb[p] = unfiltered[i];
      rgb[p + 1] = unfiltered[i + 1];
      rgb[p + 2] = unfiltered[i + 2];
      alpha[aIdx] = unfiltered[i + 3];
    }

    cachedLogo = {
      width,
      height,
      rgbCompressed: zlib.deflateSync(rgb),
      alphaCompressed: zlib.deflateSync(alpha),
    };
    return cachedLogo;
  } catch {
    cachedLogo = null;
    return null;
  }
}

function escapePdfText(input: string): string {
  return String(input || '')
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function formatMoney(currency: string, amount: number): string {
  const code = (currency || 'USD').toUpperCase();
  const prefix = code === 'USD' ? '$' : `${code} `;
  return `${prefix}${Number(amount || 0).toFixed(2)}`;
}

function formatDate(date: Date | null | undefined): string {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Generates a clean, self-contained PDF 1.4 receipt/invoice document with embedded Kaventra logo.
 */
export function buildInvoicePdf(data: InvoicePdfData): Buffer {
  const logo = loadKaventraLogo();
  const ops: string[] = [];

  const setFillRgb = (r: number, g: number, b: number) => ops.push(`${r} ${g} ${b} rg`);
  const setStrokeRgb = (r: number, g: number, b: number) => ops.push(`${r} ${g} ${b} RG`);

  const drawRect = (x: number, y: number, w: number, h: number, fill = true, stroke = false) => {
    ops.push(`${x} ${y} ${w} ${h} re ${fill && stroke ? 'B' : fill ? 'f' : 'S'}`);
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, width = 0.75) => {
    ops.push(`${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  const drawText = (
    text: string,
    x: number,
    y: number,
    size = 10,
    font: 'F1' | 'F2' | 'F3' = 'F1'
  ) => {
    ops.push(`BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`);
  };

  const drawRightText = (
    text: string,
    rightX: number,
    y: number,
    size = 10,
    font: 'F1' | 'F2' | 'F3' = 'F1'
  ) => {
    const avgCharWidth = font === 'F3' ? size * 0.6 : size * 0.5;
    const estWidth = text.length * avgCharWidth;
    drawText(text, Math.max(48, Math.round(rightX - estWidth)), y, size, font);
  };

  // 1. Top Brand Accent Bar (#7042F5)
  setFillRgb(0.439, 0.259, 0.961);
  drawRect(0, 784, 612, 8, true, false);

  // 2. Brand Header (Logo image + subtitle)
  if (logo) {
    const drawW = 136;
    const drawH = Number(((drawW * logo.height) / logo.width).toFixed(2));
    ops.push(`q ${drawW} 0 0 ${drawH} 48 734 cm /Im1 Do Q`);
    setFillRgb(0.4, 0.439, 0.522);
    drawText('Workspace & Client Delivery Platform', 48, 718, 9.5, 'F1');
  } else {
    setFillRgb(0.09, 0.098, 0.169);
    drawText('KAVENTRA', 48, 738, 20, 'F2');
    setFillRgb(0.4, 0.439, 0.522);
    drawText('Workspace & Client Delivery Platform', 48, 722, 9.5, 'F1');
  }

  // Right Header: PAYMENT RECEIPT & Status Badge
  setFillRgb(0.09, 0.098, 0.169);
  drawRightText('PAYMENT RECEIPT', 564, 740, 15, 'F2');
  setFillRgb(0.4, 0.439, 0.522);
  drawRightText(`Invoice ${data.invoiceNumber}`, 564, 724, 9.5, 'F1');

  const isPaid = data.status.toUpperCase() === 'PAID';
  if (isPaid) {
    setFillRgb(0.925, 0.992, 0.961);
  } else {
    setFillRgb(0.945, 0.961, 0.976);
  }
  drawRect(496, 696, 68, 18, true, false);
  if (isPaid) {
    setFillRgb(0.02, 0.588, 0.412);
  } else {
    setFillRgb(0.278, 0.333, 0.412);
  }
  drawText(data.status.toUpperCase(), 516, 701.5, 8.5, 'F2');

  // Divider below header
  setStrokeRgb(0.898, 0.91, 0.937);
  drawLine(48, 682, 564, 682, 1);

  // 3. Two-Column Metadata Block (Billed To / Receipt Details)
  setFillRgb(0.4, 0.439, 0.522);
  drawText('BILLED TO', 48, 658, 8.5, 'F2');
  drawText('RECEIPT DETAILS', 340, 658, 8.5, 'F2');

  setFillRgb(0.09, 0.098, 0.169);
  drawText(data.organizationName || 'Organization Workspace', 48, 641, 11, 'F2');
  setFillRgb(0.278, 0.333, 0.412);
  drawText(data.billingEmail || 'Billing email not configured', 48, 625, 9.5, 'F1');

  setFillRgb(0.4, 0.439, 0.522);
  drawText('Invoice Number:', 340, 641, 9.5, 'F1');
  drawText('Date Paid:', 340, 625, 9.5, 'F1');
  drawText('Currency:', 340, 609, 9.5, 'F1');

  setFillRgb(0.09, 0.098, 0.169);
  drawRightText(data.invoiceNumber, 564, 641, 9.5, 'F2');
  drawRightText(formatDate(data.paidAt || data.issuedAt), 564, 625, 9.5, 'F1');
  drawRightText((data.currency || 'USD').toUpperCase(), 564, 609, 9.5, 'F1');

  // 4. Line Items Table Header
  const tableTopY = 568;
  setFillRgb(0.973, 0.976, 0.988);
  drawRect(48, tableTopY, 516, 24, true, false);
  setStrokeRgb(0.898, 0.91, 0.937);
  drawLine(48, tableTopY, 564, tableTopY, 0.75);
  drawLine(48, tableTopY + 24, 564, tableTopY + 24, 0.75);

  setFillRgb(0.4, 0.439, 0.522);
  drawText('DESCRIPTION', 60, tableTopY + 8.5, 8.5, 'F2');
  drawText('QTY', 390, tableTopY + 8.5, 8.5, 'F2');
  drawRightText('AMOUNT', 552, tableTopY + 8.5, 8.5, 'F2');

  // 5. Line Item Rows
  const items =
    data.lineItems.length > 0
      ? data.lineItems
      : [{ description: 'Kaventra Workspace Subscription', quantity: 1, amount: data.amountPaid }];

  let cursorY = tableTopY - 24;
  for (const item of items) {
    setFillRgb(0.09, 0.098, 0.169);
    drawText(item.description.slice(0, 64), 60, cursorY + 7, 10, 'F1');
    setFillRgb(0.278, 0.333, 0.412);
    drawText(String(item.quantity ?? 1), 395, cursorY + 7, 10, 'F1');
    setFillRgb(0.09, 0.098, 0.169);
    drawRightText(formatMoney(data.currency, item.amount), 552, cursorY + 7, 10, 'F2');

    setStrokeRgb(0.93, 0.94, 0.96);
    drawLine(48, cursorY, 564, cursorY, 0.5);
    cursorY -= 26;
  }

  // 6. Totals Summary Box
  const summaryTopY = cursorY - 14;
  setFillRgb(0.4, 0.439, 0.522);
  drawText('Subtotal', 370, summaryTopY, 9.5, 'F1');
  setFillRgb(0.09, 0.098, 0.169);
  drawRightText(formatMoney(data.currency, data.amountDue), 552, summaryTopY, 9.5, 'F1');

  setFillRgb(0.4, 0.439, 0.522);
  drawText('Tax (0%)', 370, summaryTopY - 18, 9.5, 'F1');
  setFillRgb(0.09, 0.098, 0.169);
  drawRightText(formatMoney(data.currency, 0), 552, summaryTopY - 18, 9.5, 'F1');

  setStrokeRgb(0.82, 0.84, 0.88);
  drawLine(360, summaryTopY - 30, 564, summaryTopY - 30, 0.75);

  setFillRgb(0.09, 0.098, 0.169);
  drawText('Amount Paid', 370, summaryTopY - 48, 11, 'F2');
  setFillRgb(0.439, 0.259, 0.961);
  drawRightText(
    `${(data.currency || 'USD').toUpperCase()} ${formatMoney(data.currency, data.amountPaid)}`,
    552,
    summaryTopY - 48,
    11.5,
    'F2'
  );

  // 7. Footer
  setStrokeRgb(0.898, 0.91, 0.937);
  drawLine(48, 86, 564, 86, 0.75);
  setFillRgb(0.4, 0.439, 0.522);
  drawText('Thank you for choosing Kaventra. Keep this receipt for your accounting records.', 48, 68, 8.5, 'F1');
  drawText('Support & billing inquiries: billing@kaventra.io', 48, 55, 8.5, 'F1');

  const streamContent = ops.join('\n');
  const streamBuf = Buffer.from(streamContent, 'latin1');

  const xObjectEntry = logo ? '/XObject << /Im1 8 0 R >>' : '';
  const objectBuffers: Buffer[] = [
    Buffer.from('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n', 'latin1'),
    Buffer.from('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n', 'latin1'),
    Buffer.from(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> ${xObjectEntry} >> /Contents 7 0 R >>\nendobj\n`,
      'latin1'
    ),
    Buffer.from('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n', 'latin1'),
    Buffer.from('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n', 'latin1'),
    Buffer.from('6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n', 'latin1'),
    Buffer.concat([
      Buffer.from(`7 0 obj\n<< /Length ${streamBuf.length} >>\nstream\n`, 'latin1'),
      streamBuf,
      Buffer.from('\nendstream\nendobj\n', 'latin1'),
    ]),
  ];

  if (logo) {
    objectBuffers.push(
      Buffer.concat([
        Buffer.from(
          `8 0 obj\n<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /SMask 9 0 R /Length ${logo.rgbCompressed.length} >>\nstream\n`,
          'latin1'
        ),
        logo.rgbCompressed,
        Buffer.from('\nendstream\nendobj\n', 'latin1'),
      ]),
      Buffer.concat([
        Buffer.from(
          `9 0 obj\n<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${logo.alphaCompressed.length} >>\nstream\n`,
          'latin1'
        ),
        logo.alphaCompressed,
        Buffer.from('\nendstream\nendobj\n', 'latin1'),
      ])
    );
  }

  const headerBuf = Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1');
  const chunks: Buffer[] = [headerBuf];
  const offsets: number[] = [0];
  let currentOffset = headerBuf.length;

  for (const objBuf of objectBuffers) {
    offsets.push(currentOffset);
    chunks.push(objBuf);
    currentOffset += objBuf.length;
  }

  const xrefLines: string[] = [`xref\n0 ${objectBuffers.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objectBuffers.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  xrefLines.push(
    `trailer\n<< /Size ${objectBuffers.length + 1} /Root 1 0 R >>\nstartxref\n${currentOffset}\n%%EOF\n`
  );
  chunks.push(Buffer.from(xrefLines.join(''), 'latin1'));

  return Buffer.concat(chunks);
}
