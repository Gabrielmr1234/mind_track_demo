import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { analyzeTextEmotion } from "../../services/emotionAnalyzer";
import {
  calculateMindTrackIndex,
  generateRecommendations,
} from "../../services/mindtrackScore";
import { sendBrowserNotification } from "../../services/notificationService";
import {
  getChatMessages,
  getClinicians,
  getCurrentUser,
  getDigitalPatterns,
  getEmotionalEntries,
  getPermissions,
  getVoiceEntries,
  saveAlert,
  saveChatMessage,
  saveEmotionalEntry,
  saveScore,
  upsertPatient,
} from "../../services/storageService";

export default function UserChat() {
  const user = getCurrentUser();
  const permissions = user ? getPermissions(user.id) : null;
  const clinicians = getClinicians();

  const [selectedClinician, setSelectedClinician] = useState(
    clinicians.length > 0 ? clinicians[0] : null
  );
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const messages = useMemo(() => {
    if (!user || !selectedClinician) return [];

    return getChatMessages(user.id, selectedClinician.id);
  }, [user, selectedClinician, refreshKey]);

  function handleSelectClinician(clinician) {
    setSelectedClinician(clinician);
    setNotice("");
  }

  function handleSendMessage() {
    setNotice("");

    if (!user) {
      setNotice("No hay usuario activo. Vuelve a iniciar sesión.");
      return;
    }

    if (!selectedClinician) {
      setNotice(
        "No hay profesionales clínicos registrados todavía. Primero debe iniciar sesión un psicólogo o psiquiatra."
      );
      return;
    }

    if (message.trim().length < 3) {
      setNotice("Escribe un mensaje antes de enviarlo.");
      return;
    }

    const textAnalysis = analyzeTextEmotion(message);

    const latestVoiceEntry = getVoiceEntries(user.id)[0];
    const latestDigitalPattern = getDigitalPatterns(user.id)[0];

    const index = calculateMindTrackIndex({
      textRisk: textAnalysis.textRisk,
      voiceRisk: latestVoiceEntry?.analysis?.voiceRisk ?? null,
      digitalRisk: latestDigitalPattern?.analysis?.digitalRisk ?? null,
    });

    const recommendations = generateRecommendations(index.score);

    const emotionalEntry = saveEmotionalEntry({
      userId: user.id,
      userName: user.name,
      source: "chat",
      text: message,
      specialistId: selectedClinician.id,
      specialistName: selectedClinician.name,
      clinicianId: selectedClinician.id,
      clinicianName: selectedClinician.name,
      clinicianSpecialty: selectedClinician.specialty,
      analysis: textAnalysis,
      mindtrackIndex: index,
      recommendations,
    });

    saveChatMessage({
      patientId: user.id,
      patientName: user.name,
      specialistId: selectedClinician.id,
      specialistName: selectedClinician.name,
      clinicianId: selectedClinician.id,
      clinicianName: selectedClinician.name,
      clinicianSpecialty: selectedClinician.specialty,
      sender: "patient",
      body: message,
      analysis: textAnalysis,
      mindtrackIndex: index,
      visibleToClinician: true,
      entryId: emotionalEntry.id,
    });

    saveScore({
      userId: user.id,
      userName: user.name,
      source: "chat",
      score: index.score,
      level: index.level,
      label: index.label,
      description: index.description,
      entryId: emotionalEntry.id,
    });

    upsertPatient({
      id: user.id,
      name: user.name,
      role: "patient",
      lastStatus: index.label,
      lastScore: index.score,
      riskLevel: index.level,
      lastEntryId: emotionalEntry.id,
      lastSource: "Chat con profesional clínico",
      lastSummary: textAnalysis.summary,
      lastMessage: message,
      selectedSpecialistId: selectedClinician.id,
      selectedSpecialistName: selectedClinician.name,
      selectedClinicianId: selectedClinician.id,
      selectedClinicianName: selectedClinician.name,
    });

    if (index.score > 60) {
      saveAlert({
        userId: user.id,
        userName: user.name,
        type: "chat",
        title: index.label,
        message: textAnalysis.summary,
        score: index.score,
        riskLevel: index.level,
        visibleToClinician: true,
        visibleToTrustedContact: permissions?.shareWithTrustedContact || false,
        entryId: emotionalEntry.id,
      });

      if (
        permissions?.browserNotifications &&
        permissions?.notificationPermissionGranted
      ) {
        sendBrowserNotification(
          "MindTrack alerta en chat",
          `${index.label}: tu mensaje fue enviado con análisis emocional simulado.`
        );
      }
    }

    setMessage("");
    setNotice(
      `Mensaje enviado a ${selectedClinician.name}. El profesional podrá ver el análisis emocional simulado.`
    );
    setRefreshKey((current) => current + 1);
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Chat de acompañamiento</p>
          <h1>Profesionales clínicos MindTrack</h1>
          <p>
            Aquí solo aparecerán psicólogos o psiquiatras que hayan iniciado
            sesión como clínicos y hayan quedado guardados en el localStorage.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      {clinicians.length === 0 && (
        <section className="analysis-card">
          <h2>No hay profesionales registrados</h2>
          <p>
            Todavía no existe ningún psicólogo o psiquiatra registrado en esta
            demo. Para que aparezca uno, primero inicia sesión con la contraseña{" "}
            <strong>clinico 1</strong>, escribe el nombre del profesional y
            selecciona su especialidad.
          </p>

          <p className="clinical-note">
            Importante: como usamos localStorage, el clínico debe registrarse en
            este mismo navegador o dispositivo para que el usuario pueda verlo.
            Si usas otro celular o computadora, esos datos no se comparten sin
            backend.
          </p>

          <Link className="btn primary" to="/login">
            Registrar clínico
          </Link>
        </section>
      )}

      {clinicians.length > 0 && (
        <section className="chat-layout">
          <aside className="specialist-list">
            <h2>Profesionales disponibles</h2>

            {clinicians.map((clinician) => (
              <button
                key={clinician.id}
                className={`specialist-option ${
                  selectedClinician?.id === clinician.id ? "active" : ""
                }`}
                onClick={() => handleSelectClinician(clinician)}
              >
                <strong>{clinician.name}</strong>
                <span>{clinician.specialty}</span>
                <small>Registrado en MindTrack</small>
              </button>
            ))}
          </aside>

          <article className="chat-panel">
            <div className="chat-header">
              <div>
                <h2>{selectedClinician?.name}</h2>
                <p>{selectedClinician?.specialty}</p>
                <span>Profesional clínico registrado en esta demo</span>
              </div>
            </div>

            <div className="messages-panel">
              {messages.length === 0 && (
                <p className="empty-chat">
                  Aún no hay mensajes con este profesional.
                </p>
              )}

              {messages.map((msg) => (
                <div className={`message-row ${msg.sender}`} key={msg.id}>
                  <div className={`message-bubble ${msg.sender}`}>
                    <p>{msg.body}</p>
                    <small>{formatDate(msg.createdAt)}</small>

                    {msg.sender === "patient" && msg.analysis && (
                      <div className="analysis-mini">
                        <strong>Análisis MindTrack</strong>
                        <span>
                          {msg.mindtrackIndex?.label} ·{" "}
                          {msg.mindtrackIndex?.score}/100
                        </span>
                        <p>{msg.analysis.summary}</p>
                      </div>
                    )}

                    {msg.sender === "clinician" && (
                      <div className="analysis-mini clinician-signature">
                        <strong>{msg.clinicianName || msg.specialistName}</strong>
                        <span>
                          {msg.clinicianSpecialty ||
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
                placeholder="Escribe cómo te sientes o qué deseas consultar..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />

              <button className="btn primary" onClick={handleSendMessage}>
                Enviar mensaje
              </button>
            </div>

            {notice && <p className="notice-message">{notice}</p>}
          </article>
        </section>
      )}
    </main>
  );
}

function formatDate(date) {
  return new Date(date).toLocaleString("es-NI", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}