# School CE1 · Mon carnet

Application locale de mathématiques et de français pour un enfant de CE1 accompagné par un adulte. Deux mondes, 51 objectifs, des défis de 5 à 8 questions et un bilan par profil. L’interface et les polices sont servies localement. Le serveur Node.js 24 utilise HTTP natif et SQLite via better-sqlite3. Le navigateur exécute des modules JavaScript sans compilation.

[Recette finale du lot E](docs/recette-finale.md) · Essais supervisés possibles. La validation sur appareil reste ouverte.

## Par où commencer ?

| Votre besoin | Guide |
| --- | --- |
| Accompagner un enfant dès aujourd’hui | [Guide du parent en cinq minutes](docs/parents.md) |
| Régler la lecture, les pauses ou le mode Zen | [Réglages expliqués et illustrés](docs/parents.md#2-essayer-les-réglages-ensemble) |
| Installer la voix française et tester une dictée | [Voix locale sur ordinateur ou tablette](docs/voix.md) |
| Comprendre les résultats et choisir le prochain défi | [Lire le bilan](docs/parents.md#4-lire-le-bilan-et-choisir-la-prochaine-séance) |
| Tester sur un seul ordinateur | [Démarrage manuel](#démarrer-sur-debian-13) |
| Installer un serveur permanent et raccorder une tablette | [Debian 13, systemd, HTTPS et sauvegardes](docs/debian.md) |

**Premier essai pour le parent.** Connectez-vous, créez un carnet, choisissez **Réglages** puis **Ouvrir** à côté du prénom. Commencez par cinq questions en Zen. Pour retrouver les résultats, choisissez **Verrouiller**, reconnectez-vous puis ouvrez **Bilan**. Les captures utilisent un profil fictif.

[![Exemple de lecture guidée avec Lina](docs/images/lecture.png)](docs/parents.md)

## Démarrer sur Debian 13

Ce parcours lance le serveur dans le terminal. Pour une installation permanente neuve sous `/srv`, commencez directement par le [guide du serveur](docs/debian.md) afin de ne pas créer deux bases.

Utiliser un compte local dédié, sans droits administrateur, dans son répertoire privé. Prévoyez Git, Node.js 24.x avec npm, de l’espace inscriptible sur disque local et un navigateur récent. Contrôlez la version de Node avant de poursuivre avec npm. En cas de compilation du pilote natif, prévoir Python 3, make, g++ et les en-têtes Node 24. Le clonage et la première installation demandent l’accès au dépôt et au registre npm, ou des copies déjà disponibles.

```bash
umask 077
git clone https://github.com/superpawpatrol/school-ce1.git
cd school-ce1
node --version
npm --version
cp .env.example .env
npm ci
node -e "const db=require('better-sqlite3')(':memory:'); console.log(db.prepare('select sqlite_version()').pluck().get()); db.close()"
npm run db:init
npm run db:init
node --test
npm start
```

`npm ci` installe les versions du verrou. `npm install` est également utilisable pour le développement. Le premier `db:init` exige un terminal interactif. Saisir un identifiant de 1 à 48 lettres ASCII, chiffres, tirets ou tirets bas, un prénom, puis un code personnel de 6 à 12 chiffres deux fois. La saisie du code est masquée. Aucun code par défaut. Conserver ces informations dans un endroit privé. Le deuxième passage ne doit plus les demander.

Ouvrir [Mon carnet sur cet ordinateur](http://127.0.0.1:3000). Se connecter, créer un carnet, puis choisir **Ouvrir**. Dans Mathématiques, choisir **Le train des nombres** puis **Commencer**. Pour ranger, sélectionner une carte, puis sa place. Répondre aux cinq questions et ouvrir le bilan. Les corrections comptent comme effort. Le défi terminé ouvre la mission suivante du même monde. Arrêter le serveur avec Ctrl+C.

### Actualiser une installation existante

Si systemd gère le service, suivre les [consignes de mise à jour du serveur](docs/debian.md#5-mettre-à-jour-sans-lancer-une-deuxième-instance). Depuis le dépôt, préserver le fichier `.env` existant. Avant de changer le code, arrêter le service et conserver une copie privée complète de `data/`, de la configuration et de la révision actuelle. Sur une version antérieure à l’itération 5, la commande de sauvegarde intégrée peut manquer.

```bash
umask 077
archive=$(mktemp -d "$HOME/ce1-avant-mise-a-jour.XXXXXX")
cp -a data "$archive/"
if test -f .env; then cp .env "$archive/"; fi
git rev-parse HEAD > "$archive/revision"
git pull --ff-only
npm ci
npm run db:init
node --test
npm start
```

Les migrations vérifient leurs empreintes. L’amorçage complète le catalogue sans réinitialiser les profils. Les missions précédemment entamées restent accessibles.

## Accès et voix

- `PORT` vaut 3000 par défaut. Pour changer de port en HTTP, adapter aussi `ORIGIN` dans `.env` avec le même port et l’adresse 127.0.0.1. Redémarrer après modification.
- Pour une tablette du réseau privé, prévoir un nom DNS local et un proxy HTTPS sur la machine du service, avec certificat reconnu par la tablette. Transmettre les requêtes à `http://127.0.0.1:3000` en préservant Host avec son port public éventuel et Origin. Déclarer par exemple `ORIGIN=https://ecole.maison.test` sans chemin ni barre finale. Garder l’accès restreint au réseau privé. Éviter la journalisation des données enfant et des requêtes d’API. Ne pas exposer ce service sur Internet.
- L’utilisation quotidienne fonctionne sans Internet lorsque le serveur reste accessible. Installer une voix française locale fr-FR sur **l’appareil de lecture**. Vérifier la consigne et « Écouter un bouton ». Le prochain appui prononce son libellé sans agir. Échap coupe la voix. Sans voix locale, la préparation de la dictée propose de vérifier la voix ou de passer à la prochaine mission disponible sans consommer d’essai. Aucune synthèse distante de secours.
- Le mode Zen est initial. Dans les réglages adultes, autoriser éventuellement la Fluence. L’enfant doit la choisir au départ d’un défi compatible. Une révocation arrête le chronomètre et laisse une mesure partielle.

## Utiliser le carnet

**Enfant.** Une étoile par question traitée. Les pièces sont versées une fois à la fin du défi. Une pause conserve le rang. Les deux accessoires du renard coûtent chacun cinq pièces fictives. L’aperçu et l’annulation sont gratuits. Rééquiper un accessoire possédé ne débite rien. La collection garde les badges acquis, même lors d’une révision.

**Adulte.** Verrouiller le carnet, puis se reconnecter. L’entrée dans le jeu révoque la session adulte. Cinq codes erronés en quinze minutes déclenchent une temporisation. Les sessions expirent après 15 minutes d’inactivité adulte ou 60 minutes enfant. Les seuls profils accessibles sont les profils associés. La création du premier adulte est locale. La gestion d’autres comptes adultes et la récupération automatique du code ne sont pas proposées dans l’interface.

Dans **Bilan**, filtrer les séances et compteurs par matière, objectif et dates de Paris (début compris, fin exclue). Ouvrir un objectif pour consulter son dernier statut et ses preuves historiques. Les dates ne recalculent pas la maîtrise. Ouvrir une séance pour retrouver les versions, les essais, les aides et les décisions. Une lecture orale déposée puis clôturée apparaît dans **Lectures à valider**. Renseigner une seule fois les trois critères. La voix de l’enfant et ses réponses libres brutes ne sont pas archivées.

## Sauvegarder et restaurer

La base `data/school-ce1.sqlite` fonctionne en mode WAL. Les fichiers associés peuvent contenir des changements récents. La clé privée `data/receipts.key` sert au rejeu des requêtes. Préserver ensemble la base et la clé. Ne jamais copier uniquement le fichier principal à chaud.

À la racine, la commande suivante crée un nouveau dossier privé, utilise l’API de sauvegarde SQLite, vérifie son intégrité et copie la clé. Elle peut être exécutée pendant le fonctionnement. Sans argument, la destination est `backups/`.

```bash
umask 077
npm run db:backup -- "$HOME/sauvegardes-ce1"
```

Conserver le chemin affiché, la révision Git correspondante, le fichier package-lock.json et la configuration séparément. Prévoir une seconde copie sur un support privé distinct. Il n’y a pas de purge automatique.

### Contrôler une copie isolée

Depuis la racine du dépôt avec les dépendances installées, saisir le chemin absolu du dossier de sauvegarde demandé. Utiliser la révision correspondante. Ces commandes laissent intact le répertoire en service.

```bash
set -e
umask 077
read -r -p "Dossier de la sauvegarde : " copie
essai=$(mktemp -d)
cp -a db public server package.json package-lock.json node_modules "$essai/"
mkdir "$essai/data"
cp "$copie/school-ce1.sqlite" "$copie/receipts.key" "$essai/data/"
cd "$essai"
node --input-type=module -e "import {verify} from './server/storage/backup.js'; verify('data/school-ce1.sqlite'); console.log('Intégrité et clés étrangères vérifiées')"
npm run db:init
PORT=3100 ORIGIN=http://127.0.0.1:3100 npm start
```

Sur [la copie de contrôle](http://127.0.0.1:3100), comparer bilan, soldes, préférences et rang du défi suspendu. Arrêter la copie. Pour la remise en service, arrêter l’instance principale, archiver intégralement son ancien `data/`, créer un répertoire privé vide puis y remettre les deux fichiers de la sauvegarde vérifiée. Ne pas mélanger de vieux fichiers WAL avec la copie. Relancer `npm run db:init` et `npm start` avec la configuration d’origine.

## Tests et dépannage

Pour la qualification étendue du lot E sur Linux x64, exécuter les commandes suivantes depuis le dépôt après `npm ci`. Les dépendances de test navigateur restent facultatives pour jouer.

```bash
npm ci --prefix tests/e2e
npm run test:lot-e
```

Le rapport est généré dans `tests/reports/lot-e.json`. La commande `npm run test:lot-c` reste disponible sans les quatre séries de rendus. Voir le [protocole](tests/e2e/README.md) et les [preuves des 99 scénarios](tests/manual/lot-c.md). La synthèse simulée et le toucher émulé ne permettent pas de conclure sur l’appareil de l’enfant.

- `node --test` ou `npm test` utilise des bases temporaires. `node --test tests/sqlite/restore.test.js` contrôle la restauration. Les manipulations navigateur sont documentées séparément dans la [recette](tests/manual/accessibility.md).
- Si le pilote natif échoue, vérifier Node 24, l’architecture et les outils de compilation, puis réinstaller les dépendances sur la machine cible. Ne pas transférer des modules compilés pour une autre plateforme.
- Si l’initialisation échoue, vérifier les permissions, l’espace libre et la révision des migrations. Conserver la base et la clé, puis diagnostiquer sur une copie.
- Une erreur 403 après passage à HTTPS invite à vérifier l’origine exacte, le Host du proxy et la session. En cas de révision obsolète, recharger le carnet. Si le port est occupé, arrêter l’ancienne instance ou changer le couple PORT et ORIGIN.
- Le bilan est pédagogique. Il ne constitue ni un diagnostic ni une certification scolaire. Les voix, la durée de travail et le confort tactile doivent être qualifiés sur l’appareil cible.

Voir le [plan SDD](specs/04-tasks.md), la [constitution](specs/01-constitution.md), les [spécifications fonctionnelles](specs/02-functional-spec.md) et [l’architecture](specs/03-architecture-spec.md).
