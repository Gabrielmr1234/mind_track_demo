import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  defaultPermissions,
  getCurrentUser,
  getPermissions,
  savePermissions,
} from "../../services/storageService";
import { requestNotificationPermission } from "../../services/notificationService";

const permissionLabels = {
  analyzeWriting: {
    title: "Analizar diarios escritos",
    description:
      "MindTrack analizará textos que escribas voluntariamente dentro de la aplicación.",
  },
  analyzeDailyAnswers: {
    title: "Analizar respuestas diarias",
    description:
      "Permite analizar respuestas a preguntas como: ¿cómo te sentiste hoy?",
  },
  analyzeVoice: {
    title: "Analizar grabaciones de voz voluntarias",
    description:
      "Permite simular patrones vocales como tono, pausas, velocidad e intensidad.",
  },
  simulateDigitalPatterns: {
    title: "Simular patrones de uso digital",
    description:
      "Permite simular tiempo de pantalla, uso nocturno y cambios en hábitos digitales.",
  },
  shareWithClinician: {
    title: "Compartir alertas con especialista",
    description:
      "Permite que el dashboard clínico vea alertas y análisis simulados autorizados.",
  },
  shareWithTrustedContact: {
    title: "Compartir alertas con contacto de confianza",
    description:
      "Permite preparar alertas simuladas para un familiar o persona de apoyo.",
  },
  browserNotifications: {
    title: "Activar notificaciones del navegador",
    description:
      "Permite mostrar alertas preventivas cuando el estado emocional simulado sea moderado o alto.",
  },
};

export default function ConsentScreen() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState(defaultPermissions);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const currentUser = getCurrentUser();

    if (!currentUser) {
      navigate("/login");
      return;
    }

    setUser(currentUser);
    setPermissions(getPermissions(currentUser.id));
  }, [navigate]);

  function handleToggle(permissionKey) {
    setPermissions((current) => ({
      ...current,
      [permissionKey]: !current[permissionKey],
    }));
  }

  async function handleContinue() {
    if (!user) return;

    let notificationStatus = null;

    if (permissions.browserNotifications) {
      notificationStatus = await requestNotificationPermission();
      setNotice(notificationStatus.message);
    }

    savePermissions(user.id, {
      ...permissions,
      notificationPermissionGranted: notificationStatus?.granted || false,
    });

    navigate("/user/dashboard");
  }

  if (!user) {
    return null;
  }

  return (
    <main className="page-shell">
      <section className="consent-card">
        <p className="eyebrow">Monitor de Bienestar Digital MindTrack</p>
        <h1>Privacidad y consentimiento</h1>

        <p className="lead">
          Hola, {user.name}. MindTrack no accede a tus conversaciones privadas,
          no lee WhatsApp, no revisa SMS y no graba audios sin tu autorización.
          Este prototipo analiza únicamente información que tú registras o
          autorizas dentro de la aplicación.
        </p>

        <div className="privacy-warning">
          <strong>Importante:</strong>
          <p>
            Los resultados son simulados y preventivos. No representan un
            diagnóstico clínico definitivo. La finalidad es mostrar cómo podría
            funcionar una herramienta de apoyo para bienestar emocional.
          </p>
        </div>

        <div className="permissions-list">
          {Object.entries(permissionLabels).map(([key, item]) => (
            <article className="permission-row" key={key}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <button
                type="button"
                className={`toggle ${permissions[key] ? "active" : ""}`}
                onClick={() => handleToggle(key)}
                aria-label={item.title}
              >
                <span />
              </button>
            </article>
          ))}
        </div>

        {notice && <p className="notice-message">{notice}</p>}

        <div className="actions">
          <button className="btn primary" onClick={handleContinue}>
            Guardar permisos y continuar
          </button>

          <button
            className="btn secondary"
            onClick={() => navigate("/user/dashboard")}
          >
            Omitir por ahora
          </button>
        </div>
      </section>
    </main>
  );
}