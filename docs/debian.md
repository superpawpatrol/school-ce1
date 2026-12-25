# Debian 13 · Exploiter le carnet à la maison

[Accueil](../README.md) · [Guide du parent](parents.md) · [Voix sur la tablette](voix.md)

Le lancement manuel sur le serveur suffit pour jouer sur ce même ordinateur. Pour une tablette, le serveur doit rester allumé et joignable. L’exemple ci-dessous utilise systemd pour Node et Caddy pour HTTPS. Il suppose un serveur dédié sans autre service sur le port 443. Si un proxy existe déjà, intégrez le site à sa configuration, sans remplacer ses autres sites.

## 1. Préparer l’installation

Les exemples supposent un compte système **school-ce1**, un dépôt **/srv/school-ce1**, Node 24 installé globalement et npm accessible au compte de service. Les commandes sont lancées depuis un compte administrateur avec sudo. Un Node installé uniquement dans le dossier personnel de l’administrateur est incompatible avec la protection des répertoires personnels des unités fournies.

**Installation neuve uniquement.** Vérifiez d’abord que le chemin visé est libre. Pour un dépôt privé, utilisez votre accès Git autorisé. N’inscrivez aucun jeton dans le fichier de service ou l’URL du dépôt.

```bash
sudo apt install git curl
sudo adduser --system --group --home /srv/school-ce1 --no-create-home school-ce1
sudo install -d -o school-ce1 -g school-ce1 -m 700 /srv/school-ce1
sudo -u school-ce1 -H git clone https://github.com/superpawpatrol/school-ce1.git /srv/school-ce1
```

Le répertoire est privé. Pour y entrer, ouvrez un terminal administrateur avec `sudo -i`. Lancez les commandes npm sous l’identité du service.

```bash
cd /srv/school-ce1
sudo -u school-ce1 -H node --version
sudo -u school-ce1 -H npm --version
sudo -u school-ce1 -H cp .env.example .env
sudo -u school-ce1 -H npm ci
sudo -u school-ce1 -H npm run db:init
sudo -u school-ce1 -H npm run db:init
sudo -u school-ce1 -H node --test
```

