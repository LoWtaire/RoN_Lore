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
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>Code de connexion RoN Lore</title></head>
<body style="margin:0;padding:0;background-color:#11181c;font-family:'Arial Narrow',Arial,Helvetica,sans-serif;color:#e5e9e7;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Ton code de connexion est valable 10 minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#11181c;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;background-color:#1f282d;border:1px solid #46545d;border-radius:0;">
<tr><td style="padding:24px 28px;background-color:#244d70;border-radius:0;border-bottom:1px solid #5b7f99;">
<p style="margin:0;color:#f0f1ee;font-size:24px;font-weight:bold;letter-spacing:2px;">RON LORE</p>
<p style="margin:6px 0 0;color:#cfdee8;font-size:12px;letter-spacing:1px;">LSPD &middot; BUREAU DES ARCHIVES</p>
</td></tr>
<tr><td style="padding:28px;">
<p style="margin:0 0 12px;color:#95b9d4;font-family:Consolas,monospace;font-size:11px;letter-spacing:2px;">AUTHENTIFICATION ADMINISTRATEUR</p>
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.3;font-weight:600;letter-spacing:1px;">CODE DE CONNEXION</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#b8c2c7;">Saisis ce code sur la page de connexion RoN Lore.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:22px 10px;background-color:#121b21;border:1px solid #526775;border-top:3px solid #5685aa;border-radius:0;">
<p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;color:#b6c8d6;">CODE &Agrave; USAGE UNIQUE</p>
<p dir="ltr" style="margin:0;color:#f1f5f7;font-family:Consolas,'Courier New',monospace;font-size:38px;font-weight:bold;letter-spacing:7px;line-height:1.3;">${code}</p>
</td></tr></table>
<p style="margin:18px 0 0;text-align:center;font-size:14px;line-height:1.6;color:#b8c2c7;">Valable <strong style="color:#e5e9e7;">10 minutes</strong> &middot; Une seule utilisation</p>
<p style="margin:26px 0 0;padding-top:20px;border-top:1px solid #46545d;font-size:13px;line-height:1.6;color:#aab7bf;">Ne partage jamais ce code.<br>Si tu n&rsquo;as pas demand&eacute; cette connexion, tu peux ignorer cet e-mail.</p>
</td></tr></table>
<p style="margin:18px 0 0;color:#9eacb4;font-size:12px;">RON LORE &middot; ACC&Egrave;S S&Eacute;CURIS&Eacute;</p>
</td></tr></table>
</body></html>`
  };
}
