export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    return {
      granted: false,
      message: "Este navegador no soporta notificaciones.",
    };
  }

  if (Notification.permission === "granted") {
    return {
      granted: true,
      message: "Las notificaciones ya estaban activadas.",
    };
  }

  if (Notification.permission === "denied") {
    return {
      granted: false,
      message: "Las notificaciones fueron bloqueadas por el navegador.",
    };
  }

  const permission = await Notification.requestPermission();

  return {
    granted: permission === "granted",
    message:
      permission === "granted"
        ? "Notificaciones activadas correctamente."
        : "No se activaron las notificaciones.",
  };
}

export function sendBrowserNotification(title, body) {
  if (!("Notification" in window)) return;

  if (Notification.permission === "granted") {
    new Notification(title, {
      body,
      icon: "/favicon.ico",
    });
  }
}