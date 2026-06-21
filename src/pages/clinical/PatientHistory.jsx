import { Link, useParams } from "react-router-dom";
import {
  getAlerts,
  getChatMessages,
  getDigitalPatterns,
  getEmotionalEntries,
  getPatientById,
  getScores,
  getVoiceEntries,
} from "../../services/storageService";

export default function PatientHistory() {
  const { patientId } = useParams();

  const patient = getPatientById(patientId);
  const emotionalEntries = getEmotionalEntries(patientId);
  const voiceEntries = getVoiceEntries(patientId);
  const digitalPatterns = getDigitalPatterns(patientId);
  const scores = getScores(patientId);
  const alerts = getAlerts(patientId);
  const chatMessages = getChatMessages(patientId).filter(
    (message) => message.sender === "patient"
  );

  if (!patient) {
    return (
      <main className="dashboard-shell">
        <section className="analysis-card">
          <h1>Paciente no encontrado</h1>
          <p>No existe historial para este paciente.</p>
          <Link className="btn secondary" to="/clinical/patients">
            Volver a pacientes
          </Link>
        </section>
      </main>
    );
  }

  const psychologicalSummary = buildClinicalSummary({
    patient,
    emotionalEntries,
    voiceEntries,
    digitalPatterns,
    alerts,
    chatMessages,
  });

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Historial emocional</p>
          <h1>Historial de {patient.name}</h1>
          <p>
            Resumen clínico simulado basado en escritura, voz, patrones digitales,
            alertas y mensajes enviados al especialista.
          </p>
        </div>

        <Link className="btn secondary" to="/clinical/patients">
          Volver a pacientes
        </Link>
      </section>

      <section className="user-summary-grid">
        <article className="summary-card main-score">
          <p>Último índice</p>
          <h2>{patient.lastScore || 0}/100</h2>
          <span>{patient.riskLevel || "No evaluado"}</span>
        </article>

        <article className="summary-card">
          <p>Registros</p>
          <h2>{emotionalEntries.length + voiceEntries.length + digitalPatterns.length}</h2>
          <span>Total de registros</span>
        </article>

        <article className="summary-card">
          <p>Alertas</p>
          <h2>{alerts.length}</h2>
          <span>Alertas generadas</span>
        </article>
      </section>

      <section className="analysis-card">
        <h2>Resumen psicológico simulado</h2>
        <p>{psychologicalSummary}</p>

        <p className="clinical-note">
          Este resumen es generado por reglas simuladas del prototipo MindTrack.
          No constituye diagnóstico clínico definitivo.
        </p>
      </section>

      <section className="history-layout">
        <article className="analysis-card">
          <h2>Evolución del Índice MindTrack</h2>

          {scores.length === 0 && <p>No hay puntajes registrados.</p>}

          {scores.map((score) => (
            <div className="history-item" key={score.id}>
              <div>
                <strong>{score.label}</strong>
                <p>
                  Fuente: {formatSource(score.source)} · {formatDate(score.createdAt)}
                </p>
              </div>
              <span>{score.score}/100</span>
            </div>
          ))}
        </article>

        <article className="analysis-card">
          <h2>Alertas del paciente</h2>

          {alerts.length === 0 && <p>No hay alertas registradas.</p>}

          {alerts.map((alert) => (
            <div className="history-item" key={alert.id}>
              <div>
                <strong>{alert.title}</strong>
                <p>{alert.message}</p>
                <small>{formatDate(alert.createdAt)}</small>
              </div>
              <span>{alert.score}/100</span>
            </div>
          ))}
        </article>
      </section>

      <section className="history-layout">
        <article className="analysis-card">
          <h2>Registros de escritura y chat</h2>

          {emotionalEntries.length === 0 && <p>No hay registros escritos.</p>}

          {emotionalEntries.map((entry) => (
            <div className="clinical-entry" key={entry.id}>
              <p className="eyebrow">{formatSource(entry.source)}</p>
              <h3>{entry.analysis?.riskLevel}</h3>
              <p>{entry.text}</p>
              <div className="analysis-mini light">
                <strong>Resumen MindTrack</strong>
                <span>{entry.mindtrackIndex?.score}/100</span>
                <p>{entry.analysis?.summary}</p>
              </div>
              <small>{formatDate(entry.createdAt)}</small>
            </div>
          ))}
        </article>

        <article className="analysis-card">
          <h2>Voz y patrones digitales</h2>

          {voiceEntries.length === 0 && digitalPatterns.length === 0 && (
            <p>No hay registros de voz ni patrones digitales.</p>
          )}

          {voiceEntries.map((entry) => (
            <div className="clinical-entry" key={entry.id}>
              <p className="eyebrow">Análisis de voz</p>
              <h3>{entry.mindtrackIndex?.label}</h3>
              <p>{entry.analysis?.summary}</p>
              <small>{formatDate(entry.createdAt)}</small>
            </div>
          ))}

          {digitalPatterns.map((entry) => (
            <div className="clinical-entry" key={entry.id}>
              <p className="eyebrow">Patrones digitales</p>
              <h3>{entry.mindtrackIndex?.label}</h3>
              <p>{entry.analysis?.summary}</p>
              <ul>
                {entry.analysis?.detectedChanges?.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
              <small>{formatDate(entry.createdAt)}</small>
            </div>
          ))}
        </article>
      </section>

      <section className="patient-actions bottom-actions">
        <Link className="mini-link" to={`/clinical/chat/${patient.id}`}>
          Abrir chat
        </Link>

        <Link className="mini-link" to={`/clinical/notes/${patient.id}`}>
          Crear nota clínica
        </Link>
      </section>
    </main>
  );
}

