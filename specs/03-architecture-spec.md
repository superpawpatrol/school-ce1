# 03 · Architecture technique de school-ce1

**Version 0.3 • 25 décembre 2026 • Proposition soumise à validation**

Cette spécification décrit la cible sur Debian 13. Le SQL et les échanges JSON sont des contrats de conception. Aucun script, serveur, fichier de base ou jeu de données n’est livré ici. Les documents de référence sont la constitution 0.3, articles C01 à C06, et spécifications fonctionnelles 0.3, T01 à T03, M01 à M22, F01 à F13, G01 à G10. Leurs identifiants sont ceux de la révision 0.3.

## 1. Choix structurants

| Couche | Décision et responsabilité |
| --- | --- |
| Navigateur | HTML5 sémantique, CSS3 et JavaScript natif en ES Modules. Aucun framework, transpileur, CDN ou compilation du frontend. Une question par écran. Polices, images et sons locaux. Lecture fr-FR à la demande conformément à C02. |
| Serveur | Un processus Node.js 24 LTS proposé, modules ES et serveur natif node:http. Un seul point d’entrée pour les fichiers publics et les routes JSON de même origine. Le nombre de routes et le périmètre local permettent de se passer d’Express. |
| Métier | Services JavaScript côté serveur. Ils décident des droits, des exercices, de la correction, des paliers et des gains. Le navigateur gère les interactions, le rendu des figures et les commandes vocales. |
| Stockage | better-sqlite3, une connexion principale, requêtes paramétrées, transactions synchrones courtes. Fichier unique de référence `data/school-ce1.sqlite` sur disque local, chemin résolu depuis la racine du projet. Les annexes WAL et SHM restent dans le même répertoire. |
| Déploiement | Écoute proposée sur 127.0.0.1:3000. Pour les appareils du foyer ou de la classe, terminer HTTPS sur un proxy local de confiance et n’autoriser que le réseau prévu. Ni nom DNS ni certificat ni présence d’un proxy ne sont présumés. |

**Sens d’un échange.** Le navigateur envoie une action. Le routeur contrôle origine, session, droits, format et taille. Le service métier appelle les dépôts SQLite et renvoie uniquement les données nécessaires à l’écran. Aucun fichier de base, corrigé privé ou accès SQL direct depuis le client.

**Choix du pilote.** Conserver better-sqlite3 et verrouiller la version qualifiée dans package-lock.json. Aucun échec de compilation sur le serveur cible n’est établi. Un passage à sqlite3 nécessiterait de consigner architecture, version Node, erreur reproductible, absence de binaire compatible et échec après vérification de la chaîne de compilation. Réviser alors l’adaptateur asynchrone, l’isolation des transactions et la recette de concurrence avant tout changement. Aucun repli automatique.

## 2. Arborescence cible

Les noms ci-dessous désignent des fichiers futurs. Seul public/ est servi. Les entrées entre accolades développent un fichier par nom. Les fichiers de données et de construction sont exclus du suivi Git.

```text
school-ce1/
  README.md
  package.json
  package-lock.json
  .gitignore
  .env.example
  server/
    main.js                         démarrage, arrêt propre
    app.js                          fabrique de serveur testable
    config.js                       chemins, origine, hôte, port
    http/
      {router,static,json,errors,auth,csrf}.js
      routes/
        {profiles,settings,exercises,sessions,attempts,rewards,dashboard}.js
    services/
      {identity,preferences,catalog,play,assessment,progress,rewards,dashboard}.js
    pedagogy/
      {contracts,grading,adaptation,feedback}.js
      math/
        {registry,random,numbers,fractions,calculation,problems,measures,geometry,data}.js
      french/
        {bank,normalization,observation}.js
    storage/
      {connection,transaction,migrate,seed,backup}.js
      repositories/
        {profiles,settings,catalog,sessions,attempts,rewards,receipts,reporting}.js
    scripts/
      {db-init,db-backup,create-adult}.js
  public/
    index.html
    css/{tokens,base,accessibility,components,views}.css
    js/
      {main,api,state,navigation}.js
      accessibility/{speech,focus,reading-guide}.js
      views/{profiles,map,challenge,summary,shop,settings,dashboard}.js
      components/{progress,feedback,avatar,controls}.js
      renderers/{choice,input,sorting,diagram,clock,grid,dictation,reading}.js
    assets/
      fonts/                        fichiers et licences des polices locales
      images/{avatars,accessories,badges,worlds}/
      audio/                        sons publics uniquement
  db/
    migrations/001_initial.sql
    seed/
      {domains,skills,rewards}.json
      math/generators.json
      french/{reading,spelling,grammar,vocabulary}.json
  data/                             privé, créé à l’initialisation
    school-ce1.sqlite
    school-ce1.sqlite-wal           temporaire
    school-ce1.sqlite-shm           temporaire
  tests/
    helpers/{database,server,fixtures}.js
    unit/{grading,adaptation,settings,rewards}.test.js
    generators/{numbers,fractions,calculation,problems,measures,geometry,data}.test.js
    sqlite/{schema,migrations,seed,transactions,restore}.test.js
    api/{profiles,settings,exercises,sessions,attempts,rewards,dashboard,static}.test.js
    contracts/{exercise,bank,redaction}.test.js
    manual/accessibility.md
  specs/
    01-constitution.md
    02-functional-spec.md
    03-architecture-spec.md
    04-tasks.md
```

Les sauvegardes se trouvent dans un emplacement protégé distinct du projet. Ne versionner ni data/, ni node_modules/, ni .env, ni journaux ou sauvegardes. Servir uniquement les chemins résolus sous public/, sans liste de répertoire, fichier caché ou lien sortant. Les chemins /api/ ne retombent jamais sur index.html.

## 3. Modèle SQLite

### 3.1 Conventions

