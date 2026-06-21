import { Navigate, Route, Routes, Link, useLocation } from "react-router-dom";
import Login from "./pages/auth/Login";
import ConsentScreen from "./pages/onboarding/ConsentScreen";

import UserDashboard from "./pages/user/UserDashboard";
import WritingAnalysis from "./pages/user/WritingAnalysis";
import VoiceAnalysis from "./pages/user/VoiceAnalysis";
import DigitalPatterns from "./pages/user/DigitalPatterns";
import MindTrackIndex from "./pages/user/MindTrackIndex";
import UserChat from "./pages/user/UserChat";
import UserAlerts from "./pages/user/UserAlerts";
import UserHistory from "./pages/user/UserHistory";
import TrustedContact from "./pages/user/TrustedContact";
import Resources from "./pages/user/Resources";
import Plans from "./pages/user/Plans";

import ClinicalDashboard from "./pages/clinical/ClinicalDashboard";
import Patients from "./pages/clinical/Patients";
import ClinicalAlerts from "./pages/clinical/ClinicalAlerts";
import ClinicalHistory from "./pages/clinical/ClinicalHistory";
import PatientChat from "./pages/clinical/PatientChat";
import PatientHistory from "./pages/clinical/PatientHistory";
import ClinicalNotes from "./pages/clinical/ClinicalNotes";

import {
  clearCurrentClinician,
  clearCurrentUser,
  getCurrentClinician,
  getCurrentUser,
} from "./services/storageService";

import DemoAccess from "./pages/auth/DemoAccess";

import { goToRoute } from "./services/navigationService";

function ProtectedRoute({ role, children }) {
  const currentUser = getCurrentUser();
  const currentClinician = getCurrentClinician();

  if (role === "user" && !currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role === "clinical" && !currentClinician) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function TemporaryPage({ title, description }) {
  const location = useLocation();

function handleBack() {
  const currentUser = getCurrentUser();
  const currentClinician = getCurrentClinician();

  if (currentClinician) {
    goToRoute("/clinical/dashboard");
    return;
  }

  if (currentUser) {
    goToRoute("/user/dashboard");
    return;
  }

  goToRoute("/login");
}

  return (
    <main className="page-shell">
      <section className="page-card">
        <p className="eyebrow">MindTrack</p>
        <h1>{title}</h1>
        <p>{description}</p>

        <div className="info-box">
          <strong>Ruta actual:</strong>
          <span>{location.pathname}</span>
        </div>

        <button className="btn secondary" onClick={handleBack}>
          Volver al inicio
        </button>
      </section>
    </main>
  );
}

function DemoProtectedRoute({ children }) {
  const hasAccess = sessionStorage.getItem("mindtrack_demo_access") === "granted";

  if (!hasAccess) {
    return <Navigate to="/demo-access" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
<Route path="/" element={<Navigate to="/demo-access" replace />} />
<Route path="/demo-access" element={<DemoAccess />} />

<Route
  path="/login"
  element={
    <DemoProtectedRoute>
      <Login />
    </DemoProtectedRoute>
  }
/>

      <Route
        path="/consent"
        element={
          <ProtectedRoute role="user">
            <ConsentScreen />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/dashboard"
        element={
          <ProtectedRoute role="user">
            <UserDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/writing"
        element={
          <ProtectedRoute role="user">
            <WritingAnalysis />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/voice"
        element={
          <ProtectedRoute role="user">
            <VoiceAnalysis />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/patterns"
        element={
          <ProtectedRoute role="user">
            <DigitalPatterns />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/index"
        element={
          <ProtectedRoute role="user">
            <MindTrackIndex />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/chat"
        element={
          <ProtectedRoute role="user">
            <UserChat />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/alerts"
        element={
          <ProtectedRoute role="user">
            <UserAlerts />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/history"
        element={
          <ProtectedRoute role="user">
            <UserHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/trusted-contact"
        element={
          <ProtectedRoute role="user">
            <TrustedContact />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/privacy"
        element={
          <ProtectedRoute role="user">
            <ConsentScreen />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/resources"
        element={
          <ProtectedRoute role="user">
            <Resources />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/plans"
        element={
          <ProtectedRoute role="user">
            <Plans />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/dashboard"
        element={
          <ProtectedRoute role="clinical">
            <ClinicalDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/patients"
        element={
          <ProtectedRoute role="clinical">
            <Patients />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/alerts"
        element={
          <ProtectedRoute role="clinical">
            <ClinicalAlerts />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/history"
        element={
          <ProtectedRoute role="clinical">
            <ClinicalHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/history/:patientId"
        element={
          <ProtectedRoute role="clinical">
            <PatientHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/chat/:patientId"
        element={
          <ProtectedRoute role="clinical">
            <PatientChat />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/notes/:patientId"
        element={
          <ProtectedRoute role="clinical">
            <ClinicalNotes />
          </ProtectedRoute>
        }
      />

      <Route
        path="/clinical/profile"
        element={
          <ProtectedRoute role="clinical">
            <TemporaryPage
              title="Perfil profesional"
              description="Aquí construiremos el perfil profesional clínico (No aplica para DEMO)."
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={
          <TemporaryPage
            title="Página no encontrada"
            description="La ruta que intentaste abrir no existe en MindTrack."
          />
        }
      />
    </Routes>
  );
}