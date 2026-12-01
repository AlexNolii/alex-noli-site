# Rapport UX — Alex Noli et Marc Lou

**Date : 28 novembre 2026 (Europe/Paris).**  
**Dépôt :** `alexnolii/alex-nolii-site`.  
**Statut :** audit et recommandations pour la prochaine révision. L'ajout de ce rapport ne signifie pas que les modifications de l'interface sont réalisées.

## 1. Objectif et demandes exprimées

L'objectif est de retrouver sur Alex Noli la même facilité de compréhension et d'exploration que sur le site de Marc Lou : identifier la personne, comprendre ses projets, ouvrir un contenu et s'abonner facilement.

Demandes exprimées pendant l'échange :

- Prendre Marc Lou comme référence d'expérience, au-delà de la ressemblance graphique.
- Utiliser des phrases simples et un ton humble.
- Présenter l'activité en conception mécanique et en design, plutôt que placer le titre « ingénieur mécanique » en accroche.
- Conserver la création d'outils en ligne et le dessin dans la présentation.
- Revoir le bloc actuel consacré aux dessins et aux voyages, rejeté par l'utilisateur dans une capture.
- Enregistrer ce rapport dans ce dépôt GitHub.

Les solutions détaillées ci-dessous sont des recommandations. Le rejet du bloc dessins/voyages porte sur sa présentation actuelle ; il ne permet pas de conclure que l'utilisateur souhaite effacer ces centres d'intérêt.

## 2. Conclusion de l'audit

La base visuelle est déjà proche : fond sombre, portrait, deux colonnes sur ordinateur et cartes de contenu.

L'écart principal vient de l'ordre des informations, de formulations abstraites et des interactions. La méthode de conception et le bloc de conseil précèdent les projets. Le visiteur doit donc lire plusieurs explications avant de voir les réalisations.

**Direction recommandée : une présentation courte, des projets visibles immédiatement, une phrase concrète par projet et un abonnement directement dans la page.**

La colonne personnelle doit rester utile pendant le défilement sur ordinateur. Sur mobile, la présentation doit être compacte pour donner rapidement accès à un premier projet.

## 3. Méthode et limites

Sources d'observation :

- [Accueil Alex Noli][s1].
- [Accueil Marc Lou][s2].
- [Index du blog Alex Noli][s3] et [article sur les simulations][s4].
- Capture du bloc dessins/voyages fournie par l'utilisateur le 28 novembre 2026.

Vérifications réalisées dans le navigateur : affichage sur ordinateur et à largeur mobile, défilement, changement de langue d'Alex Noli, passage de l'accueil au blog puis à un article.

Les comparaisons de dimensions ci-dessous utilisent des vues de 1280 × 900 et de 390 × 844 pixels CSS. Alex Noli était affiché en français et Marc Lou en anglais. Elles décrivent la version consultée et ne constituent pas une mesure de comportement des visiteurs.

Non mesurés : taux de conversion, temps de compréhension auprès d'un panel, performances Lighthouse, conformité complète d'accessibilité, réception des e-mails et parcours d'inscription jusqu'à confirmation. Aucun formulaire d'inscription n'a été envoyé. Les revenus et audiences affichés par Marc Lou n'ont pas été audités.

## 4. Comparaison observée

| Point | Marc Lou | Alex Noli | Conséquence pour la prochaine version |
|---|---|---|---|
| Premier écran sur ordinateur | Identité, données d'activité et premiers projets visibles. | Présentation personnelle, schéma de méthode et bloc de conseil. | Remonter les projets dans la colonne principale. |
| Premier écran mobile | Présentation compacte et première carte de projet visible dans la vue testée. | Présentation et newsletter occupent le haut ; les projets arrivent plus loin. | Repenser l'ordre et la hauteur des blocs sur mobile. |
| Descriptions | Les projets ont des descriptions brèves orientées vers une fonction ou un bénéfice. | Plusieurs descriptions demandent d'interpréter des notions générales. | Dire à quoi sert chaque projet avec une phrase concrète. |
| Newsletter | Formulaire intégré avec un libellé explicite. Son envoi n'a pas été testé. | Le formulaire indique qu'il ouvre un e-mail prérempli et ne confirme pas l'inscription. | Relier le formulaire à une inscription réelle et afficher son état. |
| Défilement sur ordinateur | La présentation et le formulaire restent visibles pendant l'exploration. | Dans l'essai, le profil quitte l'écran et laisse la colonne gauche vide. | Vérifier et corriger le comportement de la colonne. |
| Articles | Les publications offrent des sujets identifiables et des liens directs. | Le blog et l'article testés s'ouvrent ; la langue française est conservée. Certains titres restent abstraits. | Garder le parcours existant et simplifier les titres. |
| Dessins et voyages | La référence montre des contenus et données personnels. | Le bloc fourni en capture parle de dessin sans afficher d'œuvre, puis présente une localisation et des badges de destinations. | Remplacer le bloc par du contenu personnel concret et compact. |

