# AS BatiPro – application de suivi de chantier (base v0.1)

Cette première base contient une PWA mobile en français, la connexion Supabase, un espace salarié (pointage, chantier, tâches, quantités, commentaires, photos, historique personnel) et un tableau de bord patron (création de chantiers, consultation des derniers rapports). Le schéma SQL prépare aussi les comptes, la messagerie et le journal d'audit.

## 1. Prérequis
- Un compte Supabase (offre gratuite possible, avec limites et mise en pause possible en cas d'inactivité).
- Node.js 20 ou plus récent.

## 2. Créer la base
1. Créez un projet Supabase.
2. Ouvrez **SQL Editor** et exécutez `supabase-schema.sql`.
3. Dans **Authentication > Users**, créez le compte du patron.
4. Copiez l'UUID du compte patron et exécutez la dernière commande commentée du SQL en remplaçant l'UUID et le nom.
5. Créez les comptes des salariés dans Authentication > Users, puis ajoutez leur profil avec `role='employee'` dans `public.profiles`. Ne partagez jamais les mots de passe entre salariés.

## 3. Configurer l'application
1. Copiez `src/config.js.example` vers `src/config.js`.
2. Renseignez l'URL Supabase et la clé publique anon/publishable du projet.
3. N'insérez jamais la clé `service_role` dans le navigateur ou dans ce dépôt.

## 4. Lancer en local
```bash
npm install
npm run dev
```
Pour vérifier la compilation :
```bash
npm run build
```
Le dossier `dist/` est celui à publier sur un hébergeur statique compatible avec Vite (par exemple Cloudflare Pages).

## 5. Sécurité et limites de cette version
- Les politiques RLS du SQL sont essentielles : ne les désactivez pas.
- Créer le premier profil patron est une opération manuelle d'initialisation. La création sécurisée de comptes salariés depuis l'interface nécessitera une fonction serveur/Edge Function ; la clé secrète Supabase ne doit jamais être exposée dans l'application.
- Le formulaire salarié et le tableau de bord patron sont une première tranche fonctionnelle. L'édition patron avec motif et historique d'audit, les exports PDF, le bilan quantitatif complet, l'administration des salariés et la messagerie dans l'interface restent à développer avant usage quotidien.
- Les photos sont stockées dans un bucket privé. La capacité gratuite de stockage est limitée : prévoyez de compresser et supprimer/archiver les photos inutiles.
- Le mode hors ligne ne met en cache que la coquille de l'application ; les rapports nécessitent une connexion internet pour être envoyés.
- Avant une utilisation réelle, faire un test avec un compte patron et deux comptes salariés pour vérifier l'isolation des données et les règles de stockage.
