import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DEMO_CODE = "Mindtrack_VJ2026";

export default function DemoAccess() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (code.trim() === DEMO_CODE) {
      sessionStorage.setItem("mindtrack_demo_access", "granted");
      navigate("/login");
      return;
    }

    setError("Código incorrecto. Solicita el código a la administradora de la demo.");
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <p className="eyebrow">Acceso privado</p>
        <h1>Demo MindTrack</h1>

        <p className="login-description">
          Esta demo es un prototipo académico temporal. Ingresa el código de
          acceso proporcionado para revisar la aplicación.
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Código de acceso
            <input
              type="text"
              placeholder="Ej. Proyecto Emprendedores 2026"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </label>

          {error && <p className="error-message">{error}</p>}

          <button className="btn primary" type="submit">
            Entrar a la demo
          </button>
        </form>

        <div className="demo-help">
          <p>
            <strong>Uso:</strong> demo de proyecto temporal para revisión.
          </p>
        </div>
      </section>
    </main>
  );
}