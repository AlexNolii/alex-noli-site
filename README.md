# Alex Nolii — concept unifié (2026-11-26)

## Documentation publique et ligne éditoriale

Les [consignes pour les contributions](AGENTS.md) et la [charte éditoriale publique](docs/marketing/CHARTE-EDITORIALE-PUBLIQUE.md) encadrent les contenus du site et les exemples destinés aux réseaux. Le fil conducteur est **Make · Show · Earn** : créer, montrer un résultat réel et expliquer l'utilité, sans annoncer de succès commercial non établi.

Ce dépôt est public et sa racine comporte `.nojekyll`. Les fichiers de documentation doivent être considérés comme publiables et potentiellement accessibles depuis GitHub Pages, même sans lien dans la navigation. Une modification de visibilité du dépôt ne suffit pas à rendre confidentiel un site déjà publié.

Les plans d'acquisition, calendriers, budgets, mesures internes, données personnelles et files de publications approuvées restent dans un espace privé distinct, hors de ce dépôt et du contenu déployé. Les exemples ci-dessous n'autorisent ni publication sur les réseaux ni envoi de messages.

## Rapport UX — 28 novembre 2026

Le [rapport de comparaison avec Marc Lou](docs/rapport-ux-alex-noli-marc-lou-2026-11-28.md) documente les observations sur ordinateur et mobile, les préférences de ton exprimées, la refonte proposée du bloc dessins/voyages et les critères de vérification.

**Direction pour la prochaine révision :** présentation simple de l'activité en conception mécanique et design, projets visibles rapidement, descriptions concrètes et abonnement directement dans la page.

Les priorités P0 du rapport et une partie des P1 sont appliquées : projets en premier, présentation courte, ordre mobile, bloc dessins/voyages remplacé par un lien discret, profil fixe corrigé, descriptions simplifiées, choix de langue en haut. Restent à faire : une vraie inscription à la newsletter (prestataire à choisir), une section « Mes dessins » avec des œuvres réelles, et l'état exact de Duoasis et Nymero.

## Audit complet — 28 novembre 2026

L'[audit de bout en bout](docs/audit-complet-2026-11-28.md) couvre la technique, la performance, l'accessibilité, le SEO, la visibilité dans les IA (GEO/AEO), la cybersécurité, la conformité, la crédibilité et l'automatisation. Il se termine par un plan d'action priorisé.

## Positionnement
« Je travaille dans la conception mécanique et le design. Je crée aussi des outils en ligne et je dessine. » Ton simple et factuel (voir `docs/rapport-ux-alex-noli-marc-lou-2026-11-28.md`). Une voix constructive envers bureaux d'études, marketing, finance et équipes projet. Le dessin personnel est relié à Instagram sans revendiquer des projets tiers.

