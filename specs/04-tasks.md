# 04 · Plan de développement et de recette de school-ce1

**Version 0.3 • 25 décembre 2026 • Itérations 1 à 5 livrées • Recette sur banc**

Ce plan remplace le découpage provisoire 0.2. Il s’appuie sur les copies 0.3 de [la constitution](01-constitution.md), des [spécifications fonctionnelles](02-functional-spec.md) et de [l’architecture](03-architecture-spec.md). Ces trois fichiers ont été relus sur main à la révision d9b8874. Ne pas traiter une proposition de seuil ou de barème comme une exigence scolaire.

## Livraisons

| Itération | Démonstration attendue | Tâches | Fin de recette |
| --- | --- | ---: | --- |
| 1 · Socle | Créer un profil, régler l’affichage et la voix, retrouver les réglages après redémarrage | 14 | I1-14 |
| 2 · Moteur | Jouer un défi court, le reprendre et recevoir une seule fois les gains prévus | 15 | I2-15 |
| 3 · Mathématiques | Jouer les 22 activités et retrouver une question générée à l’identique | 23 | I3-23 |
| 4 · Français | Lire, écouter, écrire et obtenir une correction adaptée aux 13 activités | 15 | I4-15 |
| 5 · Expérience complète | Explorer les deux mondes, personnaliser le compagnon et consulter le suivi adulte | 13 | I5-13 |

## Lecture du plan

- Sur **80 tâches**, 80 sont réalisées. Les cinq itérations ont été autorisées. C06 impose de disposer de la référence fonctionnelle avant de coder. Vérifier la concordance des trois documents 0.3 sur la branche de travail. En cas de manque, rétablir la documentation concernée avant le développement.
- Les chemins partent de la racine. **+** indique les fichiers à créer, **Δ** ceux à modifier. Chaque symbole vaut jusqu’au suivant. Les accolades développent un chemin par nom. Le premier intervenant crée le fichier partagé, les suivants le complètent. La base et ses fichiers temporaires sont produits à l’exécution et restent hors Git.
- Les dépendances sont cumulatives. Un numéro court reprend l’itération de la ligne, par exemple 03 dans I2-04 signifie I2-03. Les références entre itérations sont écrites en entier. Pour les fichiers partagés, intégrer les changements dans l’ordre du tableau. La clôture de chaque itération conditionne l’ouverture de la suivante.
- Une référence fonctionnelle dans une ligne lie le travail à la story 0.3. Les références C01 à C06 restent applicables à toutes les tâches. Le tableau final affecte les 99 scénarios à leurs tâches de recette de référence. Une tâche intermédiaire ne clôt pas à elle seule une story transversale.
- Pour chaque tâche, exécuter le contrôle indiqué et les tests touchés. À chaque fin d’itération, lancer `node --test` sur toutes les suites disponibles, avec fichiers SQLite temporaires, horloge contrôlée et profils fictifs. Conserver l’ID, la révision, le contexte, le résultat observé et la preuve. Un échec ou une absence de preuve laisse le contrôle ouvert. Les critères ci-dessous sont des résultats attendus.
- L’architecture §3 fixe le schéma, §4 les contrats HTTP, §5 les données pédagogiques, §6 l’installation et §7 les suites. Les choix chiffrés de progression, de gains et d’accès reprennent la proposition fonctionnelle 0.3, sous réserve de validation.

## Itération 1 · Socle local, profils et accessibilité

Livrer une interface française utilisable depuis le navigateur, sur le serveur Debian 13. Le seed minimal réserve les deux domaines. Une banque vide ne doit provoquer ni échec pédagogique ni séance vide.

### Suivi de livraison

- [x] I1-01 · Initialiser le projet ES Modules
- [x] I1-02 · Encadrer le schéma SQLite
- [x] I1-03 · Amorcer la base locale
- [x] I1-04 · Servir la racine publique
- [x] I1-05 · Initialiser l’identité adulte
- [x] I1-06 · Protéger les accès
- [x] I1-07 · Garantir le rejeu des mutations
- [x] I1-08 · Gérer les profils enfants
- [x] I1-09 · Exposer les réglages
- [x] I1-10 · Construire le cadre de navigation
- [x] I1-11 · Installer la typographie et les contrastes
- [x] I1-12 · Brancher le panneau Dys et TDAH
- [x] I1-13 · Intégrer la voix française
- [x] I1-14 · Recetter le socle

[Recette I1 et limites des contrôles](../tests/manual/accessibility.md) · 15 tests automatisés réussis. Parcours clavier et tactile émulé sous Chromium. Commandes audio testées avec voix simulée et en absence de voix. Son réel et tactile physique à confirmer sur l’appareil cible.

### Détail des tâches

