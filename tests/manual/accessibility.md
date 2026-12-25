# Recette de l’itération 1 · Mon carnet CE1

Exécution du 25 décembre 2026 sur une copie de travail issue de b75a6af, Debian 13, Node.js 24.24.0, npm 11.21.3, better-sqlite3 13.2.0 et Chromium sans interface graphique. Utiliser uniquement des identités fictives. Les scénarios de défis des itérations suivantes ne sont pas inclus.

## Reproduire sur une copie vierge

1. Depuis un terminal interactif à la racine, lancer `npm install` puis `npm run db:init`. Choisir un identifiant simple, un prénom et un code de 6 à 12 chiffres, à saisir deux fois. Aucun code par défaut. Le conserver hors du dépôt.
2. Relancer `npm run db:init`. Vérifier que la procédure ne redemande pas le compte et ne réinitialise rien. Lancer `node --test`. Les suites travaillent sur des fichiers temporaires.
3. Exécuter `npm start` et ouvrir http://127.0.0.1:3000 sur la machine du service. L’écoute est limitée à la boucle locale. Pour un autre appareil, un proxy HTTPS local doit transmettre le Host public et .env doit déclarer son ORIGIN exacte. Ne pas publier sur Internet.
4. Suivre les contrôles ci-dessous. Arrêter le processus, le relancer puis se reconnecter. La base data/school-ce1.sqlite et la clé data/receipts.key restent privées.

## Résultats

| Référence | Parcours et résultat observé |
| --- | --- |
| I1-01 à I1-05 | Installation, deux initialisations, démarrage puis redémarrage réussis. Une seule identité initiale et aucun enfant préchargé. Les tests vérifient 13 tables, 20 index explicites, WAL, reprise et refus des migrations altérées. |
| I1-06 à I1-09 | Origine et jeton contrôlés, refus d’un accès hors périmètre, révocation des cookies, limite de connexion, rejeu, révision obsolète, refus des valeurs hors limites et persistance après réouverture couverts par node --test. |
| I1-10 · G01/G07 | Dans Chromium, saisir l’identité adulte et valider au clavier. Créer deux enfants, ouvrir le premier par Entrée, le second au toucher émulé. Verrouiller ramène au formulaire. Les profils homonymes sont aussi testés par API. |
| I1-11 · C02 | Vue 1280 × 820 puis 390 × 844. Mesures des commandes, titres, libellés, champs et consignes visibles, au moins 18 px, interligne au moins 1,5 et espacement positif. Aucun débordement horizontal constaté sur les vues mesurées. Contraste minimal des paires de texte testées de 5,79 pour 1 ou plus. Bloquer uniquement Lexend.woff2 puis recharger, Atkinson passe à l’état chargé. |
| I1-12 · T01/G01 | Sélectionner Atkinson, 24 px, interligne 1,8, espacement 0,08 em, débit 0,75, guidage actif et réduction de mouvement décochée. Enregistrer et recharger. Retrouver la taille et le guidage après redémarrage. Le deuxième profil reste à 20 px, sans guidage. La Fluence est interdite par défaut et le contrôle adulte est absent du panneau enfant. |
| I1-13 · T01-a/c | Activer le haut-parleur de la consigne. En absence de voix française locale, un message explique la situation et le texte reste disponible. Avec voix simulée, lire et arrêter puis choisir « Écouter un bouton » et « Se connecter ». Le libellé est lu sans soumettre le formulaire. Le test unitaire refuse une voix distante fr-FR. |
| I1-14 | 15 tests Node réussis sur 15, aucun ignoré. Parcours de navigation sans requête vers une origine externe. Inspection des écrans de connexion, d’accueil enfant et des réglages. Fonds pastel, une consigne à la fois, confirmation positive et aucun chronomètre. |

## Limites de la recette

Le tactile a été émulé avec Playwright. La synthèse fr-FR a été vérifiée au niveau des appels et de la sélection de voix avec un double de test. L’environnement ne possède aucune voix française locale. Sur l’appareil cible, vérifier le son réel, son débit et sa prononciation, le bouton d’arrêt, le rendu des deux polices et la manipulation tactile physique. Le retour après une erreur pédagogique et la progression d’un défi seront testés en itération 2.

## Recette de l’itération 2 · 25 décembre 2026

Référence de départ bbab919. Debian 13, Node.js 24.24.0, better-sqlite3 13.2.0. Tests exécutés sur copie vierge avec profils fictifs, puis reprise après arrêt du processus. Pour une installation de l’itération 1, arrêter le service et sauvegarder le répertoire privé avant la mise à jour. Exécuter `npm install`, `npm run db:init`, `node --test` puis `npm start`. L’amorçage ajoute les pilotes et les badges sans réinitialiser les profils. Aucun nouveau schéma SQL.