Identifiants TEXT opaques générés par le serveur, codes stables pour le catalogue. Dates UTC ISO 8601 de largeur fixe à la milliseconde. Durées en millisecondes et soldes en pièces entières. Booléens 0 ou 1 dans SQLite et true ou false en JSON. Les montants pédagogiques en euros sont traités en centimes. Les tables STRICT supposent une bibliothèque SQLite compatible et les fonctions JSON disponibles. Contrôler ces capacités à l’initialisation.

Les neuf tables demandées sont complétées par **supervision** pour G07, **session_items** pour figer l’exercice, ses aides et sa décision, **request_receipts** pour T02-d et **schema_migrations** pour la reprise des migrations. Une séance pédagogique ne sert jamais de justificatif de connexion HTTP.

### 3.2 SQL complet de référence

Appliquer les réglages de connexion avant toute transaction, vérifier que les clés étrangères sont actives et que le fichier sur disque accepte WAL. Le bloc suivant initialise une base vierge. Le gestionnaire de migrations inscrit la version 1 et l’empreinte du fichier juste avant le COMMIT, dans la même transaction. Il n’exécute pas de nouveau ce bloc si la version est déjà inscrite.

```sql
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
PRAGMA synchronous = FULL;
PRAGMA busy_timeout = 5000;

BEGIN IMMEDIATE;

CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY CHECK(version > 0),
  checksum TEXT NOT NULL,
  applied_at TEXT NOT NULL
) STRICT;

CREATE TABLE profiles (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK(role IN ('child','parent','teacher')),
  first_name TEXT NOT NULL CHECK(length(trim(first_name)) BETWEEN 1 AND 60),
  avatar TEXT NOT NULL DEFAULT 'renard',
  code_hash TEXT,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
  created_at TEXT NOT NULL,
  CHECK((role='child' AND code_hash IS NULL) OR
        (role<>'child' AND code_hash IS NOT NULL AND length(code_hash)>0))
) STRICT;

CREATE TABLE supervision (
  adult_id TEXT NOT NULL REFERENCES profiles(id),
  child_id TEXT NOT NULL REFERENCES profiles(id),
  PRIMARY KEY(adult_id,child_id),
  CHECK(adult_id<>child_id)
) STRICT;
CREATE INDEX supervision_child ON supervision(child_id,adult_id);

CREATE TABLE accessibility_settings (
  profile_id TEXT PRIMARY KEY REFERENCES profiles(id),
  font TEXT NOT NULL DEFAULT 'Lexend'
    CHECK(font IN ('Lexend','OpenDyslexic','Atkinson Hyperlegible')),
  font_px INTEGER NOT NULL DEFAULT 20 CHECK(font_px>=18),
  line_height REAL NOT NULL DEFAULT 1.6 CHECK(line_height>=1.5),
  spacing_em REAL NOT NULL DEFAULT 0.05 CHECK(spacing_em>0),
  line_guide INTEGER NOT NULL DEFAULT 0 CHECK(line_guide IN (0,1)),
  reduced_motion INTEGER NOT NULL DEFAULT 1 CHECK(reduced_motion IN (0,1)),
  speech_rate REAL NOT NULL DEFAULT 1.0 CHECK(speech_rate BETWEEN 0.5 AND 1.5),
  fluency_allowed INTEGER NOT NULL DEFAULT 0 CHECK(fluency_allowed IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
) STRICT;

CREATE TABLE domains (
  id TEXT PRIMARY KEY CHECK(id IN ('math','fr')),
  label TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  domain_id TEXT NOT NULL REFERENCES domains(id),
  story TEXT NOT NULL,
  label TEXT NOT NULL,
  source_page INTEGER NOT NULL CHECK(source_page>0),
  position INTEGER NOT NULL CHECK(position>0),
  fluency_capable INTEGER NOT NULL DEFAULT 0 CHECK(fluency_capable IN (0,1)),
  UNIQUE(domain_id,position),
  CHECK((domain_id='math' AND story GLOB 'M[0-9][0-9]') OR
        (domain_id='fr' AND story GLOB 'F[0-9][0-9]'))
) STRICT;

CREATE TABLE exercises (
  id TEXT PRIMARY KEY,
  skill_id TEXT NOT NULL REFERENCES skills(id),
  variant TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version>0),
  level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 3),
  source TEXT NOT NULL CHECK(source IN ('generator','bank')),
  spec_json TEXT NOT NULL CHECK(json_valid(spec_json)),
  published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0,1)),
  UNIQUE(skill_id,variant,version),
  UNIQUE(id,skill_id)
) STRICT;
CREATE INDEX exercises_pick ON exercises(skill_id,level,published);
CREATE UNIQUE INDEX exercises_live ON exercises(skill_id,variant) WHERE published=1;

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  skill_id TEXT NOT NULL REFERENCES skills(id),
  state TEXT NOT NULL CHECK(state IN ('active','paused','completed','abandoned')),
  mode TEXT NOT NULL DEFAULT 'zen' CHECK(mode IN ('zen','fluency')),
  size INTEGER NOT NULL CHECK(size BETWEEN 5 AND 8),
  started_at TEXT NOT NULL,
  ended_at TEXT,
  active_ms INTEGER NOT NULL DEFAULT 0 CHECK(active_ms>=0),
  timed_ms INTEGER NOT NULL DEFAULT 0 CHECK(timed_ms BETWEEN 0 AND active_ms),
  timing TEXT NOT NULL DEFAULT 'none' CHECK(timing IN ('none','running','partial','complete')),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
  UNIQUE(id,skill_id),
  UNIQUE(id,profile_id),
  CHECK((state IN ('active','paused') AND ended_at IS NULL) OR
        (state IN ('completed','abandoned') AND ended_at IS NOT NULL AND ended_at>=started_at))
) STRICT;
CREATE UNIQUE INDEX sessions_open ON sessions(profile_id) WHERE state IN ('active','paused');
CREATE INDEX sessions_history ON sessions(profile_id,started_at DESC,id);
CREATE INDEX sessions_progress ON sessions(profile_id,skill_id,started_at DESC);
CREATE INDEX sessions_skill ON sessions(skill_id);

CREATE TABLE session_items (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position BETWEEN 1 AND 8),
  variant_key TEXT NOT NULL,
  seed TEXT,
  snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
  screen TEXT NOT NULL CHECK(screen IN ('question','hint','feedback','pending','done')),
  aid TEXT NOT NULL DEFAULT 'none' CHECK(aid IN ('none','hint','target_audio','both')),
  result TEXT CHECK(result IN ('independent','assisted','review','audio_only')),
  observer_id TEXT REFERENCES profiles(id),
  evaluated_at TEXT,
  decision_json TEXT CHECK(decision_json IS NULL OR json_valid(decision_json)),
  FOREIGN KEY(session_id,skill_id) REFERENCES sessions(id,skill_id),
  FOREIGN KEY(exercise_id,skill_id) REFERENCES exercises(id,skill_id),
  UNIQUE(session_id,position),
  UNIQUE(id,session_id),
  CHECK((result IS NULL AND evaluated_at IS NULL AND decision_json IS NULL)
     OR (result IS NOT NULL AND evaluated_at IS NOT NULL AND decision_json IS NOT NULL)),
  CHECK(screen NOT IN ('question','hint','pending') OR result IS NULL)
) STRICT;
CREATE INDEX items_exercise ON session_items(exercise_id,skill_id);
CREATE INDEX items_evaluated ON session_items(skill_id,evaluated_at,id);
CREATE INDEX items_observer ON session_items(observer_id);
CREATE INDEX items_variants ON session_items(session_id,variant_key);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES session_items(id),
  ordinal INTEGER NOT NULL CHECK(ordinal IN (1,2)),
  outcome TEXT NOT NULL CHECK(outcome IN ('correct','incorrect')),
  feedback_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(item_id,ordinal)
) STRICT;

CREATE TABLE rewards (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('star','coin','badge','accessory')),
  label TEXT NOT NULL,
  skill_id TEXT REFERENCES skills(id),
  cost INTEGER NOT NULL DEFAULT 0 CHECK(cost>=0),
  asset TEXT,
  CHECK((kind='badge' AND skill_id IS NOT NULL) OR
        (kind<>'badge' AND skill_id IS NULL)),
  CHECK((kind='accessory' AND cost>0 AND asset IS NOT NULL) OR
        (kind<>'accessory' AND cost=0)),
  UNIQUE(id,kind)
) STRICT;
CREATE UNIQUE INDEX reward_badge ON rewards(skill_id) WHERE kind='badge';
CREATE UNIQUE INDEX reward_currency ON rewards(kind) WHERE kind IN ('star','coin');

CREATE TABLE profile_rewards (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  reward_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  session_id TEXT,
  item_id TEXT,
  coin_delta INTEGER NOT NULL DEFAULT 0,
  granted_at TEXT NOT NULL,
  FOREIGN KEY(reward_id,kind) REFERENCES rewards(id,kind),
  FOREIGN KEY(session_id,profile_id) REFERENCES sessions(id,profile_id),
  FOREIGN KEY(item_id,session_id) REFERENCES session_items(id,session_id),
  CHECK((kind='star' AND session_id IS NOT NULL AND item_id IS NOT NULL AND coin_delta=0)
     OR (kind='coin' AND session_id IS NOT NULL AND item_id IS NULL AND coin_delta BETWEEN 1 AND 8)
     OR (kind='badge' AND session_id IS NOT NULL AND item_id IS NOT NULL AND coin_delta=0)
     OR (kind='accessory' AND session_id IS NULL AND item_id IS NULL AND coin_delta<0))
) STRICT;
CREATE UNIQUE INDEX star_once ON profile_rewards(item_id) WHERE kind='star';
CREATE UNIQUE INDEX coins_once ON profile_rewards(session_id) WHERE kind='coin';
CREATE UNIQUE INDEX owned_once ON profile_rewards(profile_id,reward_id)
  WHERE kind IN ('badge','accessory');
CREATE INDEX wallet ON profile_rewards(profile_id,granted_at);
CREATE INDEX grants_reward ON profile_rewards(reward_id,kind);
CREATE INDEX grants_session ON profile_rewards(session_id,profile_id);
CREATE INDEX grants_item ON profile_rewards(item_id,session_id);

CREATE TABLE request_receipts (
  actor_id TEXT NOT NULL REFERENCES profiles(id),
  request_key TEXT NOT NULL,
  request_digest TEXT NOT NULL,
  http_status INTEGER NOT NULL CHECK(http_status IN (200,201)),
  response_json TEXT NOT NULL CHECK(json_valid(response_json)),
  created_at TEXT NOT NULL,
  PRIMARY KEY(actor_id,request_key)
) STRICT;

COMMIT;
```

