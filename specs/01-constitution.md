# 01 · Constitution de school-ce1

**Version 0.3 · 25 décembre 2026 · Soumise à validation**

Cette constitution fixe les règles communes à tous les écrans, contenus, composants et traitements du projet. Après validation, toute évolution doit les respecter. Une modification de ces règles exige une révision explicite du présent document et la validation du porteur du projet.

## C01 · Public, langue et bienveillance

L’interface est conçue en priorité pour un enfant de **7 ans en CE1**, qui travaille à son rythme sous la supervision d’un adulte.

- Toute l’interface est en français, y compris l’espace adulte, les messages d’erreur, les aides, les libellés accessibles, les réglages et les récompenses.
- Pour l’enfant, employer des phrases courtes, des mots concrets et une consigne à la fois. Nommer les actions avec des verbes simples comme « Écouter », « Vérifier » ou « Réessayer ».
- Encourager l’effort et expliquer la prochaine action. Proscrire les reproches, les comparaisons entre enfants et les messages culpabilisants.

## C02 · Confort de lecture et dyslexie

### C02.1 · Typographie

Embarquer localement une police dédiée à la lisibilité, par exemple OpenDyslexic ou Atkinson Hyperlegible, et une police de secours locale telle que Lexend. Aucun téléchargement depuis un service tiers ne doit être nécessaire à la lecture.

| Propriété | Règle minimale vérifiable |
| --- | --- |
| Taille du texte | 18 px CSS au minimum, y compris les boutons, légendes, aides et retours |
| Interligne | Au moins 1,5 fois la taille du texte |
| Espacement des lettres | Augmenté par rapport à l’espacement normal de la police, y compris en cas de repli |
| Agrandissement | Le zoom reste disponible, sans perte de consigne ni d’action |

### C02.2 · Guidage visuel et couleurs

- Proposer au moins une aide activable et désactivable par l’enfant ou l’adulte parmi l’alternance de couleurs par syllabe et le surlignage de la ligne en cours.
- Préserver l’orthographe et la lecture vocale des mots lorsque le guidage est actif. Une syllabation incertaine ne doit pas être présentée comme correcte.
- Utiliser des fonds pastel doux et un texte foncé lisible. Le noir pur `#000` sur blanc pur `#FFF` est interdit, y compris sous toute notation équivalente.
- Pour rendre le contraste vérifiable, retenir un rapport minimal de **4,5 pour 1** entre le texte et son fond, y compris pour chaque couleur de syllabe et chaque surlignage. Doubler tout signal de couleur d’un texte ou d’un symbole explicite.

### C02.3 · Lecture à la demande

Intégrer la synthèse vocale de la **Web Speech API** en français de France (`fr-FR`). Toutes les consignes, toutes les questions et tous les boutons doivent pouvoir être lus à la demande.

- Permettre d’écouter le nom d’un bouton sans déclencher son action, au clavier comme au pointeur ou au toucher.
- Permettre d’arrêter et de relancer la lecture. Éviter la superposition de voix. Ne jamais lire par anticipation une réponse ou une correction masquée.
- La lecture d’un énoncé ne consomme aucun essai. Si elle modifie la compétence évaluée, le bilan doit le préciser.
- Vérifier la disponibilité d’une voix française locale sur chaque appareil cible. En cas d’indisponibilité, garder le texte et les commandes accessibles, informer l’adulte en français et signaler la réserve de recette. Ne pas basculer silencieusement vers un service distant.

## C03 · Attention et TDAH

### C03.1 · Une tâche à la fois

Dans le parcours enfant, afficher **une seule tâche ou question par écran**. Conserver uniquement les éléments utiles à sa réalisation, à son accessibilité, à sa progression et à la pause. Écarter les animations décoratives continues, sons automatiques, notifications et sollicitations concurrentes.

### C03.2 · Défis courts

Chaque défi comporte **5 à 8 questions** et vise **3 à 5 minutes** d’activité. Cette durée sert à dimensionner les contenus. Son dépassement ne ferme jamais le défi et ne dégrade aucun résultat.

Afficher une barre de progression accompagnée d’un repère lisible, par exemple « Question 3 sur 6 ». Un nouvel essai conserve le même numéro. Une pause permet de reprendre sans perdre les réponses validées.

### C03.3 · Retour pédagogique

