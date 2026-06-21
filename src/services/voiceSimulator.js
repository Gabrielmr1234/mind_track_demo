function randomFromArray(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function simulateVoiceAnalysis() {
  const scenarios = [
    {
      speechSpeed: "Normal",
      pauses: "Bajas",
      tone: "Estable",
      intensity: "Adecuada",
      emotionalEnergy: "Conservada",
      baseRisk: 22,
      result: "Estado vocal estable",
    },
    {
      speechSpeed: "Disminuida",
      pauses: "Aumentadas",
      tone: "Bajo",
      intensity: "Reducida",
      emotionalEnergy: "Baja",
      baseRisk: 58,
      result: "Posible fatiga emocional o estrés acumulado",
    },
    {
      speechSpeed: "Rápida",
      pauses: "Irregulares",
      tone: "Tenso",
      intensity: "Variable",
      emotionalEnergy: "Elevada",
      baseRisk: 64,
      result: "Posible aumento de ansiedad o tensión emocional",
    },
    {
      speechSpeed: "Muy disminuida",
      pauses: "Muy aumentadas",
      tone: "Muy bajo",
      intensity: "Muy reducida",
      emotionalEnergy: "Muy baja",
      baseRisk: 82,
      result: "Cambios vocales compatibles con alerta emocional alta",
    },
  ];

  const selected = randomFromArray(scenarios);
  const variation = Math.floor(Math.random() * 11) - 5;
  const voiceRisk = clamp(selected.baseRisk + variation);

  return {
    duration: `${Math.floor(Math.random() * 2) + 1}:${String(
      Math.floor(Math.random() * 60)
    ).padStart(2, "0")} min`,
    speechSpeed: selected.speechSpeed,
    pauses: selected.pauses,
    tone: selected.tone,
    intensity: selected.intensity,
    emotionalEnergy: selected.emotionalEnergy,
    voiceRisk,
    result: selected.result,
    summary: generateVoiceSummary(selected, voiceRisk),
  };
}

function generateVoiceSummary(data, voiceRisk) {
  if (voiceRisk > 80) {
    return "El análisis vocal simulado muestra disminución importante del tono, intensidad reducida y pausas aumentadas. Esto puede sugerir necesidad de seguimiento profesional oportuno.";
  }

  if (voiceRisk > 60) {
    return "El análisis vocal simulado detecta cambios relevantes en velocidad, pausas o tono emocional. Se recomienda vigilancia preventiva y acompañamiento si el malestar persiste.";
  }

  if (voiceRisk > 30) {
    return "El análisis vocal simulado muestra algunos cambios leves que podrían relacionarse con estrés o cansancio emocional.";
  }

  return "El análisis vocal simulado se encuentra dentro de parámetros estables.";
}