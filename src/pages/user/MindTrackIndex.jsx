import { Link } from "react-router-dom";
import {
  calculateMindTrackIndex,
  generateRecommendations,
} from "../../services/mindtrackScore";
import {
  getCurrentUser,
  getDigitalPatterns,
  getEmotionalEntries,
  getVoiceEntries,
} from "../../services/storageService";

export default function MindTrackIndex() {
  const user = getCurrentUser();

  const latestTextEntry = user ? getEmotionalEntries(user.id)[0] : null;
  const latestVoiceEntry = user ? getVoiceEntries(user.id)[0] : null;
  const latestDigitalPattern = user ? getDigitalPatterns(user.id)[0] : null;

  const textRisk = latestTextEntry?.analysis?.textRisk ?? null;
  const voiceRisk = latestVoiceEntry?.analysis?.voiceRisk ?? null;
  const digitalRisk = latestDigitalPattern?.analysis?.digitalRisk ?? null;

  const index = calculateMindTrackIndex({
    textRisk,
    voiceRisk,
    digitalRisk,
  });

  const recommendations = generateRecommendations(index.score);

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Índice integrado</p>
          <h1>Índice MindTrack</h1>
          <p>
            Este índice integra los últimos datos disponibles de escritura, voz y
            patrones digitales. Es una simulación preventiva, no un diagnóstico
            clínico.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="index-layout">
        <article className={`index-score-card ${index.color}`}>
          <p>Resultado global</p>
          <h2>{index.score}/100</h2>
          <h3>{index.label}</h3>
          <span>{index.description}</span>
        </article>

        <article className="analysis-card">
          <h2>Fuentes integradas</h2>

          <SourceItem
            title="Análisis de escritura"
            weight="30%"
            value={textRisk}
            available={typeof textRisk === "number"}
            route="/user/writing"
          />

          <SourceItem
            title="Análisis de voz"
            weight="25%"
            value={voiceRisk}
            available={typeof voiceRisk === "number"}
            route="/user/voice"
          />

          <SourceItem
            title="Patrones digitales"
            weight="45%"
            value={digitalRisk}
            available={typeof digitalRisk === "number"}
            route="/user/patterns"
          />
        </article>
      </section>

      <section className="analysis-card">
        <h2>Interpretación general</h2>

        <p>
          MindTrack combina señales voluntarias del usuario para estimar un nivel
          preventivo de alerta emocional. Mientras más fuentes estén registradas,
          más completa será la simulación del índice.
        </p>

        <div className="result-section">
          <h3>Factores considerados</h3>
          <ul>
            <li>
              Escritura: lenguaje emocional, palabras negativas, ansiedad,
              tristeza, estrés y aislamiento.
            </li>
            <li>
              Voz: velocidad del habla, pausas, tono, intensidad y energía
              emocional.
            </li>
            <li>
              Patrones digitales: tiempo de pantalla, uso nocturno, redes sociales,
              sueño digital y actividad diaria.
            </li>
          </ul>
        </div>

        <div className="result-section">
          <h3>Recomendaciones</h3>
          <ul>
            {recommendations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <p className="clinical-note">
          El Índice MindTrack es una simulación académica de apoyo preventivo. No
          sustituye evaluación psicológica ni psiquiátrica profesional.
        </p>
      </section>
    </main>
  );
}

function SourceItem({ title, weight, value, available, route }) {
  return (
    <div className="source-item">
      <div>
        <h3>{title}</h3>
        <p>Peso en el índice: {weight}</p>
      </div>

      <div className="source-right">
        {available ? (
          <strong>{value}/100</strong>
        ) : (
          <Link className="mini-link" to={route}>
            Registrar
          </Link>
        )}
      </div>
    </div>
  );
}