### 3.3 Invariants transactionnels et historique

- Les clés étrangères sans cascade interdisent la suppression des références historiques. L’application désactive les profils et dépublie les anciens exercices. Ne jamais réécrire un exercice joué. Chaque version porte son propre identifiant. Le service vérifie que le domaine correspond à la source, que le code existe dans la version 0.3 et que contenu, grille et bornes sont valides.
- Pour chaque enfant, créer profil, réglages et association adulte dans une transaction. Vérifier les rôles et les associations en base à chaque requête. Seul un enfant actif peut posséder séance, portefeuille et réglages. Un adulte peut superviser plusieurs enfants et réciproquement. Un avatar équipé doit être gratuit ou possédé.
- Un défi travaille un objectif fin et contient 5 à 8 questions. Allouer les positions de 1 à size sans trou. Créer la première présentation à l’ouverture, puis la suivante seulement après la correction ou la mise en attente. L’écran de reprise est le premier écran non terminé hors attente. Une activité observée peut rester pending après clôture. Un résultat définitif ne peut plus être remplacé.
- Enregistrer une tentative uniquement après validation d’un format exploitable. Une réponse vide ou invalide ne consomme rien. Le service refuse tout essai après réussite, deux échecs ou clôture. Un indice ou une première erreur distingue assisted de independent. La lecture audio de la cible évaluée en décodage donne audio_only, exclu de la maîtrise. Une observation adulte vérifie association, grille et état pending. Conserver la grille structurée dans decision_json sans enregistrement sonore.
- **Écriture atomique.** Authentifier puis ouvrir BEGIN IMMEDIATE. Vérifier la clé de rejeu avant la révision, relire la séance et la question, contrôler le droit et l’état, enregistrer essai, écran, résultat éventuel, décision, gains, révision et reçu, puis valider. Sur erreur tout annuler. Ne faire aucune attente réseau dans cette transaction. Une sauvegarde impossible laisse le navigateur sur l’écran courant.
- **Adaptation G03 et G08.** Lire par enfant et objectif les résultats dans l’ordre evaluated_at puis id, en garantissant un ordre de validation monotone par objectif. Une variante répétée dans le même défi ne compte qu’une fois. Écarter l’audio substitutif et les observations tardives d’un ancien palier. Trois réussites autonomes sur trois variantes au même palier font monter. Deux résultats à revoir sur les trois dernières variantes font redescendre. Borner à 1–3 et recommencer la fenêtre au changement. Conserver dans decision_json la version des règles, les identifiants de preuves, l’éligibilité, le motif, les paliers avant et après et le statut.
- Sans preuve, afficher « Non évalué ». Deux résultats à revoir parmi les trois dernières preuves, dès que deux existent, donnent « À retravailler ». Au palier 3, exiger au moins cinq preuves depuis l’entrée, dont quatre autonomes parmi les cinq dernières, la dernière autonome, deux séances et trois variantes pour « Acquis dans l’application ». Sinon afficher « En cours de consolidation ». Le filtre de dates ne recalcule pas le statut courant. Déduire les étapes ouvertes du premier objectif de chaque monde et des défis terminés selon G02.
- **Portefeuille G04–G06.** Une étoile par présentation achevée, y compris après correction ou dépôt d’une observation en attente. Une validation adulte ultérieure ne redonne pas l’étoile. Une clôture complète verse une fois autant de pièces que d’étoiles du défi. L’abandon garde les étoiles sans verser de pièces. Une acquisition crée un seul badge. Calculer le solde comme somme des coin_delta, zéro en l’absence de lignes. Pour un achat, relire le solde sous verrou, vérifier le prix côté serveur, refuser le découvert et inscrire ensemble possession et débit. Les étoiles ne sont jamais débitées.
- **Temps.** Démarrer en Zen sauf choix explicite autorisé. Un signal de présence toutes les 15 secondes en activité borne le temps compté côté serveur à 15 secondes par intervalle, hors pause et écran masqué. Après redémarrage, repartir sans compter le temps d’arrêt. Un retrait de l’autorisation passe immédiatement la séance en Zen, conserve le relevé partiel et incrémente sa révision. Le navigateur interroge la séance et synchronise à la reprise. Aucune mesure de vitesse n’influence les points.

