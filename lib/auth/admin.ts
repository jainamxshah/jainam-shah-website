type AdminSettings = Record<string, string | undefined>;

/** True for the admin named in the settings. While either setting is missing, nobody gets in. */
export function isAdmin(
  email: unknown,
  password: unknown,
  { ADMIN_EMAIL, ADMIN_PASSWORD }: AdminSettings
): boolean {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Admin login is off: set ADMIN_EMAIL and ADMIN_PASSWORD.');
    return false;
  }
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}
