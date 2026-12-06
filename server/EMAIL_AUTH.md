# Connexion admin par e-mail

Configurer sur le Web Service Render (jamais dans le frontend) :

- ADMIN_EMAILS : adresses admin autorisees, separees par des virgules.
- RESEND_API_KEY : cle API Resend avec droit d'envoi.
- AUTH_EMAIL_FROM : RoN Lore <connexion@votre-domaine.fr>, sur un domaine verifie dans Resend.
- SESSION_SECRET : conserver le secret existant, ou generer 32 octets aleatoires minimum.
- NODE_ENV : production.

Conserver FRONTEND_ORIGIN et les variables GitHub existantes.
EDITOR_PASSWORD_HASH et EDITOR_USERS ne sont plus utilises.
Deployer ensemble le frontend et le backend, puis tester avec une adresse autorisee.
Documentation fournisseur : https://resend.com/docs/send-with-nodejs

Le code expire apres 10 minutes, est utilisable une seule fois et bloque apres cinq essais incorrects.
Une minute minimum entre deux envois par adresse ; limites supplementaires par IP sur les routes.
La reponse de demande ne divulgue pas si une adresse est autorisee.
Les codes sont conserves sous forme de HMAC en memoire : un redemarrage les invalide.
Ce stockage convient a une seule instance serveur ; plusieurs instances necessitent un stockage partage.
Les sessions existantes gardent leur fonctionnement et leur duree de huit heures.

Verification locale sans envoyer d'e-mail : node --test server/email-auth.test.js