| ID | Travail et références | Fichiers créés ou modifiés | Dépendances | Critère de validation |
| --- | --- | --- | --- | --- |
| I1-01 | **Initialiser le projet ES Modules** · C05 T01 | **+** `package.json` `package-lock.json` `.gitignore` `.env.example` `server/config.js` | — | Sous Node 24, npm install charge better-sqlite3. Les scripts db:init, start et test sont déclarés. Aucun framework ni fichier privé suivi. |
| I1-02 | **Encadrer le schéma SQLite** · C05 G01 T03 | **+** `db/migrations/001_initial.sql` `server/storage/{connection,transaction,migrate}.js` `tests/helpers/database.js` `tests/sqlite/{schema,migrations}.test.js` | 01 | Sur disque temporaire, 13 tables, 20 index explicites, WAL actif et foreign_key_check vide. Une migration altérée est refusée, une migration interrompue est annulée. |
| I1-03 | **Amorcer la base locale** · T03 G04 | **+** `server/scripts/db-init.js` `server/storage/seed.js` `db/seed/{domains,skills,rewards}.json` `tests/sqlite/seed.test.js` | 02 | Deux exécutions créent une seule base data/school-ce1.sqlite, 2 mondes, au moins 1 objectif par monde, 1 étoile et 1 monnaie de jeu sans doublons. Aucun profil enfant préchargé. |
| I1-04 | **Servir la racine publique** · C05 T01 | **+** `server/{main,app}.js` `server/http/{router,static,json,errors}.js` `tests/helpers/server.js` `tests/api/static.test.js` `public/index.html` | 03 | npm start après initialisation sert / en 200 sur 127.0.0.1:3000. Les chemins data, db, .env et les sorties de public restent inaccessibles. Une route API absente renvoie 404 JSON. |
| I1-05 | **Initialiser l’identité adulte** · G07 | **+** `server/scripts/create-adult.js` `server/services/identity.js` `server/storage/repositories/profiles.js` `tests/helpers/fixtures.js` **Δ** `server/scripts/db-init.js` | 03 | La première initialisation demande un code sans valeur par défaut. La seconde conserve le même adulte. Aucun code lisible en base, dans les réponses ou les journaux. |
| I1-06 | **Protéger les accès** · G07 | **+** `server/http/{auth,csrf}.js` `server/http/routes/profiles.js` `tests/api/profiles.test.js` **Δ** `server/app.js` | 04 05 | Connexion valide 200, déconnexion 204, ancien cookie 401, origine interdite 403. Après 5 échecs en 15 minutes, la tentative suivante renvoie 429. |
| I1-07 | **Garantir le rejeu des mutations** · T02 G01 | **+** `server/storage/repositories/receipts.js` `tests/sqlite/transactions.test.js` **Δ** `server/storage/transaction.js` | 06 | Même acteur, corps et clé donnent le même statut et le même JSON pour une seule écriture. Corps différent avec la même clé donne 409. Une erreur annule mutation et reçu. |
| I1-08 | **Gérer les profils enfants** · G01 G07 | **Δ** `server/http/routes/profiles.js` `server/services/identity.js` `server/storage/repositories/profiles.js` `tests/api/profiles.test.js` | 07 | Créer deux homonymes avec deux identifiants. GET liste uniquement les profils associés. La sélection invalide les privilèges adultes. Un profil étranger retourne 404. |
| I1-09 | **Exposer les réglages** · G01 G10 | **+** `server/http/routes/settings.js` `server/services/preferences.js` `server/storage/repositories/settings.js` `tests/api/settings.test.js` `tests/unit/settings.test.js` **Δ** `server/app.js` `server/services/identity.js` | 08 | Un profil reçoit ses valeurs par défaut. GET puis PATCH conservent les modifications après redémarrage. 17 px donne 422, révision périmée 409, modification enfant de fluencyAllowed 403. |
| I1-10 | **Construire le cadre de navigation** · T01 G01 G07 | **+** `public/js/{main,api,state,navigation}.js` `public/js/views/profiles.js` `public/js/accessibility/focus.js` `public/css/{tokens,base,components,views}.css` **Δ** `public/index.html` | 09 | Un adulte crée et sélectionne un enfant au clavier puis revient à l’écran verrouillé. Aucun libellé visible ou accessible hors français. |
| I1-11 | **Installer la typographie et les contrastes** · C02 T01 | **+** `public/css/accessibility.css` `public/assets/fonts/{Lexend,Atkinson}.woff2` `public/assets/fonts/LICENCES.txt` **Δ** `public/index.html` `public/css/tokens.css` | 10 | En police principale puis de secours, corps ≥ 18 px, interligne ≥ 1,5, espacement positif, contraste ≥ 4,5 pour 1 et aucun noir pur sur blanc pur. Zéro téléchargement externe. |
| I1-12 | **Brancher le panneau Dys et TDAH** · T01 G01 | **+** `public/js/views/settings.js` `public/js/accessibility/reading-guide.js` **Δ** `public/js/{main,state}.js` `public/css/accessibility.css` | 11 | Police, taille, interligne, espacement, suivi de ligne, mouvements réduits et débit vocal survivent au rechargement pour le seul profil actif. Zen est le choix initial. |
| I1-13 | **Intégrer la voix française** · T01 C02 | **+** `public/js/accessibility/speech.js` `public/js/components/controls.js` **Δ** `public/js/views/{profiles,settings}.js` | 12 | Avec Web Speech API fr-FR, lire, arrêter et relancer sans superposition ni activation du bouton. Sans voix locale, prévenir en français, préserver le texte et ne rien envoyer au réseau. |
| I1-14 | **Recetter le socle** · C01 C02 C05 T01 G01 G07 | **+** `tests/manual/accessibility.md` **Δ** `tests/api/{profiles,settings,static}.test.js` | 13 | Depuis une installation vierge, exécuter les 3 commandes de lancement puis node --test sans échec. Valider création, réglage, fermeture, redémarrage et isolation des deux profils sur clavier et tactile. |

## Itération 2 · Moteur générique et récompenses

Prévoir des activités pilotes M03, M09 et F02 pour exercer le parcours avant les lots disciplinaires. Utiliser une liste simple des activités disponibles jusqu’à la carte de l’itération 5. Les sous-étapes et les réessais gardent le même rang.

### Suivi de livraison

- [x] I2-01 · Valider et figer les exercices
- [x] I2-02 · Fournir un défi de référence
- [x] I2-03 · Ouvrir et relire une séance
- [x] I2-04 · Gérer les transitions et la reprise
- [x] I2-05 · Construire le QCM visuel
- [x] I2-06 · Construire le clic-pour-placer
- [x] I2-07 · Construire la saisie guidée
- [x] I2-08 · Afficher progression et commandes
- [x] I2-09 · Corriger et persister les essais
- [x] I2-10 · Rendre le retour immédiat
- [x] I2-11 · Adapter les paliers
- [x] I2-12 · Attribuer les étoiles et les pièces
- [x] I2-13 · Débloquer les badges
- [x] I2-14 · Gérer la Fluence volontaire
- [x] I2-15 · Recetter le défi de bout en bout

[Recette I2 et limites des contrôles](../tests/manual/accessibility.md) · 37 tests cumulés réussis. Parcours des trois pilotes, reprise après coupure et redémarrage, navigation clavier et tactile émulé. Voix française réelle et dispositif tactile physique à qualifier. L’intégration du moteur a également nécessité le raccordement des routes HTTP, de l’accueil enfant, du module vocal et de la suite de vérification du catalogue.