Ces constats proviennent de la navigation sur les pages référencées en fin de document. Les conséquences proposées relèvent de l'analyse UX.

### Repères de position mesurés

Position verticale approximative des titres depuis le haut de la page :

| Vue | Élément | Alex Noli, FR | Marc Lou, EN |
|---|---|---:|---:|
| Ordinateur 1280 × 900 | Titre de la rubrique projets | 1341 px | 387 px |
| Ordinateur 1280 × 900 | Titre du premier projet | 1520 px | 464 px |
| Mobile 390 × 844 | Titre de la rubrique projets | 3088 px | 568 px |
| Mobile 390 × 844 | Titre du premier projet | 3290 px | 646 px |

Ces valeurs servent à documenter l'écart observé. Elles ne sont pas des objectifs universels à reproduire au pixel près. La cible est qu'un visiteur accède rapidement à une réalisation identifiable.

## 5. Présentation personnelle et ton

### Formulation proposée à partir des préférences exprimées

> Je travaille dans la conception mécanique et le design.  
> Je crée aussi des outils en ligne et je dessine.

Version anglaise de travail :

> I work in mechanical design and product design.  
> I also build online tools and draw.

Cette formulation décrit des activités. Le parcours et la qualification peuvent être détaillés dans une présentation secondaire, si utile.

### Règles de rédaction

- Une idée par phrase.
- Un mot concret chaque fois qu'il permet d'éviter une formulation vague.
- Présenter les projets par leur usage.
- Employer des verbes simples : concevoir, créer, dessiner, tester, apprendre.
- Distinguer ce qui fonctionne déjà de ce qui est en développement.
- Garder un ton factuel sur les contributions et les résultats.
- Réunir les informations de confidentialité utiles dans un emplacement approprié, au lieu de les répéter dans chaque présentation.
- Écrire des versions française et anglaise aussi simples l'une que l'autre.

L'humilité n'exige pas de minimiser les compétences. Elle peut venir d'une présentation exacte, sans titre emphatique ni résultat exagéré.

## 6. Structure recommandée

### Sur ordinateur

**Colonne personnelle :** portrait, présentation courte, liens utiles et newsletter compacte. Elle reste visible pendant le défilement, tant que sa hauteur le permet.

**Colonne principale :**

1. Mes projets.
2. Mes articles.
3. Mes dessins, avec des œuvres disponibles.
4. Une présentation plus détaillée du parcours ou de la démarche, accessible à la demande.

Le grand schéma de conception et le bloc de conseil peuvent rejoindre la présentation détaillée. Leur place actuelle retarde la découverte des projets.

Le graphique financier de Marc Lou montre des données qui lui sont propres. Il n'est pas nécessaire d'en reproduire un pour obtenir le même confort de lecture. Pour Alex Noli, la première zone peut montrer directement les projets et leurs états réels.

### Sur mobile

1. Portrait et présentation compacts.
2. Projets.
3. Newsletter.
4. Articles.
5. Dessins et liens secondaires.

Le choix de langue doit être facile à trouver dès le début. Dans la vue mobile observée, il se situe après le formulaire et les liens sociaux.

Éviter de simplement empiler tous les blocs de la version ordinateur. La priorité est l'accès rapide au contenu.

## 7. Projets : descriptions et actions

