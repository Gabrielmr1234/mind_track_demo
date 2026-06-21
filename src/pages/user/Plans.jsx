import { Link } from "react-router-dom";
import { passes, plans } from "../../data/plans";

export default function Plans() {
  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Modelo de suscripción</p>
          <h1>Planes MindTrack</h1>
          <p>
            Pantalla visual para mostrar el modelo de negocio del prototipo. No
            realiza pagos reales ni procesa tarjetas.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="plans-grid">
        {plans.map((plan) => (
          <article
            className={`plan-card ${plan.highlighted ? "highlighted" : ""}`}
            key={plan.id}
          >
            <p className="eyebrow">{plan.tag}</p>
            <h2>{plan.name}</h2>

            <div className="plan-price">
              <strong>{plan.price}</strong>
              <span>{plan.frequency}</span>
            </div>

            <p>{plan.description}</p>

            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <button className="btn primary" type="button">
              Simular selección
            </button>
          </article>
        ))}
      </section>

      <section className="analysis-card">
        <p className="eyebrow">Acceso por evento</p>
        <h2>Pases diarios y semanales</h2>
        <p>
          Opciones diseñadas para usuarios que necesitan una revisión breve o
          acompañamiento temporal sin suscripción mensual.
        </p>

        <div className="passes-grid">
          {passes.map((pass) => (
            <article className="pass-card" key={pass.id}>
              <h3>{pass.name}</h3>
              <strong>{pass.price}</strong>
              <span>{pass.duration}</span>
              <p>{pass.description}</p>
              <button className="btn secondary" type="button">
                Simular pase
              </button>
            </article>
          ))}
        </div>

        <p className="clinical-note">
          Esta pantalla es únicamente demostrativa. En el prototipo no se
          realizarán cobros, facturación ni integración con pasarelas de pago.
        </p>
      </section>
    </main>
  );
}