### Détail des tâches

| ID | Travail et références | Fichiers créés ou modifiés | Dépendances | Critère de validation |
| --- | --- | --- | --- | --- |
| I2-01 | **Valider et figer les exercices** · T03 | **+** `server/pedagogy/contracts.js` `server/services/catalog.js` `server/storage/repositories/catalog.js` `tests/contracts/{exercise,redaction}.test.js` | I1-14 | Refuser un contenu sans page, solution ou grille. Une nouvelle version conserve l’ancienne présentation. La projection publique ne contient ni solution ni graine. |
| I2-02 | **Fournir un défi de référence** · T03 M03 M09 F02 | **+** `server/pedagogy/math/{registry,random,numbers,calculation}.js` `server/pedagogy/french/bank.js` `db/seed/math/generators.json` `db/seed/french/reading.json` **Δ** `server/storage/seed.js` `db/seed/skills.json` `tests/helpers/fixtures.js` | 01 | Les pilotes de comparaison, égalité à trou et lecture proposent au moins 5 variantes relues chacun et permettent de jouer un défi sans données fictives de test en production. Les cas de test couvrent les 3 interactions. Aucun générateur arbitraire chargé depuis la base. |
| I2-03 | **Ouvrir et relire une séance** · G02 T03 | **+** `server/http/routes/{exercises,sessions}.js` `server/services/play.js` `server/storage/repositories/sessions.js` `tests/api/{exercises,sessions}.test.js` **Δ** `server/app.js` | 02 | Catalogue et présentation en GET. POST crée 5 ou 8 positions prévues et une seule question initiale. 4 ou 9 donnent 422. Un second défi actif donne 409. Deux lectures retournent la même question. |
| I2-04 | **Gérer les transitions et la reprise** · T01 G09 G10 | **Δ** `server/{http/routes/sessions,services/play,storage/repositories/sessions}.js` `tests/api/sessions.test.js` | 03 | Tester pause, reprise, indice, audio cible, progression, abandon et clôture. L’écran et le rang survivent au redémarrage. Une action après clôture est refusée. |
| I2-05 | **Construire le QCM visuel** · T01 F02 | **+** `public/js/views/challenge.js` `public/js/renderers/choice.js` **Δ** `public/js/{navigation,api}.js` `public/css/components.css` | 03 | Choisir une option illustrée puis une réponse multiple au clavier et au toucher. Un lecteur peut identifier les choix sans la couleur. Aucun verdict avant validation. |
| I2-06 | **Construire le clic-pour-placer** · T01 M03 | **+** `public/js/renderers/sorting.js` **Δ** `public/js/views/challenge.js` `public/css/components.css` | 05 | Sélectionner un élément puis sa destination, annuler et recommencer sans glissement. Deux valeurs identiques restent deux éléments distincts. |
| I2-07 | **Construire la saisie guidée** · T02 M09 | **+** `public/js/renderers/input.js` **Δ** `public/js/views/challenge.js` | 05 | Saisir, corriger et valider un nombre ou du texte accentué. Une valeur vide ne crée aucun essai. Le focus revient au champ en cas de format invalide. |
| I2-08 | **Afficher progression et commandes** · T01 C03 | **+** `public/js/components/progress.js` **Δ** `public/js/views/challenge.js` `public/css/views.css` | 04 06 07 | Une seule question à l’écran. Après une erreur au rang 3 sur 6, le rang reste 3. Après 5 minutes en Zen, aucune clôture ni perte de points. |
| I2-09 | **Corriger et persister les essais** · T02 | **+** `server/pedagogy/{grading,feedback}.js` `server/services/assessment.js` `server/http/routes/attempts.js` `server/storage/repositories/attempts.js` `tests/unit/grading.test.js` `tests/api/attempts.test.js` **Δ** `server/app.js` | 04 | POST invalide donne 422 sans ligne. Une erreur puis une réussite donnent 2 tentatives et 1 résultat aidé. Deux erreurs produisent un seul résultat à revoir. Troisième essai refusé. |
| I2-10 | **Rendre le retour immédiat** · T02 C01 | **+** `public/js/components/feedback.js` `public/js/views/summary.js` **Δ** `public/js/views/challenge.js` | 08 09 | Tester réussite autonome, indice, réussite aidée et correction finale. Une coupure puis un rejeu ne font ni avancer deux fois ni perdre la réponse en cours. |
| I2-11 | **Adapter les paliers** · G03 G08 | **+** `server/pedagogy/adaptation.js` `server/services/progress.js` `tests/unit/adaptation.test.js` **Δ** `server/services/{play,assessment}.js` | 09 | Trois variantes autonomes font monter, deux résultats à revoir font redescendre, sans sortir de 1 à 3. Les répétitions ne gonflent pas le bilan. Les 4 statuts de G08 sont reproduits par des cas fixes. |
| I2-12 | **Attribuer les étoiles et les pièces** · G04 T02 | **+** `server/services/rewards.js` `server/storage/repositories/rewards.js` `tests/unit/rewards.test.js` **Δ** `server/services/{play,assessment}.js` `tests/sqlite/transactions.test.js` | 09 | Un défi terminé de 5 questions donne 5 étoiles et 5 pièces, même en cas de double clôture. L’abandon conserve les étoiles et verse 0 pièce. Une panne simulée avant le gain annule toute la transaction. |
| I2-13 | **Débloquer les badges** · G05 G08 | **+** `server/http/routes/rewards.js` `tests/api/rewards.test.js` **Δ** `db/seed/rewards.json` `server/{app,services/rewards}.js` `public/js/views/summary.js` | 11 12 | La première acquisition donne un seul badge daté visible via GET et dans le bilan. Perdre puis retrouver le statut ne génère pas de doublon. |
| I2-14 | **Gérer la Fluence volontaire** · G10 C03 | **Δ** `server/services/{preferences,play}.js` `public/js/views/{challenge,settings}.js` `tests/api/{settings,sessions}.test.js` | 08 09 | Interdiction adulte effective, puis autorisation sans activation automatique. Un retour en Zen conserve les réponses et le temps partiel. Une pause n’ajoute aucune seconde active avec horloge simulée. |
| I2-15 | **Recetter le défi de bout en bout** · T01 T02 T03 G03 G04 G05 G10 | **Δ** `tests/manual/accessibility.md` `tests/api/{sessions,attempts,rewards}.test.js` | 10 13 14 | Jouer les 3 interactions, reprendre après coupure et terminer des défis de 5 et 8 questions. Vérifier en base l’unicité des résultats et des gains. Tous les tests cumulés passent. |