Donner un retour immédiat après chaque validation. En cas d’erreur, expliquer simplement une piste de résolution et permettre un nouvel essai sans pénalité. Pour une activité nécessitant un adulte, confirmer immédiatement la prise en compte et indiquer que l’observation reste à faire.

> « Tu as déjà trouvé les dizaines. Compte maintenant les unités, puis essaie encore. »

### C03.4 · Maîtrise du temps

| Mode | Comportement obligatoire |
| --- | --- |
| **Zen** | Mode par défaut. Aucun chronomètre visible, compte à rebours, alerte de vitesse, délai imposé ou récompense conditionnée à la rapidité. |
| **Fluence** | Activation volontaire et explicite. Expliquer la mesure avant le départ. Permettre à tout moment de désactiver le chronomètre et de revenir en mode Zen sans perdre les réponses déjà validées. |

Le mode Fluence ne s’active jamais automatiquement selon l’âge, le palier ou les erreurs. Le rythme de l’enfant ne doit pas bloquer l’accès au parcours ordinaire.

## C04 · Motivation et récompenses

Les quatre mécanismes suivants font partie du périmètre obligatoire.

| Mécanisme | Règle |
| --- | --- |
| Étoiles | Valoriser les efforts et les réussites. Une erreur ou une pause ne retire aucune étoile acquise. |
| Badges de maîtrise | Relier chaque badge à une compétence et à un critère de maîtrise explicite, consultable par l’adulte. |
| Avatar ou compagnon | Permettre à l’enfant de personnaliser son personnage dans un espace dédié. |
| Éléments visuels à débloquer | Proposer des personnalisations accessibles en mode Zen, sans conditionner l’accès aux exercices ou aux aides. |

Les récompenses restent discrètes pendant la question. Réserver les choix de personnalisation à un moment distinct. Les étoiles et les accessoires ne sont jamais des preuves de maîtrise scolaire.

## C05 · Socle technique strict

| Couche | Technologie imposée |
| --- | --- |
| Structure et sémantique | HTML5 |
| Présentation et adaptation aux écrans | CSS3 |
| Comportements et logique applicative | JavaScript natif, organisé en modules ES (ES Modules) |
| Persistance | SQLite |
| Hébergement | Serveur Debian 13 local |

Aucun framework lourd. Ne pas substituer de framework au JavaScript natif, de préprocesseur obligatoire au CSS3 ou de base distante à SQLite. Le mécanisme d’accès à SQLite et l’environnement d’exécution restent à spécifier avant leur réalisation. La présente constitution n’autorise aucune pile supplémentaire.

## C06 · Traçabilité SDD obligatoire

**Aucune fonctionnalité ne peut être codée sans exigence préalable dans [02-functional-spec.md](02-functional-spec.md), à la racine du répertoire `/specs`.**

1. Avant la première ligne de code, retrouver dans ce fichier un identifiant stable, le comportement attendu et au moins un critère d’acceptation observable.
2. En cas d’absence du fichier, d’exigence manquante ou de contradiction avec la constitution, suspendre la réalisation concernée et compléter les spécifications en premier.
3. Relier la tâche, la modification et sa preuve de recette à cet identifiant et aux articles applicables. Une mention dans la constitution seule ne suffit pas à autoriser le développement.
4. Si le comportement demandé évolue, mettre à jour la spécification fonctionnelle avant le code, puis vérifier les conséquences sur l’architecture et les tâches.

## Contrôle avant acceptation

| Article | Preuve minimale attendue |
| --- | --- |
| C01 | Parcourir les interfaces enfant et adulte, y compris les erreurs, et vérifier la langue et le ton. |
| C02 | Mesurer les styles et contrastes avec police principale et de secours. Activer le guidage. Écouter chaque type de texte et de bouton sans action involontaire. Tester aussi l’absence de voix. |
| C03 | Tester des défis de 5 et 8 questions, une erreur suivie d’un nouvel essai, une pause, un dépassement de 5 minutes en Zen et le retour de Fluence vers Zen. |
| C04 | Obtenir une étoile et un badge selon leurs critères, personnaliser le compagnon et utiliser un élément débloqué sans quitter le mode Zen. |
| C05 | Examiner les dépendances, les ressources locales, les modules et le stockage effectif. |
| C06 | Vérifier pour chaque fonctionnalité le lien entre exigence antérieure au code, tâche, modification et preuve de recette. |

Une règle applicable non satisfaite empêche de déclarer la fonctionnalité conforme. Consigner le point restant et son critère de résolution.
