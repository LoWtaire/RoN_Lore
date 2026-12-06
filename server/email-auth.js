import crypto from 'node:crypto';

export function createEmailAuth({ env = process.env, send = fetch, now = Date.now } = {}) {
  const pending = new Map();
  const secret = crypto.randomBytes(32);
  const digest = code => crypto.createHmac('sha256', secret).update(code).digest();
  function configured() {
    return Boolean(env.ADMIN_EMAILS && env.RESEND_API_KEY && env.AUTH_EMAIL_FROM);
  }
  function allowed(email) {
    return (env.ADMIN_EMAILS || '').split(',').map(value => value.trim().toLowerCase()).includes(email);
  }
  return {
    configured,
    async request(email) {
      if (!configured()) throw new Error('Email authentication is not configured');
      for (const [key, value] of pending) if (value.expires <= now()) pending.delete(key);
      if (!allowed(email)) return;
      const previous = pending.get(email);
      if (previous && now() - previous.sentAt < 60_000) return;
      const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
      const entry = { hash: digest(code), expires: now() + 600_000, sentAt: now(), attempts: 0 };
      pending.set(email, entry);
      try {
        const response = await send('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(10_000),
          body: JSON.stringify({ from: env.AUTH_EMAIL_FROM, to: [email], subject: 'RoN Lore — Code de connexion administrateur', text: `Ton code de connexion RoN Lore : ${code}\n\nValable 10 minutes, une seule fois. Ne partage pas ce code. Si tu n'as pas demandé cette connexion, ignore ce message.` })
        });
        if (!response.ok) throw new Error('Email delivery failed');
      } catch (error) {
        if (pending.get(email) === entry) pending.delete(email);
        throw error;
      }
    },
    verify(email, code) {
      const entry = pending.get(email);
      if (!entry || !allowed(email)) return false;
      if (entry.expires <= now() || ++entry.attempts > 5) {
        pending.delete(email);
        return false;
      }
      const valid = crypto.timingSafeEqual(entry.hash, digest(code));
      if (valid || entry.attempts >= 5) pending.delete(email);
      return valid;
    }
  };
}
