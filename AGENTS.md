# Consignes pour les contributions

## Périmètre et confidentialité

Ce dépôt contient le site public d'Alex Nolii. Lire `README.md` et `docs/marketing/CHARTE-EDITORIALE-PUBLIQUE.md` avant de modifier des contenus éditoriaux.

- Considérer tout fichier ajouté ici comme public, y compris les documents Markdown, issues, commentaires et messages de commit.
- La racine contient `.nojekyll` : la documentation peut être accessible depuis GitHub Pages même sans lien dans la navigation. Ne pas supposer qu'un dépôt rendu privé rend aussi privé un site publié.
- Garder stratégies internes, données personnelles ou clients, listes de contacts, recherches d'acquisition, budgets, mesures internes et files de publication dans un espace privé distinct, hors de ce dépôt et des fichiers déployés.
- Ne pas ajouter de secret aux pages, actifs, sources, données structurées, flux, métadonnées ou fichiers générés. `robots.txt`, `noindex` et l'absence de lien ne protègent pas des informations confidentielles.
- En cas d'information déjà exposée, ne pas la recopier dans un nouveau document ou message de commit ; signaler le périmètre à traiter sans en diffuser le contenu.

## Contenus éditoriaux

Suivre Make · Show · Earn : création réelle, démonstration disponible, utilité expliquée. Vérifier les faits, les droits sur les médias et la destination des liens. Distinguer observation, simulation, hypothèse et résultat mesuré ; mentionner les limites utiles.

Le périmètre public des projets est MatricID, Duoasis et Nymero. Ne pas ajouter de projet ou de promesse depuis des notes privées sans demande explicite. Une publication a au plus un appel à l'action principal. Préférer une cadence soutenable à des quotas cumulés par plateforme ; le calendrier opérationnel reste privé.

## Actions externes

La documentation et les exemples ne donnent pas l'autorisation de publier sur un réseau, d'envoyer un message ou de soumettre un produit.

Toute automatisation de publication doit utiliser une file privée dont les éléments sont approuvés : texte final, médias, destination, compte et moment prévu. Aucun élément non approuvé ne part automatiquement. Respecter les confirmations et restrictions propres à la plateforme, sans automatiser le spam, les votes ou les réponses génériques.

## Modifications et vérifications

Conserver le fonctionnement statique du site. Les blocs `build:security` et `build:seo` ainsi que le flux, le sitemap et les fichiers associés sont générés par `scripts/build.py` ; ne pas les éditer manuellement.

Pour une modification documentaire seule, vérifier les liens locaux, les faits et l'absence de données internes ajoutées. Pour les pages, les actifs ou le générateur, exécuter les contrôles décrits dans `README.md` (`python3 scripts/build.py`, puis `npm run check` selon le changement). Ne pas affirmer qu'un contrôle a réussi s'il n'a pas été exécuté.


## Identité publique — décision du 30 novembre 2026

Le nom affiché de référence est **Alex Nolii**, avec deux lettres « i » à la fin. Employer cette orthographe dans les titres, bios, descriptions, métadonnées et signatures. Les identifiants sociaux et les URLs doivent correspondre à des adresses réellement actives ; ne pas déduire leur disponibilité du nom public. Cette branche prépare le passage de GitHub à `alexnolii` et du dépôt à `alex-nolii-site` ; ne fusionner les nouvelles URLs qu’au moment du changement effectif.
