# Audit complet du site — technique, SEO, GEO/AEO, cybersécurité, crédibilité, automatisation

**Date :** 28 novembre 2026.
**Version auditée :** branche `claude/focused-cannon-f9tmdx` ([PR alexnolii/alex-nolii-site#1](https://github.com/alexnolii/alex-nolii-site/pull/1)). Le site en ligne (`main`) a aussi été contrôlé.
**Statut :** les corrections qui ne demandent aucune décision ou information de ta part sont déjà faites dans la PR (section 2). Le reste est classé par priorité en section 11.

## 1. Synthèse

| Domaine | État | En une phrase |
|---|---|---|
| Technique et performance | ✅ Très bon | Lighthouse 99–100/100, 261 Ko pour l'accueil, HTML valide, aucun lien cassé. |
| Accessibilité | ✅ Très bon | 0 violation WCAG A/AA/AAA (axe) sur 7 pages, en anglais et en français. |
| SEO technique | ✅ Corrigé dans la PR | Le site en ligne publie encore un sitemap et un flux RSS vers un **domaine factice** ; la PR le corrige et ajoute le reste. |
| SEO contenu et bilingue | ⚠️ À améliorer | Une seule URL pour deux langues : Google ne voit que l'anglais. Articles courts (250–280 mots). |
| GEO / AEO (IA et moteurs de réponse) | ⚠️ Base posée | Données structurées et `llms.txt` ajoutés ; il manque surtout des faits vérifiables et un nom public cohérent. |
| Cybersécurité | ✅ Socle sain | Site statique, aucun service tiers, aucun secret dans l'historique ; politique de sécurité stricte ajoutée. Ton e-mail personnel est exposé. |
| Conformité (à vérifier) | ⚠️ Incomplet | Pas de mentions légales ; la page Confidentialité n'a pas les mentions RGPD habituelles. |
| Crédibilité | ❌ Point faible principal | Le site est honnête et soigné, mais il ne **prouve** pas la compétence d'ingénieur et ne dit pas clairement ce que tu cherches. |
| Automatisation | ✅ Mise en place | Génération SEO en une commande, tests automatiques à chaque modification, contrôle hebdomadaire des liens. |

**Les 5 priorités :**
1. Fusionner la PR #1 : elle corrige le domaine factice en ligne et active les contrôles.
2. Dire en une phrase, sous ta présentation, ce que tu cherches : poste en bureau d'études, missions, ou les deux, avec une priorité.
3. Ajouter un bloc « Parcours » de 5 lignes (diplôme, années, logiciels de CAO, secteurs) et un CV.
4. Montrer 2 ou 3 preuves concrètes : cas anonymisés, croquis, prototypes personnels.
5. Prendre un nom de domaine avec une adresse e-mail associée.

## 2. Déjà corrigé dans la PR #1

- **Sitemap, flux RSS et robots.txt** pointaient vers `your-domain.example`. Ils sont maintenant générés avec la vraie adresse du site, la date des articles et le lien « self » du flux.
- **URL canonique, image d'aperçu 1200 × 630, Open Graph complet et carte Twitter/X** sur toutes les pages. Un lien partagé sur LinkedIn ou WhatsApp affiche désormais une image et un titre.
- **Données structurées** (JSON-LD) :
  - accueil : `Person` (compétences, ville, langues, profils), `WebSite` et `ProfilePage` ;
  - blog : `Blog` ;
  - chaque article : `BlogPosting`, avec titre français, date, auteur et rubrique.
- **`llms.txt`** : un résumé du site lisible par les assistants IA (convention émergente, voir section 6).
- **Page 404** personnalisée et bilingue, à la place de la page générique de GitHub.
- **Politique de sécurité (CSP) stricte et politique de référent** sur toutes les pages. Testée : elle bloque bien un script injecté et un pixel de suivi externe. Le style inline de la page Confidentialité a été déplacé dans la feuille de style pour la rendre possible.
- **Favicon et icône iPhone** aux couleurs du site.
- **Deux titres d'articles** dépassaient 70 caractères et étaient tronqués dans Google : ils sont raccourcis. Le type de page du blog était aussi corrigé (« website » au lieu de « article »).
- **Langue :** au premier passage, le site s'affiche dans la langue du navigateur. Un visiteur français le voit donc directement en français. Le clic sur FR/EN reste mémorisé.
- **Textes, d'après la relecture de crédibilité :**
  - le cartouche ne dit plus « DESS. A.N. » sous des photos prises par d'autres, mais « Photos Pexels » ;
  - le français vouvoie partout (« Faites défiler » au lieu de « Balaye ») ;
  - « Fabricabilité » remplace « Fabrication » et la phrase sur la confidentialité est plus claire ;
  - les liens internes ont une flèche → ; la flèche ↗ est réservée aux liens qui quittent le site ;
  - l'aperçu de partage de l'accueil ne laisse plus croire à une reconversion vers le web.
- **Automatisation :** voir section 10.

## 3. Technique et performance

**Mesures** (Lighthouse 12, nouvelle version servie localement) :

| | Performance | Accessibilité | Bonnes pratiques | SEO | Premier affichage | Plus grand élément | Poids |
|---|---|---|---|---|---|---|---|
| Accueil, mobile | 99 | 100 | 100 | 100 | 1,4 s | 2,1 s | 261 Ko |
| Accueil, ordinateur | 100 | 100 | 100 | 100 | 0,3 s | 0,5 s | 261 Ko |
| Article, mobile | 100 | 100 | 100 | 100 | — | 1,4 s | 84 Ko |

**En ligne (GitHub Pages) :**
- HTTPS est forcé : le `http://` redirige en 301 vers `https://`.
- L'en-tête HSTS est actif pour un an et les fichiers sont compressés en gzip.
- L'accueil répond en 0,5 s environ.

Validation HTML (html-validate) : aucune erreur sur les 7 pages. Liens internes, ancres, textes alternatifs et dimensions des images : tous corrects.

**Gains restants (faibles) :**
- **Polices :** les deux polices Geist pèsent 115 Ko sur 261 Ko. Les réduire aux seuls caractères latins réduirait ce poids d'environ 60 %.
- **Photos du bloc conseil :** des versions de 480 px (`srcset`) économiseraient 45 à 71 Ko.
- **Cache :** GitHub Pages le limite à 10 minutes, et ce n'est pas réglable. Un CDN comme Cloudflare devant un domaine personnel le permettrait.

## 4. Accessibilité

0 violation axe-core (règles WCAG 2.x A, AA et **AAA**) sur 7 pages × 2 langues, ainsi que :
- affichage à 320 px de large (équivalent d'un zoom à 400 %) sans défilement horizontal ;
- lien « Aller au contenu » au premier appui sur Tab ;
- aucune erreur dans la console.

Ces contrôles tournent maintenant à chaque modification (section 10). Ils ne remplacent pas un essai avec un vrai lecteur d'écran : VoiceOver sur iPhone ou Mac, ou NVDA sur Windows, gratuit.

## 5. SEO (référencement Google et Bing)

| Constat | État |
|---|---|
| Sitemap, RSS et robots.txt vers un domaine factice (en ligne aujourd'hui) | ✅ corrigé dans la PR |
| Pas d'URL canonique, d'image d'aperçu ni de données structurées d'articles | ✅ corrigé dans la PR |
| `robots.txt` ignoré : sur `alexnolii.github.io/alex-nolii-site`, les robots ne lisent que celui à la racine de `alexnolii.github.io`, qui n'existe pas (404) | ⚠️ réglé par un domaine personnel ; sans gravité, car tout est autorisé par défaut |
| Indexation non vérifiée : le connecteur Search Console de cette session avait atteint sa limite mensuelle | ⚠️ à faire : ajouter la propriété `https://alexnolii.github.io/alex-nolii-site/` dans Google Search Console et dans Bing Webmaster Tools, puis soumettre `sitemap.xml` |
| **Une URL pour deux langues** : le français est masqué par CSS, et le titre et la description n'existent qu'en anglais. Google indexe la version anglaise ; une recherche comme « ingénieur conception mécanique Strasbourg » trouve mal le site | ❌ P1 : générer des pages `/fr/` séparées avec `hreflang` (automatisable avec le script de génération) |
| **Contenu mince** : 3 articles de 250 à 280 mots, tous datés du 26/11/2026, sans exemple ni chiffre | ⚠️ voir section 9 |
| **Mots-clés locaux et métier absents** : Alsace, bureau d'études, logiciels de CAO, secteurs | ⚠️ à ajouter avec le bloc « Parcours » |
| **Peu de liens entrants** : sous-dossier github.io, nouveau site | ⚠️ ajouter le lien du site sur LinkedIn, GitHub (README du profil), Malt, et en pied de page de Duoasis et Nymero |

## 6. GEO et AEO (visibilité dans les IA et les moteurs de réponse)

Le **GEO** consiste à être cité par ChatGPT, Perplexity, Gemini ou les AI Overviews de Google. L'**AEO** consiste à fournir des réponses directes et vérifiables à des questions simples.

**Ce qui aide déjà :**
- **Lisible sans JavaScript :** le site est en HTML statique, et beaucoup de robots d'IA n'exécutent pas JavaScript.
- **Identité explicite :** la PR ajoute des données structurées qui disent qui tu es, où, ce que tu sais faire et quels sont tes profils, et qui relient chaque article à toi.
- **`llms.txt` :** un résumé en texte brut pour les assistants IA. C'est une convention émergente, sans garantie de prise en compte ; sur un sous-dossier github.io, elle a peu de chances d'être trouvée avant un domaine personnel.

**Ce qui manque :**
1. **Une entité claire.**
   - Le nom affiché (« Alex Noli »), le nom complet des données structurées, l'adresse du profil LinkedIn et le pseudo GitHub sont différents, et rien ne fait le lien entre eux pour un lecteur.
   - Une IA ne peut pas affirmer avec certitude qu'il s'agit de la même personne.
   - Choisis un nom public, puis utilise-le à l'identique sur LinkedIn, GitHub, Instagram, Malt et le site, avec un lien vers le site sur chacun.
2. **Des faits vérifiables.** Sans années d'expérience, diplôme, logiciels, secteurs ni réalisations, une IA n'a rien de précis à citer. Le bloc « Parcours » (priorité 3) sert aussi au GEO.
3. **Des réponses directes (AEO).** Une courte FAQ factuelle sur la page d'accueil, en 5 questions, avec des réponses que tu valides :
   - Que fait Alex Noli ?
   - Pour quels types d'entreprises ?
   - Où intervient-il ?
   - Comment le contacter ?
   - Quelles langues parle-t-il ?

   Depuis 2023, Google n'affiche plus les FAQ en résultat enrichi pour la plupart des sites, mais ce contenu reste utile aux moteurs de réponse.
4. **Des mentions sur d'autres sites.** Les IA s'appuient beaucoup sur des sources tierces : profils complets, annuaires de freelances, articles invités, README de tes projets GitHub.
5. **Nymero bloque les robots.** `nymero.org` renvoie une vérification Cloudflare (« Just a moment… »), même à un navigateur automatisé. Ni l'aperçu des liens, ni Google, ni les robots d'IA ne peuvent donc le lire. À vérifier dans les réglages Cloudflare de Nymero : mode anti-robots, autorisation des robots vérifiés.

**Test de visibilité non réalisé :** il faudrait envoyer ton nom à des services de recherche et d'IA tiers. Si tu es d'accord, je peux le faire. Sinon, pose une fois par mois la même question à ChatGPT, Perplexity et Gemini (« Qui est Alex Noli, ingénieur en conception mécanique à Strasbourg ? ») et note les réponses.

## 7. Cybersécurité

**Surface d'attaque minimale :** site statique, sans serveur applicatif, sans base de données, sans cookie, sans script ni police tiers.

| Contrôle | Résultat |
|---|---|
| HTTPS, redirection, HSTS | ✅ forcés par GitHub Pages |
| Secrets (clés, jetons, mots de passe) dans **tout l'historique Git** | ✅ aucun (recherche sur chaque commit) |
| Fichiers sensibles supprimés mais restés dans l'historique public | ✅ aucun : 28 fichiers ont existé, tous légitimes |
| Métadonnées des images (EXIF, GPS, appareil) | ✅ aucune, et désormais vérifié automatiquement |
| Adresses e-mail des commits | ✅ ton adresse GitHub anonymisée (`noreply`) |
| Scripts et ressources tiers (risque de chaîne d'approvisionnement) | ✅ aucun |
| Politique de sécurité (CSP) | ✅ ajoutée, stricte, testée |
| Liens externes `target=_blank` | ✅ tous en `rel="noopener"` |
| En-têtes HTTP de sécurité (anti-iframe, `X-Content-Type-Options`, `Permissions-Policy`) | ⚠️ impossibles sur GitHub Pages. Risque faible, puisque le site n'a aucune action sensible ; ajoutables avec Cloudflare devant un domaine personnel |
| **Adresse Hotmail personnelle en clair** (3 fois dans le HTML, 1 fois dans le JavaScript) | ⚠️ exposée au spam et au phishing ciblé. Mieux : une adresse dédiée, idéalement sur ton domaine avec SPF, DKIM et DMARC (empêche l'usurpation de ton adresse) |
| Informations personnelles publiques (nom complet, compte Instagram personnel, ville) | ℹ️ c'est un choix assumé, à faire en connaissance de cause : elles facilitent l'ingénierie sociale |
| Compte GitHub (il contrôle le site) | ⚠️ active la double authentification (clé ou passkey), protège la branche `main` (PR et contrôles obligatoires) et relis les applications autorisées |
| Futur domaine personnel | ⚠️ le vérifier dans GitHub (contre le détournement de domaine), puis activer DNSSEC et un enregistrement CAA ; ajouter `security.txt` |
| Outils de développement | ℹ️ `html-validate` tire une dépendance `glob` signalée obsolète. Elle ne sert qu'aux contrôles automatiques et n'est pas publiée |

## 8. Conformité (points à vérifier, pas un avis juridique)

- **Mentions légales (LCEN, art. 6-III) :**
  - si tu proposes du conseil à titre professionnel, la loi demande notamment ton identité, tes coordonnées, ton statut ou numéro SIREN, le directeur de la publication et l'hébergeur ;
  - l'hébergeur est GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis ;
  - un particulier non professionnel peut rester anonyme, à condition d'avoir donné son identité à l'hébergeur.

  → Il me faut ton statut pour créer la page.
- **Confidentialité (RGPD) :**
  - **Ce qui manque :** le responsable du traitement (toi, avec une adresse de contact), la finalité (newsletter, contact), la base légale (consentement), la durée de conservation, les droits d'accès, de rectification, d'effacement et d'opposition, et la possibilité de réclamer auprès de la CNIL.
  - **Hébergeur :** GitHub indique enregistrer l'adresse IP des visiteurs de GitHub Pages pour des raisons de sécurité ; c'est à mentionner.
  - **Ordre des langues :** le français pourrait passer en premier.
- **Newsletter tenue à la main :** il faut garder la preuve du consentement (l'e-mail reçu) et traiter les désinscriptions. Un prestataire avec double confirmation règle les deux.
- **Photos Pexels :** la licence autorise cet usage et les crédits sont présents.
- **GitHub Pages :** l'usage pour un portfolio est conforme. Les conditions de GitHub excluent un site principalement transactionnel, comme une boutique ou un service payant.
- **Missions :** prévoir le statut, l'assurance RC Pro, la confidentialité et la propriété des fichiers dans les devis ou les CGV.

## 9. Crédibilité

Une relecture indépendante a été faite, sans mes conclusions, en se mettant à la place de trois visiteurs. J'ai ensuite vérifié ses constats dans le code.

**Verdict :** le site est soigné, sobre et honnête : rien n'est exagéré. Mais il reprend le modèle « créateur de produits » de Marc Lou, alors que deux des trois cibles sont industrielles. Il ne prouve pas la compétence d'ingénieur, et il ne dit pas clairement ce que tu cherches.

| Visiteur | Ce qu'il comprend en 10 s | Ce qui fait douter | Prend-il contact ? |
|---|---|---|---|
| **Responsable de bureau d'études** (recrutement) | Conception mécanique, Strasbourg, puis un outil de jardin et un site de numérologie | Aucun logiciel, diplôme, nombre d'années ni CV ; l'article « What mechanical design taught me about building digital products » fait penser à une reconversion vers le web | Il cherche le CV sur LinkedIn |
| **Dirigeant de PME** (mission de conception) | Pas d'offre visible : elle n'apparaît qu'à 1 314 px sur ordinateur et à 2 653 px sur mobile, avec le bouton de contact à 4 274 px | Ni cas concrets, ni livrables, ni statut ; une adresse Hotmail et une URL github.io ; « …opportunités en bureau d'études interne » se lit comme « il cherche un CDI » ; « pas mes projets » juste avant le bouton | Peu probable |
| **Ingénieur ou utilisateur** (arrivé par un produit ou LinkedIn) | Comprend vite grâce au visage et aux produits | Rôle, technologie et état des projets non précisés ; noms différents d'un profil à l'autre | Par LinkedIn |

**Autres constats :**
- **Articles :** trois textes de 2 minutes, du même jour, sans exemple ni signature. Chacun reprend le même passage sur le marketing et la finance et finit par une réserve. On les lit comme des textes génériques.
- **Nom du blog :** il varie (« Mes articles », « Notes de l'atelier », « Journal », « Toutes les notes »).
- **Titre :** il varie aussi entre les données structurées (« Mechanical engineer »), la page (« mechanical design and product design ») et l'offre (« Conseil en ingénierie & design industriel »). En français, « design produit » devient « design ».
- **Newsletter :** son bouton « Demander », qui ouvre un e-mail, prend plus de place que le contact.
- **Adresse e-mail :** elle n'est jamais écrite en clair, seulement en lien `mailto`. Un visiteur sans logiciel de messagerie ne peut pas t'écrire.

**Les 10 améliorations les plus utiles :**

| # | Amélioration | Impact | Effort | Ce qu'il me faut de toi |
|---|---|---|---|---|
| 1 | Bloc « Parcours » de 5 lignes : diplôme, années, logiciels de CAO, secteurs, langues ; plus un CV en PDF | Fort | Faible | Ces informations |
| 2 | Sous la présentation, une phrase qui dit ce que tu cherches, avec un bouton. Éventuellement deux chemins : « Vous recrutez » / « Vous avez un projet » | Fort | Faible | Ta priorité : poste, missions, disponibilité |
| 3 | 2 ou 3 cas anonymisés : contexte, contrainte, ton rôle, outils, résultat vérifiable | Fort | Élevé | Ce qui peut être publié |
| 4 | Une offre concrète : livrables (modèle 3D, mise en plan, dossier de fabrication), missions types, zone, modalités | Fort | Moyen | Statut, livrables, zone |
| 5 | Un nom public et un titre identiques partout (site, données structurées, LinkedIn) | Fort | Faible | Nom et titre choisis |
| 6 | Un domaine personnel et une adresse e-mail associée, écrite en clair | Fort | Moyen | Domaine choisi |
| 7 | Tes propres visuels (croquis, rendus, prototypes) à la place des photos Pexels ; crédits en pied de page | Moyen | Moyen | Tes visuels |
| 8 | Mentions légales et page Confidentialité complète | Moyen (fort pour une PME) | Faible | Identité, statut, SIREN éventuel |
| 9 | Un article réécrit autour d'un exemple réel, signé et daté ; les autres retirés ou enrichis | Moyen | Moyen | Un exemple publiable |
| 10 | Une vraie newsletter avec double confirmation, ou son retrait au profit du contact | Moyen | Faible | Choix du prestataire |

## 10. Automatisation

**Mise en place dans la PR :**

| Outil | Rôle | Quand |
|---|---|---|
| `scripts/build.py` + `site.config.json` | Génère `sitemap.xml`, `feed.xml`, `robots.txt`, `llms.txt`, la page 404, l'URL canonique, les aperçus de partage, les données structurées et la politique de sécurité de chaque page, à partir des pages elles-mêmes. **Changer de domaine = modifier une ligne puis lancer le script.** | `python3 scripts/build.py` après une modification |
| `scripts/make_og_image.mjs` | Recrée l'image d'aperçu et l'icône iPhone | `npm run images` après un changement de design |
| `tests/check_site.py` | Liens, ancres, images, métadonnées, règles de sécurité, parité EN/FR, XML, métadonnées des photos, poids des images | À chaque PR et à chaque mise à jour de `main` |
| `tests/a11y.mjs` | Accessibilité AAA en anglais et en français, erreurs de console et de sécurité, détection de la langue, affichage à 320 px, lien d'évitement | À chaque PR et à chaque mise à jour de `main` |
| `html-validate` | Validité du HTML | À chaque PR et à chaque mise à jour de `main` |
| `tests/check_external_links.py` | Liens externes (projets, profils) et pages du site en ligne. Les sites qui bloquent les robots sont signalés sans faire échouer le contrôle | **Chaque lundi** ; GitHub t'envoie un e-mail en cas d'échec |
| `.github/workflows/site-checks.yml` | Lance tout cela sur GitHub Actions, avec des permissions en lecture seule | Automatique |

Chaque contrôle a été testé dans les deux sens : il passe sur le site actuel, et il échoue quand on introduit volontairement une erreur (lien cassé, style inline, `noopener` manquant, image sans texte alternatif, titre trop long, XML invalide, script injecté, pixel externe).

**Recommandé ensuite :**
1. **Rendre les contrôles obligatoires.** Dans les réglages GitHub : Settings → Branches → règle sur `main`, avec « Require a pull request » et « Require status checks » (`Site checks / quality`). → Ton action, 2 minutes.
2. **Newsletter automatique.** Un prestataire qui envoie automatiquement chaque nouvel article du flux RSS (Buttondown, Brevo ou MailerLite, par exemple), avec double confirmation. Le formulaire du site enverrait alors directement chez lui : il faudra autoriser son domaine dans la politique de sécurité (dans `scripts/build.py`). → Ton choix de prestataire.
3. **Pages françaises séparées (`/fr/`) avec `hreflang`.** Générées automatiquement à partir des pages actuelles : c'est le plus gros gain SEO restant. → Je peux le faire.
4. **Search Console et Bing Webmaster.** Soumettre le sitemap et recevoir les alertes d'indexation par e-mail. → Ton action.
5. **Images et polices.** `srcset` automatique et polices réduites aux caractères latins. → Je peux le faire.
6. **Mesure d'audience respectueuse (facultatif).** GoatCounter, Plausible ou Cloudflare Web Analytics, sans cookie. Il faudra adapter la politique de sécurité et la page Confidentialité.
7. **Dependabot.** Mises à jour automatiques des outils de contrôle et des actions GitHub ; pour aller plus loin, figer les actions par empreinte (SHA).

## 11. Plan d'action

**P0 — cette semaine**
1. Fusionner la PR #1 après le passage des contrôles automatiques.
2. Ajouter le site dans Google Search Console et Bing Webmaster, puis soumettre `sitemap.xml`. *(toi)*
3. Activer la double authentification GitHub et protéger `main` (section 10, point 1). *(toi)*
4. Écrire la phrase « ce que je cherche » et le bloc « Parcours ». *(tes informations ; je l'intègre)*

**P1 — ce mois-ci**
5. Prendre un nom de domaine et une adresse e-mail associée. Ensuite : `site_url` à modifier, script à lancer, domaine vérifié dans GitHub, SPF/DKIM/DMARC. *(ton choix ; je fais la partie technique)*
6. Mentions légales et page Confidentialité complète. *(ton statut ; je rédige)*
7. 2 ou 3 cas anonymisés et tes propres visuels. *(tes contenus)*
8. Pages `/fr/` séparées avec `hreflang`. *(je peux le faire)*
9. Une vraie newsletter, ou son retrait. *(ton choix)*

**P2 — ensuite**
10. Réécrire un article autour d'un exemple réel, puis publier régulièrement.
11. FAQ factuelle sur l'accueil (AEO).
12. Liens vers le site depuis LinkedIn, GitHub, Malt, Duoasis et Nymero ; nom public identique partout.
13. Nymero : laisser passer les robots légitimes.
14. Optimisations : polices, `srcset`, en-têtes de sécurité avec Cloudflare.

## Annexe — méthode et limites

**Outils :**
- **Mesure et validation :** Lighthouse 12.2 (mobile et ordinateur), axe-core 4.10 dans Chromium, html-validate 8.24.
- **Contrôles du site :** scripts de contrôle des liens, des métadonnées et des images ; `curl` sur le site en ligne.
- **Contrôles du dépôt :** recherche de secrets dans chaque commit, lecture des métadonnées des images.
- **Relecture :** revue de crédibilité par un agent indépendant, constats revérifiés dans le code.

**Limites :**
- L'indexation Google n'a pas pu être vérifiée : le connecteur Search Console avait atteint sa limite mensuelle.
- LinkedIn, GitHub et Nymero refusent les visites automatisées : leurs liens n'ont pas pu être confirmés depuis ici.
- La visibilité dans les IA n'a pas été testée, pour ne pas envoyer ton nom à des services tiers sans ton accord.
- Aucun test n'a été fait avec de vrais visiteurs, ni avec un lecteur d'écran manipulé par une personne.
- Les points juridiques sont à vérifier ; ce ne sont pas des avis juridiques.
