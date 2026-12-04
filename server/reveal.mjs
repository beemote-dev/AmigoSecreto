const interval = 15 * 60;
const maxAttempts = 10;
const codePattern = /^[A-Za-z]{5}$/;

export const countAttemptSql = `
  INSERT INTO attempt_limits (visitor, expires_at, attempts) VALUES (?, ?, 1)
  ON CONFLICT(visitor) DO UPDATE SET
    attempts = CASE
      WHEN attempt_limits.expires_at <= ? THEN 1
      ELSE MIN(attempt_limits.attempts + 1, ${maxAttempts + 1})
    END,
    expires_at = CASE
      WHEN attempt_limits.expires_at <= ? THEN excluded.expires_at
      ELSE attempt_limits.expires_at
    END
  RETURNING attempts, expires_at
`;

function json(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  });
}

export async function reveal(request, { drawJson, visitor, countAttempt }) {
  if (request.method !== 'POST') return json(405, {}, { Allow: 'POST' });

  const code = request.headers.get('X-Reveal-Code')?.trim();
  if (!code || !codePattern.test(code)) return json(400, { error: 'format' });

  try {
    if (!visitor || !drawJson) throw new Error('Missing server configuration');
    const draw = JSON.parse(drawJson);
    const now = Math.floor(Date.now() / 1000);
    const visitorDigest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(visitor));
    const visitorKey = Array.from(new Uint8Array(visitorDigest), byte => byte.toString(16).padStart(2, '0')).join('');
    const attempt = await countAttempt(visitorKey, now + interval, now, now);

    if (attempt.attempts > maxAttempts) {
      return json(429, { error: 'rate-limit' }, { 'Retry-After': String(attempt.expires_at - now) });
    }

    const normalizedCode = code.toUpperCase();
    const entry = draw.find(item => item.code === normalizedCode);
    if (!entry) return json(404, { error: 'not-found' });
    return json(200, { recipient: entry.recipient });
  } catch {
    return json(503, { error: 'unavailable' });
  }
}