## 4. API REST locale

### 4.1 Conventions et accès

Routes relatives à la même origine, sans préfixe supplémentaire. JSON UTF-8, corps limité à 64 Kio. Les identifiants courts illustrent les contrats. Les propriétés non prévues sont rejetées. Les exemples sont indépendants. Une ligne avec « — » n’envoie aucun corps. Les paramètres de chemin et de recherche sont explicités dans les URL. Les listes historiques acceptent limit de 1 à 100, valeur par défaut 20, et cursor opaque. nextCursor vaut null en fin de liste.

**Accès.** A = adulte identifié et associé, E = enfant sélectionné, P = avant identification. Le premier adulte est créé localement par l’opérateur lors de db:init, avec code choisi hors journal et sans code par défaut. Stocker un vérificateur salé via une fonction standard de dérivation de mot de passe, jamais le code. L’adulte sélectionne l’enfant et bascule dans son espace. Cette transition invalide les privilèges adultes et l’ancien jeton. Pour revenir, exiger une nouvelle identification. Le code simple est une protection locale limitée. Restreindre les essais, avec temporisation après cinq échecs en quinze minutes par compte et origine. Ne pas exposer ce service sur Internet.

**Transport.** Session d’accès opaque en mémoire du serveur, distincte de sessions. Cookie HttpOnly, SameSite=Strict, Secure sous HTTPS. Renouveler à chaque transition, expirer après inactivité (15 minutes adulte, 60 minutes enfant) ou redémarrage. Vérifier Host et Origin sur les mutations, exiger un jeton X-CSRF-Token de la session connectée, transmis à la connexion et renouvelé au changement d’identité. Interdire les origines tierces. Réponses privées avec Cache-Control: no-store. Ne jamais journaliser codes, cookies, jetons ou réponses libres.

**Rejeu et concurrence.** Toutes les mutations métier hors connexion, bascule d’identité et déconnexion exigent Idempotency-Key unique par intention. Même acteur, clé et empreinte de méthode, chemin et corps canonique donnent le même statut et le même JSON après contrôle des droits. Une clé réemployée différemment donne 409. Stocker seulement la réponse publique et une empreinte protégée par une clé serveur persistante hors dépôt. Conservation proposée des reçus de 24 h, avec contraintes métier toujours actives ensuite. Une révision obsolète donne 409 et impose une relecture. Le champ revision des actions de jeu vise la séance, celui des réglages ou du profil vise la ressource correspondante.

### 4.2 Profils et préférences

