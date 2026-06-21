import { useState } from "react";
import { Link } from "react-router-dom";
import { resources } from "../../data/resources";

export default function Resources() {
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const categories = [
    "Todos",
    ...Array.from(new Set(resources.map((resource) => resource.category))),
  ];

  const filteredResources =
    selectedCategory === "Todos"
      ? resources
      : resources.filter((resource) => resource.category === selectedCategory);

  return (
    <main className="dashboard-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">Autocuidado</p>
          <h1>Recursos de apoyo emocional</h1>
          <p>
            Herramientas breves de regulación emocional, respiración, sueño y red
            de apoyo. Son recursos preventivos y no sustituyen atención
            profesional.
          </p>
        </div>

        <Link className="btn secondary" to="/user/dashboard">
          Volver al dashboard
        </Link>
      </section>

      <section className="analysis-card">
        <div className="resource-tabs">
          {categories.map((category) => (
            <button
              key={category}
              className={`resource-tab ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="resources-grid">
          {filteredResources.map((resource) => (
            <article className="resource-card" key={resource.id}>
              <p className="eyebrow">{resource.category}</p>
              <h3>{resource.title}</h3>
              <span>{resource.duration}</span>
              <p>{resource.description}</p>

              <div className="result-section">
                <h4>Pasos</h4>
                <ol>
                  {resource.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </article>
          ))}
        </div>

        <p className="clinical-note">
          Si el malestar emocional es intenso, persistente o existe riesgo de
          autolesión, busca ayuda profesional inmediata o contacta a una persona de
          confianza.
        </p>
      </section>
    </main>
  );
}