## Organisation visuelle
- **Gauche** (toujours visible au défilement sur ordinateur, quelle que soit la hauteur de la fenêtre ; portrait à côté du nom sur les fenêtres basses) : portrait, choix de langue, présentation courte, liens utiles (dont les dessins sur Instagram), « De l'idée au produit » (version compacte de la courbe de conception, avec « Mon intervention »), puis la newsletter. Les trois restent visibles en permanence ; plus la fenêtre est basse, plus la colonne se compacte (phrases secondaires masquées d'abord).
- **Droite**, dans l'ordre : mes projets (MatricID / Duoasis / Nymero), mes articles, le bloc conseil illustré par des photos Pexels, puis **« Pays visités »** : la liste des pays et un globe en points qui émerge du bas de la carte, tourne lentement (bouton pause, arrêt automatique hors écran, immobile si l'appareil demande moins d'animations) et se fait glisser.
- **Mobile** : profil compact, projets, newsletter, articles, courbe de conception (newsletter et courbe déplacées par `main.js`), conseil, pays visités.
- Palette « papier chaud et cuivre » (28 novembre 2026) : fond crème, texte brun, cuivre foncé `#83381E` pour les boutons (texte blanc), liens et petits libellés (contraste AAA), terre cuite `#C4572F` pour les éléments décoratifs. Le portrait est sur fond crème chaud `#F3E6D6` avec un anneau cuivre : un fond clair fait ressortir le t-shirt noir, les cheveux et la peau (`assets/alex-portrait.webp`, l'original reste dans `alex-portrait-source.webp`). Photos du conseil au ton cuivre doux.
- Accessibilité : contrastes de texte WCAG AAA, liens soulignés, lien d'évitement, prise en charge du contraste élevé ; vérifié avec axe-core.
- Mise en page en cartes inspirée de marclou.com : profil fixe à gauche, cartes à droite. Police Geist hébergée sur le site (`assets/fonts`, licence SIL OFL dans `Geist-OFL.txt`), ressources visuelles locales ; la mesure d’audience facultative est chargée uniquement après accord.
- Responsive et sans dépendances front-end ; hébergement statique possible sur GitHub Pages.

## Ce qui n'est pas revendiqué
- Aucun chiffre d'affaires, pilote client, collaboration industrielle ou résultat non vérifié.
- MatricID est indiqué **en développement**.
- Aucun nom/logo d'ancien employeur ou client, fichier CAO, modèle de cabine ou portfolio PDF n'est exposé.
- Les visuels du bloc conseil sont des **photos Pexels** d'illustration (crédits ci-dessous), pas des projets clients ; le cartouche l'indique.
- Aucune « NDA » ne peut à elle seule autoriser la transmission de travaux appartenant à des tiers.

## Newsletter et blog
- Blog : 3 articles FR/EN + index ; les articles sont des textes de départ à relire avant publication, avec une ligne éditoriale constructive.
- Formulaire de newsletter : **mailto de demande volontaire**, avec une seule case de consentement. Un clic ne constitue pas une inscription confirmée. **Aucune campagne automatique ni base d'abonnés n'existe dans la V1.**
- Pour une vraie newsletter : connecter une solution opt-in / double confirmation (p. ex. Brevo), une liste de diffusion et un lien de désinscription. Transformer les nouveaux articles en **brouillons de campagne**, puis approuver avant envoi.
- Le flux RSS, le sitemap, `robots.txt`, `llms.txt` et la page 404 sont **générés** par `scripts/build.py` à partir des pages (voir « Génération et contrôles »).

## Mesure d’audience facultative

`assets/analytics.js` propose un choix explicite accepter/refuser, avec retrait disponible en bas de chaque page. Le choix reste local, jusqu’à 180 jours. La préférence de langue s’applique aussi à ce panneau. Do Not Track et Global Privacy Control bloquent la mesure.

Le tracker Noli est chargé seulement après accord, sur une liste de pages publiques connues. Aucun contenu de formulaire ni e-mail n’est transmis. Une demande de newsletter ouvre un mailto : elle n’est **jamais** comptée comme une inscription confirmée. Les URL inconnues (404) ne sont pas suivies.

Le générateur `scripts/build.py` ajoute le script local et autorise uniquement `https://noli-analytics.alexdragon67.workers.dev` dans les directives CSP `script-src` et `connect-src`. Le tableau de bord et ses secrets restent hors de ce dépôt public. La politique de confidentialité explique les données et leur conservation.

## Publication
1. Relire le contenu, vérifier l'identité et les droits sur tous les visuels.
2. Lancer `python3 scripts/build.py`, puis `npm run check` (voir ci-dessous).
3. Publier le contenu de ce dossier dans GitHub Pages (site statique ; attention aux conditions d'utilisation si le site devient principalement commercial).
4. Tester les liens et la langue, vérifier la politique de confidentialité et connecter la newsletter avant d'inviter des abonnés.
5. Conserver les fichiers clients/portfolios et le planning éditorial stratégique dans des dépôts/dossiers privés séparés.

**Site public :** https://alexnolii.github.io/alex-nolii-site/ (compte renommé le 30 novembre 2026).

## Génération et contrôles

Le site n'a ni étape de compilation ni dépendance côté visiteur. Les outils ci-dessous servent seulement à générer les fichiers SEO et à vérifier le site.

- `site.config.json` : adresse publique du site, auteur et image d'aperçu. **Pour passer à un domaine personnel, modifier `site_url`, puis lancer le script.**
- `python3 scripts/build.py` : régénère `sitemap.xml`, `feed.xml`, `robots.txt`, `llms.txt`, `404.html`, et, dans chaque page, deux blocs balisés `<!-- build:security -->` (politique de sécurité) et `<!-- build:seo -->` (URL canonique, aperçus, données structurées). Ne pas modifier ces blocs à la main. À lancer après toute modification d'un titre, d'une description, d'un article ou d'un projet.
- `npm run images` : recrée `assets/og-image.png` (aperçu de partage) et `assets/apple-touch-icon.png`.
- `npm run globe` : recrée `assets/globe-points.json` (points du globe, frontières Natural Earth du domaine public) à partir de la liste `travel` de `site.config.json`. Penser à mettre à jour aussi la liste écrite et les libellés du globe dans `index.html`.
- `npm install` puis `npm run check` : vérifie que les fichiers générés sont à jour, les liens, les métadonnées, les règles de sécurité, la parité EN/FR, la validité HTML, l'accessibilité (axe, AAA, en anglais et en français) et l'affichage à 320 px. Sans réseau Playwright, définir `CHROMIUM_PATH` vers un Chromium local.
- `npm run links` : vérifie les liens externes.
- GitHub Actions (`.github/workflows/site-checks.yml`) lance `npm run check` à chaque PR et à chaque mise à jour de `main`, et `npm run links` chaque lundi.
- Nouvel article : ajouter la page dans `blog/`, la carte dans `blog/index.html` (la date anglaise « Month D, YYYY » sert au flux et au sitemap), puis lancer le script.

## Pilotage solo — complément du 27 novembre 2026

La réflexion commerciale et le plan d'apprentissage sont conservés dans un espace privé distinct, hors du dépôt et du contenu déployé. Cette documentation publique n'en contient pas les détails.

Le site contribue aux échanges qualifiés par des enseignements publiables, des fonctions déjà accessibles et des faits vérifiés. Le suivi distingue visibilité, usage, inscription confirmée et vente. Les hypothèses commerciales, budgets, informations clients et plans internes restent dans la note privée ; ils ne sont pas ajoutés aux pages publiques.

Cette section documente des principes. Elle ne déclenche aucune publication sur les réseaux ni aucun envoi de newsletter.

## Crédits des photos (bloc Conseil)
Photos d'illustration sous licence Pexels (usage commercial autorisé, attribution facultative), recadrées, réchauffées avec un ton cuivre doux (couleurs d'origine en partie conservées) et réencodées en WebP sans métadonnées dans `assets/img/` :
- `conseil-mecanique.webp` : Connor Lucock, https://www.pexels.com/photo/28752153/
- `conseil-design-industriel.webp` : Nestor Ovilla, https://www.pexels.com/photo/20849324/
- `conseil-developpement.webp` : Aedrian Salazar, https://www.pexels.com/photo/7859760/
Ce ne sont pas des projets d'Alex Nolii ; la page le dit sous le bloc.

