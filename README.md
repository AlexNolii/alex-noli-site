# Alex Noli — concept unifié (2026-11-26)

## Rapport UX — 28 novembre 2026

Le [rapport de comparaison avec Marc Lou](docs/rapport-ux-alex-noli-marc-lou-2026-11-28.md) documente les observations sur ordinateur et mobile, les préférences de ton exprimées, la refonte proposée du bloc dessins/voyages et les critères de vérification.

**Direction pour la prochaine révision :** présentation simple de l'activité en conception mécanique et design, projets visibles rapidement, descriptions concrètes et abonnement directement dans la page.

Les priorités P0 du rapport et une partie des P1 sont appliquées : projets en premier, présentation courte, ordre mobile, bloc dessins/voyages remplacé par un lien discret, profil fixe corrigé, descriptions simplifiées, choix de langue en haut. Restent à faire : une vraie inscription à la newsletter (prestataire à choisir), une section « Mes dessins » avec des œuvres réelles, et l'état exact de Duoasis et Nymero.

## Positionnement
« Je travaille dans la conception mécanique et le design. Je crée aussi des outils en ligne et je dessine. » Ton simple et factuel (voir `docs/rapport-ux-alex-noli-marc-lou-2026-11-28.md`). Une voix constructive envers bureaux d'études, marketing, finance et équipes projet. Le dessin personnel est relié à Instagram sans revendiquer des projets tiers.

## Organisation visuelle
- **Gauche** (fixe au défilement sur grand écran) : portrait, choix de langue, présentation courte, liens utiles (dont les dessins sur Instagram), newsletter.
- **Droite**, dans l'ordre : mes projets (MatricID / Duoasis / Nymero), mes articles, puis « À propos » (schéma de démarche et bloc conseil illustré par des photos Pexels).
- **Mobile** : profil compact, projets, newsletter (déplacée par `main.js`), articles, à propos.
- Palette « papier chaud et cuivre » (28 novembre 2026) : fond crème, texte brun, cuivre foncé `#83381E` pour les boutons (texte blanc), liens et petits libellés (contraste AAA), terre cuite `#C4572F` pour les éléments décoratifs. Le portrait est sur fond crème chaud `#F3E6D6` avec un anneau cuivre : un fond clair fait ressortir le t-shirt noir, les cheveux et la peau (`assets/alex-portrait.webp`, l'original reste dans `alex-portrait-source.webp`). Photos du conseil au ton cuivre doux.
- Accessibilité : contrastes de texte WCAG AAA, liens soulignés, lien d'évitement, prise en charge du contraste élevé ; vérifié avec axe-core.
- Mise en page en cartes inspirée de marclou.com : profil fixe à gauche, cartes à droite. Police Geist hébergée sur le site (`assets/fonts`, licence SIL OFL dans `Geist-OFL.txt`), aucune ressource tierce.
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
- Le flux RSS et le sitemap ont un **domaine temporaire** dans les fichiers, non utilisable pour la diffusion. Avant publication, exécuter `python scripts/set_site_url.py https://DOMAINE-QUE-TU-CONTROLES` afin de remplacer `your-domain.example` et générer les canonicals. Ne pas publier les fichiers SEO sans cette étape.

## Publication
1. Relire le contenu, vérifier l'identité et les droits sur tous les visuels.
2. Choisir le domaine et exécuter le script `set_site_url.py`.
3. Publier le contenu de ce dossier dans GitHub Pages (site statique ; attention aux conditions d'utilisation si le site devient principalement commercial).
4. Tester les liens et la langue, vérifier la politique de confidentialité et connecter la newsletter avant d'inviter des abonnés.
5. Conserver les fichiers clients/portfolios et le planning éditorial stratégique dans des dépôts/dossiers privés séparés.

**Site public :** https://alexlumii.github.io/alex-noli-site/ — accessible lors de l'audit du 28 novembre 2026.

## Pilotage solo — complément du 27 novembre 2026

La réflexion commerciale et le plan d'apprentissage sont conservés séparément dans le dossier privé `Alex_Noli/00_Strategie_PRIVE`, fichier `Strategie_Solopreneur_Alex_Noli_2026-11-27.md`. Ils complètent le concept unifié et la stratégie de communication/confidentialité V2.

Le site contribue aux échanges qualifiés par des enseignements publiables, des fonctions déjà accessibles et des faits vérifiés. Le suivi distingue visibilité, usage, inscription confirmée et vente. Les hypothèses commerciales, budgets, informations clients et plans internes restent dans la note privée ; ils ne sont pas ajoutés aux pages publiques.

Cette mise à jour concerne la documentation. Elle ne publie pas le site et ne déclenche aucune newsletter.

## Crédits des photos (bloc Conseil)
Photos d'illustration sous licence Pexels (usage commercial autorisé, attribution facultative), recadrées, réchauffées avec un ton cuivre doux (couleurs d'origine en partie conservées) et réencodées en WebP sans métadonnées dans `assets/img/` :
- `conseil-mecanique.webp` : Connor Lucock, https://www.pexels.com/photo/28752153/
- `conseil-design-industriel.webp` : Nestor Ovilla, https://www.pexels.com/photo/20849324/
- `conseil-developpement.webp` : Aedrian Salazar, https://www.pexels.com/photo/7859760/
Ce ne sont pas des projets d'Alex Noli ; la page le dit sous le bloc.