## Itération 3 · Mini-jeux de mathématiques CE1

- [x] I3-01 · Dénombrer par échanges
- [x] I3-02 · Lire et écrire les entiers
- [x] I3-03 · Comparer et ranger
- [x] I3-04 · Graduer une demi-droite
- [x] I3-05 · Identifier les rangs
- [x] I3-06 · Associer fraction et dessin
- [x] I3-07 · Comparer les fractions
- [x] I3-08 · Calculer sur les parts
- [x] I3-09 · Compléter les tables
- [x] I3-10 · Automatiser doubles et moitiés
- [x] I3-11 · Déplacer dizaines et centaines
- [x] I3-12 · Calculer par compensation
- [x] I3-13 · Poser en colonnes
- [x] I3-14 · Construire des groupes égaux
- [x] I3-15 · Résoudre les problèmes additifs
- [x] I3-16 · Modéliser lots et problèmes mixtes
- [x] I3-17 · Comparer longueurs et masses
- [x] I3-18 · Composer et rendre la monnaie
- [x] I3-19 · Lire l’heure et mesurer une durée
- [x] I3-20 · Reconnaître figures et solides
- [x] I3-21 · Programmer le trajet du robot
- [x] I3-22 · Lire tableaux et diagrammes
- [x] I3-23 · Recetter les 22 jeux de mathématiques

La [recette I3](../tests/manual/accessibility.md) distingue les contrôles automatisés et les vérifications sur appareil. Les deux pilotes M03 et M09 passent en version 2. Relancer `npm run db:init` après sauvegarde, serveur arrêté, pour charger le catalogue sans effacer les séances.

Pour chaque tâche M, enregistrer le générateur et les objectifs, brancher le rendu et tester les bornes, la correction et les indices. Les variantes utilisent une graine côté serveur. Les pilotes de l’itération 2 sont étendus. Les fichiers de tests portent les identifiants des scénarios.

