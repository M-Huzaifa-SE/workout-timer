export function isSessionRoute(pathname: string): boolean {
  return pathname.endsWith("/session");
}
