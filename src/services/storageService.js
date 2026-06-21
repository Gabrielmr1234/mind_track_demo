export const STORAGE_KEYS = {
  currentUser: "mindtrack_currentUser",
  currentClinician: "mindtrack_currentClinician",
  permissions: "mindtrack_permissions",
  patients: "mindtrack_patients",
  emotionalEntries: "mindtrack_emotionalEntries",
  voiceEntries: "mindtrack_voiceEntries",
  digitalPatterns: "mindtrack_digitalPatterns",
  scores: "mindtrack_scores",
  alerts: "mindtrack_alerts",
  chats: "mindtrack_chats",
  clinicalNotes: "mindtrack_clinicalNotes",
  trustedContacts: "mindtrack_trustedContacts",
  clinicians: "mindtrack_clinicians",
};

export const defaultPermissions = {
  analyzeWriting: true,
  analyzeDailyAnswers: true,
  analyzeVoice: false,
  simulateDigitalPatterns: true,
  shareWithClinician: true,
  shareWithTrustedContact: false,
  browserNotifications: false,
  notificationPermissionGranted: false,
};

function safeParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getItem(key, fallback = null) {
  return safeParse(localStorage.getItem(key), fallback);
}

export function normalizeText(text = "") {
  return text
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildUserId(name) {
  const slug = normalizeText(name);
  return `user-${slug || Date.now()}`;
}

export function buildClinicianId(name) {
  const slug = normalizeText(name);
  return `clinician-${slug || Date.now()}`;
}

/* =========================
   USUARIO ACTUAL
========================= */

export function saveCurrentUser(user) {
  saveItem(STORAGE_KEYS.currentUser, user);
}

export function getCurrentUser() {
  return getItem(STORAGE_KEYS.currentUser, null);
}

export function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
}

/* =========================
   CLÍNICO ACTUAL
========================= */

export function saveCurrentClinician(clinician) {
  saveItem(STORAGE_KEYS.currentClinician, clinician);
}

export function getCurrentClinician() {
  return getItem(STORAGE_KEYS.currentClinician, null);
}

export function clearCurrentClinician() {
  localStorage.removeItem(STORAGE_KEYS.currentClinician);
}

/* =========================
   CLÍNICOS REGISTRADOS
========================= */

export function getClinicians() {
  return getItem(STORAGE_KEYS.clinicians, []);
}

export function upsertClinician(clinician) {
  const clinicians = getClinicians();
  const existingIndex = clinicians.findIndex((item) => item.id === clinician.id);

  const clinicianToSave = {
    ...clinician,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    clinicians[existingIndex] = {
      ...clinicians[existingIndex],
      ...clinicianToSave,
    };
  } else {
    clinicians.push({
      ...clinicianToSave,
      createdAt: new Date().toISOString(),
    });
  }

  saveItem(STORAGE_KEYS.clinicians, clinicians);
  return clinicianToSave;
}

export function getClinicianById(clinicianId) {
  return getClinicians().find((clinician) => clinician.id === clinicianId) || null;
}

/* =========================
   PERMISOS
========================= */

export function getPermissions(userId) {
  const permissions = getItem(STORAGE_KEYS.permissions, {});
  return permissions[userId] || defaultPermissions;
}

export function savePermissions(userId, newPermissions) {
  const permissions = getItem(STORAGE_KEYS.permissions, {});

  permissions[userId] = {
    ...defaultPermissions,
    ...newPermissions,
    updatedAt: new Date().toISOString(),
  };

  saveItem(STORAGE_KEYS.permissions, permissions);
  return permissions[userId];
}

export function hasUserPermissions(userId) {
  const permissions = getItem(STORAGE_KEYS.permissions, {});
  return Boolean(permissions[userId]);
}

/* =========================
   PACIENTES
========================= */

export function getPatients() {
  return getItem(STORAGE_KEYS.patients, []);
}

export function upsertPatient(patient) {
  const patients = getPatients();
  const existingIndex = patients.findIndex((item) => item.id === patient.id);

  const patientToSave = {
    ...patient,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    patients[existingIndex] = {
      ...patients[existingIndex],
      ...patientToSave,
    };
  } else {
    patients.push({
      ...patientToSave,
      createdAt: new Date().toISOString(),
    });
  }

  saveItem(STORAGE_KEYS.patients, patients);
  return patientToSave;
}

export function getPatientById(patientId) {
  return getPatients().find((patient) => patient.id === patientId) || null;
}

/* =========================
   REGISTROS EMOCIONALES
========================= */

export function getEmotionalEntries(userId = null) {
  const entries = getItem(STORAGE_KEYS.emotionalEntries, []);

  if (!userId) return entries;

  return entries.filter((entry) => entry.userId === userId);
}

