export const plans = [
  {
    id: "basic",
    name: "Básico",
    price: "$0",
    frequency: "Gratis",
    tag: "Entrada inicial",
    description:
      "Ideal para usuarios que desean comenzar con seguimiento emocional básico.",
    features: [
      "Diario emocional",
      "Análisis básico de escritura",
      "Recursos limitados de autocuidado",
      "Alertas básicas dentro de la app",
      "Privacidad y permisos configurables",
    ],
    highlighted: false,
  },
  {
    id: "premium",
    name: "Premium",
    price: "$12.99",
    frequency: "Mensual",
    tag: "Enfoque personal",
    description:
      "Para usuarios que desean monitoreo preventivo más completo y reportes detallados.",
    features: [
      "Análisis completo de escritura",
      "Simulación de análisis vocal",
      "Índice MindTrack integrado",
      "Reportes emocionales",
      "Chat con especialistas",
      "Notificaciones preventivas",
    ],
    highlighted: true,
  },
  {
    id: "family",
    name: "Family & Care",
    price: "$24.99",
    frequency: "Mensual",
    tag: "Círculo de apoyo",
    description:
      "Pensado para familiares o cuidadores con autorización del usuario.",
    features: [
      "Contacto de confianza",
      "Alertas simuladas a red de apoyo",
      "Guía de acompañamiento",
      "Hasta 3 perfiles vinculados",
      "Seguimiento familiar preventivo",
    ],
    highlighted: false,
  },
  {
    id: "clinical",
    name: "Clinical / Pro",
    price: "$4.99",
    frequency: "Por paciente",
    tag: "Profesionales",
    description:
      "Para psicólogos, psiquiatras, clínicas u hospitales que desean seguimiento digital.",
    features: [
      "Dashboard clínico",
      "Lista de pacientes",
      "Alertas de intervención prioritaria",
      "Chat clínico con paciente",
      "Historial emocional",
      "Notas de evolución",
      "Exportación PDF",
    ],
    highlighted: false,
  },
];

export const passes = [
  {
    id: "daily",
    name: "Daily Check",
    price: "$1.99",
    duration: "24 horas",
    description:
      "Acceso rápido para un escaneo emocional simulado de escritura y voz.",
  },
  {
    id: "weekly",
    name: "Crisis Support",
    price: "$4.99",
    duration: "7 días",
    description:
      "Acceso temporal a funciones premium durante una semana de estrés o crisis.",
  },
];