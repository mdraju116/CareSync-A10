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

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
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

function dynamicText(value?: string, className = ""): string {
  return value ? `<span class="${className}" lang="bn" dir="auto">${escapeHtml(value)}</span>` : "";
}

function renderPrescriptionPage(details: PrescriptionDocumentDetails, prescription: PrescriptionDocumentRecord, index: number): string {
  const doctor = doctorDetails(prescription);
  const doctorName = doctor.doctorName ? (/^dr\.?\s/i.test(doctor.doctorName) ? doctor.doctorName : `Dr. ${doctor.doctorName}`) : "CareSync doctor";
  const address = [doctor.address, doctor.city].filter(Boolean).join(", ");
  const medicines = prescription.medications.map((medicine) => `<tr>
    <td><strong>${dynamicText(medicine.name)}</strong>${medicine.instructions ? `<div class="instructions">Instructions: ${dynamicText(medicine.instructions)}</div>` : ""}</td>
    <td>${dynamicText(medicine.dosage)}</td>
    <td>${dynamicText(medicine.frequency)}</td>
    <td>${dynamicText(medicine.duration)}</td>
  </tr>`).join("");

  return `<section class="prescription-page">
    <header class="topline"></header>
    <div class="brand-row">
      <div class="brand"><span class="logo" aria-hidden="true">♡</span><div><b>CareSync</b><small>CONNECTED CARE</small></div></div>
      <div class="clinic"><strong>${dynamicText(doctor.clinicName || "CareSync clinic")}</strong>${address ? `<span>${dynamicText(address)}</span>` : ""}</div>
    </div>
    <div class="doctor-row"><div><strong>${dynamicText(doctorName)}</strong><span>${dynamicText([doctor.specialty, doctor.registrationNumber ? `Reg. ${doctor.registrationNumber}` : ""].filter(Boolean).join(" | "))}</span></div></div>
    <div class="patient-card">
      <div><small>PATIENT</small><strong>${dynamicText(details.patientName)}</strong></div>
      <div><small>APPOINTMENT</small><strong>${escapeHtml(`${details.date} | ${details.startTime}-${details.endTime}`)}</strong><span>Reference: ${escapeHtml(details.appointmentId)}</span></div>
    </div>
    <div class="label">DIAGNOSIS</div>
    <div class="diagnosis">${dynamicText(prescription.diagnosis)}</div>
    <div class="section-heading">PRESCRIPTION ${index + 1} OF ${details.prescriptions.length}</div>
    <table><thead><tr><th>MEDICINE</th><th>DOSAGE</th><th>FREQUENCY AND TIME</th><th>DURATION</th></tr></thead><tbody>${medicines}</tbody></table>
    ${prescription.notes ? `<p class="notes"><b>Notes:</b> ${dynamicText(prescription.notes)}</p>` : ""}
    <footer><strong>CareSync | Specialist care, connected.</strong><span>Keep this prescription with your health records. Contact your doctor with questions.</span></footer>
  </section>`;
}

export function openPrescriptionPrintWindow(): Window | null {
  return window.open("", "_blank");
}

export function printPrescriptionDocument(target: Window, details: PrescriptionDocumentDetails): void {
  const pages = details.prescriptions.map((prescription, index) => renderPrescriptionPage(details, prescription, index)).join("");
  target.document.open();
  target.document.write(`<!doctype html>
    <html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>CareSync prescription</title><style>
      *{box-sizing:border-box}html,body{margin:0;padding:0;color:#172c30;font-family:Arial,"Noto Sans Bengali",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      body{background:#eef3f2}.prescription-page{width:8.5in;min-height:11in;margin:18px auto;padding:.38in .42in .55in;background:#fff;position:relative;page-break-after:always;break-after:page;display:flex;flex-direction:column}
      .prescription-page:last-child{page-break-after:auto;break-after:auto}.topline{height:7px;background:#17a897;position:absolute;left:0;right:0;top:0}.brand-row{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;padding-top:8px}.brand{display:flex;align-items:center;gap:12px}.logo{width:38px;height:38px;background:#17a897;border-radius:3px;color:#fff;display:grid;place-items:center;font-size:27px}.brand b{display:block;font-size:20px;line-height:1.05}.brand small{display:block;margin-top:4px;color:#607174;font-size:7px;font-weight:bold;letter-spacing:.06em}.clinic{text-align:right;max-width:46%;font-size:11px}.clinic strong,.clinic span{display:block}.clinic span{margin-top:5px;color:#607174;font-size:8px}.doctor-row{margin-top:15px;padding-bottom:16px;border-bottom:1px solid #d6e1e0}.doctor-row strong,.doctor-row span{display:block}.doctor-row strong{font-size:11px}.doctor-row span{margin-top:4px;color:#607174;font-size:8px}.patient-card{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:16px;padding:14px 16px;background:#ebf6f4;border-radius:4px}.patient-card small,.patient-card strong,.patient-card span{display:block}.patient-card small,.label{font-size:8px;color:#607174;font-weight:bold;letter-spacing:.04em}.patient-card strong{margin-top:7px;font-size:13px}.patient-card span{margin-top:5px;color:#607174;font-size:8px;overflow-wrap:anywhere}.label{margin-top:18px}.diagnosis{min-height:54px;margin-top:7px;border:1px solid #d6e1e0;padding:12px 16px;font-size:12px;font-weight:bold}.section-heading{margin:16px 0 9px;color:#17a897;font-size:9px;font-weight:bold;letter-spacing:.03em}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8px}th{padding:9px 10px;background:#172c30;color:#fff;text-align:left;font-size:8px}th:nth-child(1){width:42%}th:nth-child(2){width:16%}th:nth-child(3){width:26%}th:nth-child(4){width:16%}td{padding:11px 10px;vertical-align:top;border:1px solid #d6e1e0;background:#ebf6f4;overflow-wrap:anywhere;line-height:1.5}td strong{font-size:9px}.instructions{margin-top:12px;color:#607174}.notes{padding:8px;font-size:9px;line-height:1.5}footer{margin-top:auto;padding-top:12px;border-top:1px solid #d6e1e0;display:flex;flex-direction:column;gap:4px;font-size:8px}footer span{color:#607174;font-size:7px}
      @page{size:letter;margin:0} @media print{body{background:white}.prescription-page{margin:0;box-shadow:none}}
    </style></head><body>${pages}<script>window.addEventListener('load',()=>{document.fonts.ready.then(()=>setTimeout(()=>window.print(),200))});</script></body></html>`);
  target.document.close();
}
