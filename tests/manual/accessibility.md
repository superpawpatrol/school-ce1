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

## Itération 5 · Recette finale du 25 décembre 2026

Révision testée [41ce462e](https://github.com/superpawpatrol/school-ce1/commit/41ce462e94d2f59d02b31d243de104b750a9bc8c) sur Debian 13.7 avec Node 24.24.0, npm 11.21.3, better-sqlite3 13.2.0, SQLite 3.54.1 et Chromium 158.0.8127.0. Profils fictifs et répertoires isolés.

**Résultat historique de l’itération 5.** L’audit a rouvert la recette transversale. Le contrôle automatisé du lot C et ses limites sont détaillés [dans le protocole](../e2e/README.md). La réserve AUD-A07 reste ouverte.

### Parcours de contrôle

- I5-01 à I5-05. Sur copie vierge, installer avec `npm ci`, copier `.env.example` vers `.env`, initialiser deux fois et démarrer. Ouvrir les deux mondes, terminer cinq questions de maths et retrouver la mission suivante. Prévisualiser le chapeau, annuler, confirmer puis équiper. Le solde passe de 5 à 0 une seule fois. Avec 7 pièces en test API, deux achats concurrents à 5 laissent 2 pièces. Le refus et la panne simulée préservent les données.
- I5-06 à I5-08. Suspendre une séance en Fluence. Redémarrer, filtrer le bilan par matière et objectif, consulter la version jouée et retirer la Fluence. Retrouver la même question en Zen et le chapeau équipé. Vérifier par API les périmètres adultes, les quatre statuts, le passage à l’heure d’été ou d’hiver à Paris, la pagination et les preuves. Les observations sont aussi couvertes par le parcours I4.
- I5-09 et I5-12. Sauvegarder avec `npm run db:backup`, relancer deux initialisations sur données existantes et restaurer base et clé dans un autre répertoire. Démarrer la copie sur le port 3100. Le bilan, le détail et la reprise fonctionnent. Dans `tests/sqlite/restore.test.js`, vérifier les homonymes, le solde, le rang, les essais, les réglages et le bilan. Contrôle d’intégrité réussi, aucune violation de clé étrangère.
- I5-10. `node --test` donne 97 réussites, zéro échec et zéro test ignoré. Les suites API couvrent succès et refus des sept familles. Les tests SQLite travaillent sur des copies temporaires.
- I5-11. Bloquer les requêtes hors boucle locale dans Chromium. Parcourir au clavier et au toucher émulé à 390 × 844 et sur ordinateur à 1 280 × 820. À 200 % avec 640 pixels CSS disponibles, le guide de lecture demeure visible après pause. Avec voix simulée, écouter « Vérifier » sans soumettre. Sans voix, la dictée propose une autre activité sans décompter d’essai.
- Sur les nouveaux écrans contrôlés, minimum observé de 20 px, interligne 1,6, consigne sonorisable et aucun défilement horizontal. Le bouton du compagnon était trop étroit sur mobile. Après correction, le nom tient à 390 px. Les tests contrôlent le contraste des textes sur les fonds pastel. Le défi conserve une seule question, un indice et un nouvel essai sans retrait de gain.

### Matrice I5-11 et I5-13

La colonne « Preuve » indique le périmètre des tests associés au scénario. « Suite » désigne les contrôles Node, « Navigateur » inclut un parcours Chromium, « Appareil requis » conserve une réserve C02.3 malgré les simulations. Aucune mention ne certifie une validation physique ou pédagogique. La dernière colonne reprend le résultat attendu dans les [spécifications fonctionnelles](../../specs/02-functional-spec.md).

| Cas | Preuve | Contrôle | Critère |
| --- | --- | --- | --- |
| T01-a | Appareil requis | I2-15 · Chromium et voix simulée ou absente | Le nom est prononcé sans validation ni changement de rang. |
| T01-b | Suite | I2-15 · Chromium et voix simulée ou absente | La progression et l’écran validé sont conservés sans pénalité. |
| T01-c | Appareil requis | I2-15 · Chromium et voix simulée ou absente | Prévenir l’adulte, proposer une activité disponible et ne compter aucune erreur. Aucun envoi distant. |
| T01-d | Appareil requis | I2-15 · Chromium et voix simulée ou absente | La ligne reste identifiable, les commandes accessibles et les minima typographiques respectés. |
| T02-a | Suite | I2-15 · Tentatives et parcours enfant | Inviter à écrire un nombre sans avancer ni compter d’essai. |
| T02-b | Suite | I2-15 · Tentatives et parcours enfant | Afficher une réussite aidée, une seule question terminée et deux essais. |
| T02-c | Suite | I2-15 · Tentatives et parcours enfant | Montrer une démarche simple, enregistrer une seule activité à revoir et ne retirer aucune récompense. |
| T02-d | Suite | I2-15 · Tentatives et parcours enfant | Un seul résultat, un seul avancement et aucun gain supplémentaire. |
| T03-a | Suite | I2-01 · Contrats et journal | L’item reste indisponible et le motif est communiqué au relecteur. |
| T03-b | Suite | I2-01 · Contrats et journal | Il retrouve l’énoncé et les critères de la version jouée. |
| M01-a | Suite | I3-01 · Générateurs et correction | 3 centaines, 3 dizaines, 4 unités et 334 sont reconnus. |
| M01-b | Suite | I3-01 · Générateurs et correction | Valider la borne et exclure toute collection supérieure. |
| M02-a | Suite | I3-02 · Générateurs et correction | Valider et expliquer le zéro des dizaines. |
| M02-b | Suite | I3-02 · Générateurs et correction | Reconnaître la forme correcte ainsi que « deux-cent-quatre-vingts ». |
| M03-a | Suite | I3-03 · Générateurs et correction | Les signes attendus sont respectivement <, = et >. |
| M03-b | Suite | I3-03 · Générateurs et correction | 310, 301, 130 est validé. En ordre croissant, attendre 130, 301, 310. |
| M04-a | Suite | I3-04 · Générateurs et correction | Accepter la troisième graduation après 200 et expliquer le pas de 10. |
| M05-a | Suite | I3-05 · Générateurs et correction | Le centième est sélectionné et la différence entre rang et quantité est expliquée. |
| M06-a | Suite | I3-06 · Générateurs et correction | Valider et expliquer le rôle de 3 et de 4. |
| M06-b | Suite | I3-06 · Générateurs et correction | Valider l’unité. Un dessin en parts inégales ne peut pas servir de partage correct. |
| M07-a | Suite | I3-07 · Générateurs et correction | Valider en comparant le nombre de cinquièmes. |
| M07-b | Suite | I3-07 · Générateurs et correction | Montrer que partager davantage réduit chaque part. Exclure 2/3 contre 3/5. |
| M08-a | Suite | I3-08 · Générateurs et correction | Accepter 5/8 et conserver huit parts. |
| M08-b | Suite | I3-08 · Générateurs et correction | Valider 1/5. Refuser à la génération 4/5 + 2/5 et 1/3 − 1/2. |
| M09-a | Suite | I3-09 · Générateurs et correction | Valider le calcul direct et la recherche du terme. |
| M09-b | Suite | I3-09 · Générateurs et correction | Valider les deux sens. Ne jamais présenter 0 × □ = 0 à réponse unique. |
| M10-a | Suite | I3-10 · Générateurs et correction | Les deux résultats sont validés séparément. |
| M10-b | Suite | I3-10 · Générateurs et correction | Afficher 25 + 25 + 25 et le lien avec 3 × 25. |
| M11-a | Suite | I3-11 · Générateurs et correction | Attendre 314, 264, 564 et 264. |
| M11-b | Suite | I3-11 · Générateurs et correction | 720 est validé et les 72 dizaines sont représentées. |
| M12-a | Suite | I3-12 · Générateurs et correction | Obtenir 55, 65, 75 et 37. Pour +19, l’indice montre 46 + 20 − 1. |
| M13-a | Suite | I3-13 · Générateurs et correction | Valider l’alignement et 315. Un résultat juste seul ne valide pas la pose. |
| M13-b | Suite | I3-13 · Générateurs et correction | Valider la différence et proposer la vérification par addition. |
| M14-a | Suite | I3-14 · Générateurs et correction | Montrer 3 × 4 = 4 × 3 = 12 sans confondre nombre de rangées et taille d’une rangée. |
| M15-a | Suite | I3-15 · Générateurs et correction | Valider 11 perles bleues et vérifier 7 + 11 = 18. |
| M15-b | Suite | I3-15 · Générateurs et correction | Attendre 15 cartes à la fin et un seul résultat de problème. |
| M16-a | Suite | I3-16 · Générateurs et correction | Accepter 6 billes par sachet. Avec 6 billes par sachet, attendre 4 sachets. |
| M16-b | Suite | I3-16 · Générateurs et correction | Montrer 3 groupes et 2 unités, valider la solution aidée et conserver le détail 18 + 2. |
| M17-a | Suite | I3-17 · Générateurs et correction | Valider 125 cm puis 1 000 m. |
| M17-b | Suite | I3-17 · Générateurs et correction | Confirmer 1 kg avec l’équivalence en grammes. |
| M18-a | Suite | I3-18 · Générateurs et correction | Accepter 205 centimes équivalents quand le format est libre. Distinguer 2,50 €. |
| M18-b | Suite | I3-18 · Générateurs et correction | Accepter toute composition disponible totalisant 1,30 €. |
| M19-a | Suite | I3-19 · Générateurs et correction | Valider. Le même cadran le matin vaut 2 h 15. |
| M19-b | Suite | I3-19 · Générateurs et correction | Valider 1 h 45 et montrer les passages par 10 h et 11 h. |
| M20-a | Suite | I3-20 · Générateurs et correction | Accepter carré et triangle rectangle, indépendamment de la rotation. |
| M20-b | Suite | I3-20 · Générateurs et correction | Attendre boule, cube et pavé droit. Ne pas classer la balle comme cercle. |
| M21-a | Suite | I3-21 · Générateurs et correction | Le robot termine en C2. Une sortie de grille est signalée sans déplacement impossible. |
| M22-a | Suite | I3-22 · Générateurs et correction | Valider 7 chats dans la classe de CE1. |
| M22-b | Suite | I3-22 · Générateurs et correction | Valider 8 votes et expliquer l’échelle. |
| F01-a | Suite | I4-02 · Banque et correction | Le groupe « eau » est validé ensemble et prononcé dans le mot. |
| F01-b | Suite | I4-02 · Banque et correction | Valider « ent » et faire écouter « jouent » sans prononcer la terminaison séparément. |
| F02-a | Suite | I4-03 · Banque et correction | Valider Lina et permettre de montrer son nom. |
| F02-b | Suite | I4-03 · Banque et correction | Accepter la pluie et relier la réponse au parapluie mouillé, en précisant que le texte le suggère. |
| F02-c | Suite | I4-03 · Banque et correction | Valider « la nuit » et montrer la seconde phrase. |
| F02-d | Suite | I4-03 · Banque et correction | Valider « Plie la feuille ». |
| F03-a | Appareil requis | I4-04 · Banque et correction | La réussite peut rester autonome. |
| F03-b | Appareil requis | I4-04 · Banque et correction | Inscrire compréhension avec audio. Ne valider ni décodage autonome ni fluence orale. |
| F03-c | Suite | I4-04 · Banque et correction | Conserver l’observation datée sans enregistrer la voix. Le repère de 70 mots par minute ne suffit pas à valider la compréhension. |
| F04-a | Appareil requis | I4-05 · Banque et correction | Signaler l’accent à vérifier, permettre un second essai puis montrer « école ». |
| F04-b | Appareil requis | I4-05 · Banque et correction | Valider sans pénaliser les réécoutes. |
| F05-a | Suite | I4-06 · Banque et correction | Distinguer le c de car de celui de citron, rapprocher ç du c de citron et distinguer les deux sons de g. |
| F05-b | Suite | I4-06 · Banque et correction | Valider les deux associations et attirer l’attention sur ss et s entre voyelles. |
| F06-a | Suite | I4-07 · Banque et correction | Valider emmener, jambe et lampe. Ne jamais corriger « bonbon » en « bombon ». |
| F06-b | Suite | I4-07 · Banque et correction | Montrer la consonne entendue dans « petite » et muette à la fin de « petit ». |
| F07-a | Suite | I4-08 · Banque et correction | Valider « Le petit chat », « regarde » et « la lune » dans leurs rôles respectifs. |
| F08-a | Suite | I4-09 · Banque et correction | Valider respectivement déclaratif, interrogatif et impératif. |
| F08-b | Suite | I4-09 · Banque et correction | Accepter impératif, négative et exclamative. Le point d’exclamation ne crée pas un quatrième type. |
| F09-a | Suite | I4-10 · Banque et correction | Attendre nom propre, verbe, déterminant, adjectif, nom commun et pronom personnel sujet. |
| F10-a | Suite | I4-11 · Banque et correction | Valider « les petites voisines » et identifier les marques correspondantes. |
| F10-b | Suite | I4-11 · Banque et correction | Attendre « Les chattes jouent. ». Une réponse « Les chattes joue » conserve la réussite du groupe nominal et cible l’accord verbal à reprendre. |
| F11-a | Suite | I4-12 · Banque et correction | Accepter « suis, étais, serai, ai été » et « ai, avais, aurai, ai eu » avec les élisions adaptées dans les phrases. |
| F11-b | Suite | I4-12 · Banque et correction | Accepter « jouons, jouions, jouerons, avons joué ». Refuser le participe seul au passé composé. |
| F11-c | Suite | I4-12 · Banque et correction | Pour chaque famille et chacun des quatre temps, les six personnes sont représentées ou la lacune est signalée avant diffusion. |
| F12-a | Suite | I4-13 · Banque et correction | Valider « farine » et comparer le sens des deux préfixes. |
| F12-b | Suite | I4-13 · Banque et correction | Montrer le sens de petite maison apporté par le suffixe. |
| F13-a | Suite | I4-14 · Banque et correction | Accepter « véloce » et « lent » dans ce contexte. |
| F13-b | Suite | I4-14 · Banque et correction | Valider animal, chien, caniche et expliquer le lien d’inclusion. |
| G01-a | Suite | I5-02 · Profils et restauration | Seul le profil sélectionné retrouve mes choix, même après redémarrage du serveur local. |
| G02-a | Navigateur | I5-01 · Catalogue et sessions | Le premier défi est ouvert et son objectif annoncé. Le premier défi de Maths reste accessible. |
| G02-b | Navigateur | I5-01 · Catalogue et sessions | L’étape suivante est disponible, une révision est proposée et les étapes ouvertes restent accessibles. |
| G03-a | Suite | I2-11 · Adaptation et bilan | Proposer le palier 2 en comparaison uniquement. Mon niveau en dictée ne change pas. |
| G03-b | Suite | I2-11 · Adaptation et bilan | Proposer une variante guidée du palier 1, conserver les résultats et les badges. |
| G03-c | Suite | I2-11 · Adaptation et bilan | Ne retenir qu’une preuve et signaler au tableau adulte le manque de variantes. |
| G04-a | Suite | I2-12 · Transactions et récompenses | Cinq étoiles et cinq pièces sont comptabilisées une seule fois. |
| G04-b | Suite | I2-12 · Transactions et récompenses | Une seule étoile, sans retrait de pièce. |
| G05-a | Suite | I5-03 · Badges et révision | Aucun doublon. Le badge initial et sa date restent visibles. |
| G06-a | Suite | I5-05 · Achats et boutique | Un chapeau disponible, 2 pièces restantes et possibilité de l’équiper sans payer à nouveau. |
| G06-b | Suite | I5-05 · Achats et boutique | Solde et collection inchangés. Expliquer simplement combien de pièces manquent. |
| G07-a | Suite | I5-08 · Authentification et supervision | Aucune donnée adulte ni commande de réglage n’est accessible. |
| G07-b | Navigateur | I5-08 · Authentification et supervision | Seul le profil associé est accessible. Après retour au jeu, revenir à l’écran précédent exige de nouveau le code. |
| G08-a | Suite | I5-06 · Bilan et adaptation | Afficher « Non évalué » et proposer un premier exercice, sans afficher 0 % d’échec. |
| G08-b | Suite | I5-06 · Bilan et adaptation | Afficher « Acquis dans l’application » et les preuves datées. Un filtre limité à hier ne recalcule pas le statut courant. |
| G08-c | Suite | I5-06 · Bilan et adaptation | Afficher « À retravailler » et proposer une reprise ciblée, sans pénalité liée au délai. |
| G08-d | Suite | I5-06 · Bilan et adaptation | afficher « En cours de consolidation », sans délivrer de badge avant une confirmation sur une autre séance. |
| G09-a | Suite | I5-07 · Journal et observations | Retrouver sa version, ses essais et le motif du résultat sans modifier le suivi. |
| G09-b | Suite | I5-07 · Journal et observations | Une seule observation datée est ajoutée. Le bilan est actualisé si elle est éligible. |
| G10-a | Navigateur | I5-08 · Sessions et réglages | Zen seul est disponible. La vitesse n’influence ni progression ni récompense. |
| G10-b | Suite | I5-08 · Sessions et réglages | Le défi reste en Zen. |
| G10-c | Suite | I5-08 · Sessions et réglages | Arrêter la mesure, masquer le chronomètre et conserver les réponses. Le relevé partiel reste identifié comme tel. |

## Lot B · Accessibilité · 25 décembre 2026

Base GitHub `39c8756`. Les contrôles ci-dessous portent sur les modifications du lot B. Sous Debian 13, `node --test` donne 102 réussites, zéro échec et zéro test ignoré. Les parcours Chromium sont distincts des tests Node.

| Audit | Parcours de contrôle | Résultat |
| --- | --- | --- |
| AUD-A01 · T01-a | Sur la carte, activer « Écouter un bouton » puis presser Entrée sur une mission verrouillée. Essayer de la lancer au toucher. | Le nom et le statut sont lus. La carte reste affichée. Les cartes de rangement déjà posées utilisent la même protection. |
| AUD-A02 · T01-d, F03 | Activer le guidage du profil, ouvrir « La piste des indices », avancer d’une ligne dans une phrase longue puis changer la largeur et appliquer un zoom CSS de 200 %. Mettre en pause, reprendre puis écouter la phrase suivante. | Le repère conserve sa position dans le texte. Le fond et le trait suivent la ligne, le soulignement suit la phrase. La voix simulée reçoit la phrase sélectionnée. |
| AUD-A03 · T01-c | Sans voix locale, activer « Écouter un bouton ». | Le message d’indisponibilité reste visible et le mode d’écoute est inactif. |
| AUD-A04 · C02.1 | À 320 puis 390 pixels CSS, rendre les 176 présentations de maths et les 696 projections de français par largeur avec API simulée. Régler la taille à 32 px et l’espacement à 0,12 em. | Sur 1 744 rendus, minimum mesuré de 32 px, interligne 1,6 et espacement de 3,84 px. Aucun débordement horizontal de la page. Les schémas larges disposent d’un défilement local. Une commande de consigne et un appel fr-FR simulé par rendu. |
| AUD-A05 · T01-d | Bloquer tour à tour la police choisie, à 320 pixels. | Lexend prend le relais d’Atkinson et réciproquement. |
| AUD-A06 · C02.3 | Dans le bilan, activer l’écoute et presser Entrée sur un résumé de section. | Le libellé est prononcé sans modifier l’état ouvert ou fermé. |
| AUD-A07 · C02.3 | Qualification physique | En attente sur le poste cible. |

### Contrôle restant sur le poste de l’enfant

Avec le serveur local joignable et Internet coupé, écouter puis arrêter une consigne, une phrase et une dictée. Vérifier la prononciation, le débit et l’absence de double lecture. Au doigt, écouter une mission verrouillée, parcourir les lignes et les phrases, agrandir le texte et manipuler les schémas larges. Vérifier le confort avec l’enfant. Consigner appareil, navigateur, voix, date et résultat avant de lever AUD-A07.
