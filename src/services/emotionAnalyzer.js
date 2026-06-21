import { classifyRiskLevel } from "./mindtrackScore";

function normalize(text = "") {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function countMatches(text, terms) {
  return terms.reduce((total, term) => {
    return text.includes(term) ? total + 1 : total;
  }, 0);
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

const sadnessTerms = [
  "triste",
  "tristeza",
  "llorar",
  "lloro",
  "vacio",
  "sola",
  "solo",
  "soledad",
  "deprimido",
  "deprimida",
  "sin ganas",
  "no tengo ganas",
  "desanimado",
  "desanimada",
  "nada me importa",
  "me siento mal",
];

const anxietyTerms = [
  "ansiedad",
  "ansioso",
  "ansiosa",
  "nervioso",
  "nerviosa",
  "preocupado",
  "preocupada",
  "miedo",
  "panico",
  "inquieto",
  "inquieta",
  "no puedo dormir",
  "insomnio",
  "me cuesta dormir",
  "palpitaciones",
];

const stressTerms = [
  "estres",
  "estresado",
  "estresada",
  "agotado",
  "agotada",
  "cansado",
  "cansada",
  "fatiga",
  "presion",
  "saturado",
  "saturada",
  "no puedo mas",
  "sobrecargado",
  "sobrecargada",
];

const isolationTerms = [
  "no quiero hablar",
  "no quiero salir",
  "no quiero ver a nadie",
  "me aisle",
  "aislado",
  "aislada",
  "prefiero estar solo",
  "prefiero estar sola",
  "nadie me entiende",
];

const positiveTerms = [
  "feliz",
  "tranquilo",
  "tranquila",
  "bien",
  "contento",
  "contenta",
  "motivado",
  "motivada",
  "esperanza",
  "agradecido",
  "agradecida",
  "salir con amigos",
  "mejor",
];

const criticalRiskTerms = [
  "no quiero vivir",
  "quiero desaparecer",
  "hacerme dano",
  "hacerme daño",
  "suicidio",
  "suicida",
  "quitarme la vida",
  "morirme",
  "no vale la pena vivir",
];

export function analyzeTextEmotion(text) {
  const normalizedText = normalize(text);

  const sadnessCount = countMatches(normalizedText, sadnessTerms);
  const anxietyCount = countMatches(normalizedText, anxietyTerms);
  const stressCount = countMatches(normalizedText, stressTerms);
  const isolationCount = countMatches(normalizedText, isolationTerms);
  const positiveCount = countMatches(normalizedText, positiveTerms);
  const criticalCount = countMatches(normalizedText, criticalRiskTerms);

  const sadness = clamp(sadnessCount * 22 + isolationCount * 10 - positiveCount * 8);
  const anxiety = clamp(anxietyCount * 24 + stressCount * 5);
  const stress = clamp(stressCount * 23 + anxietyCount * 6);
  const isolation = clamp(isolationCount * 28 + sadnessCount * 5);
  const positive = clamp(positiveCount * 25);

  let textRisk = clamp(
    sadness * 0.3 +
      anxiety * 0.25 +
      stress * 0.2 +
      isolation * 0.2 -
      positive * 0.18
  );

  if (criticalCount > 0) {
    textRisk = clamp(85 + criticalCount * 5);
  }

  const classification = classifyRiskLevel(textRisk);

  const emotionScores = {
    tristeza: sadness,
    ansiedad: anxiety,
    estres: stress,
    aislamiento: isolation,
    expresionesPositivas: positive,
  };

  const dominantEmotion = Object.entries(emotionScores)
    .filter(([key]) => key !== "expresionesPositivas")
    .sort((a, b) => b[1] - a[1])[0];

  const signals = [];

  if (sadness >= 40) signals.push("Aumento de expresiones asociadas a tristeza.");
  if (anxiety >= 40) signals.push("Lenguaje compatible con ansiedad o preocupación.");
  if (stress >= 40) signals.push("Presencia de fatiga, presión o sobrecarga.");
  if (isolation >= 35) signals.push("Señales de aislamiento o evitación social.");
  if (positive <= 15) signals.push("Baja presencia de expresiones positivas.");
  if (criticalCount > 0)
    signals.push("Se detectaron frases de riesgo que requieren atención prioritaria.");

  if (signals.length === 0) {
    signals.push("No se detectaron cambios emocionales significativos.");
  }

  const summary = generatePsychologicalSummary({
    textRisk,
    classification,
    dominantEmotion: dominantEmotion?.[0] || "sin predominio claro",
    signals,
    criticalCount,
  });

  return {
    text,
    textRisk,
    riskLevel: classification.level,
    statusLabel: classification.label,
    statusDescription: classification.description,
    emotionScores,
    dominantEmotion: dominantEmotion?.[0] || "sin predominio claro",
    signals,
    summary,
    criticalRiskDetected: criticalCount > 0,
  };
}

function generatePsychologicalSummary({
  textRisk,
  classification,
  dominantEmotion,
  signals,
  criticalCount,
}) {
  if (criticalCount > 0) {
    return `El análisis simulado identifica expresiones de riesgo emocional alto. Este resultado no representa un diagnóstico clínico definitivo, pero sugiere la necesidad de apoyo profesional inmediato o contacto con una persona de confianza.`;
  }

  if (textRisk > 80) {
    return `El registro muestra un nivel de alerta alto, con predominio de ${dominantEmotion}. Se identifican señales emocionales relevantes que ameritan seguimiento profesional.`;
  }

  if (textRisk > 60) {
    return `El registro muestra una alerta moderada, con predominio de ${dominantEmotion}. Se observan cambios emocionales importantes que podrían beneficiarse de acompañamiento psicológico o psiquiátrico.`;
  }

  if (textRisk > 30) {
    return `El registro sugiere atención preventiva. Se detectan algunas señales emocionales leves o moderadas, por lo que se recomienda continuar el monitoreo.`;
  }

  return `El registro se encuentra dentro de un rango estable. No se identifican señales emocionales significativas en este análisis simulado.`;
}