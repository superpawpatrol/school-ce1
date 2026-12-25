# Lot E · Décision de recette du 25 décembre 2026

**GO pour des essais supervisés sur le banc qualifié. NO-GO pour une acceptation sans réserve sur l’appareil familial.** Les tests automatiques passent. Sept scénarios exigent encore une vérification physique et la constitution 0.3 reste soumise à validation. Le critère de clôture I5-13 ne permet donc pas une acceptation définitive.

[Révision testée e510b40](https://github.com/superpawpatrol/school-ce1/commit/e510b40de9593c8d75551c16783cd4d24d4bc71b) · [Rapport JSON original](recette-lot-e.json) · [Protocole](../tests/e2e/README.md) · [Plan SDD](../specs/04-tasks.md)

## Résultats

Debian 13.7 x64, Node 24.24.0, SQLite 3.54.1, Chromium 158.0.8127.0. Les 167 fichiers de départ ont été comparés à la révision 2a71f98. Les deux installations npm ont été réalisées dans une copie isolée. Les sources modifiées ont été comparées à cette copie avant publication. Le banc sans répertoire Git produit des champs `revision` et `dirty` nuls. L’empreinte des fichiers mesurés est `ef4ddaabef1d1c20cbab8ca569b796bccad9da9c24b673046b4b1d88bab77e1b`. La publication du présent rapport ajoute seulement des documents.

| Domaine | Résultat et portée |
| --- | --- |
| Régression initiale | 108 tests réussis avant les ajouts du lot E. |
| Qualification étendue | 113 réussites, zéro échec et zéro test ignoré. 104 tests hors navigateur, cinq parcours interactifs et quatre séries de rendus. |
| C01 et C03 | Connexion, carte, consigne, erreur, nouvel essai, pause, Zen et Fluence. Aucune erreur de console, exception de page ni réponse HTTP en erreur observée dans les parcours positifs surveillés. La durée adaptée à chaque enfant reste à mesurer. |
| C02 | Styles, couleurs déclarées, guide, commande audio, présence et absence de voix simulée. La prononciation et le confort physique restent à contrôler. |
| C04 | Étoiles, attribution unique des badges, achat concurrent, solde insuffisant et conservation de l’avatar. |
| C05 | Initialisation interactive sur copie vierge, seconde initialisation, démarrage HTTP sur le port local 3101, sauvegarde à chaud et vérification SQLite. Les contrôles automatisés vérifient aussi intégrité, clés étrangères et conservation du bilan. |
| C06 | 99 identifiants reliés aux tâches et à des assertions exécutées. Les catégories de la matrice sont 88 « Suite », 4 « Navigateur » et 7 « Appareil requis ». Le comptage ne prouve pas une validation humaine intégrale des 99 critères. |

**Reprise.** Une séance de test a été suspendue à la question 2 sur 5 après une réussite. Après restauration dans un répertoire indépendant et deux exécutions du script d’initialisation, un second serveur a accepté la reconnexion. La reprise a conservé l’identifiant de la question, l’étoile et l’unique tentative. La séance source est restée en pause. Le test WAL complémentaire compare aussi deux homonymes, le chapeau, le solde de deux pièces et les réglages.

## Lecture sur quatre largeurs

Chaque ligne couvre les 696 entrées de français et 528 questions de maths générées sur 22 objectifs, trois paliers et huit rangs. Les 4 896 rendus réutilisent ces projections publiques avec des réponses simulées. Les cinq parcours interactifs passent par le serveur réel. Les oracles mathématiques exercent séparément 66 000 générations.

| Largeur CSS | Police utilisée | Minimum mesuré | Interligne minimal | Consignes transmises à la voix simulée |
| --- | --- | --- | --- | --- |
| 320 px | Lexend | 32 px | 1,6 | 1 224 |
| 390 px | Atkinson | 24 px | 1,6 | 1 224 |
| 768 px | Atkinson en repli | 18 px | 1,6 | 1 224 |
| 1 280 px | Lexend en repli | 20 px | 1,6 | 1 224 |

**Écart E02 · M07, T01-d.** La question `fraction.compare-3-v2-1` portait la page à 335 px sur 320 px disponibles. Les bandes partagent maintenant une zone de défilement et conservent une largeur identique. Le partage M06 bénéficie de la même protection. Après correction, aucun débordement horizontal de page sur les quatre séries. Les schémas peuvent défiler dans leur zone.

## Fiche de validation restant à compléter

Consigner la date, la révision, le rôle de la personne qui contrôle, le matériel, le navigateur, le résultat et les écarts. Utiliser un profil fictif et ne joindre ni code, ni voix, ni données personnelles de l’enfant.

| Référence | Essai ou décision attendue | État |
| --- | --- | --- |
| AUD-A07 · T01-a/c/d | Sur l’appareil réel, tester sans Internet avec le réseau local actif. Écouter une commande sans la déclencher, interrompre la voix, vérifier le mode sans voix, le zoom, le guidage et les schémas au doigt. | À vérifier |
| AUD-A07 · F03-a/b | Écouter puis relire une phrase. Vérifier la prononciation, le débit, l’arrêt, la reprise et la distinction entre lecture autonome et lecture aidée. | À vérifier |
| AUD-A07 · F04-a/b | Écouter deux fois une dictée, vérifier la clarté du mot et la correction de l’accent. Les réécoutes seules ne consomment aucun essai. | À vérifier |
| AUD-S03 | Le porteur consigne explicitement sa décision sur la [constitution 0.3](../specs/01-constitution.md). | Décision absente |
| AUD-F04 | Faire relire les contenus, aides, corrections et distracteurs par un enseignant de CE1 et tracer les points à reprendre. | Recommandation ouverte |
| AUD-M03 | Sur plusieurs défis, noter les durées actives hors pause et le confort de l’enfant. La cible de trois à cinq minutes ne doit jamais devenir une limite. | Recommandation ouverte |

Pour le serveur familial, contrôler aussi le démarrage systemd, le minuteur de sauvegarde, le DNS et la confiance HTTPS sur la tablette selon le [guide Debian](debian.md). Aucun déploiement n’a été effectué pendant cette recette. Après correction d’un écart, rejouer le scénario concerné et la qualification complète avant de réviser la décision.