Propositions éditoriales à confronter aux fonctions réellement accessibles :

| Projet | Description proposée | Action et état |
|---|---|---|
| MatricID | Les informations d'une machine, au même endroit. | Conserver un état de développement exact. Une action éventuelle doit mener à une vraie page de présentation ou à un produit accessible. |
| Duoasis | Comprendre ce qu'un jardin peut produire. | Ouvrir le site et expliquer clairement les fonctions déjà disponibles. |
| Nymero | Découvrir la numérologie avec des outils simples. | Ouvrir le site. |

Chaque carte doit permettre de comprendre le sujet, l'état du projet et la destination du clic. Une carte en développement peut rester informative ; son apparence doit rendre l'absence d'action compréhensible.

Préférer les intitulés de rubrique « Mes projets », « Mes articles », « Mes dessins » et « À propos ».

## 8. Bloc dessins et voyages — retour spécifique de l'utilisateur

### Ce qui pose problème dans la capture

La carte réunit le dessin, un texte général sur l'inspiration, un lien Instagram, une localisation et une liste de destinations. Elle ne montre aucun dessin.

Trois problèmes de présentation se cumulent :

1. Le titre annonce du contenu visuel qui n'est pas montré.
2. Le paragraphe reste général et ne raconte ni exemple ni expérience précise.
3. Les badges de destinations prennent de la place sans donner d'action ou de contenu associé.

La localisation est déjà présente dans la présentation personnelle. Son traitement en grand dans cette carte n'apporte pas d'information supplémentaire.

### Remplacement recommandé

Remplacer la grande carte composite par une section courte intitulée **« Mes dessins »** :

- Afficher deux ou trois dessins personnels réellement disponibles.
- Ajouter une légende courte lorsqu'elle aide à comprendre l'œuvre.
- Prévoir une seule action claire : voir la galerie ou les dessins sur Instagram.
- Si aucune œuvre n'est prête pour le site, utiliser seulement un lien discret vers une destination vérifiée, ou différer la section.

La localisation peut rester une petite information dans le profil.

Retirer de l'accueil la liste de destinations sous forme de badges. Si les voyages sont conservés ensuite, les relier à une photo, un dessin ou un récit réel qui apporte un contenu à consulter. Une carte ou un module de lieux ne doit pas devenir un prérequis à la refonte.

Cette recommandation conserve la dimension personnelle du site tout en donnant quelque chose de concret à regarder.

### Critères d'acceptation

- Le grand bloc actuel et son paragraphe général sont remplacés.
- Le titre choisi correspond au contenu réellement visible.
- Les œuvres affichées appartiennent à Alex et proviennent de fichiers ou de sources confirmés.
- Aucun dessin généré ou emprunté n'est présenté comme une œuvre personnelle.
- La destination du lien est vérifiée avant affichage.
- Les longues rangées de destinations ne reviennent pas sous une autre forme décorative.
- Les versions FR et EN donnent accès au même contenu.
- Le module reste secondaire par rapport aux projets et aux articles.

## 9. Newsletter : passer à une inscription claire

Proposition de bloc :

**Recevoir mes prochains articles**

> Ce que j'apprends en conception, en design et dans mes projets.

Un champ e-mail et un bouton **« M'abonner »**.

Parcours attendu :

1. Le visiteur saisit son adresse.
2. Le formulaire indique clairement ce qu'il va recevoir.
3. L'envoi affiche un état compréhensible.
4. La page distingue inscription enregistrée, confirmation nécessaire et erreur.
5. Les communications permettent de se désinscrire.

Le prestataire, la liste et les messages de confirmation restent à configurer lors de l'implémentation. Tant que l'envoi ouvre seulement un e-mail, l'interface doit continuer à le dire. Changer le libellé seul ne suffit pas à créer un abonnement.

La création automatique d'articles ou l'envoi de campagnes ne font pas partie de ce rapport.

## 10. Articles : rendre les sujets identifiables

Conserver l'accès au blog, les retours vers la liste et la langue choisie, vérifiés pendant l'audit.

Privilégier une question concrète et un exemple par article. Proposition de titre pour le sujet des simulations :