function buildClinicalSummary({
  patient,
  emotionalEntries,
  voiceEntries,
  digitalPatterns,
  alerts,
  chatMessages,
}) {
  const lastScore = patient.lastScore || 0;

  const hasWriting = emotionalEntries.length > 0;
  const hasVoice = voiceEntries.length > 0;
  const hasDigital = digitalPatterns.length > 0;
  const hasAlerts = alerts.length > 0;
  const hasChat = chatMessages.length > 0;

  let summary = `El paciente ${patient.name} presenta un último Índice MindTrack de ${lastScore}/100, clasificado como ${patient.riskLevel || "no evaluado"}. `;

  if (hasWriting) {
    summary +=
      "Se han registrado textos voluntarios o mensajes con análisis emocional simulado, donde MindTrack identifica señales relacionadas con el estado afectivo del usuario. ";
  }

  if (hasVoice) {
    summary +=
      "Además, existen registros de voz simulados que valoran tono, pausas, velocidad e intensidad como indicadores indirectos de bienestar emocional. ";
  }

  if (hasDigital) {
    summary +=
      "También se incorporan patrones digitales simulados, como tiempo de pantalla, uso nocturno y regularidad de actividad diaria. ";
  }

  if (hasAlerts) {
    summary += `Se han generado ${alerts.length} alerta(s) preventiva(s), por lo que se recomienda seguimiento clínico proporcional al nivel de riesgo. `;
  }

  if (hasChat) {
    summary +=
      "El paciente ha iniciado comunicación con un especialista, lo que permite acompañamiento y seguimiento más cercano. ";
  }

  if (lastScore > 80) {
    summary +=
      "La orientación simulada sugiere alerta alta y necesidad de valoración profesional oportuna.";
  } else if (lastScore > 60) {
    summary +=
      "La orientación simulada sugiere alerta moderada y seguimiento preventivo cercano.";
  } else if (lastScore > 30) {
    summary +=
      "La orientación simulada sugiere atención preventiva y monitoreo periódico.";
  } else {
    summary +=
      "La orientación simulada se mantiene en rango estable, sin señales significativas recientes.";
  }

  return summary;
}

function formatSource(source) {
  const labels = {
    writing: "Análisis de escritura",
    voice: "Análisis de voz",
    "digital-patterns": "Patrones digitales",
    chat: "Chat con especialista",
  };

  return labels[source] || source;
}

function formatDate(date) {
  return new Date(date).toLocaleString("es-NI", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}