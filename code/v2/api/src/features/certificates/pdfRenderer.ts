import PDFDocument from 'pdfkit';

export interface CertificateContent {
  number: string;
  learnerName: string;
  courseTitle: string;
  completedAt: Date;
}

/** Renders a one-page landscape certificate. The built-in fonts cover Latin characters. */
export function renderCertificate(
  content: CertificateContent,
  verificationUrl: string,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 60 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const { width, height } = doc.page;
    doc.lineWidth(3).strokeColor('#1f3a5f').rect(24, 24, width - 48, height - 48).stroke();
    doc.lineWidth(1).strokeColor('#b8892e').rect(34, 34, width - 68, height - 68).stroke();

    // Text that would take more than two lines is made smaller, to keep everything on one page.
    const line = (text: string, font: string, size: number, colour: string, gap: number) => {
      let fitted = size;
      doc.font(font).fontSize(fitted);
      while (
        fitted > 8 &&
        doc.heightOfString(text, { width: width - 120 }) > doc.currentLineHeight(true) * 2.5
      ) {
        fitted -= 1;
        doc.fontSize(fitted);
      }
      doc.fillColor(colour).text(text, { align: 'center' });
      doc.moveDown(gap);
    };
    const date = content.completedAt.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

    doc.y = 90;
    line('MERIDIAN LEARNING PORTAL', 'Helvetica-Bold', 14, '#b8892e', 1.5);
    line('Certificate of Completion', 'Times-Bold', 36, '#1f3a5f', 1);
    line('This certifies that', 'Helvetica', 14, '#555555', 0.8);
    line(content.learnerName, 'Times-Italic', 30, '#111111', 0.8);
    line('has successfully completed', 'Helvetica', 14, '#555555', 0.8);
    line(content.courseTitle, 'Helvetica-Bold', 20, '#1f3a5f', 1.5);
    line(`Completed on ${date}`, 'Helvetica', 12, '#555555', 0.4);
    line(`Certificate number ${content.number}`, 'Helvetica', 10, '#777777', 0.4);
    line(`Verify this certificate at ${verificationUrl}`, 'Helvetica', 10, '#777777', 0);

    doc.end();
  });
}
