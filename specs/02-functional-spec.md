# 02 · Spécifications fonctionnelles de school-ce1

**Version 0.3 · 25 décembre 2026 · Soumise à validation**

Public prioritaire de 7 ans en CE1, en autonomie sous supervision d’un parent ou enseignant. Ce document spécifie les trois modules demandés. Il ne couvre pas l’intégralité de l’enseignement scolaire, notamment le geste graphique, les œuvres complètes et la manipulation réelle d’instruments.

## Référentiel et portée

Le Bulletin officiel n° 41 du 31 octobre 2024 fixe les programmes appliqués depuis la rentrée 2025. Les pages indiquées sont celles des annexes séparées fournies, première page comprise.

- **M** · [Annexe 4, mathématiques du cycle 2](https://www.education.gouv.fr/sites/default/files/document/Annexe%204%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20du%20cycle%202-403821.pdf) · [Programme en vigueur sur Éduscol](https://eduscol.education.gouv.fr/4746/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-2).
- **F** · [Annexe 3, français du cycle 2](https://www.education.gouv.fr/sites/default/files/document/Annexe%203%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20du%20cycle%202-403818.pdf) · [Programme en vigueur sur Éduscol](https://eduscol.education.gouv.fr/4740/ressources-d-accompagnement-du-programme-de-francais-au-cycle-2).
- **Produit** · Exigences du porteur et constitution 0.3, articles C01 à C06. Les scénarios, jeux, aides, paliers, seuils et montants sont des choix de conception à valider. Ils ne constituent pas des prescriptions ministérielles.

Chaque titre identifie une User Story. Les règles et la mécanique qui la suivent font partie de son contrat. Chaque ligne de recette est un scénario **Given / When / Then**. Les exemples sont des données de test originales. Un identifiant de scénario s’obtient en associant celui de la story à la lettre de la ligne, par exemple M01-a. Chaque variante énumérée dans une règle doit être testée, même si le tableau ne montre qu’un exemple.

## Contrat commun aux trois modules

**T01 · Parcours accessible.** En tant qu’enfant, je veux comprendre une consigne à la fois et pouvoir l’écouter pour travailler à mon rythme.

**Règles et jeu.** Toute l’interface est en français. Défis de 5 à 8 questions pour une durée indicative de 3 à 5 minutes. Un écran présente une tâche, sa progression et les commandes utiles. Une sous-étape ne compte pas comme nouvelle question. Aucun effet décoratif pendant l’effort. Prévoir clavier, toucher et pointeur, y compris une alternative à chaque glissement. Polices locales lisibles, corps minimal 18 px, interligne minimal 1,5, lettres espacées, fonds pastel, contraste du texte de 4,5 pour 1 au minimum, jamais de noir pur sur blanc pur. Proposer le surlignage de ligne. Toute consigne, question et commande peut être lue à la demande par synthèse vocale locale Web Speech API en fr-FR. L’écoute est interrompable et ne révèle pas la solution.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Question 3 sur 6 | L’enfant écoute le bouton « Vérifier » | Le nom est prononcé sans validation ni changement de rang. |
| b | Un défi dépasse cinq minutes en Zen | L’enfant fait une pause puis reprend | La progression et l’écran validé sont conservés sans pénalité. |
| c | Aucune voix française locale | L’enfant demande une dictée | Prévenir l’adulte, proposer une activité disponible et ne compter aucune erreur. Aucun envoi distant. |
| d | Guidage activé et police de secours chargée | L’enfant agrandit le texte | La ligne reste identifiable, les commandes accessibles et les minima typographiques respectés. |

**T02 · Droit à l’essai.** En tant qu’enfant, je veux comprendre mon erreur pour pouvoir essayer autrement.

**Règles et jeu.** Une validation donne un retour immédiat et bienveillant. Une saisie inexploitable appelle une clarification sans consommer d’essai. Une réponse évaluable mais fausse ouvre un indice puis un second essai. Après deux erreurs, expliquer la solution et proposer une autre activité. Une réussite au premier essai sans aide pédagogique est autonome. Après indice ou erreur, elle est aidée. Les aides d’accès ordinaires restent neutres, sauf si elles réalisent la compétence à la place de l’enfant. Une observation humaine en attente ne vaut ni échec ni réussite.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Une réponse numérique vide | L’enfant valide | Inviter à écrire un nombre sans avancer ni compter d’essai. |
| b | 8 + 5 | L’enfant propose 12 puis 13 après un indice sur la dizaine | Afficher une réussite aidée, une seule question terminée et deux essais. |
| c | Deux réponses incorrectes | La correction apparaît | Montrer une démarche simple, enregistrer une seule activité à revoir et ne retirer aucune récompense. |
| d | Une validation déjà reçue | L’appareil renvoie la même action après coupure | Un seul résultat, un seul avancement et aucun gain supplémentaire. |

**T03 · Qualité du catalogue.** En tant qu’adulte, je veux savoir ce que mesure chaque exercice pour interpréter le bilan.

**Règles et jeu.** Chaque version publiée précise la story, l’objectif fin, la page source, le statut CE1 ou révision, le palier, la variante, les réponses admises ou la grille d’observation, l’indice et la correction. Relecture pédagogique requise. Les contenus générés respectent les mêmes bornes. Les résultats restent attachés à la version jouée. Aucun objectif absent du catalogue ne reçoit un statut de maîtrise.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Un item ambigu ou sans référence | Une publication est demandée | L’item reste indisponible et le motif est communiqué au relecteur. |
| b | Une correction mise à jour | L’adulte consulte un ancien résultat | Il retrouve l’énoncé et les critères de la version jouée. |

## Module 1 · Mathématiques CE1

### Nombres entiers et fractions

#### M01 · L’atelier des paquets

**User Story.** En tant qu’enfant, je veux regrouper les objets pour savoir combien j’en ai.

**Règles et jeu · M p. 10–11.** Former, échanger et dénombrer unités, dizaines et centaines, y compris les décompositions non canoniques. Entiers de 0 à 1 000 inclus. Centaine dès la période 1, jusqu’à 1 000 au plus tard en période 2.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 2 centaines, 13 dizaines et 4 unités | Je regroupe dix dizaines | 3 centaines, 3 dizaines, 4 unités et 334 sont reconnus. |
| b | 10 centaines | Je saisis 1 000 | Valider la borne et exclure toute collection supérieure. |

#### M02 · Le message en deux écritures

**User Story.** En tant qu’enfant, je veux passer des mots aux chiffres et inversement pour lire un nombre.

**Règles et jeu · M p. 11.** Associer lecture orale, étiquette en lettres et écriture chiffrée, puis produire la forme demandée. Accepter les graphies traditionnelle et rectifiée valides. Distinguer une erreur de quantité d’une erreur de graphie.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « quatre-cent-six » entendu | Je compose 406 | Valider et expliquer le zéro des dizaines. |
| b | Le nombre 280 | J’écris « deux cent quatre-vingts » | Reconnaître la forme correcte ainsi que « deux-cent-quatre-vingts ». |

#### M03 · Le train des nombres

**User Story.** En tant qu’enfant, je veux comparer et ranger les wagons pour former une suite.

**Règles et jeu · M p. 11.** Choisir <, > ou = puis, dans une tâche séparée, ranger en ordre croissant ou décroissant. Conserver les doublons.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 405 et 450, puis 6 dizaines et 60, puis 501 et 499 | Je compare les trois paires successivement | Les signes attendus sont respectivement <, = et >. |
| b | 310, 301, 130 | Je choisis le rangement décroissant | 310, 301, 130 est validé. En ordre croissant, attendre 130, 301, 310. |

#### M04 · La piste graduée

**User Story.** En tant qu’enfant, je veux retrouver la bonne graduation pour situer un nombre.

**Règles et jeu · M p. 11.** Demi-droite orientée avec graduations régulières et repères suffisants. Choisir un point ou lire sa valeur. Faire varier l’origine visible et le pas.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | De 200 à 250 en cinq intervalles égaux | Je place 230 | Accepter la troisième graduation après 200 et expliquer le pas de 10. |

#### M05 · La file des voyageurs

**User Story.** En tant qu’enfant, je veux trouver le rang d’un personnage pour le placer dans une file.

**Règles et jeu · M p. 11.** Rangs du premier au centième. Indiquer le sens de départ, relier position et nombre de prédécesseurs. Accepter ordinal en lettres ou abrégé selon la consigne.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Une file orientée de 100 enfants | Je désigne celui qui en a 99 devant lui | Le centième est sélectionné et la différence entre rang et quantité est expliquée. |

#### M06 · Les parts du goûter

**User Story.** En tant qu’enfant, je veux relier une fraction à une image pour comprendre les parts égales.

**Règles et jeu · M p. 12–13.** Un seul tout partagé en parts de même aire. Dénominateurs autorisés pour M06 à M08 uniquement parmi 2, 3, 4, 5, 6, 8 et 10. Fractions positives au plus égales à 1. Fractions unitaires dès la période 2, puis non unitaires. Nommer numérateur et dénominateur. Alterner dessin vers écriture et écriture vers dessin.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Trois parts coloriées sur quatre égales | Je choisis 3/4 | Valider et expliquer le rôle de 3 et de 4. |
| b | La carte 4/4 | Je colorie le tout | Valider l’unité. Un dessin en parts inégales ne peut pas servir de partage correct. |

#### M07 · Le duel des bandes

**User Story.** En tant qu’enfant, je veux comparer deux parts pour trouver la plus grande.

**Règles et jeu · M p. 12–13.** Dès la période 4, même tout de référence. Deux familles autorisées, même dénominateur ou deux numérateurs égaux à 1. Superposer les bandes comme aide.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 2/5 et 4/5 | Je choisis 2/5 < 4/5 | Valider en comparant le nombre de cinquièmes. |
| b | 1/3 et 1/6 | Je choisis 1/3 > 1/6 | Montrer que partager davantage réduit chaque part. Exclure 2/3 contre 3/5. |

#### M08 · La mosaïque

**User Story.** En tant qu’enfant, je veux ajouter ou retirer des parts pour compléter un tout.

**Règles et jeu · M p. 13.** Addition ou soustraction à dénominateur commun, résultat positif au plus égal à 1. Conserver l’unité de partage. Aucune simplification exigée.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 2/8 + 3/8 | Je colorie 5 cases sur 8 | Accepter 5/8 et conserver huit parts. |
| b | 4/5 − 3/5 | Je retire trois parts | Valider 1/5. Refuser à la génération 4/5 + 2/5 et 1/3 − 1/2. |

### Calcul mental et opérations

#### M09 · Les égalités mystères

**User Story.** En tant qu’enfant, je veux retrouver une somme, un produit ou un terme caché pour automatiser mes tables.

**Règles et jeu · M p. 14.** Tables d’addition et de multiplication dans les deux sens, trou à gauche ou à droite de l’égalité. Facteurs de 0 à 10. Éviter les inconnues sans solution unique. Introduire les tables progressivement. Les défis courts ne certifient pas les repères chronométrés officiels.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 7 + 5 = □ puis 12 = □ + 5 | Je réponds 12 puis 7 | Valider le calcul direct et la recherche du terme. |
| b | 6 × 4 = □ puis 24 = 6 × □ | Je réponds 24 puis 4 | Valider les deux sens. Ne jamais présenter 0 × □ = 0 à réponse unique. |

#### M10 · Les paires et les quarts de cent

**User Story.** En tant qu’enfant, je veux doubler, partager en deux et compter par 25 pour calculer plus vite.

**Règles et jeu · M p. 14, 16.** Doubles à mémoriser de 1 à 15, de 20 à 50 par 5, puis de 100, 150, 200, 250, 300 et 500. Moitiés des pairs de 2 à 30, des dizaines de 40 à 100 et de 200, 300, 400, 500, 600 et 1 000. Construire 25, 50, 75, 100 par groupes de 25. Distinguer mémorisation et calcul par décomposition.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Double de 35 puis moitié de 1 000 | Je réponds 70 puis 500 | Les deux résultats sont validés séparément. |
| b | Trois groupes de 25 | Je choisis 75 | Afficher 25 + 25 + 25 et le lien avec 3 × 25. |

#### M11 · Les sauts de numération

**User Story.** En tant qu’enfant, je veux déplacer des dizaines ou centaines pour calculer mentalement.

**Règles et jeu · M p. 14–15.** Ajouter et soustraire des dizaines ou centaines entières. Multiplier un entier inférieur à 100 par 10. Montrer les échanges entre rangs. Calcul mental dans les bornes 0 à 1 000, sans calculatrice.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 264 + 50, 314 − 50, 264 + 300, 564 − 300 | Je joue ces cartes successivement | Attendre 314, 264, 564 et 264. |
| b | Départ 72 | Je choisis de multiplier par 10 | 720 est validé et les 72 dizaines sont représentées. |

#### M12 · Le détour par la dizaine

**User Story.** En tant qu’enfant, je veux faire un détour par un nombre rond pour calculer plus facilement.

**Règles et jeu · M p. 15.** Ajouter 9, 19, 29 en ajoutant 10, 20, 30 puis en retirant 1. Soustraire 9 en retirant 10 puis en ajoutant 1 si possible. Accepter une autre démarche exacte.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Départ 46 sur quatre cartes | Je joue +9, +19, +29 puis −9 indépendamment | Obtenir 55, 65, 75 et 37. Pour +19, l’indice montre 46 + 20 − 1. |

#### M13 · L’atelier des colonnes

**User Story.** En tant qu’enfant, je veux aligner mes nombres pour poser une opération.

**Règles et jeu · M p. 13.** Poser additions et soustractions avec ou sans retenue, sans résultat négatif. Prévoir des emplacements pour échanges et retenues. Respecter la méthode de soustraction retenue avec l’adulte. Évaluer séparément pose et résultat.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 268 + 47 | Je place le 7 sous le 8 puis complète la somme | Valider l’alignement et 315. Un résultat juste seul ne valide pas la pose. |
| b | 432 − 158 | Je termine les échanges et saisis 274 | Valider la différence et proposer la vérification par addition. |

#### M14 · Les groupes égaux

**User Story.** En tant qu’enfant, je veux relier les paquets identiques à une multiplication pour compter un total.

**Règles et jeu · M p. 13–14.** Construire des rangées, associer addition répétée et symbole ×. Faire pivoter le rectangle pour observer la commutativité.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 3 rangées de 4 jetons | Je choisis 4 + 4 + 4 puis tourne le plateau | Montrer 3 × 4 = 4 × 3 = 12 sans confondre nombre de rangées et taille d’une rangée. |

### Résolution de problèmes

#### M15 · Les boîtes à histoires

**User Story.** En tant qu’enfant, je veux retrouver le tout ou une partie pour résoudre une histoire.

**Règles et jeu · M p. 16–18.** Une ou deux étapes additives. Comprendre, modéliser, calculer, répondre avec une unité. Proposer des barres parties-tout facultatives sans dévoiler l’inconnue. Une seule invite à la fois.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 18 perles dont 7 rouges, les autres bleues | Je cherche la partie manquante | Valider 11 perles bleues et vérifier 7 + 11 = 18. |
| b | 12 cartes rouges et 8 bleues puis 5 cartes données | Je passe par 20 cartes | Attendre 15 cartes à la fin et un seul résultat de problème. |

#### M16 · Le marché des lots

**User Story.** En tant qu’enfant, je veux organiser des groupes pour résoudre un problème de lots.

**Règles et jeu · M p. 18–19.** Une étape multiplicative pour chercher un total, une taille de groupe ou un nombre de groupes. À deux étapes, associer une étape multiplicative et une additive. Utiliser des groupes dessinés ou des barres. Ne pas exiger deux opérations multiplicatives successives.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 24 billes et 4 sachets égaux | Je partage les billes | Accepter 6 billes par sachet. Avec 6 billes par sachet, attendre 4 sachets. |
| b | 3 boîtes de 6 crayons et 2 crayons isolés | Je demande le schéma puis réponds 20 crayons | Montrer 3 groupes et 2 unités, valider la solution aidée et conserver le détail 18 + 2. |

### Grandeurs et mesures

#### M17 · Le bon instrument

**User Story.** En tant qu’enfant, je veux choisir une unité pour estimer et comparer des longueurs et des masses.

**Règles et jeu · M p. 27.** Choisir cm, m, km, g ou kg selon l’objet. Manipuler 1 m = 100 cm, 1 km = 1 000 m et 1 kg = 1 000 g. Pas de décimaux pour ces grandeurs. Une mesure réelle exige un instrument et une observation.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 1 m 25 cm puis 1 km | Je convertis en centimètres puis en mètres respectivement | Valider 125 cm puis 1 000 m. |
| b | 950 g et 1 kg | Je choisis la masse la plus lourde | Confirmer 1 kg avec l’équivalence en grammes. |

#### M18 · La caisse en euros

**User Story.** En tant qu’enfant, je veux payer et rendre la monnaie pour vérifier un achat.

**Règles et jeu · M p. 27–28.** Manipuler pièces et billets fictifs, composer et comparer plusieurs montants. Relier 100 centimes à 1 €. Utiliser l’écriture à virgule dans le contexte monétaire. Calculer en centimes exacts. Ces euros restent distincts des pièces de récompense.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 2 € et 5 centimes | Je saisis 2,05 € | Accepter 205 centimes équivalents quand le format est libre. Distinguer 2,50 €. |
| b | Un achat de 3,70 € payé avec 5 € | Je rends 1 € et 30 centimes | Accepter toute composition disponible totalisant 1,30 €. |

#### M19 · L’horloge de la journée

**User Story.** En tant qu’enfant, je veux lire et régler les aiguilles pour me repérer dans la journée.

**Règles et jeu · M p. 28–29.** Heures entières, demies, quarts et trois quarts. Préciser matin ou après-midi. Représenter la progression continue de la petite aiguille. Comparer ou calculer des durées simples le même jour.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Cadran à deux heures et quart l’après-midi | Je choisis 14 h 15 | Valider. Le même cadran le matin vaut 2 h 15. |
| b | Départ à 9 h 45 et arrivée à 11 h 30 | Je fais avancer les aiguilles | Valider 1 h 45 et montrer les passages par 10 h et 11 h. |

### Espace, géométrie et données

#### M20 · Le tri des formes

**User Story.** En tant qu’enfant, je veux trier les formes pour reconnaître leurs propriétés.

**Règles et jeu · M p. 33–34.** Séparer figures planes et solides. Faire varier taille et orientation des carrés, rectangles, triangles, triangles rectangles et cercles. Distinguer contour et disque. Pour les cubes, pavés et boules, associer si possible un objet réel à sa représentation. Demander le nom le plus précis si les catégories se recouvrent.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Un carré incliné et un triangle avec angle droit marqué | Je choisis les noms les plus précis | Accepter carré et triangle rectangle, indépendamment de la rotation. |
| b | Une balle, un dé cubique et une boîte rectangulaire non cubique | Je les classe | Attendre boule, cube et pavé droit. Ne pas classer la balle comme cercle. |

#### M21 · Le robot du quadrillage

**User Story.** En tant qu’enfant, je veux coder et suivre un trajet pour rejoindre une case.

**Règles et jeu · M p. 34–35.** Indiquer le départ et l’orientation. Proposer avancer, tourner à gauche ou à droite d’un quart de tour. Une rotation ne déplace pas le robot. Accepter tout parcours autorisé vers la cible.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Colonnes A à D vers la droite, rangées 1 à 4 vers le bas, départ B3 vers le haut | J’avance, tourne à droite et avance | Le robot termine en C2. Une sortie de grille est signalée sans déplacement impossible. |

#### M22 · Les enquêteurs de données

**User Story.** En tant qu’enfant, je veux chercher une valeur pour répondre à une question sur des données.

**Règles et jeu · M p. 38.** Lire l’intersection d’une ligne et d’une colonne ou la hauteur d’une barre. Afficher titres, unités, légende et graduation explicite. Aucun codage par couleur seule.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Un tableau animaux par classe avec 7 à la ligne chats et colonne CE1 | Je croise ces deux en-têtes | Valider 7 chats dans la classe de CE1. |
| b | Une barre atteint quatre intervalles de deux votes | Je réponds 8 | Valider 8 votes et expliquer l’échelle. |

## Module 2 · Français CE1

### Lecture et décodage

#### F01 · La loupe des sons

**User Story.** En tant qu’enfant, je veux repérer les lettres qui produisent un son pour décoder un mot nouveau.

**Règles et jeu · F p. 6.** Associer sons et graphèmes complexes en contexte, par exemple eau, ou, oi, ain, gn. Distinguer lettre muette et lettre appartenant à un graphème. Inclure marques lexicales et grammaticales. Une sélection ne prouve pas la qualité de lecture orale.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Le mot « château » | Je cherche les lettres qui produisent le son final | Le groupe « eau » est validé ensemble et prononcé dans le mot. |
| b | « Les enfants jouent. » | Je sélectionne la terminaison verbale muette | Valider « ent » et faire écouter « jouent » sans prononcer la terminaison séparément. |

#### F02 · La piste des indices

**User Story.** En tant qu’enfant, je veux retrouver un indice dans un texte pour expliquer ma réponse.

**Règles et jeu · F p. 6–7.** Textes courts narratifs, informatifs et prescriptifs, longueur progressive jusqu’à une quinzaine de lignes. Alterner information explicite, inférence simple, reprise pronominale et justification. Autoriser la relecture. Ne pas imposer une inférence si plusieurs lectures restent plausibles.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « Lina prend sa lampe. Elle entre dans la grotte. » | Je cherche qui est « Elle » | Valider Lina et permettre de montrer son nom. |
| b | « Noé secoue son parapluie mouillé en entrant. » | Je choisis le temps probable dehors | Accepter la pluie et relier la réponse au parapluie mouillé, en précisant que le texte le suggère. |
| c | « Le hérisson dort le jour. Il cherche sa nourriture la nuit. » | Je réponds quand il se nourrit | Valider « la nuit » et montrer la seconde phrase. |
| d | « Plie la feuille. Découpe ensuite le triangle. » | Je désigne la première action | Valider « Plie la feuille ». |

#### F03 · Le marque-page sonore

**User Story.** En tant qu’enfant, je veux suivre une ligne et réécouter une phrase pour reprendre ma lecture.

**Règles et jeu · F p. 6–7 et produit C02.** Activer le guidage, écouter, arrêter ou rejouer une phrase. Distinguer l’écoute d’une consigne, celle du texte cible et la lecture à voix haute observée. Le débit de la synthèse ne mesure jamais celui de l’enfant. Une observation adulte porte sur exactitude, ponctuation et expression.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Seule la consigne est lue | Je réponds sans autre aide | La réussite peut rester autonome. |
| b | La voix lit le passage à ma place | Je réponds juste | Inscrire compréhension avec audio. Ne valider ni décodage autonome ni fluence orale. |
| c | Une lecture à haute voix en attente | L’adulte associé renseigne la grille | Conserver l’observation datée sans enregistrer la voix. Le repère de 70 mots par minute ne suffit pas à valider la compréhension. |

### Orthographe lexicale et encodage

#### F04 · Le coffre aux mots

**User Story.** En tant qu’enfant, je veux écouter puis écrire un mot pour en mémoriser l’orthographe.

**Règles et jeu · F p. 11, 18.** Dictée audio de mots fréquents et réguliers déjà travaillés, puis mots moins réguliers étudiés. Donner un contexte aux homophones. Masquer le mot cible avant correction, y compris dans les boutons. Autoriser la réécoute et fournir les caractères accentués. La dictée est le stimulus, pas un indice. Ignorer les espaces extérieurs, conserver les accents significatifs.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Le mot « école » dicté | Je réécoute puis écris « ecole » | Signaler l’accent à vérifier, permettre un second essai puis montrer « école ». |
| b | « Le chat dort. Écris le mot chat. » | J’écris « chat » après deux écoutes | Valider sans pénaliser les réécoutes. |

#### F05 · Les voisins des lettres

**User Story.** En tant qu’enfant, je veux observer les lettres voisines pour choisir la bonne écriture.

**Règles et jeu · F p. 6, 11, 17–18.** Trier des mots selon la valeur de c, g et s. Travailler c devant e, i, y ou a, o, u, les cas ç et qu selon le mot, g doux ou dur, ge et gu, s entre voyelles et ss. Utiliser uniquement des mots relus et présenter les régularités dans leur contexte.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « car », « citron », « garçon », « gare », « girafe » | Je trie les mots selon le son de c ou g | Distinguer le c de car de celui de citron, rapprocher ç du c de citron et distinguer les deux sons de g. |
| b | « poisson » et « poison » | Je relie chaque mot à sa prononciation | Valider les deux associations et attirer l’attention sur ss et s entre voyelles. |

#### F06 · Le laboratoire des familles

**User Story.** En tant qu’enfant, je veux m’aider du contexte et des mots de la même famille pour écrire les lettres difficiles.

**Règles et jeu · F p. 17, section CP, puis p. 18 CE1.** Réinvestir les graphies nasales avec m devant m, b ou p, déjà abordées au CP. Présenter les exceptions étudiées sans généralisation automatique. En CE1, anticiper une consonne finale muette grâce à un dérivé. Suivre séparément ces deux objectifs.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « e…mener », « ja…be » et « la…pe » | Je complète chaque mot par m | Valider emmener, jambe et lampe. Ne jamais corriger « bonbon » en « bombon ». |
| b | « petit » à compléter avec l’aide de « petite » | Je propose t | Montrer la consonne entendue dans « petite » et muette à la fin de « petit ». |

### Grammaire et conjugaison

#### F07 · Le détective de phrases

**User Story.** En tant qu’enfant, je veux repérer les groupes d’une phrase pour comprendre sa construction.

**Règles et jeu · F p. 21.** Repérer limites, sens et ponctuation d’une phrase simple. Sélectionner groupe sujet, verbe et compléments sans demander les sous-types de compléments. Utiliser des exemples non ambigus.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « Le petit chat regarde la lune. » | Je sélectionne successivement les constituants | Valider « Le petit chat », « regarde » et « la lune » dans leurs rôles respectifs. |

#### F08 · Le théâtre des phrases

**User Story.** En tant qu’enfant, je veux reconnaître l’intention et transformer une phrase pour changer son effet.

**Règles et jeu · F p. 21.** Types déclaratif, interrogatif et impératif. Traiter séparément les formes négative et exclamative, qui peuvent se cumuler. Ne pas déduire le type du seul signe final.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « Tu viens. », « Viens-tu ? », « Viens ici ! » | Je choisis les types | Valider respectivement déclaratif, interrogatif et impératif. |
| b | « Ne cours pas ! » | Je sélectionne le type puis les formes | Accepter impératif, négative et exclamative. Le point d’exclamation ne crée pas un quatrième type. |

#### F09 · Les casiers de mots

**User Story.** En tant qu’enfant, je veux classer les mots dans leur phrase pour reconnaître leur nature.

**Règles et jeu · F p. 21.** Six casiers nommés. Garder la phrase visible et distinguer classe et fonction. Prévoir un choix au clavier en remplacement du glissement.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « Lina regarde le petit chat. Elle sourit. » | Je range Lina, regarde, le, petit, chat et Elle | Attendre nom propre, verbe, déterminant, adjectif, nom commun et pronom personnel sujet. |

#### F10 · La chaîne des accords

**User Story.** En tant qu’enfant, je veux transformer un groupe ou une phrase pour accorder les mots liés.

**Règles et jeu · F p. 11, 21.** Faire varier genre et nombre dans le groupe nominal puis personne et nombre du sujet. Montrer les liens entre déterminant, nom et adjectif, puis entre sujet et verbe. Distinguer ces deux compétences dans le suivi.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « le petit voisin » | Je transforme au féminin pluriel | Valider « les petites voisines » et identifier les marques correspondantes. |
| b | « La chatte joue. » | Je passe au pluriel | Attendre « Les chattes jouent. ». Une réponse « Les chattes joue » conserve la réussite du groupe nominal et cible l’accord verbal à reprendre. |

#### F11 · La roue du temps

**User Story.** En tant qu’enfant, je veux choisir la forme d’un verbe pour raconter au bon moment.

**Règles et jeu · F p. 21.** Identifier l’infinitif, puis radical et terminaison des formes simples du premier groupe. Travailler être, avoir et les verbes du premier groupe, aux six personnes, au présent, à l’imparfait, au futur simple puis au passé composé de l’indicatif. Séparer chaque famille et temps dans le bilan. Contrôler auxiliaire et participe. Ne pas ranger « aller » dans le premier groupe.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Sujet « je » et quatre temps dans l’ordre indiqué | Je complète les séries d’être puis d’avoir | Accepter « suis, étais, serai, ai été » et « ai, avais, aurai, ai eu » avec les élisions adaptées dans les phrases. |
| b | Sujet « nous », verbe jouer | Je change le temps de la phrase | Accepter « jouons, jouions, jouerons, avons joué ». Refuser le participe seul au passé composé. |
| c | Le catalogue de conjugaison | L’adulte vérifie la couverture | Pour chaque famille et chacun des quatre temps, les six personnes sont représentées ou la lacune est signalée avant diffusion. |

### Vocabulaire

#### F12 · L’arbre des mots

**User Story.** En tant qu’enfant, je veux rapprocher les mots d’une famille pour comprendre un dérivé.

**Règles et jeu · F p. 17–18.** Associer forme et sens. Observer les préfixes fréquents re-, dé- ou in- et des suffixes comme -ette ou -eur. Ne pas regrouper sur la seule ressemblance graphique.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « faire », « refaire », « défaire », « farine » | Je retire l’intrus | Valider « farine » et comparer le sens des deux préfixes. |
| b | « maison » et « maisonnette » | Je relie les mots | Montrer le sens de petite maison apporté par le suffixe. |

#### F13 · Les cartes de sens

**User Story.** En tant qu’enfant, je veux trouver un mot proche, contraire ou plus précis pour enrichir une phrase.

**Règles et jeu · F p. 17–18.** Donner le contexte de synonymie et d’antonymie. Classer du générique au spécifique. Accepter les réponses équivalentes validées et écarter les choix ambigus.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | « Le train est rapide. » | Je choisis un synonyme puis un contraire de rapide | Accepter « véloce » et « lent » dans ce contexte. |
| b | « caniche », « animal », « chien » | Je classe du plus général au plus précis | Valider animal, chien, caniche et expliquer le lien d’inclusion. |

## Module 3 · Gamification et suivi

### Profils et aventure

#### G01 · Mon carnet

**User Story.** En tant qu’enfant, je veux retrouver mon personnage et mes préférences pour reprendre sans tout régler.

**Règles et jeu · Produit C01–C03.** L’adulte crée le profil avec prénom et avatar. Utiliser une identité interne distincte du prénom. Mémoriser localement avatar, guidage de ligne, choix de police, taille, espacement, audio à la demande et réduction des animations. Ne pas demander de diagnostic. Les réglages ne peuvent abaisser les minima de T01.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Deux profils portant le même prénom | Je change mon avatar et mon surlignage puis rouvre l’application | Seul le profil sélectionné retrouve mes choix, même après redémarrage du serveur local. |

#### G02 · La carte d’aventure

**User Story.** En tant qu’enfant, je veux choisir un monde et voir ma prochaine mission pour progresser à mon rythme.

**Règles et jeu · Produit C03–C04.** Deux mondes accessibles dès le départ, Maths et Français. Chaque étape représente un objectif et un palier. Afficher les étapes accessibles, en cours, terminées et à débloquer par un texte et une icône. Un défi terminé ouvre l’étape de découverte suivante dans le même monde. Les paliers plus difficiles suivent G03. Garder la révision ouverte. Ni achat ni vitesse requis.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Nouveau profil | Je choisis le monde Français | Le premier défi est ouvert et son objectif annoncé. Le premier défi de Maths reste accessible. |
| b | Un défi de cinq questions avec des erreurs | Je termine la dernière correction | L’étape suivante est disponible, une révision est proposée et les étapes ouvertes restent accessibles. |

#### G03 · Le défi adapté

**User Story.** En tant qu’enfant, je veux recevoir un exercice à ma portée pour progresser sans perdre mes acquis.

**Règles et jeu · Produit D5, C03.** Trois paliers par objectif fin et par enfant, découverte accompagnée, pratique autonome, transfert. Commencer au premier. Sur les trois dernières preuves distinctes du palier courant, trois autonomes font monter d’un palier et deux à revoir font proposer un palier plus simple. Sinon maintenir. Rester entre 1 et 3. Repartir avec une fenêtre neuve à chaque changement. Varier les supports sans sortir des bornes CE1. Ne jamais reverrouiller la carte.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Trois réussites autonomes sur trois variantes au palier 1 en comparaison | Je demande la question suivante | Proposer le palier 2 en comparaison uniquement. Mon niveau en dictée ne change pas. |
| b | Deux résultats à revoir et un aidé au palier 2 | Je poursuis | Proposer une variante guidée du palier 1, conserver les résultats et les badges. |
| c | Une seule variante disponible | Je la rejoue trois fois dans le même défi | Ne retenir qu’une preuve et signaler au tableau adulte le manque de variantes. |

#### G04 · Les étoiles et les pièces

**User Story.** En tant qu’enfant, je veux voir mes efforts récompensés pour avoir envie de continuer.

**Règles et jeu · Produit C04.** Barème proposé. Une étoile par question terminée après validation ou lecture de la correction. Une pièce par étoile du défi versée à la clôture. Les étoiles restent cumulées. L’abandon ne retire pas les étoiles acquises. Une reprise conserve le même défi. Aucun gain lié à la vitesse, aucune monnaie réelle ou publicité.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Cinq questions terminées dont deux corrigées | Je clôture puis rouvre le bilan | Cinq étoiles et cinq pièces sont comptabilisées une seule fois. |
| b | Une seule question avec deux essais | Je lis la correction | Une seule étoile, sans retrait de pièce. |

#### G05 · La collection de badges

**User Story.** En tant qu’enfant, je veux retrouver les objectifs déjà réussis pour voir mes progrès.

**Règles et jeu · Produit C04.** À la première acquisition selon G08, attribuer un badge par objectif. Afficher son nom, la date et la raison. Le badge reste dans la collection si une révision devient nécessaire. Le bilan courant reste indépendant.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Un objectif déjà récompensé | J’atteins une seconde fois le statut acquis | Aucun doublon. Le badge initial et sa date restent visibles. |

#### G06 · La boutique du compagnon

**User Story.** En tant qu’enfant, je veux dépenser mes pièces pour personnaliser mon avatar.

**Règles et jeu · Produit C04.** Espace séparé des questions. Afficher prix, aperçu, solde, confirmation et annulation. Accessoires purement visuels, prix fixes en pièces fictives, possession permanente par profil. Débit et ajout à la collection indissociables. Aides et exercices gratuits.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | 7 pièces et un chapeau à 5 pièces | Je confirme deux fois le même achat | Un chapeau disponible, 2 pièces restantes et possibilité de l’équiper sans payer à nouveau. |
| b | 2 pièces et un article à 5 pièces | Je tente l’achat | Solde et collection inchangés. Expliquer simplement combien de pièces manquent. |

### Supervision et historique

#### G07 · L’entrée adulte

**User Story.** En tant qu’adulte (parent ou enseignant), je veux accéder aux seuls profils qui me sont confiés pour superviser les activités.

**Règles et jeu · Produit D1, D4.** Choix proposé parmi les options demandées, code simple défini par l’adulte, sans valeur commune par défaut. Un calcul seul ne contrôle pas l’identité de l’adulte. Vérifier l’autorisation côté serveur pour chaque lecture et modification. Ne pas afficher le code ni le consigner en clair. Limiter les tentatives répétées. Reverrouiller au retour enfant. Le premier rattachement d’un profil relève de l’adulte.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Un profil enfant actif | Une personne saisit un code erroné ou ouvre directement le bilan | Aucune donnée adulte ni commande de réglage n’est accessible. |
| b | Un enseignant identifié et deux enfants dont un seul lui est associé | Il consulte les bilans | Seul le profil associé est accessible. Après retour au jeu, revenir à l’écran précédent exige de nouveau le code. |

#### G08 · Le bilan par objectif

**User Story.** En tant qu’adulte (parent ou enseignant), je veux distinguer les réussites autonomes des besoins de révision pour choisir la prochaine activité.

**Règles et jeu · Produit D4–D5.** Filtrer par enfant, monde, objectif et dates. Pour chaque objectif, montrer statut, palier, date, preuves, aides, résultats et motif. Une preuve est un résultat terminal évaluable. Retenir la première présentation évaluée d’une variante par séance. Exclure les pauses, l’attente et les tâches accomplies par l’audio à la place de l’enfant. Une observation tardive hors palier reste dans l’historique sans modifier le palier. Appliquer le tableau de décision ci-dessous. Aucune moyenne globale ne valide un domaine.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Aucune preuve en conjugaison | Je consulte la fiche | Afficher « Non évalué » et proposer un premier exercice, sans afficher 0 % d’échec. |
| b | Cinq preuves conformes aux critères d’acquisition sur deux séances | J’ouvre le détail | Afficher « Acquis dans l’application » et les preuves datées. Un filtre limité à hier ne recalcule pas le statut courant. |
| c | Deux résultats à revoir sur deux variantes puis une semaine sans activité | Je reviens au tableau | Afficher « À retravailler » et proposer une reprise ciblée, sans pénalité liée au délai. |

#### G09 · Le journal des séances

**User Story.** En tant qu’adulte (parent ou enseignant), je veux retrouver les exercices joués pour comprendre une difficulté.

**Règles et jeu · Produit D4.** Conserver dates, durée active hors pause, mode, objectif, palier, version de question, essais, aides, résultat et décision. Afficher séances ouvertes, suspendues et closes. Conserver les bilans à la fermeture. Pas de voix enregistrée ni de réponse libre brute par défaut. Les activités observées disposent d’une grille datée et attribuée à l’adulte associé.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Une séance close puis un redémarrage | Je filtre par date et ouvre un exercice | Retrouver sa version, ses essais et le motif du résultat sans modifier le suivi. |
| b | Une lecture en attente de relecture | Je renseigne la grille après la séance | Une seule observation datée est ajoutée. Le bilan est actualisé si elle est éligible. |

#### G10 · Le choix de la Fluence

**User Story.** En tant qu’adulte (parent ou enseignant), je veux autoriser ou désactiver la Fluence pour respecter le rythme de chaque enfant.

**Règles et jeu · Produit C03, M p. 14 et F p. 6.** Zen par défaut, sans chronomètre ni pression. L’adulte autorise la Fluence séparément par profil. L’enfant doit encore la choisir volontairement avant chaque défi compatible. Retour en Zen toujours disponible. Mesurer seulement le temps actif et les réussites, sans retirer de points. Distinguer vitesse, exactitude et compréhension. Aucun score extrapolé à partir d’un défi incomplet ou comparé à une norme scolaire si le protocole diffère.

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| a | Autorisation adulte désactivée | L’enfant ouvre un défi | Zen seul est disponible. La vitesse n’influence ni progression ni récompense. |
| b | Autorisation accordée | L’enfant commence sans demander la Fluence | Le défi reste en Zen. |
| c | Une Fluence en cours | L’enfant revient en Zen ou l’adulte retire son autorisation | Arrêter la mesure, masquer le chronomètre et conserver les réponses. Le relevé partiel reste identifié comme tel. |

### Décision de maîtrise pour G08

Appliquer la première ligne vraie, après chaque preuve admissible. Au changement de palier, conserver l’historique complet et redémarrer la mesure d’acquisition au nouveau palier. Le recul pédagogique proposé ne supprime pas les étapes ouvertes.

| Priorité | Condition | Statut |
| --- | --- | --- |
| 1 | Aucune preuve admissible pour l’objectif | Non évalué |
| 2 | Au moins deux résultats à revoir parmi les trois dernières preuves de l’objectif, dès que deux existent | À retravailler |
| 3 | Au palier 3 depuis cinq preuves au moins, quatre réussites autonomes ou plus sur les cinq dernières, dernière autonome, au moins deux séances et trois variantes parmi les cinq | Acquis dans l’application |
| 4 | Tout autre cas avec preuve | En cours de consolidation |

| Cas | Given | When | Then |
| --- | --- | --- | --- |
| G08-d | cinq réussites autonomes sur une seule séance au palier 3 | l’adulte consulte le bilan | afficher « En cours de consolidation », sans délivrer de badge avant une confirmation sur une autre séance. |

## Conditions de validation de cette édition

- **Traçabilité.** Chaque future tâche et chaque test doivent référencer la story et le scénario concernés. Les anciens identifiants F01 à F13 de la version 0.2 étaient transversaux. Les références de cette édition se lisent avec le préfixe de version 0.3 pour éviter toute confusion. Les documents 03 et 04 devront être rapprochés de cette nomenclature avant réalisation.
- **Portée scolaire.** Les problèmes à deux étapes sont additifs ou mixtes. Le travail de la graphie m devant m, b ou p consolide un apprentissage du CP. Les repères de vitesse figurant dans les annexes ne sont pas des conditions de déblocage. Les exemples n’attestent pas la couverture d’une banque d’exercices encore à produire.
- **Arbitrages produit.** Valider le choix du code adulte, les trois paliers, le barème de récompense, les seuils de maîtrise et le déblocage par achèvement. Préciser ultérieurement la durée de conservation, la suppression des historiques et la récupération du code adulte.
- **Recette.** Exécuter les scénarios avec des profils fictifs, documenter la version, les résultats observés et les écarts. Cette livraison décrit la recette, sans conclure que les fonctionnalités sont réalisées.

### Précisions du lot A · T01-c, F04, G02, M01, M06 et M07

Si F04 est ouverte sans voix locale fr-FR, proposer directement la mission suivante disponible du même monde. Ne créer aucune séance de dictée, preuve ou récompense pour ce report. Garder F04 accessible. Si les voix arrivent pendant le choix, rétablir automatiquement le démarrage de la dictée. Permettre aussi une vérification manuelle. Une séance déjà commencée conserve les règles ordinaires de pause et de clôture.

Les périodes sont des repères pédagogiques. Le passage de palier suit G03 et ne dépend ni de la date civile ni de la vitesse.

| Objectif | Repère | Palier 1 | Palier 2 | Palier 3 |
| --- | --- | --- | --- | --- |
| M01 | Centaine en période 1, jusqu’à 1 000 en période 2 | 0 à 200, centaines visibles | Jusqu’à 1 000, échanges de centaines en dizaines | Jusqu’à 1 000, échanges en dizaines et unités |
| M06 | Fractions unitaires dès la période 2 | Une seule part, dans les deux sens | Introduire plusieurs parts, jusqu’au tout | Étendre aux huitièmes et dixièmes |
| M07 | Comparaisons à partir de la période 4 | Deux fractions unitaires | Ajouter les fractions de même dénominateur | Consolider les deux familles sur tous les dénominateurs admis |

Les missions restent distinctes. Terminer une découverte ouvre la suivante sans exiger la maîtrise préalable de tous ses paliers.
