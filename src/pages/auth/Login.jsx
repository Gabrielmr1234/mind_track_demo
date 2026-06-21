import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../Assets/logo-mindtrack.png";
import {
  buildClinicianId,
  buildUserId,
  hasUserPermissions,
  saveCurrentClinician,
  saveCurrentUser,
  upsertClinician,
  upsertPatient,
} from "../../services/storageService";

const USER_PASSWORD = "usuario 1";
const CLINICIAN_PASSWORD = "clinico 1";

export default function Login() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [error, setError] = useState("");

  const normalizedPassword = password.trim().toLowerCase();
  const isClinicianMode = normalizedPassword === CLINICIAN_PASSWORD;

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const cleanName = name.trim();

    if (!cleanName) {
      setError("Debes escribir tu nombre para ingresar a MindTrack.");
      return;
    }

    if (normalizedPassword === USER_PASSWORD) {
      const user = {
        id: buildUserId(cleanName),
        name: cleanName,
        role: "user",
        createdAt: new Date().toISOString(),
      };

      saveCurrentUser(user);

      upsertPatient({
        id: user.id,
        name: user.name,
        role: "patient",
        lastStatus: "Sin registros todavía",
        lastScore: 0,
        riskLevel: "No evaluado",
      });

      if (hasUserPermissions(user.id)) {
        navigate("/user/dashboard");
      } else {
        navigate("/consent");
      }

      return;
    }

    if (normalizedPassword === CLINICIAN_PASSWORD) {
      if (!specialty) {
        setError("Debes seleccionar si eres de Psicología o Psiquiatría.");
        return;
      }

      const clinician = {
  id: buildClinicianId(cleanName),
  name: cleanName,
  role: "clinical",
  specialty,
  createdAt: new Date().toISOString(),
};

saveCurrentClinician(clinician);
upsertClinician(clinician);

navigate("/clinical/dashboard");
return;
    }

    setError(
      'Contraseña incorrecta. Usa "usuario 1" para usuario o "clinico 1" para clínico.'
    );
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand">
          <img src={logo} alt="Logo MindTrack" className="brand-logo" />
          <div>
            <p className="eyebrow">MindTrack</p>
            <h1>Detectando emociones, cuidando tu bienestar</h1>
          </div>
        </div>

        <p className="login-description">
          Prototipo académico de monitoreo preventivo en salud mental. Ingresa
          como usuario o como profesional clínico usando las contraseñas
          configuradas para la demo.
        </p>

        <form onSubmit={handleSubmit} className="form">
          <label>
            Nombre
            <input
              type="text"
              placeholder="Ej. María López"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <label>
            Contraseña de acceso
            <input
              type="password"
              placeholder='usuario 1 o clinico 1'
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {isClinicianMode && (
            <label>
              Especialidad
              <select
                value={specialty}
                onChange={(event) => setSpecialty(event.target.value)}
              >
                <option value="">Selecciona una especialidad</option>
                <option value="Psicología">Psicología</option>
                <option value="Psiquiatría">Psiquiatría</option>
              </select>
            </label>
          )}

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="btn primary">
            Ingresar a MindTrack
          </button>
        </form>

        <div className="demo-help">
          <p>
            <strong>Usuario:</strong> usuario 1
          </p>
          <p>
            <strong>Clínico:</strong> clinico 1
          </p>
        </div>
      </section>
    </main>
  );
}