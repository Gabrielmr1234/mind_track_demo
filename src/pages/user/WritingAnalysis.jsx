import { useState } from "react";
import { Link } from "react-router-dom";
import { analyzeTextEmotion } from "../../services/emotionAnalyzer";
import { calculateMindTrackIndex, generateRecommendations } from "../../services/mindtrackScore";
import { sendBrowserNotification } from "../../services/notificationService";
import {
  getCurrentUser,
  getPermissions,
  saveAlert,
  saveEmotionalEntry,
  saveScore,
  upsertPatient,
} from "../../services/storageService";

export default function WritingAnalysis() {
  const user = getCurrentUser();
  const permissions = user ? getPermissions(user.id) : null;

  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [mindtrackIndex, setMindtrackIndex] = useState(null);
  const [savedMessage, setSavedMessage] = useState("");

  function handleAnalyze() {
    setSavedMessage("");

    if (!user) {
      setSavedMessage("No hay usuario activo. Vuelve a iniciar sesión.");
      return;
    }

    if (!permissions?.analyzeWriting) {
      setSavedMessage(
        "El análisis de escritura está desactivado en privacidad y permisos."
      );
      return;
    }

    if (text.trim().length < 10) {
      setSavedMessage("Escribe un texto un poco más amplio para analizarlo.");
      return;
    }

    const result = analyzeTextEmotion(text);

    const index = calculateMindTrackIndex({
      textRisk: result.textRisk,
      voiceRisk: null,
      digitalRisk: null,
    });

    const recommendations = generateRecommendations(index.score);

    const entry = saveEmotionalEntry({
      userId: user.id,
      userName: user.name,
      source: "writing",
      text,
      analysis: result,
      mindtrackIndex: index,
      recommendations,
    });

    saveScore({
      userId: user.id,
      userName: user.name,
      source: "writing",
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
      lastSource: "Análisis de escritura",
      lastSummary: result.summary,
    });

    if (index.score > 60) {
      const alert = saveAlert({
        userId: user.id,
        userName: user.name,
        type: "writing",
        title: index.label,
        message: result.summary,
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
          "MindTrack alerta preventiva",
          `${index.label}: se detectaron cambios emocionales significativos.`
        );
      }

      console.log("Alerta generada:", alert);
    }

    setAnalysis(result);
    setMindtrackIndex(index);
    setSavedMessage("Análisis guardado correctamente en MindTrack.");
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Monitor de Bienestar Digital</p>
          <h1>Análisis de escritura</h1>
          <p>
            Escribe voluntariamente cómo te sientes. MindTrack analizará el texto
            con una simulación de IA basada en palabras clave, patrones
            emocionales y nivel de alerta.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="analysis-layout">
        <article className="analysis-card">
          <h2>¿Cómo te sientes hoy?</h2>
          <p>
            Puedes escribir sobre tu día, tus emociones, preocupaciones,
            cansancio, ansiedad o cualquier cambio que hayas notado.
          </p>

          <textarea
            className="text-area"
            placeholder="Ejemplo: Últimamente me siento agotada, con ansiedad y me cuesta dormir..."
            value={text}
            onChange={(event) => setText(event.target.value)}
          />

          <button className="btn primary" onClick={handleAnalyze}>
            Analizar escritura
          </button>

          {savedMessage && <p className="notice-message">{savedMessage}</p>}
        </article>

        <article className="analysis-card">
          <h2>Resultado del análisis</h2>

          {!analysis && (
            <p>
              Aún no hay análisis. Escribe un texto y presiona el botón para
              generar una simulación.
            </p>
          )}

          {analysis && mindtrackIndex && (
            <>
              <div className={`risk-result ${mindtrackIndex.color}`}>
                <p>Índice MindTrack</p>
                <h3>{mindtrackIndex.score}/100</h3>
                <span>{mindtrackIndex.label}</span>
              </div>

              <div className="emotion-bars">
                {Object.entries(analysis.emotionScores).map(([key, value]) => (
                  <div className="emotion-row" key={key}>
                    <div className="emotion-label">
                      <span>{formatEmotionName(key)}</span>
                      <strong>{value}%</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="result-section">
                <h3>Cambios o señales detectadas</h3>
                <ul>
                  {analysis.signals.map((signal) => (
                    <li key={signal}>{signal}</li>
                  ))}
                </ul>
              </div>

              <div className="result-section">
                <h3>Resumen psicológico simulado</h3>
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
                Este resultado es una simulación preventiva. No constituye un
                diagnóstico clínico definitivo.
              </p>
            </>
          )}
        </article>
      </section>
    </main>
  );
}

function formatEmotionName(key) {
  const names = {
    tristeza: "Tristeza",
    ansiedad: "Ansiedad",
    estres: "Estrés",
    aislamiento: "Aislamiento",
    expresionesPositivas: "Expresiones positivas",
  };

  return names[key] || key;
}