> Comment rendre un calculateur plus facile à comprendre

Une structure courte peut suffire : question rencontrée, exemple réel publiable, essai, résultat observé, apprentissage. Les résultats doivent rester proportionnés à ce qui a été effectivement mesuré.

Le site de Marc Lou peut servir de référence pour le rythme et la facilité d'accès. La voix d'Alex reste centrée sur ses activités et ses expériences.

## 11. Priorités de réalisation

| Priorité | Travail | Résultat attendu |
|---|---|---|
| P0 | Raccourcir la présentation et remonter les projets. | Comprendre Alex et voir rapidement une réalisation. |
| P0 | Refaire l'ordre mobile. | Une première carte de projet identifiable dans la vue 390 × 844 visée. |
| P0 | Remplacer le bloc dessins/voyages rejeté. | Contenu visuel personnel réel, compact et accessible. |
| P1 | Simplifier les descriptions, les titres et les actions. | Comprendre les destinations sans interpréter des termes abstraits. |
| P1 | Connecter et vérifier une vraie inscription newsletter. | Un parcours cohérent avec les messages affichés. |
| P1 | Corriger le maintien du profil sur ordinateur. | Présentation et action utiles pendant la consultation. |
| P1 | Rendre le choix FR/EN visible et cohérent entre les pages. | Changer de langue facilement sans perdre le contexte. |
| P2 | Enrichir progressivement dessins et articles. | Plus de contenu réel à explorer, à mesure de sa disponibilité. |

P0/P1/P2 expriment un ordre recommandé, pas des délais ni des travaux déjà réalisés.

## 12. Vérification de la prochaine version

- [ ] À 1280 × 900, la présentation et les premiers projets apparaissent dès le début.
- [ ] À 390 × 844, un premier projet est identifiable sans traverser le bloc de conseil.
- [ ] La présentation suit le ton et les activités demandés.
- [ ] Chaque projet a une description brève et un état exact.
- [ ] Les liens et les cartes annoncent correctement leurs destinations.
- [ ] Le bloc dessins/voyages satisfait les critères de la section 8.
- [ ] Le profil reste utilisable au défilement sur ordinateur et ne masque aucun contenu.
- [ ] Le changement de langue est facile à trouver et cohérent sur le blog.
- [ ] L'inscription newsletter est testée jusqu'à son état final, avec une adresse de test autorisée.
- [ ] Les erreurs, le focus clavier, les libellés et les retours de navigation sont vérifiés.
- [ ] Les affirmations publiques correspondent à des faits et à des fonctions disponibles.

Un petit test avec des personnes découvrant le site pourra ensuite vérifier quatre questions : que fait Alex, à quoi sert chaque projet, où lire un article, comment recevoir les prochains ? Les réponses aideront à valider la compréhension ; aucune performance de conversion n'est promise par cet audit.

## 13. Fondements et sources

Les recommandations combinent les observations directes et les principes suivants :

- Une page d'accueil doit expliquer son sujet, montrer des exemples et guider vers des actions reconnaissables. [Nielsen Norman Group, Homepage Design: 5 Fundamental Principles][s5].
- La taille, le contraste et le regroupement des éléments doivent refléter leur priorité. [Nielsen Norman Group, Visual Hierarchy in UX: Definition][s6].

Ces références soutiennent la méthode. Elles ne prouvent pas qu'une copie de Marc Lou donnera les mêmes résultats commerciaux.

### Pages consultées

- [Alex Noli — accueil][s1].
- [Marc Lou — accueil][s2].
- [Alex Noli — blog][s3].
- [Alex Noli — article sur les simulations][s4].
- [NN/g — principes de page d'accueil][s5].
- [NN/g — hiérarchie visuelle][s6].

[s1]: https://alexnolii.github.io/alex-nolii-site/
[s2]: https://marclou.com/
[s3]: https://alexnolii.github.io/alex-nolii-site/blog/index.html
[s4]: https://alexnolii.github.io/alex-nolii-site/blog/designing-simulations-for-clearer-decisions.html
[s5]: https://www.nngroup.com/articles/homepage-design-principles/
[s6]: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
