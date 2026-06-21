import { Link } from "react-router-dom";
import {
  getAlerts,
  getEmotionalEntries,
  getPatients,
  getScores,
} from "../../services/storageService";

export default function ClinicalHistory() {
  const patients = getPatients();

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Historial clínico</p>
          <h1>Buscar historial por paciente</h1>
          <p>
            Selecciona un paciente para revisar su evolución emocional, alertas,
            registros, mensajes y resumen psicológico simulado.
          </p>
        </div>

        <Link className="btn secondary" to="/clinical/dashboard">
          Volver al dashboard clínico
        </Link>
      </section>

      <section className="analysis-card">
        <h2>Pacientes con historial</h2>

        {patients.length === 0 && (
          <p>
            Aún no hay pacientes registrados. Primero ingresa como usuario y
            realiza un análisis de escritura, voz, patrones digitales o chat.
          </p>
        )}

        <div className="patients-grid">
          {patients.map((patient) => (
            <HistoryPatientCard patient={patient} key={patient.id} />
          ))}
        </div>
      </section>
    </main>
  );
}

function HistoryPatientCard({ patient }) {
  const scores = getScores(patient.id);
  const alerts = getAlerts(patient.id);
  const emotionalEntries = getEmotionalEntries(patient.id);

  return (
    <article className="patient-card">
      <div className="patient-card-header">
        <div>
          <p className="eyebrow">Paciente</p>
          <h3>{patient.name}</h3>
        </div>

        <span className={`severity ${getSeverityClass(patient.lastScore)}`}>
          {patient.riskLevel || "No evaluado"}
        </span>
      </div>

      <div className="patient-stats">
        <div>
          <span>Último índice</span>
          <strong>{patient.lastScore || 0}/100</strong>
        </div>

        <div>
          <span>Puntajes</span>
          <strong>{scores.length}</strong>
        </div>

        <div>
          <span>Alertas</span>
          <strong>{alerts.length}</strong>
        </div>
      </div>

      <div className="patient-summary">
        <strong>Último resumen:</strong>
        <p>{patient.lastSummary || "Sin resumen emocional disponible."}</p>
      </div>

      <div className="patient-summary">
        <strong>Registros escritos:</strong>
        <p>{emotionalEntries.length} registro(s)</p>
      </div>

      <div className="patient-actions">
        <Link className="mini-link" to={`/clinical/history/${patient.id}`}>
          Ver historial completo
        </Link>

        <Link className="mini-link" to={`/clinical/chat/${patient.id}`}>
          Abrir chat
        </Link>

        <Link className="mini-link" to={`/clinical/notes/${patient.id}`}>
          Crear nota
        </Link>
      </div>
    </article>
  );
}

function getSeverityClass(score = 0) {
  if (score > 80) return "high";
  if (score > 60) return "moderate";
  if (score > 30) return "low";
  return "stable";
}