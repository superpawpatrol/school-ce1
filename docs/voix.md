# Installer et vérifier la voix française

[Guide du parent](parents.md) · [Accueil](../README.md)

**Installez la voix sur l’appareil qui affiche le carnet.** Si le serveur Debian est dans un bureau et l’enfant utilise une tablette, c’est la tablette qui parle. Le premier téléchargement peut nécessiter Internet. Aucune autorisation de microphone n’est nécessaire.

## Choisir une voix française de France

Les noms de menus changent selon les versions. Utilisez la recherche des réglages si nécessaire. Les navigateurs cités sont des points de départ pour les essais.

| Appareil et navigateur à essayer | Installation |
| --- | --- |
| Windows 11 · Edge ou Chrome | Dans **Paramètres → Heure et langue → Voix**, cherchez la gestion des voix, puis **Ajouter des voix**. Sélectionnez **Français (France)** et attendez la fin du téléchargement. L’option d’ajout de voix classiques du Narrateur mène aussi à ces réglages. [Aide Microsoft](https://support.microsoft.com/en-gb/accessibility/windows/narrator/appendix-a-supported-languages-and-voices) |
| iPad ou iPhone · Safari | Dans **Réglages → Accessibilité**, cherchez **Contenu énoncé** ou **Lire et énoncer** selon la version. Dans **Voix**, sélectionnez le français de France, téléchargez une voix puis écoutez son aperçu. [Aide Apple](https://support.apple.com/fr-fr/111798) |
| Android · Chrome | Dans **Paramètres → Accessibilité → Sortie de la synthèse vocale**, ouvrez les réglages du moteur, choisissez l’installation des données vocales et téléchargez le français de France. Lancez l’exemple du moteur. [Aide Google](https://support.google.com/accessibility/android/answer/6006983?hl=fr) |
| macOS · Safari | Dans **Réglages Système → Accessibilité**, ouvrez les réglages de lecture à voix haute. Sous la voix système, gérez les voix et téléchargez une voix française de France. [Aide Apple](https://support.apple.com/fr-fr/guide/mac-help/mchlp2290/mac) |
| Debian avec bureau · Firefox ou Chromium | Sur le poste graphique, l’administrateur peut installer `speech-dispatcher` et `speech-dispatcher-espeak-ng` avec APT. Depuis la session de l’enfant, essayer `spd-say -l fr "Bonjour"`. Vérifier ensuite ce que le navigateur propose réellement. [Paquets Debian](https://packages.debian.org/trixie/speech-dispatcher) |

Fermez complètement le navigateur puis rouvrez le carnet. Une voix qui fonctionne dans le système peut manquer dans le navigateur. School CE1 accepte uniquement une voix annoncée comme locale avec la langue `fr-FR` ou `fr_FR`. Une voix marquée simplement `fr`, une voix distante ou une autre région ne satisfait pas ce contrôle. Voir la [propriété localService de la Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService).

## Faire un essai hors Internet

1. Gardez le Wi-Fi familial et le serveur accessibles. Pour tester hors Internet, coupez seulement l’accès au réseau extérieur si vous pouvez le faire sans interrompre les autres utilisateurs. Rechargez la page.
2. Sur un défi, touchez le haut-parleur de la consigne. Vérifiez le volume et la sortie audio. Essayez **Arrêter la lecture** pendant la phrase ou utilisez Échap.
3. Choisissez **Écouter un bouton**, puis **Vérifier**. Le nom doit être prononcé sans avancer ni compter une réponse.
4. Dans **La piste des indices**, essayez **Écouter la phrase** avec le guide ouvert. Modifiez la vitesse dans **Mes réglages** si nécessaire.
5. Quand **Le coffre aux mots** est accessible, écoutez la dictée deux fois. Vérifiez avec l’enfant que le mot est intelligible et qu’aucune réponse ne s’affiche avant son essai.

| Symptôme | Action |
| --- | --- |
| « La voix française locale manque » | Attendez la fin du chargement. La dictée se réactive si le navigateur signale l’arrivée de la voix. Essayez **Vérifier la voix**, puis un autre navigateur sur le même appareil. |
| Le bouton fonctionne mais il n’y a pas de son | Contrôlez le volume multimédia, le mode silencieux, l’onglet et une éventuelle sortie Bluetooth. Relancez une lecture après un appui volontaire. |
| La dictée reste indisponible | Utilisez la mission suivante proposée. Revenez plus tard, sans attribuer une erreur à l’enfant. |
| L’application entière est inaccessible | Vérifiez d’abord le réseau, le certificat et le serveur dans le [guide Debian](debian.md). |

## Diagnostic facultatif pour l’administrateur

Dans la console de développement du navigateur du poste concerné, après ouverture du carnet, cette expression affiche les noms et langues des voix françaises locales compatibles. Elle ne modifie aucun réglage et ne transmet aucune donnée.

```js
console.table(
  (window.speechSynthesis?.getVoices() ?? [])
    .filter(v => v.localService && /^fr[-_]fr$/i.test(v.lang))
    .map(v => ({ voix: v.name, langue: v.lang }))
)
```

Si le tableau est vide, réessayez après quelques secondes. Une entrée ne garantit pas la qualité de prononciation. Pour la [réserve AUD-A07](../tests/manual/accessibility.md), notez appareil, système, navigateur, voix, date et résultat de l’écoute et du toucher. N’enregistrez pas la voix de l’enfant.
