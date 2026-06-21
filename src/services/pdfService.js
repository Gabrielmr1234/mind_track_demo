import jsPDF from "jspdf";

export function generateClinicalPDF({
  patient,
  clinician,
  latestScore,
  summary,
  note,
}) {
  const doc = new jsPDF();

  const marginLeft = 18;
  let y = 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("MindTrack - Reporte clínico simulado", marginLeft, y);

  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Prototipo académico de monitoreo preventivo en salud mental", marginLeft, y);

  y += 14;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Datos generales", marginLeft, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Paciente: ${patient?.name || "No registrado"}`, marginLeft, y);
  y += 7;
  doc.text(`Profesional: ${clinician?.name || "No registrado"}`, marginLeft, y);
  y += 7;
  doc.text(`Especialidad: ${clinician?.specialty || "No registrada"}`, marginLeft, y);
  y += 7;
  doc.text(`Fecha: ${new Date().toLocaleString("es-NI")}`, marginLeft, y);

  y += 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Índice MindTrack", marginLeft, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Puntaje: ${latestScore?.score || 0}/100`, marginLeft, y);
  y += 7;
  doc.text(`Clasificación: ${latestScore?.level || "No evaluado"}`, marginLeft, y);

  y += 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Resumen psicológico simulado", marginLeft, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  const summaryLines = doc.splitTextToSize(summary || "Sin resumen disponible.", 170);
  doc.text(summaryLines, marginLeft, y);
  y += summaryLines.length * 6 + 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Nota de evolución", marginLeft, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  const noteLines = doc.splitTextToSize(note || "Sin nota registrada.", 170);
  doc.text(noteLines, marginLeft, y);
  y += noteLines.length * 6 + 8;

  if (y > 260) {
    doc.addPage();
    y = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Aviso importante", marginLeft, y);

  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const disclaimer =
    "Este documento pertenece a un prototipo educativo. El análisis generado por MindTrack es simulado y no constituye diagnóstico clínico definitivo. La valoración real debe realizarse por un profesional de salud mental certificado.";
  const disclaimerLines = doc.splitTextToSize(disclaimer, 170);
  doc.text(disclaimerLines, marginLeft, y);

  doc.save(`reporte-mindtrack-${patient?.name || "paciente"}.pdf`);
}