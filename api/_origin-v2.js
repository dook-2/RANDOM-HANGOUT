export function isAllowedAppOrigin(origin, appUrl, vercelUrl, vercelEnv) {
  if (typeof origin !== 'string' || !origin) return false;
  let supplied;
  try {
    supplied = new URL(origin);
    if (supplied.origin !== origin) return false;
  } catch {
    return false;
  }

  let productionOrigin = '';
  try {
    productionOrigin = new URL(String(appUrl || '')).origin;
  } catch {}

  if (productionOrigin && supplied.origin === productionOrigin) return true;

  // Permit only this exact deployment's canonical Vercel host on preview/development.
  // Never broaden the production allowlist or trust caller-supplied forwarded hosts.
  if (vercelEnv === 'production' || !vercelUrl) return false;
  try {
    const deploymentOrigin = new URL('https://' + String(vercelUrl)).origin;
    return supplied.origin === deploymentOrigin;
  } catch {
    return false;
  }
}