| ID | Travail et références | Fichiers créés ou modifiés | Dépendances | Critère de validation |
| --- | --- | --- | --- | --- |
| I3-01 | **Dénombrer par échanges** · M01 | **+** `tests/generators/numbers.test.js` `public/js/renderers/diagram.js` **Δ** `server/pedagogy/math/numbers.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 | 334 est obtenu avec 2 centaines, 13 dizaines et 4 unités. Accepter 1 000, exclure 1 001. |
| I3-02 | **Lire et écrire les entiers** · M02 | **Δ** `server/pedagogy/math/numbers.js` `tests/generators/numbers.test.js` `public/js/renderers/input.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 01 | 406 et 280 passent dans les deux sens. Les deux orthographes valides de 280 sont admises. |
| I3-03 | **Comparer et ranger** · M03 | **Δ** `server/pedagogy/math/numbers.js` `tests/generators/numbers.test.js` `public/js/renderers/sorting.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 02 | Vérifier les 3 signes et les 2 sens de tri, avec doublons et centaines voisines. |
| I3-04 | **Graduer une demi-droite** · M04 | **Δ** `server/pedagogy/math/numbers.js` `tests/generators/numbers.test.js` `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 03 01 | Sur 200–250 par 10, la troisième graduation après 200 vaut 230. Tester aussi un pas différent. |
| I3-05 | **Identifier les rangs** · M05 | **Δ** `server/pedagogy/math/numbers.js` `tests/generators/numbers.test.js` `public/js/renderers/sorting.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 04 03 | Tester 1er et 100e dans les deux orientations. Au rang 100, compter 99 prédécesseurs. |
| I3-06 | **Associer fraction et dessin** · M06 | **+** `server/pedagogy/math/fractions.js` `tests/generators/fractions.test.js` **Δ** `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 04 | Tester les 7 dénominateurs admis et le tout 4/4. Rejeter les parts inégales et toute fraction supérieure à 1. |
| I3-07 | **Comparer les fractions** · M07 | **Δ** `server/pedagogy/math/fractions.js` `tests/generators/fractions.test.js` `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 06 | Valider 2/5 < 4/5 et 1/3 > 1/6. Écarter la comparaison non prévue 2/3 contre 3/5. |
| I3-08 | **Calculer sur les parts** · M08 | **Δ** `server/pedagogy/math/fractions.js` `tests/generators/fractions.test.js` `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 07 | Valider 2/8 + 3/8 et 4/5 − 3/5. Refuser les dénominateurs différents et les résultats hors bornes. |
| I3-09 | **Compléter les tables** · M09 | **+** `tests/generators/calculation.test.js` **Δ** `server/pedagogy/math/calculation.js` `public/js/renderers/input.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 02 | Tester somme, produit et terme manquant dans les deux sens. Aucun trou à plusieurs solutions, notamment 0 × □ = 0. |
| I3-10 | **Automatiser doubles et moitiés** · M10 | **Δ** `server/pedagogy/math/calculation.js` `tests/generators/calculation.test.js` `public/js/renderers/input.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 09 | Vérifier chaque valeur listée par M10 et les 4 multiples de 25. Double de 35 = 70, moitié de 1 000 = 500. |
| I3-11 | **Déplacer dizaines et centaines** · M11 | **Δ** `server/pedagogy/math/calculation.js` `tests/generators/calculation.test.js` `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 10 08 | Vérifier les quatre opérations de déplacement de M11 et 72 × 10 = 720. Aucun résultat supérieur à 1 000. |
| I3-12 | **Calculer par compensation** · M12 | **Δ** `server/pedagogy/math/calculation.js` `tests/generators/calculation.test.js` `public/js/renderers/input.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 11 10 | Depuis 46, obtenir respectivement 55, 65, 75 et 37 pour +9, +19, +29 et −9. |
| I3-13 | **Poser en colonnes** · M13 | **Δ** `server/pedagogy/math/calculation.js` `tests/generators/calculation.test.js` `public/js/renderers/input.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` `server/pedagogy/grading.js` `tests/unit/grading.test.js` | I2-15 12 | Valider 268 + 47 = 315 et 432 − 158 = 274. Un alignement incorrect reste signalé malgré le bon total. |
| I3-14 | **Construire des groupes égaux** · M14 | **Δ** `server/pedagogy/math/calculation.js` `tests/generators/calculation.test.js` `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 13 11 | Le pivotement de 3 rangées de 4 conserve 12 objets et affiche les deux produits équivalents. |
| I3-15 | **Résoudre les problèmes additifs** · M15 | **+** `server/pedagogy/math/problems.js` `tests/generators/problems.test.js` **Δ** `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` `server/pedagogy/grading.js` `tests/unit/grading.test.js` | I2-15 14 | Retrouver 11 perles et 15 cartes dans les cas de M15. Une histoire en 2 étapes produit 1 bilan. |
| I3-16 | **Modéliser lots et problèmes mixtes** · M16 | **Δ** `server/pedagogy/math/problems.js` `tests/generators/problems.test.js` `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` `server/pedagogy/grading.js` `tests/unit/grading.test.js` | I2-15 15 | Distinguer 6 billes par sachet de 4 sachets. Valider 3 × 6 + 2 = 20 avec indice et marquer la réussite aidée. |
| I3-17 | **Comparer longueurs et masses** · M17 | **+** `server/pedagogy/math/measures.js` `tests/generators/measures.test.js` **Δ** `public/js/renderers/input.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 13 | 1 m 25 cm = 125 cm, 1 km = 1 000 m et 950 g < 1 kg. Aucun décimal dans ces unités. |
| I3-18 | **Composer et rendre la monnaie** · M18 | **Δ** `server/pedagogy/math/measures.js` `tests/generators/measures.test.js` `public/js/renderers/sorting.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 17 05 | Distinguer 2,05 € et 2,50 €. Pour 3,70 € payés 5 €, accepter toute combinaison disponible de 130 centimes sans modifier le portefeuille. |
| I3-19 | **Lire l’heure et mesurer une durée** · M19 | **+** `public/js/renderers/clock.js` **Δ** `server/pedagogy/math/measures.js` `tests/generators/measures.test.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 18 | Tester heures entières, quarts, demies et trois quarts. Distinguer 2 h 15 de 14 h 15. De 9 h 45 à 11 h 30, obtenir 105 minutes. |
| I3-20 | **Reconnaître figures et solides** · M20 | **+** `server/pedagogy/math/geometry.js` `tests/generators/geometry.test.js` **Δ** `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 16 | Tester les 5 figures planes demandées en orientations variées et les 3 solides. Distinguer cercle et boule. |
| I3-21 | **Programmer le trajet du robot** · M21 | **+** `public/js/renderers/grid.js` **Δ** `server/pedagogy/math/geometry.js` `tests/generators/geometry.test.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 20 | Le parcours de M21 mène de B3 à C2. Une rotation conserve la case. Une sortie impossible ne déplace pas le robot. |
| I3-22 | **Lire tableaux et diagrammes** · M22 | **+** `server/pedagogy/math/data.js` `tests/generators/data.test.js` **Δ** `public/js/renderers/diagram.js` `db/seed/math/generators.json` `server/pedagogy/math/registry.js` `db/seed/skills.json` `public/js/views/challenge.js` | I2-15 20 | Identifier les 7 chats à l’intersection attendue et 8 votes après 4 intervalles de 2. Lecture possible sans couleur. |
| I3-23 | **Recetter les 22 jeux de mathématiques** · T03 M01 M22 | **Δ** `tests/generators/{numbers,fractions,calculation,problems,measures,geometry,data}.test.js` `tests/manual/accessibility.md` | 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 | Réussir les 39 scénarios M et 1 000 graines par générateur et palier disponible avec oracle indépendant. Une graine rejouée reproduit la même question. Aucune solution privée exposée. |

## Itération 4 · Mini-jeux de français CE1

- [x] I4-01 · Valider la banque et les observations
- [x] I4-02 · Décoder et repérer le silence
- [x] I4-03 · Comprendre et justifier
- [x] I4-04 · Guider et observer la lecture
- [x] I4-05 · Dicter des mots fréquents
- [x] I4-06 · Distinguer c, g, s
- [x] I4-07 · Réinvestir les graphies nasales et finales
- [x] I4-08 · Identifier les groupes de la phrase
- [x] I4-09 · Distinguer types et formes
- [x] I4-10 · Classer les mots
- [x] I4-11 · Accorder les mots liés
- [x] I4-12 · Conjuguer aux quatre temps
- [x] I4-13 · Reconnaître familles et affixes
- [x] I4-14 · Classer les relations de sens
- [x] I4-15 · Recetter les 13 jeux de français

La [recette I4](../tests/manual/accessibility.md) couvre F01 à F13, dont les 28 scénarios, les 29 objectifs et la validation adulte de la lecture. Le catalogue français comprend 696 entrées actives, les 24 entrées du pilote incluses. Après sauvegarde, serveur arrêté, exécuter `npm run db:init` pour charger la banque.

Pour chaque tâche F, alimenter la banque SQLite via le seed versionné, renseigner la source, l’indice, les réponses admises ou la grille et vérifier le rendu. L’oral observé peut être validé depuis l’espace adulte du profil avant la livraison du tableau de bord.

