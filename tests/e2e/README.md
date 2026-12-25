# Lot C · Recette reproductible

Depuis la racine d’une copie de travail, utiliser Node 24, npm et Linux x64 avec les bibliothèques nécessaires à Chromium. Les dépendances du navigateur sont isolées de celles du serveur. L’installation initiale nécessite le registre npm ou un cache complet.

```bash
npm ci
npm ci --prefix tests/e2e
npm run test:lot-c
```

Pour isoler une panne, lancer `node --test` puis `npm run test:e2e`. La seconde commande utilise Chromium sans interface graphique. La variable facultative `CHROMIUM_PATH` permet de choisir un exécutable local compatible. Le navigateur automatisé est réservé à cet environnement de test isolé. Le serveur écoute sur la boucle locale avec un port libre. Aucune initialisation de la base familiale ou session utilisateur réelle n’est nécessaire.

## Preuves

La commande globale recrée `tests/reports/lot-c.json`. Vérifier le code de sortie et le champ `success`. Une interruption avant la rédaction du rapport ne vaut pas succès. Le rapport identifie les versions, la révision Git quand elle est disponible, les modifications locales éventuelles et une empreinte des sources. Chaque entrée de `cases` relie un identifiant à sa tâche, son critère, la portée du contrôle et des numéros de tests. Retrouver ces numéros dans `results` pour ouvrir le fichier et la ligne concernés.

La suite refuse un cas absent, dupliqué, sans preuve, un critère divergent, une tâche incohérente, un test ignoré ou en échec. Elle exige une preuve navigateur pour les parcours critiques. Les identifiants figurent dans les titres avant le séparateur « • ». Un test peut couvrir plusieurs cas et certains contrôles sont partiels. Le rapprochement vérifie la traçabilité, sans juger automatiquement la qualité pédagogique de chaque assertion.

## Parcours Chromium

Chaque test utilise un profil fictif et une base SQLite temporaire. Pour les deux parcours de dictée, les cinq étapes précédentes sont préparées directement en base. Les interactions passent par le serveur HTTP du projet. Les réponses des défis de navigation sont lues dans les instantanés SQLite du test. La justesse des exercices relève des oracles séparés des générateurs et des tests de banque.

- T01-c, G02-b. Sans voix locale, laisser F04 non évaluée, terminer cinq questions F05 puis constater l’ouverture de F06.
- F04-a/b. Simuler une voix locale tardive, deux écoutes, une erreur d’accent, une pause, un rechargement sans voix puis son retour. Vérifier le nombre d’essais et le mot suivant.
- G02-a, T01-d. Écouter une mission verrouillée, conserver la position du guide au zoom et à la reprise.
- T01-a, G10-a. Écouter « Vérifier » au troisième rang d’un défi de six questions, terminer le défi puis consulter un bilan après réauthentification.
- G07-b. Retarder une réponse réelle du catalogue français et verrouiller le carnet. Aucune requête de récompenses ne doit ensuite partir.

Les événements de console de niveau erreur, exceptions de page, échecs réseau et réponses HTTP de statut 400 ou plus font échouer ces parcours. Les requêtes externes sont bloquées et signalées. Les refus HTTP attendus restent testés séparément dans les tests API. Les deux commandes de recette ne couvrent pas les appareils physiques. La voix et le toucher sont simulés. Suivre la [recette AUD-A07](../manual/accessibility.md) avant de valider le poste cible.

## Lot E · Qualification étendue

Après les deux installations ci-dessus, lancer `npm run test:lot-e` depuis la racine. La commande inclut les contrôles du lot C et ajoute les mesures de rendu du lot E. Le rapport distinct `tests/reports/lot-e.json` contient les résultats et les cas, les mesures par largeur dans `screens`, les scénarios à confirmer sur appareil dans `physicalChecks` et les réserves dans `pending`. Le champ `success` indique uniquement la réussite automatique.

Pour chaque largeur, les tests préparent 696 entrées de français et 528 questions de maths (22 objectifs, trois paliers, huit rangs, graines fixes). Les mesures portent sur les textes visibles du panneau de question. Les appels à la voix sont simulés. Le test de rendu injecte les projections publiques dans le navigateur, tandis que les cinq parcours interactifs utilisent le serveur réel. Les essais de repli retirent la police principale de la pile. Un schéma peut défiler dans sa propre zone, la page doit garder sa largeur.

Le test de reprise utilise un dossier temporaire, une base de test et la commande d’initialisation du dépôt. Les répertoires de sauvegarde sont supprimés à la fin du test. La procédure ne touche pas à la base familiale. [Décision de recette et contrôles sur appareil](../../docs/recette-finale.md).
