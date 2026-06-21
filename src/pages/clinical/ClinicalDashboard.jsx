import { Link } from "react-router-dom";
import {
  clearCurrentClinician,
  getClinicianVisibleAlerts,
  getCurrentClinician,
  getLatestPatientMessages,
  getPatients,
} from "../../services/storageService";
import { goToRoute } from "../../services/navigationService";

export default function ClinicalDashboard() {
  const clinician = getCurrentClinician();
  const patients = getPatients();
  const alerts = getClinicianVisibleAlerts();
  const messages = getLatestPatientMessages();

  const highAlerts = alerts.filter((alert) => alert.score > 80);
  const moderateAlerts = alerts.filter(
    (alert) => alert.score > 60 && alert.score <= 80
  );

function handleLogout() {
  clearCurrentClinician();
  goToRoute("/login");
}

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Dashboard clínico</p>
          <h1>Bienvenido/a, {clinician?.name}</h1>
          <p>
            Especialidad: <strong>{clinician?.specialty}</strong>
          </p>
          <p>
            Desde este panel puedes revisar pacientes, alertas, mensajes,
            historiales y notas de evolución.
          </p>
        </div>

        <button className="btn danger" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </section>

      <section className="user-summary-grid">
        <article className="summary-card main-score">
          <p>Pacientes activos</p>
          <h2>{patients.length}</h2>
          <span>Usuarios registrados</span>
        </article>

        <article className="summary-card">
          <p>Alertas altas</p>
          <h2>{highAlerts.length}</h2>
          <span>Requieren prioridad</span>
        </article>

        <article className="summary-card">
          <p>Alertas moderadas</p>
          <h2>{moderateAlerts.length}</h2>
          <span>Seguimiento preventivo</span>
        </article>
      </section>

      <section className="grid">
        <Link className="feature-card" to="/clinical/patients">
          <h3>Pacientes</h3>
          <p>Ver usuarios registrados, último índice y acciones clínicas.</p>
        </Link>

        <Link className="feature-card" to="/clinical/alerts">
          <h3>Alertas recibidas</h3>
          <p>Revisar alertas preventivas compartidas con el profesional.</p>
        </Link>

        <Link className="feature-card" to="/clinical/history">
          <h3>Historial emocional</h3>
          <p>Consultar evolución emocional y registros por paciente.</p>
        </Link>

        <Link className="feature-card" to="/clinical/profile">
          <h3>Perfil profesional</h3>
          <p>Nombre, especialidad y datos del profesional clínico.</p>
        </Link>
      </section>

      <section className="clinical-columns">
        <article className="analysis-card">
          <h2>Alertas recientes</h2>

          {alerts.length === 0 && <p>No hay alertas clínicas por ahora.</p>}

          {alerts.slice(0, 4).map((alert) => (
            <div className="compact-item" key={alert.id}>
              <strong>{alert.userName}</strong>
              <span>
                {alert.title} · {alert.score}/100
              </span>
              <p>{alert.message}</p>
            </div>
          ))}
        </article>

        <article className="analysis-card">
          <h2>Últimos mensajes</h2>

          {messages.length === 0 && <p>No hay mensajes recientes.</p>}

          {messages.slice(0, 4).map((message) => (
            <div className="compact-item" key={message.id}>
              <strong>{message.patientName}</strong>
              <span>Para: {message.specialistName}</span>
              <p>{message.body}</p>

              <Link
                className="mini-link"
                to={`/clinical/chat/${message.patientId}`}
              >
                Abrir chat
              </Link>
            </div>
          ))}
        </article>
      </section>
    </main>
  );
}