Au premier passage, créez l’adulte directement dans le terminal. Le deuxième passage conserve ce compte. Si Node ne donne pas une version 24.x, arrêtez avant l’installation des dépendances. Les prérequis de compilation éventuels sont indiqués dans le [README](../README.md#démarrer-sur-debian-13).

**Installation existante.** Conservez le compte propriétaire, la configuration, les données et le chemin existants. Faites la [sauvegarde préalable](../README.md#actualiser-une-installation-existante). Adaptez les chemins, le groupe et le compte dans les unités ci-dessous. Si vous travaillez sous `/home`, `ProtectHome=true` masque ce chemin. Préférez un répertoire privé dédié sous `/srv`. Ne recréez ni l’adulte ni la base.

## 2. Démarrer automatiquement avec systemd

Arrêtez toute instance lancée par `npm start`. Depuis le dépôt, dans un terminal administrateur, contrôlez le chemin de Node. Les exemples utilisent un chemin absolu sans espace. Utilisez un exécutable système administré, accessible au compte de service.

```bash
cd /srv/school-ce1
NODE_BIN=$(sudo -u school-ce1 -H sh -c 'command -v node')
"$NODE_BIN" --version
sudo install -d -o school-ce1 -g school-ce1 -m 700 /var/backups/school-ce1
for unit in school-ce1.service school-ce1-backup.service school-ce1-backup.timer
do
  sed "s|/usr/bin/node|$NODE_BIN|g" "docs/debian/$unit" | sudo tee "/etc/systemd/system/$unit" >/dev/null
done
sudo systemd-analyze verify /etc/systemd/system/school-ce1*.service /etc/systemd/system/school-ce1-backup.timer
sudo systemctl daemon-reload
sudo systemctl enable --now school-ce1.service
sudo systemctl status school-ce1.service --no-pager
curl -fsS http://127.0.0.1:3000/ | grep '<title>'
```

Modèle fourni dans [school-ce1.service](debian/school-ce1.service). Le dernier test vaut pour l’origine HTTP initiale. En cas d’échec, lire `sudo journalctl -u school-ce1.service -n 40 --no-pager`. Contrôler le chemin de Node, les droits sur `data/`, l’initialisation et le port. Après modification du fichier `.env`, utiliser `sudo systemctl restart school-ce1`. Après modification d’une unité, exécuter d’abord `sudo systemctl daemon-reload`.

## 3. Raccorder la tablette en HTTPS

Exemple à adapter au réseau familial.

| Élément | Valeur d’exemple |
| --- | --- |
| Adresse privée réservée au serveur dans le routeur | `192.168.1.20` |
| Enregistrement A dans le DNS local | `ecole.maison.test` vers `192.168.1.20` |
| Adresse à mettre en favori | `https://ecole.maison.test` |
| Application en arrière-plan | `http://127.0.0.1:3000` |

Vérifiez depuis un autre appareil du même réseau que le nom renvoie la bonne adresse. Un routeur sans DNS local configurable nécessite un résolveur local ou un nom déjà géré. Modifier uniquement le fichier hosts du serveur ne configure pas la tablette. Réservez TCP 443 au réseau familial dans le pare-feu, sans redirection de port Internet. Gardez Node sur la boucle locale. Le réseau invité peut interdire la communication entre appareils.

### Installer le proxy

Le [Caddyfile fourni](debian/Caddyfile) lie le site à l’adresse privée, utilise une autorité de certification locale et transmet les requêtes à Node. Conservez les en-têtes Host et Origin d’origine. Le modèle désactive la redirection HTTP automatique et l’installation automatique de l’autorité dans les magasins de confiance. Utilisez directement HTTPS.

Sur une machine dédiée, après vérification des ports 80 et 443 avec `sudo ss -ltnp`, installez Caddy. Le paquet peut lancer son site par défaut. Limitez les accès réseau avant l’installation.

```bash
sudo apt update
sudo apt install caddy curl openssl
sudo cp -a /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.avant-ce1-$(date +%s)"
sudo install -m 644 docs/debian/Caddyfile /etc/caddy/Caddyfile
sudoedit /etc/caddy/Caddyfile
sudo -u caddy -H caddy validate --config /etc/caddy/Caddyfile
```

Remplacez l’adresse et le nom dans le fichier avant validation. Dans `/srv/school-ce1/.env`, modifiez les deux lignes existantes en tant que propriétaire avec `sudo -u school-ce1 -H nano .env` ou votre éditeur habituel.

```dotenv
PORT=3000
ORIGIN=https://ecole.maison.test
```

L’origine est unique et sans barre finale. Si vous utilisez un port HTTPS non standard, ajoutez-le au nom du site dans Caddy et à ORIGIN. Ne laissez pas une ancienne valeur exportée dans l’environnement. Une fois l’origine HTTPS configurée, ouvrez le carnet avec cette adresse, y compris depuis le serveur.

```bash
sudo systemctl restart school-ce1
sudo systemctl enable --now caddy
sudo systemctl reload caddy
sudo systemctl status caddy --no-pager
```

### Vérifier la confiance avant de saisir le code

```bash
racine=/var/lib/caddy/.local/share/caddy/pki/authorities/local/root.crt
sudo openssl x509 -in "$racine" -noout -subject -fingerprint -sha256
sudo curl -fsS --noproxy '*' --cacert "$racine" \
  --resolve ecole.maison.test:443:192.168.1.20 https://ecole.maison.test/ | grep '<title>'
```

Adaptez également les valeurs de cette commande. Elle teste TLS et le proxy en contournant la résolution DNS. Refaites le test sans l’option `--resolve` pour contrôler aussi le DNS. Si le certificat est absent, consultez `sudo journalctl -u caddy -n 40 --no-pager` et vérifiez le compte et le répertoire de données de Caddy.

1. Transférez uniquement le **certificat public root.crt** par un moyen privé maîtrisé. Comparez son empreinte SHA-256 à celle relevée sur le serveur. Ne transférez aucune clé privée. Une autorité ajoutée peut faire accepter d’autres certificats signés par elle. Limitez cette confiance aux appareils administrés par la famille.
2. Sur iPad, installez le profil puis activez la confiance pour cette racine dans **Réglages → Général → Informations → Réglages des certificats**. Sur Android, recherchez **Installer un certificat** dans les paramètres de sécurité et choisissez une autorité de certification. Les politiques de certains appareils interdisent cette opération. Voir [Apple](https://support.apple.com/fr-fr/102390) et [Google](https://support.google.com/pixelphone/answer/2844832?hl=fr).
3. Ouvrez le favori sur la tablette. Arrêtez-vous à toute alerte de certificat. Vérifiez le nom, l’heure, l’autorité et, si nécessaire, le magasin de certificats propre au navigateur. N’ignorez pas l’avertissement.
4. Connectez-vous, ouvrez un carnet fictif et essayez la [voix hors Internet](voix.md). Une erreur 403 après la connexion invite à contrôler ORIGIN, le nom exact, le port et la conservation des en-têtes. Redémarrez Node après modification.

Pour revenir à l’accès sur le serveur seul, arrêtez le proxy dédié, remettez `ORIGIN=http://127.0.0.1:3000`, redémarrez le service et retirez la confiance ajoutée si elle ne sert plus. Ne coupez pas un proxy partagé. Références [Caddy sous systemd](https://caddyserver.com/docs/running) et [HTTPS local](https://caddyserver.com/docs/automatic-https).

## 4. Programmer et éprouver les sauvegardes

Le [service de sauvegarde](debian/school-ce1-backup.service) utilise le même script que `npm run db:backup`. Le [minuteur](debian/school-ce1-backup.timer) vise 20 h, heure locale du serveur. Avec `Persistent=true`, une exécution manquée peut être rattrapée au prochain démarrage. Contrôlez le fuseau avec `timedatectl`.

Après installation des unités de la section 2, lancez une première copie et vérifiez le résultat avant d’activer le minuteur.

```bash
sudo systemctl start school-ce1-backup.service
sudo journalctl -u school-ce1-backup.service -n 12 --no-pager
sudo ls -lt /var/backups/school-ce1
sudo systemctl enable --now school-ce1-backup.timer
sudo systemctl list-timers school-ce1-backup.timer
```

Le service ponctuel peut être inactif après une exécution réussie. Chaque dossier doit contenir au minimum `school-ce1.sqlite` et `receipts.key`. La vérification SQLite peut aussi laisser des fichiers auxiliaires. Le dossier contient des données personnelles et doit rester privé.

**Exemple de politique familiale à ajuster.** Conserver sept copies quotidiennes et quatre hebdomadaires, dont une copie sur un autre support privé. Le minuteur ne supprime rien. Vérifiez l’espace disponible chaque semaine. Avant tout tri manuel, contrôlez la copie externe et faites un [essai de restauration isolé](../README.md#contrôler-une-copie-isolée) avec le compte propriétaire. Comparez au moins une séance suspendue, les réglages, un solde et le bilan. Conservez aussi la révision Git, les fichiers de configuration et la procédure de récupération de l’accès HTTPS.

Pour arrêter la planification, utilisez `sudo systemctl disable --now school-ce1-backup.timer`. Les sauvegardes existantes restent en place.

## 5. Mettre à jour sans lancer une deuxième instance

Dans le dépôt géré par systemd, commencez par une copie vérifiée puis arrêtez le service et suspendez le minuteur s’il est actif. Suivez la [procédure de mise à jour](../README.md#actualiser-une-installation-existante) avec le compte propriétaire. Après les tests, remplacez `npm start` par `sudo systemctl start school-ce1` depuis le compte administrateur. Relancez le minuteur si vous l’aviez suspendu. Si une étape échoue, préservez les données et le message d’erreur avant toute restauration. Pour un dépôt privé, le compte qui met à jour le code doit disposer d’un accès Git autorisé.
