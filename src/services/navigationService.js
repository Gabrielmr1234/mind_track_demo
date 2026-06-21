export function goToRoute(route = "/login") {
  const cleanRoute = route.startsWith("/") ? route : `/${route}`;
  window.location.href = `${import.meta.env.BASE_URL}#${cleanRoute}`;
}