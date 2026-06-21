import { useState } from "react";
import { Link } from "react-router-dom";
import { simulateDigitalPattern } from "../../services/digitalPatternSimulator";
import {
  calculateMindTrackIndex,
  generateRecommendations,
} from "../../services/mindtrackScore";
import { sendBrowserNotification } from "../../services/notificationService";
import {
  getCurrentUser,
  getEmotionalEntries,
  getPermissions,
  getVoiceEntries,
  saveAlert,
  saveDigitalPattern,
  saveScore,
  upsertPatient,
} from "../../services/storageService";

export default function DigitalPatterns() {
  const user = getCurrentUser();
  const permissions = user ? getPermissions(user.id) : null;

  const [pattern, setPattern] = useState(null);
  const [mindtrackIndex, setMindtrackIndex] = useState(null);
  const [message, setMessage] = useState("");

  function handleGeneratePattern() {
    setMessage("");

    if (!user) {
      setMessage("No hay usuario activo. Vuelve a iniciar sesión.");
      return;
    }

    if (!permissions?.simulateDigitalPatterns) {
      setMessage(
        "Los patrones digitales están desactivados. Actívalos en privacidad y permisos."
      );
      return;
    }

    const digitalResult = simulateDigitalPattern();

    const latestTextEntry = getEmotionalEntries(user.id)[0];
    const latestVoiceEntry = getVoiceEntries(user.id)[0];

    const latestTextRisk = latestTextEntry?.analysis?.textRisk ?? null;
    const latestVoiceRisk = latestVoiceEntry?.analysis?.voiceRisk ?? null;

    const index = calculateMindTrackIndex({
      textRisk: latestTextRisk,
      voiceRisk: latestVoiceRisk,
      digitalRisk: digitalResult.digitalRisk,
    });

    const recommendations = generateRecommendations(index.score);

    const entry = saveDigitalPattern({
      userId: user.id,
      userName: user.name,
      source: "digital-patterns",
      analysis: digitalResult,
      mindtrackIndex: index,
      recommendations,
    });

    saveScore({
      userId: user.id,
      userName: user.name,
      source: "digital-patterns",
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
      lastSource: "Patrones digitales",
      lastSummary: digitalResult.summary,
    });

    if (index.score > 60) {
      saveAlert({
        userId: user.id,
        userName: user.name,
        type: "digital-patterns",
        title: index.label,
        message: digitalResult.summary,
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
          "MindTrack alerta digital",
          `${index.label}: se detectaron cambios en patrones digitales.`
        );
      }
    }

    setPattern(digitalResult);
    setMindtrackIndex(index);
    setMessage("Patrón digital simulado guardado correctamente.");
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Monitor de Bienestar Digital</p>
          <h1>Patrones digitales</h1>
          <p>
            Esta pantalla no observa contenido privado. Solo simula patrones
            generales como tiempo de pantalla, uso nocturno, redes sociales y
            actividad diaria.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="analysis-layout">
        <article className="analysis-card">
          <h2>Actividad semanal simulada</h2>
          <p>
            Genera un patrón semanal para demostrar cómo MindTrack podría
            identificar cambios de comportamiento digital relacionados con
            bienestar emocional.
          </p>

          <div className="digital-demo-box">
            <span>📱</span>
            <p>Simulación de uso digital sin acceder a contenido privado</p>
          </div>

          <button className="btn primary" onClick={handleGeneratePattern}>
            Generar patrón digital
          </button>

          {message && <p className="notice-message">{message}</p>}
        </article>

        <article className="analysis-card">
          <h2>Resultado digital</h2>

          {!pattern && (
            <p>
              Aún no hay patrón digital generado. Presiona el botón para crear una
              simulación.
            </p>
          )}

          {pattern && mindtrackIndex && (
            <>
              <div className={`risk-result ${mindtrackIndex.color}`}>
                <p>Índice MindTrack</p>
                <h3>{mindtrackIndex.score}/100</h3>
                <span>{mindtrackIndex.label}</span>
              </div>

              <div className="emotion-bars">
                <Bar
                  label="Tiempo de pantalla"
                  value={pattern.screenTimeIncrease}
                  suffix="% ↑"
                />
                <Bar
                  label="Uso nocturno"
                  value={pattern.nightUseIncrease}
                  suffix="% ↑"
                />
                <Bar
                  label="Uso de redes"
                  value={pattern.socialMediaUse * 14}
                  customText={`${pattern.socialMediaUse} h/día`}
                />
                <Bar
                  label="Regularidad del sueño"
                  value={pattern.sleepRegularity}
                  suffix="%"
                />
                <Bar
                  label="Actividad diaria"
                  value={pattern.dailyActivity}
                  suffix="%"
                />
              </div>

              <div className="result-section">
                <h3>Cambios detectados</h3>
                <ul>
                  {pattern.detectedChanges.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </div>

              <div className="result-section">
                <h3>Interpretación simulada</h3>
                <p>{pattern.summary}</p>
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
                Este análisis digital es simulado. No accede al contenido real del
                dispositivo.
              </p>
            </>
          )}
        </article>
      </section>
    </main>
  );
}

function Bar({ label, value, suffix = "", customText = null }) {
  const safeValue = Math.min(value, 100);

  return (
    <div className="emotion-row">
      <div className="emotion-label">
        <span>{label}</span>
        <strong>{customText || `${value}${suffix}`}</strong>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}