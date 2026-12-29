# Site de mariage — RSVP

Site de présentation et de réponse à l’invitation de Romain & Raïssa. Le site utilise deux URLs à jeton aléatoire, une par formule, à encoder en QR :

- formule complète : lien généré dans `invitation-links.txt`
- cérémonie et vin d’honneur : lien généré dans `invitation-links.txt`

La formule est déterminée et vérifiée côté Supabase à partir du jeton, pas à partir d’un paramètre d’URL modifiable. Retirer ou changer le jeton invalide le lien ; chaque QR donne accès à sa formule. Les jetons restent communs à tous les foyers de leur formule et ne remplacent pas une authentification par famille.

À l’ouverture d’un lien d’invitation, une enveloppe animée accueille les invités avant de révéler le site. Le parcours invité permet ensuite de retrouver son nom par autocomplétion, d’ouvrir la liste du foyer, de répondre individuellement et, pour la formule complète, de demander un hébergement au Domaine de la Plume, à La Gimond, pour la nuit du vendredi 20 au samedi 21 août 2027 et/ou du samedi 21 au dimanche 22 août 2027. L’encart présente quatre photos du domaine et une carte Google Maps. Le nombre de personnes demandé est le même pour chaque nuit sélectionnée. Les hébergements sont attribués manuellement après réception des réponses et dans la limite des places disponibles. Le tableau de bord suit les réponses, récapitule par nuit les foyers et personnes concernés, permet de définir la date limite et propose un export CSV.

## Stack

- Next.js et React
- Supabase (Postgres et Auth)
- Hébergement prévu sur Vercel

## Organisation du code

- `app/` : routes Next.js et métadonnées globales.
- `components/` : composants d’interface et templates visuels, sans accès direct à Supabase.
- `features/guest-rsvp/` : types et logique du parcours RSVP invité.
- Bulma fournit les composants de navigation et de formulaire ; les styles du mariage les adaptent à la charte graphique.
- `features/admin/` : types, logique du tableau de bord et export CSV.
- `lib/` : clients et utilitaires partagés.
- `supabase/` : schéma SQL et fonctions backend.
- `scripts/` : import et validation des fichiers CSV.

## Identité visuelle et informations déjà confirmées

Le site reprend la palette vert végétal et or du faire-part, le logo fourni par les mariés (`public/images/logo-romain-raissa.webp`) et les polices Cormorant Garamond / Allura. L’ancien sceau extrait du faire-part est conservé comme ressource, mais le site utilise désormais le nouveau logo.

Informations lues sur le faire-part :

- Samedi 21 août 2027.
- 14 h : mairie de l’Étrat, 175 rue de Verdun.
- 15 h 30 : temple protestant de Saint-Étienne, 21 rue Élisée-Reclus.
- 17 h 30 : séance photo de groupe.
- 18 h : vin d’honneur à Grammond.
- 20 h 30 : repas à la salle d’œuvre.
- 22 h 30 : danse jusqu’au bout de la nuit.

Le programme repas et soirée n’apparaît que pour la formule `total`. L’adresse précise de la salle d’œuvre et les informations complémentaires de déplacement restent à confirmer.

## Configuration locale

1. Installer Node.js 20 ou plus récent.
2. Créer un projet Supabase et exécuter `supabase/schema.sql` dans le SQL Editor.
3. Créer un compte organisateur dans Supabase Auth.
4. Ajouter son UUID à `public.admin_users` depuis le SQL Editor :

   ```sql
   insert into public.admin_users (user_id)
   values ('UUID_DU_COMPTE_ORGANISATEUR');
   ```

5. Copier `.env.example` vers `.env.local` et renseigner l’URL du projet, la clé anon et la clé service role. La clé service role sert uniquement à l’import local et ne doit jamais être publiée. La commande d’import charge automatiquement ce fichier.
6. Installer les dépendances et lancer l’application :

   ```sh
   npm install
   npm run dev
   ```

Le site sera disponible sur `http://localhost:3000`. Le tableau de bord est sur `/admin`.

## Générer les liens QR par formule

Après avoir exécuté `supabase/schema.sql` dans le SQL Editor Supabase, lancez :

```sh
npm run setup:invitation-links
```

Le script génère deux jetons aléatoires, les conserve dans `.env.local`, stocke uniquement leur empreinte SHA-256 dans Supabase et écrit les liens complets dans `invitation-links.txt`. Ce fichier est ignoré par Git et contient les URLs à transformer en QR codes. Gardez-le privé.

Si un jeton doit être révoqué, supprimez la ligne correspondante de `public.invitation_access` dans Supabase, puis relancez le script local pour générer un nouveau lien.

Pour modifier ultérieurement la recherche sans réexécuter le schéma complet, exécutez le fichier SQL ciblé correspondant (par exemple `supabase/search_guests.sql`) dans le SQL Editor.

Pour une base existante, exécutez `supabase/lodging_nights.sql` dans le SQL Editor afin d’ajouter les nuits à l’hébergement et d’actualiser les fonctions RSVP. Les demandes antérieures restent enregistrées ; leurs nuits seront à préciser lors de la prochaine réponse du foyer.

Exécutez ensuite `supabase/guest_allergies.sql` pour ajouter le champ facultatif d’allergies par invité et mettre à jour les fonctions de lecture, d’enregistrement RSVP et du tableau de bord. La migration conserve les réponses déjà enregistrées.

## Import des fichiers CSV

Les fichiers `Foyers.csv` et `Invites.csv` à la racine sont importés avec :

```sh
npm run import:csv
```

Le script accepte les séparateurs `;` et `,`. Il vérifie les colonnes, les formules, les réponses et les correspondances entre invités et foyers. Une cellule de réponse vide ne remplace pas une réponse déjà enregistrée : les imports ultérieurs ne réinitialisent donc pas les RSVP en ligne.

En-têtes attendus :

```csv
nom_foyer;formule;reponse_hebergement;nombre_personnes_hebergement
nom;nom_foyer;presence
```

Les réponses valides sont `oui`, `non` ou vide. Les formules sont `total` ou `ceremonies`.

## Paramètres de déploiement

Déployer le dépôt sur Vercel et configurer `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans les variables d’environnement. Ne pas configurer `SUPABASE_SERVICE_ROLE_KEY` sur le site hébergé. Elle ne sert qu’au script d’import exécuté localement.

Le thème, les photos, les informations de date, de lieux et de programme restent à personnaliser avant la mise en ligne. L’adresse de réponse et la date limite peuvent être ajoutées une fois confirmées.

## Confidentialité

La recherche publique demande au moins trois caractères et trouve les correspondances n’importe où dans le nom complet ; elle reste limitée au jeton de formule. Les tables ne sont pas directement accessibles depuis le navigateur ; des fonctions PostgreSQL valident les jetons et les réponses. Les allergies et régimes alimentaires sont des informations sensibles : ne saisissez que les informations nécessaires, elles ne sont demandées que pour les personnes présentes et sont visibles des organisateurs dans le tableau de bord et le CSV. Les jetons sont partagés par tous les foyers d’une formule : une personne disposant du QR correspondant et connaissant le nom d’un invité peut potentiellement accéder à son foyer. Pour une protection par famille, il faudrait des codes individuels.
