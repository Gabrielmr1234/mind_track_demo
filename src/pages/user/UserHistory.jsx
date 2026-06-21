import { Link } from "react-router-dom";
import {
  getAlerts,
  getChatMessages,
  getCurrentUser,
  getDigitalPatterns,
  getEmotionalEntries,
  getScores,
  getVoiceEntries,
} from "../../services/storageService";

export default function UserHistory() {
  const user = getCurrentUser();

  const emotionalEntries = user ? getEmotionalEntries(user.id) : [];
  const voiceEntries = user ? getVoiceEntries(user.id) : [];
  const digitalPatterns = user ? getDigitalPatterns(user.id) : [];
  const scores = user ? getScores(user.id) : [];
  const alerts = user ? getAlerts(user.id) : [];
  const chatMessages = user
    ? getChatMessages(user.id).filter((message) => message.sender === "patient")
    : [];

  const totalRecords =
    emotionalEntries.length + voiceEntries.length + digitalPatterns.length;

  const latestScore = scores[0];

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Historial personal</p>
          <h1>Mi evolución en MindTrack</h1>
          <p>
            Aquí puedes revisar tus registros de escritura, voz, patrones
            digitales, mensajes enviados y alertas preventivas.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="user-summary-grid">
        <article className="summary-card main-score">
          <p>Último índice</p>
          <h2>{latestScore?.score || 0}/100</h2>
          <span>{latestScore?.level || "Sin evaluación"}</span>
        </article>

        <article className="summary-card">
          <p>Registros</p>
          <h2>{totalRecords}</h2>
          <span>Entradas guardadas</span>
        </article>

        <article className="summary-card">
          <p>Alertas</p>
          <h2>{alerts.length}</h2>
          <span>Alertas preventivas</span>
        </article>
      </section>

      <section className="history-layout">
        <article className="analysis-card">
          <h2>Evolución del Índice MindTrack</h2>

          {scores.length === 0 && (
            <p>Aún no hay puntajes registrados. Realiza un análisis primero.</p>
          )}

          {scores.map((score) => (
            <div className="history-item" key={score.id}>
              <div>
                <strong>{score.label}</strong>
                <p>
                  Fuente: {formatSource(score.source)} ·{" "}
                  {formatDate(score.createdAt)}
                </p>
              </div>
              <span>{score.score}/100</span>
            </div>
          ))}
        </article>

        <article className="analysis-card">
          <h2>Mis alertas</h2>

          {alerts.length === 0 && <p>Aún no tienes alertas preventivas.</p>}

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
          <h2>Textos y mensajes analizados</h2>

          {emotionalEntries.length === 0 && (
            <p>No hay registros escritos todavía.</p>
          )}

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
            <p>No hay registros de voz ni patrones digitales todavía.</p>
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

      <section className="analysis-card">
        <h2>Mensajes enviados a especialistas</h2>

        {chatMessages.length === 0 && (
          <p>Aún no has enviado mensajes a especialistas.</p>
        )}

        {chatMessages.map((message) => (
          <div className="clinical-entry" key={message.id}>
            <p className="eyebrow">Chat con especialista</p>
            <h3>{message.specialistName}</h3>
            <p>{message.body}</p>

            {message.analysis && (
              <div className="analysis-mini light">
                <strong>Análisis adjunto</strong>
                <span>
                  {message.mindtrackIndex?.label} ·{" "}
                  {message.mindtrackIndex?.score}/100
                </span>
                <p>{message.analysis.summary}</p>
              </div>
            )}

            <small>{formatDate(message.createdAt)}</small>
          </div>
        ))}
      </section>
    </main>
  );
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