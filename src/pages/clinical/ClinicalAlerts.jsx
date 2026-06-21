import { Link } from "react-router-dom";
import {
  getClinicianVisibleAlerts,
  markAlertAsRead,
} from "../../services/storageService";

export default function ClinicalAlerts() {
  const alerts = getClinicianVisibleAlerts();

  function handleMarkRead(alertId) {
    markAlertAsRead(alertId);
    window.location.reload();
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Alertas clínicas</p>
          <h1>Alertas recibidas</h1>
          <p>
            Estas alertas fueron generadas por MindTrack y compartidas con el
            profesional porque el usuario autorizó el seguimiento.
          </p>
        </div>

        <Link className="btn secondary" to="/clinical/dashboard">
          Volver al dashboard clínico
        </Link>
      </section>

      <section className="analysis-card">
        {alerts.length === 0 && (
          <p>
            Aún no hay alertas compartidas con el área clínica. Cuando un usuario
            registre un estado moderado o alto y autorice compartir, aparecerá aquí.
          </p>
        )}

        <div className="alert-list">
          {alerts.map((alert) => (
            <article className="alert-item" key={alert.id}>
              <div>
                <p className="eyebrow">{alert.userName}</p>
                <h3>{alert.title}</h3>
                <p>{alert.message}</p>

                <div className="alert-meta">
                  <span>Índice: {alert.score}/100</span>
                  <span>Riesgo: {alert.riskLevel}</span>
                  <span>{formatDate(alert.createdAt)}</span>
                  <span>{alert.read ? "Leída" : "No leída"}</span>
                </div>

                <div className="patient-actions">
                  <Link
                    className="mini-link"
                    to={`/clinical/chat/${alert.userId}`}
                  >
                    Abrir chat
                  </Link>

                  <Link
                    className="mini-link"
                    to={`/clinical/history/${alert.userId}`}
                  >
                    Ver historial
                  </Link>

                  {!alert.read && (
                    <button
                      className="btn secondary"
                      onClick={() => handleMarkRead(alert.id)}
                    >
                      Marcar como leída
                    </button>
                  )}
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