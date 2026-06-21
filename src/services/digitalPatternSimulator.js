function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function simulateDigitalPattern() {
  const screenTimeIncrease = randomNumber(5, 65);
  const nightUseIncrease = randomNumber(0, 55);
  const socialMediaUse = randomNumber(1, 7);
  const sleepRegularity = randomNumber(20, 95);
  const dailyActivity = randomNumber(20, 95);

  const digitalRisk = clamp(
    screenTimeIncrease * 0.35 +
      nightUseIncrease * 0.4 +
      socialMediaUse * 6 +
      (100 - sleepRegularity) * 0.35 +
      (100 - dailyActivity) * 0.25
  );

  return {
    screenTimeIncrease,
    nightUseIncrease,
    socialMediaUse,
    sleepRegularity,
    dailyActivity,
    digitalRisk,
    detectedChanges: generateDetectedChanges({
      screenTimeIncrease,
      nightUseIncrease,
      socialMediaUse,
      sleepRegularity,
      dailyActivity,
    }),
    summary: generateDigitalSummary(digitalRisk),
  };
}

function generateDetectedChanges(data) {
  const changes = [];

  if (data.screenTimeIncrease >= 30) {
    changes.push("Aumento importante del tiempo total en pantalla.");
  }

  if (data.nightUseIncrease >= 25) {
    changes.push("Incremento del uso nocturno del dispositivo.");
  }

  if (data.socialMediaUse >= 5) {
    changes.push("Mayor tiempo en aplicaciones recreativas o redes sociales.");
  }

  if (data.sleepRegularity <= 50) {
    changes.push("Menor regularidad del sueño digital.");
  }

  if (data.dailyActivity <= 50) {
    changes.push("Disminución de actividad diaria simulada.");
  }

  if (changes.length === 0) {
    changes.push("No se detectaron alteraciones digitales significativas.");
  }

  return changes;
}

function generateDigitalSummary(digitalRisk) {
  if (digitalRisk > 80) {
    return "El patrón digital simulado muestra alteraciones importantes en el uso nocturno, tiempo de pantalla o actividad diaria. Se recomienda seguimiento.";
  }

  if (digitalRisk > 60) {
    return "Se detectan cambios digitales moderados que podrían relacionarse con estrés, ansiedad o alteración de hábitos.";
  }

  if (digitalRisk > 30) {
    return "Se observan variaciones leves en el comportamiento digital. Se recomienda continuar monitoreando.";
  }

  return "El patrón digital simulado se mantiene dentro de un rango estable.";
}