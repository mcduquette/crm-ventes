# CRM Ventes

Application CRM sur mesure pour votre département des ventes.

## Fonctionnalités
- Pipeline des ventes (5 étapes)
- Gestion des leads avec températures
- Rappels et relances avec alertes
- Performance par vendeur (Émilie + autres)
- Banque d'idées de développement client

## Installation rapide

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer Supabase
Copiez `.env.example` en `.env` et remplissez vos clés :
```bash
cp .env.example .env
```

Puis dans Supabase → SQL Editor, exécutez le SQL dans `src/supabase.js` (variable `SCHEMA_SQL`).

### 3. Lancer en local
```bash
npm run dev
```

### 4. Déployer sur Vercel
```bash
npm run build
npx vercel deploy --prod
```
N'oubliez pas d'ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d'environnement Vercel.

## Structure des données
- **leads** : Pipeline, opportunités, contacts
- **rappels** : Activités, relances, suivi
- **idees** : Développement clients, opportunités à explorer
