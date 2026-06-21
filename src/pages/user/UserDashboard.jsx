import { Link } from "react-router-dom";
import {
  clearCurrentUser,
  getAlerts,
  getCurrentUser,
  getEmotionalEntries,
  getLatestScore,
} from "../../services/storageService";
import { goToRoute } from "../../services/navigationService";


export default function UserDashboard() {
  const user = getCurrentUser();
  const latestScore = user ? getLatestScore(user.id) : null;
  const entries = user ? getEmotionalEntries(user.id) : [];
  const alerts = user ? getAlerts(user.id) : [];

 function handleLogout() {
  clearCurrentUser();
  goToRoute("/login");
}

  const score = latestScore?.score ?? 0;
  const level = latestScore?.level ?? "Sin evaluación";
  const lastEntry = entries[0];

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Dashboard del usuario</p>
          <h1>Hola, {user?.name}</h1>
          <p>
            Este es tu espacio personal para registrar emociones, analizar
            escritura, simular voz, revisar patrones digitales y contactar
            profesionales clínicos registrados en MindTrack.
          </p>

          <div className="secondary-user-links">
            <Link to="/user/privacy">Privacidad y permisos</Link>
            <Link to="/user/plans">Planes MindTrack</Link>
            <Link to="/user/history">Historial</Link>
            <Link to="/user/alerts">Alertas ({alerts.length})</Link>
          </div>
        </div>

        <button className="btn danger" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </section>

      <section className="user-summary-grid">
        <article className="summary-card main-score">
          <p>Índice MindTrack</p>
          <h2>{score}/100</h2>
          <span>{level}</span>
        </article>

        <article className="summary-card">
          <p>Registros emocionales</p>
          <h2>{entries.length}</h2>
          <span>Textos analizados</span>
        </article>

        <article className="summary-card">
          <p>Alertas generadas</p>
          <h2>{alerts.length}</h2>
          <span>Alertas preventivas</span>
        </article>
      </section>

      {lastEntry && (
        <section className="last-entry-card">
          <p className="eyebrow">Último análisis</p>
          <h2>{lastEntry.analysis?.riskLevel}</h2>
          <p>{lastEntry.analysis?.summary}</p>
        </section>
      )}

      {!lastEntry && (
        <section className="last-entry-card">
          <p className="eyebrow">Primer paso</p>
          <h2>Aún no tienes registros</h2>
          <p>
            Comienza escribiendo cómo te sientes hoy. MindTrack hará una
            simulación de análisis emocional y guardará el resultado en tu
            historial.
          </p>
        </section>
      )}

      <section className="grid">
        <Link className="feature-card" to="/user/writing">
          <h3>Análisis de escritura</h3>
          <p>
            Escribe voluntariamente cómo te sientes y recibe un análisis emocional
            simulado.
          </p>
        </Link>

        <Link className="feature-card" to="/user/voice">
          <h3>Análisis de voz</h3>
          <p>
            Simula patrones vocales como tono, pausas, velocidad e intensidad.
          </p>
        </Link>

        <Link className="feature-card" to="/user/patterns">
          <h3>Patrones digitales</h3>
          <p>
            Simula tiempo de pantalla, uso nocturno y cambios de comportamiento.
          </p>
        </Link>

        <Link className="feature-card" to="/user/chat">
          <h3>Chat con profesionales</h3>
          <p>
            Escribe a psicólogos o psiquiatras que hayan iniciado sesión como
            clínicos.
          </p>
        </Link>

        <Link className="feature-card" to="/user/trusted-contact">
          <h3>Contacto de confianza</h3>
          <p>Registra una persona de apoyo y simula alertas autorizadas.</p>
        </Link>

        <Link className="feature-card" to="/user/resources">
          <h3>Recursos de autocuidado</h3>
          <p>Respiración, sueño, regulación emocional y red de apoyo.</p>
        </Link>
      </section>
    </main>
  );
}