| ID | Procédure et verdict |
| --- | --- |
| I2-01 et I2-02 | Vérifier les contrats et la banque. Les tests refusent les corrections ou provenances absentes et les générateurs inconnus. La projection ne contient ni graine ni corrigé avant validation. Les 3 pilotes proposent chacun au moins 5 variantes par palier. Les 24 textes F02 ont été relus pendant la réalisation, sans certification pédagogique externe. |
| I2-03 et I2-04 | Démarrer en 5 ou 8 questions, vérifier le refus de 4, 9 ou d’un deuxième défi ouvert. Recharger la même présentation puis revenir après pause. Après arrêt et relance du serveur, ouvrir le même profil, choisir « Retrouver mon défi » puis « Reprendre ». Même calcul, indice, question 3 sur 6, mode Zen et préférences conservés. |
| I2-05 à I2-08 | Chromium, clavier et toucher émulé, 1280 × 820 et 390 × 844. Sélectionner un signe au clavier, choisir deux réponses, placer et retirer les cartes, recommencer avec deux nombres égaux, saisir un entier et un prénom accentué. Les contrôles gardent leur libellé et le focus revient à la saisie vide. Progression stable après une erreur et après 315 secondes en Zen sur horloge contrôlée. |
| I2-09 et I2-10 | À 8 + 5, proposer 12 puis 13. L’indice aide à passer par 10. Deux essais et un seul résultat aidé. Après deux erreurs, vérifier l’explication sans perte d’étoile. Couper la connexion avant la validation puis réessayer avec la même valeur. Vérifier aussi le rejeu de la requête déjà reçue en test d’API. |
| I2-11 à I2-13 | Vérifier les paliers 1 à 3, les quatre statuts et l’exclusion des répétitions. La panne simulée avant attribution d’une étoile annule tentative, résultat et reçu. Un badge daté reste unique après perte puis nouvelle acquisition. Les trois défis terminés en navigateur produisent chacun un versement et totalisent 18 pièces pour 18 questions. Les deux questions terminées du défi encore ouvert ajoutent 2 étoiles sans versement. |
| I2-14 | Autoriser la Fluence dans les réglages adultes. À l’ouverture du pilote de calcul, la case reste décochée. Activer volontairement, revenir en Zen, mettre en pause. Le temps de pause est exclu. Le retrait adulte est testé à la fois sur un défi actif et un défi suspendu. |
| I2-15 | Parcours complets du train des nombres (5), des égalités mystères (8) et de la piste des indices (5). Les 37 tests Node cumulés réussissent, zéro échec et zéro test ignoré. |

**Accessibilité.** Les contrôles de taille et d’interligne ont été rejoués dans les vues de questions, de correction et de bilan. Minimum mesuré de 18 px et interligne d’au moins 1,5. Les nouveaux écrans réemploient les couleurs pastel contrôlées par la suite de contraste. Un seul énoncé actif et une commande de lecture de la consigne à chaque écran. La lecture du texte cible reste distincte. L’écoute du bouton « Vérifier » ne valide pas la réponse. Le test a utilisé une voix simulée. La prononciation d’une voix locale fr-FR et le toucher physique sur l’appareil cible restent à qualifier. Les contrôles navigateur sont des manipulations de recette distinctes de la suite Node.

## Itération 3 · Mathématiques · 25 décembre 2026

### Vérifications effectuées