| ID | Travail et références | Fichiers créés ou modifiés | Dépendances | Critère de validation |
| --- | --- | --- | --- | --- |
| I4-01 | **Valider la banque et les observations** · T03 F03 G09 | **+** `server/pedagogy/french/{normalization,observation}.js` `tests/contracts/bank.test.js` **Δ** `server/pedagogy/french/bank.js` `server/http/routes/attempts.js` `server/services/assessment.js` `tests/api/attempts.test.js` | I3-23 | Refuser un item sans provenance, accepter la normalisation NFC, conserver les accents ciblés et interdire une observation doublée ou hors périmètre. |
| I4-02 | **Décoder et repérer le silence** · F01 | **+** `public/js/renderers/reading.js` **Δ** `db/seed/french/reading.json` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 | Reconnaître « eau » comme unité dans château et la terminaison muette de jouent. Ne pas attribuer une preuve de débit oral. |
| I4-03 | **Comprendre et justifier** · F02 | **Δ** `db/seed/french/reading.json` `public/js/renderers/reading.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 02 | Les 4 cas de F02 passent sur récit, information et consigne. Reprise pronominale et inférence restent deux preuves distinctes. |
| I4-04 | **Guider et observer la lecture** · F03 | **Δ** `db/seed/french/reading.json` `public/js/renderers/reading.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` `public/js/accessibility/{speech,reading-guide}.js` `public/js/views/profiles.js` `tests/api/attempts.test.js` | 01 03 | L’écoute de la consigne est neutre. Celle de la cible exclut le décodage autonome. La grille adulte datée est enregistrée une seule fois après clôture, sans voix stockée. |
| I4-05 | **Dicter des mots fréquents** · F04 | **+** `db/seed/french/spelling.json` `public/js/renderers/dictation.js` **Δ** `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` `public/js/accessibility/speech.js` | 01 | « ecole » ouvre un indice. « école » est reconnu. Deux écoutes de la dictée seule ne coûtent aucun essai. Le mot reste masqué avant correction. |
| I4-06 | **Distinguer c, g, s** · F05 | **Δ** `db/seed/french/spelling.json` `public/js/renderers/sorting.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 05 | Les 5 mots du tri de F05 et les 2 prononciations de poisson et poison sont correctement distingués. |
| I4-07 | **Réinvestir les graphies nasales et finales** · F06 | **Δ** `db/seed/french/spelling.json` `public/js/renderers/input.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 06 | Valider emmener, jambe, lampe, bonbon et la finale de petit par petite. Identifier la révision du CP séparément. |
| I4-08 | **Identifier les groupes de la phrase** · F07 | **+** `db/seed/french/grammar.json` **Δ** `public/js/renderers/choice.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 | Sur la phrase de F07, isoler exactement groupe sujet, verbe et complément sans imposer de sous-classe. |
| I4-09 | **Distinguer types et formes** · F08 | **Δ** `db/seed/french/grammar.json` `public/js/renderers/choice.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 08 | Tester les 3 types de phrase et la combinaison impérative, négative et exclamative de « Ne cours pas ! ». |
| I4-10 | **Classer les mots** · F09 | **Δ** `db/seed/french/grammar.json` `public/js/renderers/sorting.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 09 06 | Les 6 mots ciblés de F09 rejoignent leurs 6 classes au clavier et au toucher. La phrase reste visible. |
| I4-11 | **Accorder les mots liés** · F10 | **Δ** `db/seed/french/grammar.json` `public/js/renderers/input.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` `server/pedagogy/grading.js` `tests/unit/grading.test.js` | 01 10 07 | Le passage au féminin pluriel est validé. « Les chattes joue » conserve le sous-critère nominal et signale le défaut verbal. |
| I4-12 | **Conjuguer aux quatre temps** · F11 | **Δ** `db/seed/french/grammar.json` `public/js/renderers/input.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` `server/pedagogy/grading.js` `tests/unit/grading.test.js` | 01 11 | Contrôler au moins 72 combinaisons de 3 familles × 4 temps × 6 personnes. Refuser le participe seul et le classement d’aller au premier groupe. |
| I4-13 | **Reconnaître familles et affixes** · F12 | **+** `db/seed/french/vocabulary.json` **Δ** `public/js/renderers/sorting.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 10 | Identifier farine comme intrus, expliquer re- et dé-, relier maison à maisonnette. |
| I4-14 | **Classer les relations de sens** · F13 | **Δ** `db/seed/french/vocabulary.json` `public/js/renderers/sorting.js` `tests/contracts/bank.test.js` `server/pedagogy/french/bank.js` `db/seed/skills.json` `public/js/views/challenge.js` | 01 13 | Valider le synonyme et le contraire contextualisés de rapide, puis l’ordre animal, chien, caniche. |
| I4-15 | **Recetter les 13 jeux de français** · T03 F01 F13 | **Δ** `tests/contracts/{bank,redaction}.test.js` `tests/manual/accessibility.md` | 01 02 03 04 05 06 07 08 09 10 11 12 13 14 | Réussir les 28 scénarios F. Chaque entrée publiée est relue, sourcée et versionnée. Tester la dictée sans voix locale et la reprise d’une lecture après pause. Aucun échec aux suites cumulées. |

## Itération 5 · Aventure, suivi et qualification

- [x] I5-01 · Afficher la carte des deux mondes
- [x] I5-02 · Personnaliser le compagnon
- [x] I5-03 · Rendre la collection consultable
- [x] I5-04 · Sécuriser les achats fictifs
- [x] I5-05 · Ouvrir la boutique
- [x] I5-06 · Produire le bilan depuis SQLite
- [x] I5-07 · Exposer le journal des séances
- [x] I5-08 · Construire le tableau adulte
- [x] I5-09 · Qualifier sauvegarde et restauration
- [x] I5-10 · Exécuter la régression automatisée
- [x] I5-11 · Recetter les parcours complets
- [x] I5-12 · Rédiger et vérifier le guide Debian 13
- [x] I5-13 · Prononcer la recette finale

Révision [41ce462e](https://github.com/superpawpatrol/school-ce1/commit/41ce462e94d2f59d02b31d243de104b750a9bc8c) · [Résultats et 99 verdicts](../tests/manual/accessibility.md). Le contrôle I5-13 porte sur le banc Debian 13. La voix locale et le tactile physique restent à qualifier sur le poste cible.

Assembler les parcours enfant et adulte sur la même base. Rejouer les épreuves des quatre livraisons précédentes et vérifier qu’une restauration conserve progression, préférences et récompenses.

| ID | Travail et références | Fichiers créés ou modifiés | Dépendances | Critère de validation |
| --- | --- | --- | --- | --- |
| I5-01 | **Afficher la carte des deux mondes** · G02 G03 | **+** `public/js/views/map.js` `public/assets/images/worlds/{math,fr}.svg` **Δ** `public/js/navigation.js` `server/services/catalog.js` `tests/api/exercises.test.js` | I4-15 | Un profil neuf accède aux 2 premières missions. Terminer un défi avec erreurs ouvre le suivant du même monde. Une baisse de palier ne reverrouille rien. |
| I5-02 | **Personnaliser le compagnon** · G01 G06 | **+** `public/js/components/avatar.js` `public/assets/images/avatars/renard.svg` **Δ** `public/js/views/profiles.js` `server/services/identity.js` `tests/api/profiles.test.js` | 01 | Changer l’avatar d’un enfant, recharger puis redémarrer. Son homonyme est inchangé. Un accessoire non possédé est refusé. |
| I5-03 | **Rendre la collection consultable** · G05 | **+** `public/assets/images/badges/maitrise.svg` **Δ** `public/js/views/{summary,profiles}.js` `db/seed/rewards.json` `tests/api/rewards.test.js` | 01 | Pour chaque objectif acquis, le badge affiche nom, date et motif. Une révision conserve le badge sans double attribution. |
| I5-04 | **Sécuriser les achats fictifs** · G06 | **Δ** `server/{http/routes/rewards,services/rewards,storage/repositories/rewards}.js` `db/seed/rewards.json` `tests/{api/rewards,sqlite/transactions}.test.js` | 02 | Deux achats concurrents à 5 pièces avec un solde de 7 donnent 1 débit et 2 pièces restantes. Solde insuffisant ou panne laisse les données inchangées. |
| I5-05 | **Ouvrir la boutique** · G06 C04 | **+** `public/js/views/shop.js` `public/assets/images/accessories/chapeau-bleu.svg` **Δ** `public/js/{navigation,components/avatar}.js` | 04 | Aperçu puis annulation ne débite rien. Confirmer puis équiper deux fois ne débite qu’une fois. Aucune aide de jeu payante. |
| I5-06 | **Produire le bilan depuis SQLite** · G07 G08 | **+** `server/http/routes/dashboard.js` `server/services/dashboard.js` `server/storage/repositories/reporting.js` `tests/api/dashboard.test.js` **Δ** `server/app.js` | 01 | GET dashboard restitue les 4 statuts et leurs preuves. Un filtre de dates modifie les compteurs sans recalculer la maîtrise courante. Un autre adulte hors périmètre ne voit rien. |
| I5-07 | **Exposer le journal des séances** · G09 | **Δ** `server/{http/routes/attempts,http/routes/sessions,storage/repositories/reporting}.js` `tests/api/{dashboard,attempts}.test.js` | 06 | Après redémarrage, retrouver version, mode, durée hors pause, essais, aides et résultat. Deux pages consécutives du journal ne contiennent ni doublon ni omission. |
| I5-08 | **Construire le tableau adulte** · G07 G08 G09 G10 | **+** `public/js/views/dashboard.js` **Δ** `public/js/{navigation,views/settings}.js` `public/css/views.css` | 07 | Filtrer par enfant, matière, objectif et dates. Ouvrir une preuve, valider une observation et retirer la Fluence pendant un défi. Après retour au jeu, exiger un nouveau code. |
| I5-09 | **Qualifier sauvegarde et restauration** · G09 C05 | **+** `server/storage/backup.js` `server/scripts/db-backup.js` `tests/sqlite/restore.test.js` **Δ** `package.json` | 08 | Restaurer sur un autre disque ou répertoire temporaire une base WAL avec séance suspendue. integrity_check retourne ok, foreign_key_check est vide, solde, rang et bilan sont identiques. |
| I5-10 | **Exécuter la régression automatisée** · C05 C06 T02 G07 | **Δ** `tests/api/{profiles,settings,static,exercises,sessions,attempts,rewards,dashboard}.test.js` `tests/sqlite/transactions.test.js` `tests/contracts/redaction.test.js` | 03 05 09 | node --test retourne 0 avec zéro échec et zéro test ignoré. Les 7 familles REST ont chacune un succès et un refus testés. Les tests refusent le chemin de production. |
| I5-11 | **Recetter les parcours complets** · C01 C02 C03 C04 C06 T01 G01 G02 G10 | **Δ** `tests/manual/accessibility.md` | 10 | Consigner les 99 verdicts automatiques ou manuels, sans cas manquant. Tester enfant et adulte, clavier et tactile, voix présente et absente, Zen et Fluence, zoom et fonctionnement sans Internet. |
| I5-12 | **Rédiger et vérifier le guide Debian 13** · C05 G07 G09 | **Δ** `README.md` `.env.example` | 09 10 | Documenter prérequis, pilote, configuration, commandes, accès local et HTTPS, premier adulte, données, sauvegarde, restauration, tests, dépannage et limites. Sur copie vierge, suivre le guide sans commande implicite et réussir un défi. |
| I5-13 | **Prononcer la recette finale** · C01 C02 C03 C04 C05 C06 G09 | **Δ** `tests/manual/accessibility.md` `README.md` | 11 12 | Sur Debian 13, deux initialisations successives préservent les données. Joindre révision, environnement, résultats des suites et parcours. Accepter uniquement avec 99 scénarios réussis et aucun écart constitutionnel ouvert. |

## Matrice de recette • 48 User Stories et 99 scénarios

Le suffixe reprend la lettre de la ligne Given/When/Then du document 02. G08-d figure après le tableau de décision de maîtrise. Chaque scénario a une tâche responsable de sa vérification complète. La régression finale I5-11 les rassemble tous.

| Story | Cas à vérifier | Tâche responsable |
| --- | --- | --- |
| T01 | T01-a, T01-b, T01-c, T01-d | I2-15 |
| T02 | T02-a, T02-b, T02-c, T02-d | I2-15 |
| T03 | T03-a, T03-b | I2-01 |
| M01 | M01-a, M01-b | I3-01 |
| M02 | M02-a, M02-b | I3-02 |
| M03 | M03-a, M03-b | I3-03 |
| M04 | M04-a | I3-04 |
| M05 | M05-a | I3-05 |
| M06 | M06-a, M06-b | I3-06 |
| M07 | M07-a, M07-b | I3-07 |
| M08 | M08-a, M08-b | I3-08 |
| M09 | M09-a, M09-b | I3-09 |
| M10 | M10-a, M10-b | I3-10 |
| M11 | M11-a, M11-b | I3-11 |
| M12 | M12-a | I3-12 |
| M13 | M13-a, M13-b | I3-13 |
| M14 | M14-a | I3-14 |
| M15 | M15-a, M15-b | I3-15 |
| M16 | M16-a, M16-b | I3-16 |
| M17 | M17-a, M17-b | I3-17 |
| M18 | M18-a, M18-b | I3-18 |
| M19 | M19-a, M19-b | I3-19 |
| M20 | M20-a, M20-b | I3-20 |
| M21 | M21-a | I3-21 |
| M22 | M22-a, M22-b | I3-22 |
| F01 | F01-a, F01-b | I4-02 |
| F02 | F02-a, F02-b, F02-c, F02-d | I4-03 |
| F03 | F03-a, F03-b, F03-c | I4-04 |
| F04 | F04-a, F04-b | I4-05 |
| F05 | F05-a, F05-b | I4-06 |
| F06 | F06-a, F06-b | I4-07 |
| F07 | F07-a | I4-08 |
| F08 | F08-a, F08-b | I4-09 |
| F09 | F09-a | I4-10 |
| F10 | F10-a, F10-b | I4-11 |
| F11 | F11-a, F11-b, F11-c | I4-12 |
| F12 | F12-a, F12-b | I4-13 |
| F13 | F13-a, F13-b | I4-14 |
| G01 | G01-a | I5-02 |
| G02 | G02-a, G02-b | I5-01 |
| G03 | G03-a, G03-b, G03-c | I2-11 |
| G04 | G04-a, G04-b | I2-12 |
| G05 | G05-a | I5-03 |
| G06 | G06-a, G06-b | I5-05 |
| G07 | G07-a, G07-b | I5-08 |
| G08 | G08-a, G08-b, G08-c, G08-d | I5-06 |
| G09 | G09-a, G09-b | I5-07 |
| G10 | G10-a, G10-b, G10-c | I5-08 |

## Décision de livraison

La recette finale distingue les tests automatisés de la vérification humaine des textes, aides vocales, contrastes et interactions tactiles. Pour chaque anomalie, indiquer l’ID concerné, l’écart et le résultat du nouveau contrôle. Une suite automatisée verte seule ne clôt pas la recette manuelle. Le relevé initial a été révisé après audit. La validation sur appareil conserve la réserve C02.3.


## Lot C · Preuves de régression après audit

- [x] AUD-D01 · Exécuter les parcours navigateur avec contrôle des erreurs JavaScript, console, HTTP et réseau. Un incident inattendu fait échouer la suite.
- [x] AUD-D02 · Tester voix indisponible, arrivée tardive, réécoute et reprise, passage de F04 à F05 puis F06, ainsi que l’isolation des paliers.
- [x] AUD-S01 · Remplacer les verdicts inconditionnels par le périmètre des preuves. Garder la réserve de qualification physique AUD-A07.
- [x] AUD-S02 · Rapprocher les 99 identifiants de 02, des tâches et des critères de recette, puis associer les tests exécutés et leur révision ou empreinte.

[Protocole reproductible du lot C](../tests/e2e/README.md). La validation de la constitution reste du ressort du porteur. Le lot C ne prononce pas la recette finale.

## Lot D · Documentation familiale et exploitation locale

- [x] AUD-R01 · T01, F04. [Voix française](../docs/voix.md), installation, diagnostic et essai hors Internet.
- [x] AUD-R02 · G01, G02. [Guide du parent](../docs/parents.md) accessible depuis le README.
- [x] AUD-R03 · C02, C03. Exemples de réglages et parcours Zen avec pause et reprise.
- [x] AUD-R04 · C05, G07. [Serveur et tablette](../docs/debian.md) avec exemple HTTPS local.
- [x] AUD-R05 · G08, G09. Exemple de bilan, filtres, quatre statuts et grille de lecture.
- [x] AUD-R06 et AUD-D03 · C05. Modèles systemd, sauvegarde quotidienne, rétention manuelle et essai de restauration.
- [x] AUD-R07 · C01. Cinq captures sur données fictives, de la création du carnet au bilan.

Contrôles sur Debian 13.7 avec Node 24, copie vierge, double initialisation et restauration isolée. Caddy 2.6.2 a validé le modèle. L’essai HTTPS en boucle locale sur le port 8443 a inclus une connexion adulte et un cookie Secure. Vérification statique des unités avec le chemin Node du banc. Le démarrage par systemd, le déclenchement planifié, le DNS familial et la confiance sur tablette restent à vérifier sur l’installation cible. La réserve AUD-A07 est inchangée.

## Lot E · Qualification finale

- [x] E01 · C01–C06, I5-10 à I5-13. Rapprocher les 99 critères, les tâches et les tests. Faire échouer la qualification technique si une preuve manque.
- [x] E02 · T01-d, M06 et M07. Contrôler les projections à 320, 390, 768 et 1 280 px. Préserver la largeur commune des deux bandes à comparer sous agrandissement.
- [x] E03 · T01-b, G01-a, G09-a. Restaurer la base, relancer deux fois l’initialisation et reprendre la question suspendue sur une nouvelle instance.
- [x] E04 · I5-13. [Consigner le verdict et les réserves](../docs/recette-finale.md). La réussite technique ne vaut pas acceptation sans réserve.
- [ ] AUD-A07 · Vérifier la voix française réelle et le toucher physique sur le poste cible.
- [ ] AUD-S03 · Consigner la décision du porteur concernant la constitution 0.3.
- [ ] AUD-F04 et AUD-M03 · Consigner séparément la relecture pédagogique indépendante et l’observation des durées avec l’enfant.
