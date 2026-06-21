export function classifyRiskLevel(score) {
  if (score <= 30) {
    return {
      level: "Estable",
      color: "green",
      label: "Estado estable",
      description:
        "No se observan cambios emocionales significativos en este registro.",
    };
  }

  if (score <= 60) {
    return {
      level: "Atención preventiva",
      color: "yellow",
      label: "Atención preventiva",
      description:
        "Se observan señales leves que podrían beneficiarse de seguimiento preventivo.",
    };
  }

  if (score <= 80) {
    return {
      level: "Alerta moderada",
      color: "orange",
      label: "Alerta moderada",
      description:
        "Se detectan cambios emocionales importantes. Se recomienda seguimiento.",
    };
  }

  return {
    level: "Alerta alta",
    color: "red",
    label: "Alerta alta",
    description:
      "Se detectan señales emocionales relevantes. Se recomienda apoyo profesional oportuno.",
  };
}

export function calculateMindTrackIndex({
  textRisk = null,
  voiceRisk = null,
  digitalRisk = null,
}) {
  const weights = {
    textRisk: 30,
    voiceRisk: 25,
    digitalRisk: 45,
  };

  const values = {
    textRisk,
    voiceRisk,
    digitalRisk,
  };

  let weightedTotal = 0;
  let activeWeight = 0;

  Object.entries(values).forEach(([key, value]) => {
    if (typeof value === "number") {
      weightedTotal += value * weights[key];
      activeWeight += weights[key];
    }
  });

  const score = activeWeight > 0 ? Math.round(weightedTotal / activeWeight) : 0;
  const classification = classifyRiskLevel(score);

  return {
    score,
    ...classification,
    weightsUsed: {
      text: typeof textRisk === "number",
      voice: typeof voiceRisk === "number",
      digital: typeof digitalRisk === "number",
    },
  };
}

export function generateRecommendations(score) {
  if (score <= 30) {
    return [
      "Mantener hábitos de autocuidado.",
      "Continuar registrando el estado emocional de forma periódica.",
      "Reforzar actividades positivas y redes de apoyo.",
    ];
  }

  if (score <= 60) {
    return [
      "Realizar un registro emocional más detallado durante los próximos días.",
      "Practicar respiración guiada o técnicas de regulación emocional.",
      "Observar si los síntomas aumentan o interfieren con actividades diarias.",
    ];
  }

  if (score <= 80) {
    return [
      "Considerar escribir al especialista desde el chat de MindTrack.",
      "Revisar factores recientes de estrés, sueño o aislamiento.",
      "Mantener seguimiento preventivo y evitar permanecer sin apoyo.",
    ];
  }

  return [
    "Contactar a un profesional de salud mental o persona de confianza.",
    "Evitar quedarse solo/a si el malestar emocional aumenta.",
    "Buscar ayuda inmediata si aparecen pensamientos de autolesión o riesgo.",
  ];
}