- I3-01 à I3-22. Ouvrir un carnet enfant, choisir Mathématiques, un thème puis un jeu. Dans Chromium avec toucher émulé à 375 × 812, les 22 premières questions s’ouvrent depuis le catalogue local. Chaque consigne a son bouton audio. Sans voix locale, le message en français apparaît et la question reste accessible. Saisir une mauvaise quantité dans Les échanges conserve le rang et propose un indice.
- C02 et C03. Rendre les huit positions de chaque activité au palier 3 avec une réponse d’API simulée issue de la projection publique, en alternant présence et absence d’indice. À 375 × 820 puis 1 280 × 820, les 176 présentations par largeur ont chacune un bouton de consigne, une barre de progression et une seule question. Aucun débordement horizontal de la page. Minimum relevé de 18 px sur mobile et de 20 px sur ordinateur, interligne 1,6 et espacement positif. La voix simulée reçoit 352 demandes en fr-FR. Les contrastes sont contrôlés par le test des couleurs de texte et des fonds pastel, cadran inclus.
- I3-19. Les angles à demi-degré étaient écartés par la projection publique. Le contrôle utilise désormais les données publiques avec la position continue de la petite aiguille. Les quatre quarts passent le test de lecture.
- I3-22. Après observation d’un en-tête coupé à 375 px, la première colonne du tableau a été élargie. Les valeurs et en-têtes restent textuels. Les barres ont aussi des marques par intervalle.
- I3-23. Exécuter `node --test`. Les 73 tests cumulés passent, sans échec ni test ignoré. Les 39 scénarios M sont regroupés par domaine. Pour chaque générateur et chacun des trois paliers, 1 000 graines rejouées sont évaluées à partir des données publiques. Les 22 défis de cinq questions se terminent aussi par HTTP sur SQLite temporaire, avec 110 étoiles et 110 pièces. La mise à niveau simulée conserve les six versions antérieures des pilotes et publie 66 entrées mathématiques.

### À vérifier sur le poste de l’enfant

Avec une voix française locale installée, écouter les fractions, les signes et les consignes puis interrompre la lecture. Vérifier la prononciation, le confort de manipulation des dix parts et des colonnes sur écran tactile physique, le zoom et la durée avec l’enfant. L’émulation ne permet pas de conclure sur ces points.

## Itération 4 · Français · 25 décembre 2026

### Banque et correction

Les exercices originaux suivent les références de F01 à F13 dans la spécification fonctionnelle. Chaque entrée est liée à une compétence, une variante, une version, une page de l’annexe 3 et un palier. F06 distingue la révision du CP (page 17) des finales muettes du CE1 (page 18). Relecture des textes, des formes fléchies, des indices et des distracteurs lors de la préparation de la banque. Cette relecture par l’assistant reste distincte d’une validation pédagogique par un enseignant.

- I4-01 à I4-15. `node --test` donne 86 tests réussis, zéro échec et zéro test ignoré. Les 28 scénarios fonctionnels F sont regroupés dans les tests des contrats, de la correction et de l’API. Les 29 objectifs ont chacun huit entrées par palier. La banque vérifie la présence des 72 combinaisons famille, temps et personne. Les 28 objectifs corrigés automatiquement ont chacun été joués sur huit questions via HTTP. La grille de lecture orale fait l’objet d’une séance distincte.
- I4-02 à I4-04. Écouter la cible de décodage exclut la preuve autonome. En compréhension, une réponse juste après écoute du passage est aidée. Le texte et l’aide restent identiques après pause. Depuis le carnet adulte, sélectionner une lecture en attente après clôture, renseigner exactitude, ponctuation et expression. Vérifier la date, le rejet hors supervision, le rejeu de la même requête et le refus d’une deuxième grille. Aucun enregistrement vocal. Une observation tardive hors palier ne modifie pas la progression. Aucun deuxième gain.
- I4-05. Dans Chromium, sans voix locale, le mot reste masqué, l’interface indique comment demander de l’aide et la validation est bloquée sans essai. Avec voix locale simulée, réécouter « école » deux fois, saisir « ecole », lire l’indice puis utiliser la touche « é » et compléter le mot. Le texte nécessaire à la synthèse est inspectable sur l’appareil conformément à la section 5.3 de l’architecture.
- I4-06 à I4-14. Contrôler les régularités et les exceptions, puis les groupes de mots, les accords, les familles, les temps et les relations de sens. En navigateur, choisir les six classes au clavier et au toucher émulé en gardant la phrase visible. « Les chattes joue » préserve le critère nominal. Le participe seul est refusé.

### Affichage et voix

Chromium a rendu les 696 projections publiques avec réponses HTTP simulées à 375 × 820 en Lexend puis à 1 280 × 820 en Atkinson avec guidage. Sur les 1 392 affichages, une question, une barre de progression, une commande de consigne et un appel fr-FR simulé par écran. Minimum mesuré sur les textes du panneau de 20 px, interligne 1,6 et espacement positif. Aucun débordement horizontal de la page. Les couleurs de texte et fonds pastel sont contrôlés au seuil de 4,5 pour 1 par les tests existants. Le repère de phrase ajoute un soulignement au fond coloré.

Les parcours dictée, pause et reprise, observation adulte et classement ont aussi été joués à 390 × 844 avec le serveur local et une base SQLite temporaire. Restent à qualifier sur le poste cible la prononciation par une voix fr-FR réelle, le toucher physique et le confort de lecture avec l’enfant.
