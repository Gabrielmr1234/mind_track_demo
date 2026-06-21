import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { generateClinicalPDF } from "../../services/pdfService";
import {
  getClinicalNotes,
  getCurrentClinician,
  getPatientById,
  getScores,
  saveClinicalNote,
} from "../../services/storageService";

export default function ClinicalNotes() {
  const { patientId } = useParams();

  const patient = getPatientById(patientId);
  const clinician = getCurrentClinician();
  const notes = getClinicalNotes(patientId);
  const latestScore = getScores(patientId)[0];

  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [plan, setPlan] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [notice, setNotice] = useState("");

  if (!patient) {
    return (
      <main className="dashboard-shell">
        <section className="analysis-card">
          <h1>Paciente no encontrado</h1>
          <p>No se puede crear nota clínica porque el paciente no existe.</p>
          <Link className="btn secondary" to="/clinical/patients">
            Volver a pacientes
          </Link>
        </section>
      </main>
    );
  }

  const fullNote = buildFullNote({
    subjective,
    objective,
    analysis,
    plan,
    recommendations,
  });

  const simulatedSummary = buildSimulatedSummary(patient, latestScore);

  function handleSaveNote() {
    setNotice("");

    if (fullNote.trim().length < 20) {
      setNotice("Completa más información antes de guardar la nota.");
      return;
    }

    saveClinicalNote({
      patientId: patient.id,
      patientName: patient.name,
      clinicianId: clinician?.id,
      clinicianName: clinician?.name,
      clinicianSpecialty: clinician?.specialty,
      subjective,
      objective,
      analysis,
      plan,
      recommendations,
      fullNote,
      latestScore: latestScore || null,
    });

    setNotice("Nota de evolución guardada correctamente.");
  }

  function handleExportPDF() {
    generateClinicalPDF({
      patient,
      clinician,
      latestScore,
      summary: simulatedSummary,
      note: fullNote,
    });
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Nota de evolución</p>
          <h1>Nota clínica de {patient.name}</h1>
          <p>
            El profesional puede documentar seguimiento, análisis clínico y plan.
            Luego puede guardar la nota y exportarla como PDF.
          </p>
        </div>

        <Link className="btn secondary" to={`/clinical/history/${patient.id}`}>
          Ver historial
        </Link>
      </section>

      <section className="notes-layout">
        <article className="analysis-card">
          <h2>Formato de evolución</h2>

          <ClinicalTextArea
            label="Subjetivo"
            placeholder="Ej. Paciente refiere aumento de ansiedad, dificultad para dormir y aislamiento..."
            value={subjective}
            onChange={setSubjective}
          />

          <ClinicalTextArea
            label="Objetivo"
            placeholder="Ej. Según MindTrack, último índice de alerta moderada, lenguaje negativo y alteración del patrón digital..."
            value={objective}
            onChange={setObjective}
          />

          <ClinicalTextArea
            label="Análisis"
            placeholder="Ej. Cuadro compatible con estrés elevado y ánimo bajo simulado; requiere seguimiento..."
            value={analysis}
            onChange={setAnalysis}
          />

          <ClinicalTextArea
            label="Plan"
            placeholder="Ej. Seguimiento semanal, ejercicios de respiración, diario emocional y valoración presencial si persiste..."
            value={plan}
            onChange={setPlan}
          />

          <ClinicalTextArea
            label="Recomendaciones"
            placeholder="Ej. Mantener contacto con red de apoyo, higiene del sueño y acudir a atención profesional si hay signos de alarma..."
            value={recommendations}
            onChange={setRecommendations}
          />

          <div className="actions">
            <button className="btn primary" onClick={handleSaveNote}>
              Guardar nota
            </button>

            <button className="btn secondary" onClick={handleExportPDF}>
              Exportar PDF
            </button>
          </div>

          {notice && <p className="notice-message">{notice}</p>}
        </article>

        <article className="analysis-card">
          <h2>Vista previa del reporte</h2>

          <div className="report-preview">
            <p className="eyebrow">MindTrack</p>
            <h3>Reporte clínico simulado</h3>

            <p>
              <strong>Paciente:</strong> {patient.name}
            </p>

            <p>
              <strong>Profesional:</strong> {clinician?.name}
            </p>

            <p>
              <strong>Especialidad:</strong> {clinician?.specialty}
            </p>

            <p>
              <strong>Último índice:</strong> {latestScore?.score || 0}/100 ·{" "}
              {latestScore?.level || "No evaluado"}
            </p>

            <div className="result-section">
              <h3>Resumen psicológico simulado</h3>
              <p>{simulatedSummary}</p>
            </div>

            <div className="result-section">
              <h3>Nota de evolución</h3>
              <pre>{fullNote || "Completa los campos para generar la nota."}</pre>
            </div>

            <p className="clinical-note">
              Resultado simulado. No sustituye valoración clínica profesional.
            </p>
          </div>

          <div className="result-section">
            <h3>Notas guardadas</h3>

            {notes.length === 0 && <p>No hay notas guardadas para este paciente.</p>}

            {notes.map((note) => (
              <div className="compact-item" key={note.id}>
                <strong>{formatDate(note.createdAt)}</strong>
                <span>
                  {note.clinicianName} · {note.clinicianSpecialty}
                </span>
                <p>{note.fullNote}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

function ClinicalTextArea({ label, placeholder, value, onChange }) {
  return (
    <label className="clinical-textarea-label">
      {label}
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function buildFullNote({
  subjective,
  objective,
  analysis,
  plan,
  recommendations,
}) {
  return `
Subjetivo:
${subjective || "No registrado."}

Objetivo:
${objective || "No registrado."}

Análisis:
${analysis || "No registrado."}

Plan:
${plan || "No registrado."}

Recomendaciones:
${recommendations || "No registrado."}
`.trim();
}

function buildSimulatedSummary(patient, latestScore) {
  const score = latestScore?.score || patient.lastScore || 0;
  const level = latestScore?.level || patient.riskLevel || "No evaluado";

  return `El paciente ${patient.name} presenta un Índice MindTrack reciente de ${score}/100, clasificado como ${level}. Este resultado se basa en datos voluntarios y simulados del prototipo, incluyendo escritura, chat, voz o patrones digitales cuando están disponibles. Se recomienda interpretar la información como apoyo preventivo y no como diagnóstico definitivo.`;
}

function formatDate(date) {
  return new Date(date).toLocaleString("es-NI", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}