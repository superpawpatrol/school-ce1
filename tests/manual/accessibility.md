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
