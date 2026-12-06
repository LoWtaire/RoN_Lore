import { readFileSync } from 'node:fs';

const sealContent = readFileSync(new URL('./email-assets/lspd-seal-white.png', import.meta.url)).toString('base64');

export function createLoginEmail(code) {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid login code');
  return {
    subject: 'RoN Lore : ton code de connexion',
    attachments: [{ filename: 'lspd-seal-white.png', content: sealContent, content_type: 'image/png', content_id: 'ron-lore-white-seal-v1' }],
    text: `RoN Lore

Ton code de connexion :

${code}

Ce code est valable 10 minutes et utilisable une seule fois.
Retourne sur la page de connexion pour le saisir.

Ne partage jamais ce code. Si tu n'as pas demand\u00e9 cette connexion, ignore ce message.`,
    html: `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>Code de connexion RoN Lore</title><style>@import url('https://fonts.googleapis.com/css2?family=Oxanium:wght@500;600;700&family=Rajdhani:wght@400;500;600;700&display=swap');</style></head>
<body style="margin:0;padding:0;background-color:#11181c;font-family:'Rajdhani','Trebuchet MS',Arial,sans-serif;color:#e5e9e7;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Ton code de connexion est valable 10 minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#11181c;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;font-family:'Rajdhani','Trebuchet MS',Arial,sans-serif;background-color:#1f282d;border:1px solid #46545d;border-radius:0;">
<tr><td style="padding:24px 28px;background-color:#244d70;border-radius:0;border-bottom:1px solid #5b7f99;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="vertical-align:middle;">
<p style="margin:0 0 8px;color:#cfdee8;font-size:12px;letter-spacing:1px;">LOS SUE&Ntilde;OS POLICE DEPARTMENT</p>
<p style="margin:0;color:#f0f1ee;font-family:'Oxanium','Trebuchet MS',Arial,sans-serif;font-size:26px;font-weight:700;letter-spacing:1px;">RON LORE</p>
<p style="margin:8px 0 0;color:#cfdee8;font-size:12px;letter-spacing:1px;">BUREAU DES ARCHIVES</p>
</td><td width="88" align="right" style="vertical-align:middle;padding-left:12px;">
<img src="cid:ron-lore-white-seal-v1" alt="LSPD" width="76" height="76" style="display:block;border:0;width:76px;height:76px;">
</td></tr></table>
</td></tr>
<tr><td style="padding:28px;">
<p style="margin:0 0 12px;color:#95b9d4;font-family:'Rajdhani','Trebuchet MS',Arial,sans-serif;font-size:12px;letter-spacing:1px;">AUTHENTIFICATION ADMINISTRATEUR</p>
<h1 style="font-family:'Oxanium','Trebuchet MS',Arial,sans-serif;margin:0 0 10px;font-size:24px;line-height:1.3;font-weight:700;letter-spacing:0;">Ton code de connexion</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#b8c2c7;">Ton acc&egrave;s aux archives est pr&ecirc;t. Saisis ce code pour te connecter.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:22px 10px;background-color:#121b21;border:1px solid #526775;border-top:3px solid #5685aa;border-radius:0;">
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px;"><tr><td align="center" width="52" height="52" style="background-color:#213745;border:1px solid #52758e;">
<div aria-hidden="true" style="width:14px;height:13px;border:2px solid #a9c7dc;border-bottom:0;border-radius:10px 10px 0 0;margin:0 auto;"></div>
<div aria-hidden="true" style="width:26px;height:20px;line-height:20px;background-color:#a9c7dc;color:#213745;font-size:14px;font-weight:bold;margin:0 auto;">&bull;</div>
</td></tr></table>
<p style="margin:0 0 10px;font-size:12px;letter-spacing:1px;color:#b6c8d6;">CODE &Agrave; USAGE UNIQUE</p>
<p dir="ltr" style="margin:0;color:#f1f5f7;font-family:'Oxanium','Lucida Console','Courier New',monospace;font-size:38px;font-weight:700;letter-spacing:6px;line-height:1.3;">${code}</p>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;"><tr>
<td width="50%" align="center" style="padding:12px 8px;border:1px solid #46545d;"><span style="color:#d5bb78;font-family:'Rajdhani','Trebuchet MS',Arial,sans-serif;font-size:22px;font-weight:bold;">10 MIN</span><br><span style="color:#aab7bf;font-size:12px;letter-spacing:1px;">VALIDIT&Eacute;</span></td>
<td width="50%" align="center" style="padding:12px 8px;border:1px solid #46545d;border-left:0;"><span style="color:#a9c7dc;font-family:'Rajdhani','Trebuchet MS',Arial,sans-serif;font-size:22px;font-weight:bold;">01</span><br><span style="color:#aab7bf;font-size:12px;letter-spacing:1px;">UTILISATION</span></td>
</tr></table>
<p style="margin:26px 0 0;padding-top:20px;border-top:1px solid #46545d;font-size:13px;line-height:1.6;color:#aab7bf;">Ne partage jamais ce code.<br>Si tu n&rsquo;as pas demand&eacute; cette connexion, tu peux ignorer cet e-mail.</p>
</td></tr></table>
<p style="margin:18px 0 0;color:#9eacb4;font-size:12px;">RON LORE &middot; ACC&Egrave;S S&Eacute;CURIS&Eacute;</p>
</td></tr></table>
</body></html>`
  };
}
