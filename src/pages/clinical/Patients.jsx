import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAlerts,
  getEmotionalEntries,
  getPatients,
} from "../../services/storageService";

export default function Patients() {
  const [search, setSearch] = useState("");
  const patients = getPatients();

  const filteredPatients = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return patients;

    return patients.filter((patient) =>
      patient.name.toLowerCase().includes(query)
    );
  }, [patients, search]);

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Gestión de pacientes</p>
          <h1>Pacientes MindTrack</h1>
          <p>
            Esta pantalla permite ver los usuarios que utilizan la aplicación,
            revisar su último índice, abrir chat, consultar historial y crear nota
            clínica.
          </p>
        </div>

        <Link className="btn secondary" to="/clinical/dashboard">
          Volver al dashboard clínico
        </Link>
      </section>

      <section className="analysis-card">
        <div className="patient-toolbar">
          <div>
            <h2>Lista de pacientes</h2>
            <p>{filteredPatients.length} paciente(s) encontrados.</p>
          </div>

          <input
            type="text"
            placeholder="Buscar paciente por nombre..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {filteredPatients.length === 0 && (
          <p>
            No hay pacientes registrados. Ingresa primero como usuario y registra
            algún análisis o mensaje.
          </p>
        )}

        <div className="patients-grid">
          {filteredPatients.map((patient) => (
            <PatientCard patient={patient} key={patient.id} />
          ))}
        </div>
      </section>
    </main>
  );
}

function PatientCard({ patient }) {
  const entries = getEmotionalEntries(patient.id);
  const alerts = getAlerts(patient.id);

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
          <span>Registros</span>
          <strong>{entries.length}</strong>
        </div>

        <div>
          <span>Alertas</span>
          <strong>{alerts.length}</strong>
        </div>
      </div>

      <div className="patient-summary">
        <strong>Última fuente:</strong>
        <p>{patient.lastSource || "Sin registros todavía"}</p>

        <strong>Resumen:</strong>
        <p>{patient.lastSummary || "Aún no hay resumen emocional disponible."}</p>
      </div>

      {patient.lastMessage && (
        <div className="patient-summary">
          <strong>Último mensaje:</strong>
          <p>{patient.lastMessage}</p>
        </div>
      )}

      <div className="patient-actions">
        <Link className="mini-link" to={`/clinical/chat/${patient.id}`}>
          Abrir chat
        </Link>

        <Link className="mini-link" to={`/clinical/history/${patient.id}`}>
          Ver historial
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