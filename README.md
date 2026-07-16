# Zone Live — version d'essai (YouTube en iframe)

Version de test du site : direct affiché via une iframe YouTube, programme des matchs,
équipes, et un panneau admin protégé par mot de passe pour tout gérer sans toucher au code.

## 1. Installer les dépendances

Ouvre ce dossier dans VS Code, ouvre un terminal (menu **Terminal > New Terminal**), puis :

```bash
npm install
```

## 2. Configurer ton mot de passe admin

Copie le fichier `.env.example` en `.env` :

```bash
cp .env.example .env
```

Ouvre `.env` et remplace `ADMIN_PASSWORD` par le mot de passe de ton choix.

## 3. Lancer le site

```bash
npm start
```

Puis ouvre dans ton navigateur :
- **Site public** : http://localhost:3000
- **Panneau admin** : http://localhost:3000/admin.html (connecte-toi avec le mot de passe mis dans `.env`)

## 4. Ajouter un match en direct

1. Va sur `/admin.html`, connecte-toi.
2. Dans "Ajouter un match", remplis les équipes, la date, le prix.
3. Pour l'ID vidéo YouTube : prends le lien de ta diffusion YouTube, par exemple
   `https://www.youtube.com/watch?v=dQw4w9WgXcQ` → l'ID est la partie après `v=`,
   ici `dQw4w9WgXcQ`. Colle uniquement cette partie dans le champ.
4. Coche "Ce match est EN DIRECT maintenant" pour qu'il apparaisse dans le lecteur en haut du site public.
   Tu peux aussi basculer ça après coup avec le bouton "Passer en direct" / "Arrêter le direct"
   dans la liste des matchs.

## Comment fonctionnent les données

Tout est stocké dans `data/db.json` — un simple fichier, pas besoin d'installer de base de données
pour cet essai. Tu peux même l'ouvrir et le modifier directement si besoin. Quand tu voudras passer
en production (plus de monde, paiement Wave, etc.), on remplacera ça par une vraie base de données.

## Important — cette version est un essai, pas encore sécurisée pour le vrai paiement

- Il n'y a **pas de blocage de paiement** ici : les liens YouTube "non répertoriés" restent
  accessibles à qui a le lien, comme expliqué. C'est fait exprès pour tester vite et gratuitement.
- Pour la vraie version avec paiement Wave obligatoire par match, on passera à Cloudflare Stream
  avec des liens signés — étape suivante quand tu seras prêt.
- Change bien `ADMIN_PASSWORD` et `SESSION_SECRET` dans `.env` avant de partager ce projet ou de le mettre en ligne.