| Méthode et route | Accès | Entrée JSON | Succès et sortie JSON |
| --- | --- | --- | --- |
| POST /api/profiles/login | P, E | `{"adultId":"a1","code":"482951"}` | 200 `{"id":"a1","role":"parent","csrf":"t1"}` + cookie |
| POST /api/profiles/logout | A, E | — | 204, aucun corps, cookie invalidé |
| GET /api/profiles | A, E | — | 200 `{"items":[{"id":"p1","firstName":"Lina","avatar":"renard","revision":1}]}` |
| POST /api/profiles | A | `{"firstName":"Lina","avatar":"renard"}` | 201 `{"id":"p1","role":"child","firstName":"Lina","avatar":"renard","revision":1}` |
| POST /api/profiles/p1/select | A | — | 200 `{"id":"p1","role":"child","csrf":"t2"}` + nouveau cookie |
| PATCH /api/profiles/p1 | A, E | `{"avatar":"chapeau-bleu","revision":1}` | 200 `{"id":"p1","avatar":"chapeau-bleu","revision":2}` |
| GET /api/settings?profileId=p1 | A, E | — | 200 `{"profileId":"p1","font":"Lexend","fontPx":20,"lineHeight":1.6,"spacingEm":0.05,"lineGuide":false,"reducedMotion":true,"speechRate":1,"fluencyAllowed":false,"revision":1}` |
| PATCH /api/settings | A, E | `{"profileId":"p1","lineGuide":true,"revision":1}` | 200 `{"profileId":"p1","lineGuide":true,"revision":2}` |
| PATCH /api/settings | A | `{"profileId":"p1","fluencyAllowed":false,"revision":2}` | 200 `{"profileId":"p1","fluencyAllowed":false,"revision":3,"interruptedSessionId":"s1"}` |

GET profiles retourne les enfants liés pour A et seulement soi pour E. Seul A peut changer firstName. Le code présenté est fictif. Le rattachement d’un autre adulte passe par l’opérateur local. Un enfant ne peut modifier fluencyAllowed, même dans une requête combinée. Les PATCH renvoient les valeurs modifiées et la nouvelle révision. interruptedSessionId est null si aucune fluence n’est interrompue.

### 4.3 Catalogue, séances et tentatives

| Méthode et route | Accès | Entrée JSON | Succès et sortie JSON |
| --- | --- | --- | --- |
| GET /api/exercises?profileId=p1&domain=math | A, E | — | 200 `{"items":[{"skillId":"fraction.compare","story":"M07","label":"Comparer des fractions","level":1,"unlocked":true,"available":true}]}` |
| POST /api/sessions | E | `{"skillId":"fraction.compare","size":5,"mode":"zen"}` | 201 `{"id":"s1","state":"active","mode":"zen","size":5,"position":1,"itemId":"i1","revision":1}` |
| GET /api/sessions?profileId=p1&state=open | A, E | — | 200 `{"items":[{"id":"s1","state":"active","revision":1}],"nextCursor":null}` |
| GET /api/sessions/s1 | A, E | — | 200 `{"id":"s1","state":"active","size":5,"position":1,"screen":"question","itemId":"i1","mode":"zen","timing":"none","revision":1}` |
| GET /api/exercises/i1 | A, E | — | 200, objet public complet décrit en 5.2 |
| PATCH /api/sessions/s1 | E | `{"action":"pause","revision":1}` | 200 `{"id":"s1","state":"paused","mode":"zen","revision":2}` |
| PATCH /api/sessions/s1 | E | `{"action":"next","revision":3}` | 200 `{"id":"s1","state":"active","position":2,"itemId":"i2","revision":4}` |
| POST /api/attempts | E | `{"sessionId":"s1","itemId":"i1","revision":1,"answer":{"choice":"lt"}}` | 201 `{"attemptId":"u1","ordinal":1,"correct":false,"terminal":false,"screen":"hint","hint":"Compare la taille des parts.","revision":2}` |
| POST /api/attempts | E | `{"sessionId":"s1","itemId":"i1","revision":2,"answer":{"choice":"gt"}}` | 201 `{"attemptId":"u2","ordinal":2,"correct":true,"terminal":true,"result":"assisted","explanation":"Un tiers est plus grand qu’un sixième du même tout.","starsEarned":1,"revision":3}` |
| POST /api/attempts/observations | A | `{"itemId":"i9","revision":9,"rubric":{"accuracy":true,"expression":true,"punctuation":true}}` | 201 `{"itemId":"i9","result":"independent","observerId":"a1","revision":10}` |
| GET /api/attempts?sessionId=s1 | A | — | 200 `{"items":[{"itemId":"i1","version":1,"ordinal":1,"outcome":"incorrect","at":"2026-12-25T09:00:00.000Z"}],"nextCursor":null}` |

**Sémantique.** Le profil de jeu vient du cookie. Une séance ouverte bloquant une création donne 409 avec son identifiant. Un catalogue vide refuse la création sans ligne résiduelle. Les lectures ne tirent jamais un nouvel exercice. snapshot_json reste privé. GET exercises par identifiant de présentation renvoie le même énoncé à la reprise et peut inclure le retour déjà révélé, selon screen. Le serveur compare les réponses, détermine les résultats et ne fait confiance à aucun score client.

PATCH sessions accepte aussi, avec la même enveloppe action et revision, resume, heartbeat, zen, hint, target_audio, submit_observation, complete et abandon. pause et resume conservent la question. heartbeat actualise la durée et renvoie la révision en vigueur sans incrément métier. zen est irréversible pour ce défi. hint révèle l’indice, target_audio marque l’écoute de la cible avant lecture et submit_observation place la question en attente. next exige feedback ou pending et une position restante. complete exige la dernière position traitée et retourne par exemple `{"id":"s1","state":"completed","stars":5,"coinsGranted":5,"pending":0,"revision":12}`. abandon clôt sans pièces. Une présentation déposée pour observation reste identifiable après clôture. La validation adulte met à jour la révision de la séance même close.

### 4.4 Récompenses et suivi

