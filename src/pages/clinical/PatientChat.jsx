import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getChatMessages,
  getCurrentClinician,
  getPatientById,
  saveChatMessage,
} from "../../services/storageService";

export default function PatientChat() {
  const { patientId } = useParams();

  const patient = getPatientById(patientId);
  const clinician = getCurrentClinician();

  const [response, setResponse] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const messages = useMemo(() => {
    return getChatMessages(patientId);
  }, [patientId, refreshKey]);

  const latestPatientMessage = [...messages]
    .reverse()
    .find((message) => message.sender === "patient");

  function handleSendResponse() {
    setNotice("");

    if (!patient) {
      setNotice("No se encontró el paciente seleccionado.");
      return;
    }

    if (!clinician) {
      setNotice("No hay clínico activo. Vuelve a iniciar sesión.");
      return;
    }

    if (response.trim().length < 3) {
      setNotice("Escribe una respuesta antes de enviarla.");
      return;
    }

    saveChatMessage({
      patientId: patient.id,
      patientName: patient.name,
      specialistId:
        latestPatientMessage?.specialistId || patient.selectedSpecialistId || clinician.id,
      specialistName:
        latestPatientMessage?.specialistName ||
        patient.selectedSpecialistName ||
        clinician.name,
      clinicianId: clinician.id,
      clinicianName: clinician.name,
      clinicianSpecialty: clinician.specialty,
      sender: "clinician",
      body: response,
      visibleToClinician: true,
    });

    setResponse("");
    setNotice("Respuesta enviada correctamente al chat del paciente.");
    setRefreshKey((current) => current + 1);
  }

  if (!patient) {
    return (
      <main className="dashboard-shell">
        <section className="analysis-card">
          <h1>Paciente no encontrado</h1>
          <p>No existe un paciente con este identificador.</p>
          <Link className="btn secondary" to="/clinical/patients">
            Volver a pacientes
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header clinical">
        <div>
          <p className="eyebrow">Chat clínico</p>
          <h1>Seguimiento de {patient.name}</h1>
          <p>
            Aquí el profesional puede revisar los mensajes enviados por el
            paciente junto con el análisis emocional simulado generado por
            MindTrack.
          </p>
        </div>

        <Link className="btn secondary" to="/clinical/patients">
          Volver a pacientes
        </Link>
      </section>

      <section className="chat-layout clinical-chat-layout">
        <article className="analysis-card patient-clinical-summary">
          <h2>Resumen del paciente</h2>

          <div className="patient-stats single">
            <div>
              <span>Último índice</span>
              <strong>{patient.lastScore || 0}/100</strong>
            </div>

            <div>
              <span>Riesgo</span>
              <strong>{patient.riskLevel || "No evaluado"}</strong>
            </div>

            <div>
              <span>Última fuente</span>
              <strong>{patient.lastSource || "Sin registro"}</strong>
            </div>
          </div>

          <div className="result-section">
            <h3>Último resumen MindTrack</h3>
            <p>
              {patient.lastSummary ||
                "Aún no existe un resumen emocional generado para este paciente."}
            </p>
          </div>

          {latestPatientMessage?.analysis && (
            <div className="result-section">
              <h3>Último análisis recibido</h3>
              <p>{latestPatientMessage.analysis.summary}</p>

              <ul>
                {latestPatientMessage.analysis.signals?.map((signal) => (
                  <li key={signal}>{signal}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="patient-actions">
            <Link className="mini-link" to={`/clinical/history/${patient.id}`}>
              Ver historial
            </Link>

            <Link className="mini-link" to={`/clinical/notes/${patient.id}`}>
              Crear nota
            </Link>
          </div>
        </article>

        <article className="chat-panel">
          <div className="chat-header">
            <div>
              <h2>Conversación clínica</h2>
              <p>Paciente: {patient.name}</p>
              <span>
                Profesional activo: {clinician?.name} · {clinician?.specialty}
              </span>
            </div>
          </div>

          <div className="messages-panel">
            {messages.length === 0 && (
              <p className="empty-chat">
                Este paciente aún no ha enviado mensajes.
              </p>
            )}

            {messages.map((message) => (
              <div className={`message-row ${message.sender}`} key={message.id}>
                <div className={`message-bubble ${message.sender}`}>
                  <p>{message.body}</p>
                  <small>{formatDate(message.createdAt)}</small>

                  {message.sender === "patient" && message.analysis && (
                    <div className="analysis-mini">
                      <strong>Análisis MindTrack</strong>
                      <span>
                        {message.mindtrackIndex?.label} ·{" "}
                        {message.mindtrackIndex?.score}/100
                      </span>
                      <p>{message.analysis.summary}</p>
                    </div>
                  )}

                  {message.sender === "clinician" && (
                    <div className="analysis-mini clinician-signature">
                      <strong>
                        {message.clinicianName || message.specialistName}
                      </strong>
                      <span>
                        {message.clinicianSpecialty ||
                          "Profesional de salud mental"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="chat-input-area">
            <textarea
              placeholder="Escribe una respuesta de seguimiento para el paciente..."
              value={response}
              onChange={(event) => setResponse(event.target.value)}
            />

            <button className="btn primary" onClick={handleSendResponse}>
              Enviar respuesta
            </button>
          </div>

          {notice && <p className="notice-message">{notice}</p>}
        </article>
      </section>
    </main>
  );
}

function formatDate(date) {
  return new Date(date).toLocaleString("es-NI", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}