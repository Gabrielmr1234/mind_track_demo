import { useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteTrustedContact,
  getCurrentUser,
  getTrustedContacts,
  saveTrustedContact,
} from "../../services/storageService";

export default function TrustedContact() {
  const user = getCurrentUser();

  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [phone, setPhone] = useState("");
  const [allowAlerts, setAllowAlerts] = useState(true);
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const contacts = user ? getTrustedContacts(user.id) : [];

  function handleSaveContact(event) {
    event.preventDefault();
    setNotice("");

    if (!user) {
      setNotice("No hay usuario activo. Vuelve a iniciar sesión.");
      return;
    }

    if (!name.trim() || !relationship.trim() || !phone.trim()) {
      setNotice("Completa nombre, parentesco y teléfono.");
      return;
    }

    saveTrustedContact({
      userId: user.id,
      userName: user.name,
      name: name.trim(),
      relationship: relationship.trim(),
      phone: phone.trim(),
      allowAlerts,
    });

    setName("");
    setRelationship("");
    setPhone("");
    setAllowAlerts(true);
    setNotice("Contacto de confianza guardado correctamente.");
    setRefreshKey((current) => current + 1);
  }

  function handleDelete(contactId) {
    deleteTrustedContact(contactId);
    setRefreshKey((current) => current + 1);
  }

  function handleSimulateAlert(contact) {
    setNotice(
      `Simulación: se preparó una alerta preventiva para ${contact.name}. No se envió SMS real.`
    );
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Red de apoyo</p>
          <h1>Contacto de confianza</h1>
          <p>
            Registra una persona de apoyo. En esta demo no se envían SMS reales;
            solo se simula cómo MindTrack podría preparar una alerta autorizada.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="trusted-layout">
        <article className="analysis-card">
          <h2>Agregar contacto</h2>

          <form className="form" onSubmit={handleSaveContact}>
            <label>
              Nombre del contacto
              <input
                type="text"
                placeholder="Ej. María Rodríguez"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>

            <label>
              Parentesco o relación
              <input
                type="text"
                placeholder="Ej. Mamá, hermana, mejor amigo"
                value={relationship}
                onChange={(event) => setRelationship(event.target.value)}
              />
            </label>

            <label>
              Teléfono
              <input
                type="text"
                placeholder="Ej. 8888-8888"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </label>

            <article className="permission-row compact">
              <div>
                <h3>Permitir alertas simuladas</h3>
                <p>
                  MindTrack podrá preparar una alerta preventiva para este
                  contacto cuando el usuario lo autorice.
                </p>
              </div>

              <button
                type="button"
                className={`toggle ${allowAlerts ? "active" : ""}`}
                onClick={() => setAllowAlerts((current) => !current)}
              >
                <span />
              </button>
            </article>

            <button className="btn primary" type="submit">
              Guardar contacto
            </button>

            {notice && <p className="notice-message">{notice}</p>}
          </form>
        </article>

        <article className="analysis-card">
          <h2>Mis contactos guardados</h2>

          {contacts.length === 0 && (
            <p>Aún no tienes contactos de confianza guardados.</p>
          )}

          <div className="trusted-list">
            {contacts.map((contact) => (
              <div className="trusted-card" key={contact.id}>
                <div>
                  <p className="eyebrow">{contact.relationship}</p>
                  <h3>{contact.name}</h3>
                  <p>{contact.phone}</p>
                  <span>
                    Alertas simuladas:{" "}
                    <strong>{contact.allowAlerts ? "Activadas" : "Desactivadas"}</strong>
                  </span>
                </div>

                <div className="patient-actions">
                  <button
                    className="mini-link button-link"
                    onClick={() => handleSimulateAlert(contact)}
                  >
                    Simular alerta
                  </button>

                  <button
                    className="mini-link button-link danger-link"
                    onClick={() => handleDelete(contact.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}