export function saveEmotionalEntry(entry) {
  const entries = getEmotionalEntries();

  const entryToSave = {
    id: entry.id || `entry-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };

  entries.unshift(entryToSave);
  saveItem(STORAGE_KEYS.emotionalEntries, entries);

  return entryToSave;
}

/* =========================
   REGISTROS DE VOZ
========================= */

export function getVoiceEntries(userId = null) {
  const entries = getItem(STORAGE_KEYS.voiceEntries, []);

  if (!userId) return entries;

  return entries.filter((entry) => entry.userId === userId);
}

export function saveVoiceEntry(entry) {
  const entries = getVoiceEntries();

  const entryToSave = {
    id: entry.id || `voice-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };

  entries.unshift(entryToSave);
  saveItem(STORAGE_KEYS.voiceEntries, entries);

  return entryToSave;
}

/* =========================
   PATRONES DIGITALES
========================= */

export function getDigitalPatterns(userId = null) {
  const patterns = getItem(STORAGE_KEYS.digitalPatterns, []);

  if (!userId) return patterns;

  return patterns.filter((pattern) => pattern.userId === userId);
}

export function saveDigitalPattern(pattern) {
  const patterns = getDigitalPatterns();

  const patternToSave = {
    id: pattern.id || `digital-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...pattern,
  };

  patterns.unshift(patternToSave);
  saveItem(STORAGE_KEYS.digitalPatterns, patterns);

  return patternToSave;
}

/* =========================
   ÍNDICE MINDTRACK
========================= */

export function getScores(userId = null) {
  const scores = getItem(STORAGE_KEYS.scores, []);

  if (!userId) return scores;

  return scores.filter((score) => score.userId === userId);
}

export function saveScore(score) {
  const scores = getScores();

  const scoreToSave = {
    id: score.id || `score-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...score,
  };

  scores.unshift(scoreToSave);
  saveItem(STORAGE_KEYS.scores, scores);

  return scoreToSave;
}

export function getLatestScore(userId) {
  const scores = getScores(userId);
  return scores[0] || null;
}

/* =========================
   ALERTAS
========================= */

export function getAlerts(userId = null) {
  const alerts = getItem(STORAGE_KEYS.alerts, []);

  if (!userId) return alerts;

  return alerts.filter((alert) => alert.userId === userId);
}

export function saveAlert(alert) {
  const alerts = getAlerts();

  const alertToSave = {
    id: alert.id || `alert-${Date.now()}`,
    createdAt: new Date().toISOString(),
    read: false,
    ...alert,
  };

  alerts.unshift(alertToSave);
  saveItem(STORAGE_KEYS.alerts, alerts);

  return alertToSave;
}

export function getClinicianVisibleAlerts() {
  const alerts = getAlerts();

  return alerts.filter((alert) => alert.visibleToClinician === true);
}

export function markAlertAsRead(alertId) {
  const alerts = getAlerts();

  const updatedAlerts = alerts.map((alert) =>
    alert.id === alertId ? { ...alert, read: true } : alert
  );

  saveItem(STORAGE_KEYS.alerts, updatedAlerts);

  return updatedAlerts.find((alert) => alert.id === alertId) || null;
}

/* =========================
   UTILIDADES
========================= */

export function clearAllMindTrackData() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
}

/* =========================
   CHAT USUARIO - CLÍNICO
========================= */

export function getChatMessages(patientId = null, specialistId = null) {
  const messages = getItem(STORAGE_KEYS.chats, []);

  return messages.filter((message) => {
    const matchPatient = patientId ? message.patientId === patientId : true;
    const matchSpecialist = specialistId
      ? message.specialistId === specialistId
      : true;

    return matchPatient && matchSpecialist;
  });
}

export function saveChatMessage(message) {
  const messages = getChatMessages();

  const messageToSave = {
    id: message.id || `chat-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...message,
  };

  messages.push(messageToSave);
  saveItem(STORAGE_KEYS.chats, messages);

  return messageToSave;
}

export function getLatestPatientMessages() {
  const messages = getChatMessages();

  return messages
    .filter((message) => message.sender === "patient")
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/* =========================
   NOTAS CLÍNICAS
========================= */

export function getClinicalNotes(patientId = null) {
  const notes = getItem(STORAGE_KEYS.clinicalNotes, []);

  if (!patientId) return notes;

  return notes.filter((note) => note.patientId === patientId);
}

export function saveClinicalNote(note) {
  const notes = getClinicalNotes();

  const noteToSave = {
    id: note.id || `note-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...note,
  };

  notes.unshift(noteToSave);
  saveItem(STORAGE_KEYS.clinicalNotes, notes);

  return noteToSave;
}

/* =========================
   CONTACTOS DE CONFIANZA
========================= */

export function getTrustedContacts(userId = null) {
  const contacts = getItem(STORAGE_KEYS.trustedContacts, []);

  if (!userId) return contacts;

  return contacts.filter((contact) => contact.userId === userId);
}

export function saveTrustedContact(contact) {
  const contacts = getTrustedContacts();

  const contactToSave = {
    id: contact.id || `trusted-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...contact,
  };

  contacts.unshift(contactToSave);
  saveItem(STORAGE_KEYS.trustedContacts, contacts);

  return contactToSave;
}

export function deleteTrustedContact(contactId) {
  const contacts = getTrustedContacts();
  const updatedContacts = contacts.filter((contact) => contact.id !== contactId);

  saveItem(STORAGE_KEYS.trustedContacts, updatedContacts);
  return updatedContacts;
}