| Méthode et route | Accès | Entrée JSON | Succès et sortie JSON |
| --- | --- | --- | --- |
| GET /api/rewards?profileId=p1 | A, E | — | 200 `{"stars":12,"coins":7,"badges":["badge-m01"],"shop":[{"id":"hat","asset":"chapeau-bleu","cost":5,"owned":false}]}` |
| POST /api/rewards | E | `{"rewardId":"hat"}` | 201 `{"rewardId":"hat","owned":true,"coins":2}` |
| GET /api/dashboard?profileId=p1&domain=math&from=2026-12-01&to=2027-01-01 | A | — | 200 `{"profileId":"p1","skills":[{"id":"fraction.compare","status":"learning","level":1,"evidence":["i1"],"reason":"more_practice","counts":{"independent":0,"assisted":1,"review":0,"pending":0}}],"sessions":[{"id":"s1","mode":"zen","activeMs":92000}],"nextCursor":null}` |

Seul un accessoire s’achète. Équiper passe par PATCH profiles. Le tableau accepte aussi skillId. Les dates civiles en Europe/Paris couvrent from inclus à to exclu. Les compteurs portent sur la période, le statut courant sur tout l’historique. Correspondances unassessed, review, acquired et learning vers les quatre libellés de G08. Les identifiants de preuve permettent à A de consulter la présentation et sa séance. Pour une séance historique, GET sessions par identifiant inclut pour A les présentations, leurs statuts, aides, versions, observations et motifs, y compris sans essai.

### 4.5 Erreurs communes

Format stable, par exemple `{"error":{"code":"STALE_REVISION","message":"La séance a changé. Recharge-la.","requestId":"r7","currentRevision":4}}`. Aucun détail SQL, trace ou corrigé privé. Pour un champ invalide, ajouter field. Une réponse pédagogique fausse mais valide reste un succès HTTP 201.

| HTTP | Cas attendus |
| --- | --- |
| 400 / 413 / 415 | JSON illisible ou clé de rejeu absente, corps trop grand, type de contenu non admis |
| 401 / 403 | Code invalide ou accès expiré, rôle insuffisant, origine refusée, jeton invalide, Fluence non autorisée |
| 404 / 405 | Ressource absente ou hors périmètre, méthode non admise avec en-tête Allow |
| 409 | Révision dépassée, clé réutilisée différemment, défi déjà ouvert, niveau fermé, variante absente, observation déjà traitée, accessoire possédé ou solde insuffisant |
| 422 | Taille hors 5–8, réglage hors bornes, réponse inexploitable ou grille incomplète. Aucun essai créé |
| 429 | Trop de tentatives de connexion, indiquer Retry-After |
| 500 / 503 | Erreur interne, stockage verrouillé après délai ou indisponible. Annuler les écritures et permettre un rejeu avec la même clé |

## 5. Contrats JSON des exercices

### 5.1 Séparation des données

Le catalogue décrit un modèle privé versionné. À chaque présentation, le serveur matérialise un exercice complet et fige dans snapshot_json son contenu public, sa solution privée, ses aides, ses références et ses règles d’évaluation. Une liste blanche construit la projection publique. Ne jamais transmettre le document privé entier, même dans un attribut HTML ou un journal. Les identifiants de choix désignent des réponses possibles sans indicateur de validité.

| Champ | Règle de validation |
| --- | --- |
| schemaVersion, version | Entiers positifs. Le schéma accepté ici est 1. Toute version inconnue est rejetée avant publication. |
| skillId, story, level | Référence au catalogue, story de la bonne matière, palier entier 1, 2 ou 3 |
| type, prompt, stimulus | Type connu, consigne française non vide et données structurées du support. Aucun HTML exécutable. |
| interaction | Mode de saisie, identifiants uniques des options, texte accessible et bornes éventuelles |
| evaluation | Privé. Nature de la comparaison, solution canonique ou grille humaine, normalisations permises, indice et explication |
| source, provenance | Origine generator ou bank, référence et version du contenu, page et statut CE1 ou révision. La graine et les paramètres internes restent côté serveur. |

### 5.2 Mathématiques dynamiques • M01 à M22

Exemple de spec_json privé associé à un enregistrement de type generator. L’identifiant désigne une fonction pure dans une liste fermée de modules JS du serveur. La base ne contient aucun code à exécuter.

```json
{
  "schemaVersion": 1,
  "generator": "fractions.compare",
  "generatorVersion": 1,
  "parameters": {
    "family": "unit",
    "denominators": [2, 3, 4, 5, 6, 8, 10],
    "sameWhole": true
  },
  "provenance": {"annex": 4, "page": 13, "scope": "CE1"}
}
```

Le générateur reçoit la version, la graine serveur, les paramètres validés, la compétence et le palier. Le même ensemble reproduit le même exercice et la même solution. La clé de variante dépend de l’énoncé normalisé et de ses données significatives, sans dépendre de l’ordre des options, de la graine seule ou du décor. Préférer une variante inédite. Après un nombre borné de tirages, signaler le manque ou proposer une révision explicitement exclue des nouvelles preuves. Aucune boucle infinie.

Réponse 200 de GET /api/exercises/i1, également conservée sous la clé public du cliché privé.

```json
{
  "schemaVersion": 1,
  "itemId": "i1",
  "sessionId": "s1",
  "exerciseId": "ex-m07-v1",
  "version": 1,
  "domain": "math",
  "skillId": "fraction.compare",
  "story": "M07",
  "level": 1,
  "type": "choice",
  "prompt": "Choisis le signe entre les deux fractions.",
  "stimulus": {
    "kind": "fractionBars",
    "left": {"numerator": 1, "denominator": 3},
    "right": {"numerator": 1, "denominator": 6},
    "sameWhole": true,
    "spoken": "Compare un tiers et un sixième."
  },
  "interaction": {
    "options": [
      {"id": "lt", "label": "<", "spoken": "plus petit que"},
      {"id": "eq", "label": "=", "spoken": "égal à"},
      {"id": "gt", "label": ">", "spoken": "plus grand que"}
    ]
  }
}
```

Partie evaluation privée de la même présentation.

```json
{
  "method": "choice",
  "expected": "gt",
  "hint": "Compare la taille des parts.",
  "explanation": "Un tiers est plus grand qu’un sixième du même tout."
}
```

