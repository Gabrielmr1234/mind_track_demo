import { useState } from "react";
import { Link } from "react-router-dom";
import { simulateVoiceAnalysis } from "../../services/voiceSimulator";
import {
  calculateMindTrackIndex,
  generateRecommendations,
} from "../../services/mindtrackScore";
import { sendBrowserNotification } from "../../services/notificationService";
import {
  getCurrentUser,
  getEmotionalEntries,
  getPermissions,
  saveAlert,
  saveScore,
  saveVoiceEntry,
  upsertPatient,
} from "../../services/storageService";

export default function VoiceAnalysis() {
  const user = getCurrentUser();
  const permissions = user ? getPermissions(user.id) : null;

  const [analysis, setAnalysis] = useState(null);
  const [mindtrackIndex, setMindtrackIndex] = useState(null);
  const [message, setMessage] = useState("");

  function handleSimulateVoice() {
    setMessage("");

    if (!user) {
      setMessage("No hay usuario activo. Vuelve a iniciar sesión.");
      return;
    }

    if (!permissions?.analyzeVoice) {
      setMessage(
        "El análisis de voz está desactivado. Actívalo en privacidad y permisos."
      );
      return;
    }

    const voiceResult = simulateVoiceAnalysis();

    const latestTextEntry = getEmotionalEntries(user.id)[0];
    const latestTextRisk = latestTextEntry?.analysis?.textRisk ?? null;

    const index = calculateMindTrackIndex({
      textRisk: latestTextRisk,
      voiceRisk: voiceResult.voiceRisk,
      digitalRisk: null,
    });

    const recommendations = generateRecommendations(index.score);

    const entry = saveVoiceEntry({
      userId: user.id,
      userName: user.name,
      source: "voice",
      analysis: voiceResult,
      mindtrackIndex: index,
      recommendations,
    });

    saveScore({
      userId: user.id,
      userName: user.name,
      source: "voice",
      score: index.score,
      level: index.level,
      label: index.label,
      description: index.description,
      entryId: entry.id,
    });

    upsertPatient({
      id: user.id,
      name: user.name,
      role: "patient",
      lastStatus: index.label,
      lastScore: index.score,
      riskLevel: index.level,
      lastEntryId: entry.id,
      lastSource: "Análisis de voz",
      lastSummary: voiceResult.summary,
    });

    if (index.score > 60) {
      saveAlert({
        userId: user.id,
        userName: user.name,
        type: "voice",
        title: index.label,
        message: voiceResult.summary,
        score: index.score,
        riskLevel: index.level,
        visibleToClinician: permissions.shareWithClinician,
        visibleToTrustedContact: permissions.shareWithTrustedContact,
        entryId: entry.id,
      });

      if (
        permissions.browserNotifications &&
        permissions.notificationPermissionGranted
      ) {
        sendBrowserNotification(
          "MindTrack alerta vocal",
          `${index.label}: se detectaron cambios en el análisis de voz.`
        );
      }
    }

    setAnalysis(voiceResult);
    setMindtrackIndex(index);
    setMessage("Análisis de voz simulado guardado correctamente.");
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Monitor de Bienestar Digital</p>
          <h1>Análisis de voz</h1>
          <p>
            En este prototipo, el usuario graba voluntariamente o simula un audio.
            MindTrack no escucha conversaciones privadas ni graba en segundo
            plano.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="analysis-layout">
        <article className="analysis-card">
          <h2>Cuéntame cómo fue tu día</h2>
          <p>
            Para la demo, simularemos una grabación y analizaremos patrones como
            velocidad, pausas, tono e intensidad.
          </p>

          <div className="voice-demo-box">
            <div className="mic-circle">🎙️</div>
            <p>Grabación voluntaria simulada</p>
          </div>

          <button className="btn primary" onClick={handleSimulateVoice}>
            Simular análisis vocal
          </button>

          {message && <p className="notice-message">{message}</p>}
        </article>

        <article className="analysis-card">
          <h2>Resultado vocal</h2>

          {!analysis && (
            <p>
              Aún no hay análisis vocal. Presiona el botón para generar una
              simulación.
            </p>
          )}

          {analysis && mindtrackIndex && (
            <>
              <div className={`risk-result ${mindtrackIndex.color}`}>
                <p>Índice MindTrack</p>
                <h3>{mindtrackIndex.score}/100</h3>
                <span>{mindtrackIndex.label}</span>
              </div>

              <div className="voice-grid">
                <Metric label="Duración" value={analysis.duration} />
                <Metric label="Velocidad del habla" value={analysis.speechSpeed} />
                <Metric label="Pausas" value={analysis.pauses} />
                <Metric label="Tono emocional" value={analysis.tone} />
                <Metric label="Intensidad" value={analysis.intensity} />
                <Metric label="Energía emocional" value={analysis.emotionalEnergy} />
              </div>

              <div className="result-section">
                <h3>Interpretación simulada</h3>
                <p>{analysis.summary}</p>
              </div>

              <div className="result-section">
                <h3>Recomendaciones</h3>
                <ul>
                  {generateRecommendations(mindtrackIndex.score).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <p className="clinical-note">
                Este análisis vocal es una simulación educativa y no representa
                diagnóstico clínico.
              </p>
            </>
          )}
        </article>
      </section>
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <div className="voice-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}