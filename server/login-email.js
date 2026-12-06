export function createLoginEmail(code) {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid login code');
  return {
    subject: 'RoN Lore : ton code de connexion',
    text: `RoN Lore

Ton code de connexion :

${code}

Ce code est valable 10 minutes et utilisable une seule fois.
Retourne sur la page de connexion pour le saisir.

Ne partage jamais ce code. Si tu n'as pas demand\u00e9 cette connexion, ignore ce message.`,
    html: `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Code de connexion RoN Lore</title></head>
<body style="margin:0;padding:0;background-color:#eef1f4;font-family:Arial,Helvetica,sans-serif;color:#202b33;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Ton code de connexion est valable 10 minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eef1f4;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;background-color:#ffffff;border:1px solid #d5dde3;border-radius:12px;">
<tr><td style="padding:24px 28px;background-color:#234c6c;border-radius:12px 12px 0 0;">
<p style="margin:0;color:#ffffff;font-size:22px;font-weight:bold;">RoN Lore</p>
<p style="margin:6px 0 0;color:#d9e7f2;font-size:12px;letter-spacing:1px;">ACC&Egrave;S ADMINISTRATEUR</p>
</td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.3;">Ton code de connexion</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4e5e6b;">Saisis ce code sur la page de connexion RoN Lore.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:22px 10px;background-color:#edf4fa;border:2px solid #234c6c;border-radius:8px;">
<p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;color:#425b70;">CODE &Agrave; USAGE UNIQUE</p>
<p dir="ltr" style="margin:0;color:#173b57;font-family:Consolas,'Courier New',monospace;font-size:36px;font-weight:bold;letter-spacing:6px;line-height:1.3;">${code}</p>
</td></tr></table>
<p style="margin:18px 0 0;text-align:center;font-size:14px;line-height:1.6;color:#4e5e6b;">Valable <strong style="color:#202b33;">10 minutes</strong> &middot; Une seule utilisation</p>
<p style="margin:26px 0 0;padding-top:20px;border-top:1px solid #e1e7ec;font-size:13px;line-height:1.6;color:#62717d;">Ne partage jamais ce code.<br>Si tu n&rsquo;as pas demand&eacute; cette connexion, tu peux ignorer cet e-mail.</p>
</td></tr></table>
<p style="margin:18px 0 0;color:#687784;font-size:12px;">RoN Lore &middot; Connexion administrateur</p>
</td></tr></table>
</body></html>`
  };
}