**Bornes minimales de génération.** Entiers de 0 à 1 000, rangs de 1 à 100. Interdire fractions hors bornes de M06–M08, partages inégaux présentés comme corrects, inconnues non uniques et résultats négatifs. Pour les mesures, ne pas introduire d’écriture décimale hors monnaie. Pour les horloges, travailler en minutes entières, par quarts d’heure sur une même journée. Conserver les contraintes spécifiques M01 à M22 et utiliser un oracle de test indépendant du générateur. Les représentations équivalentes acceptées sont définies par l’objectif, notamment pour l’écriture des nombres et les trajets.

### 5.3 Banque française structurée • F01 à F13

Une entrée relue du fichier d’amorçage donne une ligne exercises. Les métadonnées de premier niveau sont des colonnes. Seule la valeur de spec est sérialisée dans spec_json. Un changement de correction crée une nouvelle version. Interdire la publication de deux versions actives d’une même variante.

```json
{
  "id": "ex-f02-v1",
  "skillId": "reading.pronoun",
  "variant": "lampe-01",
  "version": 1,
  "level": 1,
  "source": "bank",
  "published": true,
  "spec": {
    "schemaVersion": 1,
    "provenance": {"annex": 3, "page": 7, "scope": "CE1"},
    "type": "choice",
    "prompt": "Qui entre dans la grotte ?",
    "stimulus": {
      "kind": "passage",
      "text": "Lina prend sa lampe. Elle entre dans la grotte.",
      "targetAudio": "assisted"
    },
    "interaction": {
      "options": [
        {"id": "a", "label": "Lina"},
        {"id": "b", "label": "La lampe"}
      ]
    },
    "evaluation": {
      "method": "choice",
      "expected": "a",
      "hint": "Relis le début pour trouver de qui on parle.",
      "explanation": "Le mot « Elle » reprend le prénom Lina."
    }
  }
}
```

La projection publique reprend l’enveloppe de 5.2 avec domain fr, la story de la compétence et les seuls champs publics de spec. Stocker les textes en Unicode, comparer en NFC et retirer les espaces extérieurs quand autorisé. Ne pas neutraliser globalement accents, pluriels, apostrophes, traits d’union ou conjugaisons. Lister les variantes acceptées selon l’objectif. Un texte guidé distingue l’écoute de la consigne de celle de la cible. Pour une dictée, la synthèse locale reçoit nécessairement le texte à prononcer, qui peut donc être inspecté sur l’appareil. Le masquer dans le rendu et les libellés avant correction. Ne pas promettre de confidentialité de ce stimulus ni envoyer la grille de correction.

### 5.4 Types de réponse

Le champ answer de POST /api/attempts suit le type de la présentation. Valider les clés, la taille et la cardinalité. Une forme valide mais pédagogiquement incorrecte ouvre le retour de T02.

| Type | Exemple de réponse | Contrôle |
| --- | --- | --- |
| choice, multiChoice | `{"choice":"a"}` ou `{"choices":["a","c"]}` | Identifiants connus, sans doublons |
| integer, money, time | `{"value":406}`, `{"cents":205}`, `{"minutes":855}` | Entiers, unité imposée, conversion de la virgule dans le rendu quand nécessaire |
| text, dictation | `{"text":"école"}` | Forme attendue et variantes relues |
| fraction | `{"numerator":3,"denominator":4}` | Dénominateur autorisé, objectif de représentation ou de valeur |
| order, match | `{"order":["b","a"]}` ou `{"pairs":[["x","y"]]}` | Correspondance des éléments attendus, occurrences distinctes |
| grid, geometry | `{"moves":["forward","right","forward"]}` ou `{"selection":["shape2"]}` | Simuler le trajet ou vérifier les propriétés demandées |
| columns, steps | `{"columns":[[2,6,8],[0,4,7]],"result":315}` ou `{"steps":[18,20],"unit":"crayons"}` | Contrôler pose, étapes et résultat séparément. Un seul bilan par problème |
| observation | Pas de champ answer | Utiliser submit_observation puis la route adulte de 4.3 |

Les réponses détaillées sont traitées en mémoire. Conserver les résultats, le motif pédagogique, les états d’aide et les sous-critères nécessaires, sans journaliser la saisie brute. Les exercices composites indiquent le détail par sous-critère dans decision_json et ne comptent qu’une fois pour l’objectif principal.

## 6. Installation et lancement prévus

Sur Debian 13, utiliser un compte de service dédié avec une version maintenue de Node.js 24 et npm. L’installation initiale peut nécessiter un accès au registre npm, ou un cache préalablement alimenté. L’usage quotidien doit fonctionner sans Internet. Exécuter depuis la racine du futur dépôt applicatif.

```sh
npm install
npm run db:init
npm start
```

| Commande | Effet attendu | Condition d’échec |
| --- | --- | --- |
| npm install | Installer les dépendances verrouillées. Vérifier le chargement natif de better-sqlite3. En l’absence de binaire adapté, préparer Python 3, make et g++ pour la compilation locale. | Pilote impossible à charger ou version incompatible. Ne pas créer de base de substitution. |
| npm run db:init | Appeler server/scripts/db-init.js. Créer data/ avec permissions réservées au compte, ouvrir le fichier, vérifier les capacités SQLite, appliquer les migrations puis initialiser le catalogue. Au premier lancement interactif, demander l’identité et le code du premier adulte, sans les afficher dans les journaux. | Retour non nul et diagnostic exploitable si écriture impossible, migration modifiée, catalogue invalide ou première configuration incomplète. |
| npm start | Appeler server/main.js, vérifier schéma, réglages et catalogue, puis afficher l’adresse locale http://127.0.0.1:3000. | Arrêt explicite si base absente, schéma en retard, origine non autorisée ou port indisponible. Aucune réinitialisation implicite. |

