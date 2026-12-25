export type PrescriptionDocumentRecord = {
  patient?: { name?: string } | string;
  diagnosis: string;
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }>;
  notes?: string;
  createdAt?: string;
  doctor?: {
    specialty?: string;
    registrationNumber?: string;
    clinicName?: string;
    location?: { address?: string; city?: string };
    user?: { name?: string } | string;
  } | string;
};

type PrescriptionDocumentDetails = {
  appointmentId: string;
  date: string;
  startTime: string;
  endTime: string;
  patientName: string;
  prescriptions: PrescriptionDocumentRecord[];
};

const pageHeight = 842;
type Color = [number, number, number];
const ink: Color = [0.09, 0.17, 0.19];
const muted: Color = [0.36, 0.44, 0.46];
const teal: Color = [0.09, 0.66, 0.59];
const paleTeal: Color = [0.92, 0.97, 0.96];
const border: Color = [0.84, 0.89, 0.89];
const white: Color = [1, 1, 1];

function pdfSafe(value: string): string {
  return value.normalize("NFKD").replace(/[^\x20-\x7E]/g, "?").replace(/[\\()]/g, "\\$&");
}

function wrapText(value: string, maxLength: number): string[] {
  const result: string[] = [];
  for (const paragraph of value.split(/\r?\n/)) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      result.push("");
      continue;
    }

    let line = "";
    for (const word of words) {
      if (word.length > maxLength) {
        if (line) result.push(line);
        line = "";
        for (let start = 0; start < word.length; start += maxLength) result.push(word.slice(start, start + maxLength));
      } else if (!line) line = word;
      else if (`${line} ${word}`.length <= maxLength) line += ` ${word}`;
      else {
        result.push(line);
        line = word;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

function fillRect(commands: string[], x: number, top: number, width: number, height: number, color: Color): void {
  commands.push(`q ${color.join(" ")} rg ${x} ${pageHeight - top - height} ${width} ${height} re f Q`);
}

function strokeRect(commands: string[], x: number, top: number, width: number, height: number, color: Color): void {
  commands.push(`q ${color.join(" ")} RG 0.8 w ${x} ${pageHeight - top - height} ${width} ${height} re S Q`);
}

function drawLine(commands: string[], x1: number, top1: number, x2: number, top2: number, color: Color, width = 1): void {
  commands.push(`q ${color.join(" ")} RG ${width} w ${x1} ${pageHeight - top1} m ${x2} ${pageHeight - top2} l S Q`);
}

function drawText(commands: string[], x: number, top: number, value: string, size: number, color: Color, bold = false): void {
  commands.push(`BT ${color.join(" ")} rg /${bold ? "F2" : "F1"} ${size} Tf 1 0 0 1 ${x} ${pageHeight - top - size} Tm (${pdfSafe(value)}) Tj ET`);
}

function drawTextLines(commands: string[], x: number, top: number, lines: string[], size: number, color: Color, bold = false, lineGap = 13): void {
  lines.forEach((line, index) => drawText(commands, x, top + index * lineGap, line, size, color, bold));
}

function drawLogo(commands: string[]): void {
  fillRect(commands, 40, 28, 38, 38, teal);
  drawLine(commands, 47, 48, 52, 48, white, 2);
  drawLine(commands, 52, 48, 56, 40, white, 2);
  drawLine(commands, 56, 40, 61, 55, white, 2);
  drawLine(commands, 61, 55, 65, 45, white, 2);
  drawLine(commands, 65, 45, 71, 45, white, 2);
  drawText(commands, 88, 32, "CareSync", 20, ink, true);
  drawText(commands, 89, 56, "CONNECTED CARE", 7, muted, true);
}

function doctorDetails(record: PrescriptionDocumentRecord) {
  if (!record.doctor || typeof record.doctor === "string") return {};
  return {
    doctorName: record.doctor.user && typeof record.doctor.user !== "string" ? record.doctor.user.name : undefined,
    specialty: record.doctor.specialty,
    registrationNumber: record.doctor.registrationNumber,
    clinicName: record.doctor.clinicName,
    address: record.doctor.location?.address,
    city: record.doctor.location?.city,
  };
}

function createPageHeader(commands: string[], details: PrescriptionDocumentDetails, prescriptionIndex: number, pageWithinPrescription: number): number {
  fillRect(commands, 0, 0, 612, 7, teal);
  drawLogo(commands);

  const doctor = doctorDetails(details.prescriptions[prescriptionIndex]);
  const doctorLabel = doctor.doctorName ? (/^dr\.?\s/i.test(doctor.doctorName) ? doctor.doctorName : `Dr. ${doctor.doctorName}`) : "CareSync doctor";
  drawText(commands, 40, 82, doctorLabel, 11, ink, true);
  const doctorLine = [doctor.specialty, doctor.registrationNumber ? `Reg. ${doctor.registrationNumber}` : ""].filter(Boolean).join(" | ");
  if (doctorLine) drawTextLines(commands, 40, 99, wrapText(doctorLine, 48).slice(0, 2), 8, muted);

  const clinicName = doctor.clinicName || "CareSync clinic";
  drawTextLines(commands, 370, 31, wrapText(clinicName, 32).slice(0, 2), 11, ink, true);
  const clinicAddress = [doctor.address, doctor.city].filter(Boolean).join(", ");
  if (clinicAddress) drawTextLines(commands, 370, 59, wrapText(clinicAddress, 40).slice(0, 3), 8, muted);
  drawLine(commands, 40, 127, 572, 127, border);

  fillRect(commands, 40, 143, 532, 88, paleTeal);
  drawText(commands, 56, 157, "PATIENT", 8, muted, true);
  drawTextLines(commands, 56, 174, wrapText(details.patientName, 33).slice(0, 2), 14, ink, true);
  drawText(commands, 340, 157, "APPOINTMENT", 8, muted, true);
  drawText(commands, 340, 174, `${details.date} | ${details.startTime}-${details.endTime}`, 10, ink, true);
  drawTextLines(commands, 340, 193, wrapText(`Reference: ${details.appointmentId}`, 38).slice(0, 2), 8, muted);
  drawText(commands, 40, 249, "DIAGNOSIS", 8, muted, true);
  fillRect(commands, 40, 264, 532, 54, white);
  strokeRect(commands, 40, 264, 532, 54, border);
  drawTextLines(commands, 56, 281, wrapText(details.prescriptions[prescriptionIndex].diagnosis, 78).slice(0, 2), 12, ink, true);

  drawText(commands, 40, 337, `PRESCRIPTION ${prescriptionIndex + 1} OF ${details.prescriptions.length}`, 9, teal, true);
  if (pageWithinPrescription > 1) drawText(commands, 420, 337, `CONTINUED - PAGE ${pageWithinPrescription}`, 8, muted, true);
  fillRect(commands, 40, 358, 532, 28, ink);
  drawText(commands, 52, 367, "MEDICINE", 8, white, true);
  drawText(commands, 264, 367, "DOSAGE", 8, white, true);
  drawText(commands, 344, 367, "FREQUENCY AND TIME", 8, white, true);
  drawText(commands, 492, 367, "DURATION", 8, white, true);
  return 398;
}

function drawMedicationRow(commands: string[], top: number, medicine: PrescriptionDocumentRecord["medications"][number]): number {
  const nameLines = wrapText(medicine.name, 30);
  const dosageLines = wrapText(medicine.dosage, 13);
  const frequencyLines = wrapText(medicine.frequency, 20);
  const durationLines = wrapText(medicine.duration, 12);
  const instructionLines = medicine.instructions ? wrapText(`Instructions: ${medicine.instructions}`, 88) : [];
  const mainLineCount = Math.max(nameLines.length, dosageLines.length, frequencyLines.length, durationLines.length, 1);
  const height = Math.max(61, 28 + mainLineCount * 12 + (instructionLines.length ? 12 + instructionLines.length * 11 : 0));
  fillRect(commands, 40, top, 532, height, paleTeal);
  strokeRect(commands, 40, top, 532, height, border);
  drawTextLines(commands, 52, top + 12, nameLines, 9, ink, true, 12);
  drawTextLines(commands, 264, top + 12, dosageLines, 8, ink, false, 12);
  drawTextLines(commands, 344, top + 12, frequencyLines, 8, ink, false, 12);
  drawTextLines(commands, 492, top + 12, durationLines, 8, ink, false, 12);
  if (instructionLines.length) drawTextLines(commands, 52, top + 34 + mainLineCount * 12, instructionLines, 8, muted, false, 11);
  return height;
}

function drawFooter(commands: string[], pageNumber: number, pageCount: number): void {
  drawLine(commands, 40, 800, 572, 800, border);
  drawText(commands, 40, 811, "CareSync | Specialist care, connected.", 8, ink, true);
  drawText(commands, 40, 825, "Keep this prescription with your health records. Contact your doctor with questions.", 7, muted);
  drawText(commands, 535, 811, `${pageNumber}/${pageCount}`, 8, muted, true);
}

function buildPrescriptionPdf(details: PrescriptionDocumentDetails): string {
  const pages: string[][] = [];
  details.prescriptions.forEach((prescription, prescriptionIndex) => {
    let pageWithinPrescription = 1;
    let commands: string[] = [];
    let top = createPageHeader(commands, details, prescriptionIndex, pageWithinPrescription);
    pages.push(commands);
    for (const medication of prescription.medications) {
      const probe: string[] = [];
      const rowHeight = drawMedicationRow(probe, top, medication);
      if (top + rowHeight > 785) {
        pageWithinPrescription += 1;
        commands = [];
        top = createPageHeader(commands, details, prescriptionIndex, pageWithinPrescription);
        pages.push(commands);
      }
      top += drawMedicationRow(commands, top, medication);
    }
    if (prescription.notes) {
      const noteLines = wrapText(`Notes: ${prescription.notes}`, 86);
      if (top + 22 + noteLines.length * 11 > 785) {
        pageWithinPrescription += 1;
        commands = [];
        top = createPageHeader(commands, details, prescriptionIndex, pageWithinPrescription);
        pages.push(commands);
      }
      drawTextLines(commands, 48, top + 10, noteLines, 8, muted, false, 11);
    }
  });
  pages.forEach((commands, index) => drawFooter(commands, index + 1, pages.length));

  const regularFontId = 3 + pages.length * 2;
  const boldFontId = regularFontId + 1;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, index) => `${3 + index * 2} 0 R`).join(" ")}] /Count ${pages.length} >>`,
  ];
  pages.forEach((commands, index) => {
    const pageId = 3 + index * 2;
    const contentId = pageId + 1;
    const stream = commands.join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${regularFontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
}

export function downloadPrescriptionDocument(details: PrescriptionDocumentDetails): void {
  const pdf = buildPrescriptionPdf(details);
  const url = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  const link = window.document.createElement("a");
  link.href = url;
  link.download = `caresync-prescription-${details.appointmentId.replace(/[^a-zA-Z0-9-]/g, "-")}.pdf`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
