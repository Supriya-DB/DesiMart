// Only allow redirects to paths inside our own site
export function safeRedirectPath(value: string | null | undefined): string {
  if (!value) return "/";
  if (/[\u0000-\u001f]/.test(value)) return "/";
  if (!value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/";
  return value;
}