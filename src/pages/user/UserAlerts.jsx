import { Link } from "react-router-dom";
import { getAlerts, getCurrentUser } from "../../services/storageService";

export default function UserAlerts() {
  const user = getCurrentUser();
  const alerts = user ? getAlerts(user.id) : [];

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Alertas preventivas</p>
          <h1>Mis alertas MindTrack</h1>
          <p>
            Aquí aparecen las alertas generadas por los análisis simulados de
            escritura, voz, patrones digitales o chat.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="analysis-card">
        {alerts.length === 0 && (
          <p>
            Aún no tienes alertas. Cuando el Índice MindTrack sea moderado o
            alto, aparecerán en esta pantalla.
          </p>
        )}

        <div className="alert-list">
          {alerts.map((alert) => (
            <article className="alert-item" key={alert.id}>
              <div>
                <p className="eyebrow">{formatAlertType(alert.type)}</p>
                <h3>{alert.title}</h3>
                <p>{alert.message}</p>

                <div className="alert-meta">
                  <span>Índice: {alert.score}/100</span>
                  <span>Riesgo: {alert.riskLevel}</span>
                  <span>{formatDate(alert.createdAt)}</span>
                </div>
              </div>

              <span className={`severity ${getSeverityClass(alert.score)}`}>
                {alert.riskLevel}
              </span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function formatAlertType(type) {
  const labels = {
    writing: "Análisis de escritura",
    voice: "Análisis de voz",
    "digital-patterns": "Patrones digitales",
    chat: "Chat con especialista",
  };

  return labels[type] || "Alerta MindTrack";
}

function getSeverityClass(score) {
  if (score > 80) return "high";
  if (score > 60) return "moderate";
  return "low";
}

function formatDate(date) {
  return new Date(date).toLocaleString("es-NI", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}