**Réexécution.** Sur base vide, exécuter le SQL initial et enregistrer son empreinte dans schema_migrations avant validation. Sur base existante, contrôler les empreintes des migrations déjà appliquées puis exécuter les suivantes dans l’ordre numérique, chacune dans une transaction. Amorcer domaines, compétences, exercices et récompenses dans cet ordre. Valider toutes les références et les versions avant validation du lot. Un second db:init ne recrée ni adulte, ni exercice, ni historique et ne réinitialise aucun solde. Une nouvelle version de contenu conserve les anciennes lignes. Une initialisation interrompue doit pouvoir reprendre.

**Exploitation.** Réserver les droits d’accès du répertoire au compte du service et aux outils de sauvegarde autorisés. Sauvegarder avec l’API de sauvegarde SQLite sur une destination privée distincte, avant migration et selon la périodicité à valider. Ne pas copier le seul fichier principal à chaud en mode WAL. Sauvegarder séparément les ressources et secrets nécessaires au redémarrage. Restaurer sur copie isolée, vérifier integrity_check et foreign_key_check, puis comparer les bilans et soldes avant toute remise en service. Sur arrêt demandé, ne plus accepter de requêtes, terminer ou annuler la transaction courante et fermer la connexion. La durée de conservation des données enfant et des sauvegardes reste à arbitrer. Aucune purge automatique de l’historique.

## 7. Plan de tests avec node --test

```sh
node --test
node --test tests/unit/*.test.js
node --test tests/generators/*.test.js
node --test tests/sqlite/*.test.js
node --test tests/api/*.test.js tests/contracts/*.test.js
```

Utiliser node:test et node:assert/strict. Les unités métier sont testées sans réseau. Les tests d’intégration de l’API démarrent un serveur sur 127.0.0.1 et un port libre, avec un dossier temporaire unique et des données fictives. Employer le véritable pilote et un fichier distinct par suite pour les tests WAL, verrouillage et redémarrage. Injecter horloge et graines, fermer toutes les ressources en fin de cas. Refuser tout chemin de test résolu vers data/school-ce1.sqlite.

| Suite | Scénarios minimaux | Preuve attendue |
| --- | --- | --- |
| Unités • T02, G03, G08 | Premier essai, indice, deuxième erreur, observation tardive, répétition, cinq preuves sur une ou deux séances | Résultat et statut attendus, aucune pollution entre profils, fenêtre remise à zéro lors du changement de palier |
| Générateurs • M01–M22 | Rejouer une graine, tester les bornes et 1 000 graines déterministes par générateur et palier disponible. Inclure 1 000, rang 100, zéro, comparaison 1/3 et 1/6, monnaie et durées | Résultat vérifié indépendamment, variante stable, aucune division invalide, solution non ambiguë, temps de génération borné |
| Banque • F01–F13 | Mot accentué, homophone contextualisé, reprise pronominale, audio de la cible, négation et exclamation, conjugaison par temps et personne | Schéma et provenance valides, variantes admises, aucune correction privée dans la projection |
| SQLite • T03, G01–G09 | Base vierge, deuxième initialisation, clé étrangère orpheline, niveau 4, troisième essai, défi concurrent, attribution en double | Rejet des violations et conservation exacte des résultats, anciennes versions et soldes |
| Transactions • T02-d, G04–G06 | Simuler une panne après l’essai avant le gain, rejouer la même requête, lancer deux achats simultanés avec fonds pour un seul | Annulation complète, un seul débit, solde jamais négatif et même reçu pour la même intention |
| API • G01, G07, G10 | Propriétaire, adulte non associé, cookie expiré, code invalide, CSRF absent, retrait de Fluence pendant un défi | Statuts 401, 403, 404 ou 429 selon contrat, aucun changement non autorisé, retour en Zen conservant les réponses |
| API • T01–T03, G02, G09 | Tester chaque méthode de 4.2 à 4.4, formats invalides, catalogue vide, révision obsolète, rechargement et reprise | Statut, en-têtes et JSON conformes, même question à la reprise, aucun fichier privé servi |
| Restauration | Sauvegarder pendant une séance suspendue puis rouvrir dans un autre dossier | Intégrité correcte, zéro référence orpheline, reprise au même écran avec le même solde |
| Recette manuelle • C01–C04 | Clavier, tactile, zoom, contraste, police de secours, voix locale absente, dictée, arrêt de lecture, pause et Zen | Parcours compréhensible en français, sans score indu et sans appel externe |

**Critère de livraison future.** Relier chaque test à une story et à ses scénarios Given/When/Then. Les tests automatisés doivent réussir, les contrôles manuels être consignés et les écarts explicités. L’exécution du DDL seul ne valide ni le pilote sur Debian 13, ni les routes, ni l’accessibilité.

## 8. Références techniques

- [Serveur HTTP natif de Node.js 24](https://nodejs.org/docs/latest-v24.x/api/http.html)
- [Exécuteur de tests de Node.js 24](https://nodejs.org/docs/latest-v24.x/api/test.html)
- [Pilote better-sqlite3](https://github.com/WiseLibs/better-sqlite3) et [diagnostic de compilation](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/troubleshooting.md)
- [Clés étrangères SQLite](https://www.sqlite.org/foreignkeys.html) et [sauvegarde en ligne](https://www.sqlite.org/backup.html)

### Lot A · Report vocal T01-c, F04 et G02

`GET /api/exercises` accepte le paramètre facultatif `noLocalVoice=true` ou `false`. `POST /api/sessions` accepte le champ JSON booléen du même nom. Par défaut, la valeur est fausse. Le navigateur constate l’absence de voix locale et signale cette capacité pour la requête en cours. Aucun réglage permanent du profil ne change.

Le serveur recalcule les droits à chaque démarrage. Si F04 est ouverte en français, le signal autorise également la première mission disponible après F04. Il ne valide aucun résultat et ne permet pas de choisir arbitrairement une étape verrouillée. La séance ouverte reste unique. Les présentations déjà créées restent figées lors du passage des générateurs M01, M06 et M07 en version 2.
