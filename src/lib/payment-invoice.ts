type InvoiceData = {
  transactionId: string;
  bookingReference: string;
  doctorName?: string;
  doctorRegistrationNumber?: string;
  bankTransactionId?: string;
  amount: number;
  currency: string;
  paidAt?: string;
  createdAt: string;
};

function pdfSafe(value: string): string {
  return value.normalize("NFKD").replace(/[^\x20-\x7E]/g, "?").replace(/[\\()]/g, "\\$&");
}

export function downloadPaymentInvoice(payment: InvoiceData): void {
  const paidDate = new Date(payment.paidAt || payment.createdAt).toISOString().slice(0, 10);
  const rows = [
    "CareSync consultation invoice",
    "",
    `Payment status: PAID`,
    `Transaction ID: ${payment.transactionId}`,
    `Booking reference: ${payment.bookingReference}`,
    `Bank transaction: ${payment.bankTransactionId || "Not supplied by payment provider"}`,
    `Amount paid: ${payment.currency} ${payment.amount.toFixed(2)}`,
    `Payment date: ${paidDate}`,
    `Doctor: ${payment.doctorName || "Not available"}`,
    `Doctor registration: ${payment.doctorRegistrationNumber || "Not supplied"}`,
    "",
    "This invoice reflects a paid status returned by the CareSync backend.",
  ];
  const commands = ["BT", "/F1 16 Tf", "50 780 Td", `(${pdfSafe(rows[0])}) Tj`, "/F1 11 Tf"];
  for (const row of rows.slice(1)) commands.push("0 -24 Td", `(${pdfSafe(row)}) Tj`);
  commands.push("ET");
  const stream = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let document = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(document.length);
    document += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = document.length;
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) document += `${String(offset).padStart(10, "0")} 00000 n \n`;
  document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([document], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");
  link.href = url;
  link.download = `caresync-invoice-${payment.transactionId.replace(/[^a-zA-Z0-9-]/g, "-")}.pdf`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
