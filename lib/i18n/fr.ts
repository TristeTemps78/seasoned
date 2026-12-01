/**
 * Le dictionnaire francais — **la source du typage**.
 *
 * ⚠️ `MessageKey` vaut `keyof typeof FR` : ce fichier ne porte pas seulement des phrases,
 * il **definit l'ensemble des cles du produit**. Une cle ajoutee ici et absente de
 * `en.ts` ne compile pas, et c'est la garantie qui rend l'international tenable — le
 * typage garantit la presence, pas la traduction, mais la presence est deja beaucoup.
 *
 * Sorti de `lib/i18n.ts` le 2026-08-07 : les deux dictionnaires y occupaient **84 %** du
 * fichier (1222 lignes sur 1465), ce qui rendait le moteur — negociation de langue,
 * pluriels, interpolation — invisible au milieu des phrases.
 */

export const FR = {
  // Les libelles du differenciateur. Ce sont eux qui sont indexes, donc eux qui
  // decident si l'international rapporte quelque chose.
  'status.airing': 'En diffusion',
  'status.between_seasons': 'Entre deux saisons',
  'status.awaiting_renewal': 'Sans nouvelle',
  'status.ended': 'Terminée',
  'status.cancelled': 'Annulée',
  'status.upcoming': 'À venir',
  'status.unknown': 'Statut inconnu',

  'say.airing.today': 'Nouvel épisode aujourd’hui.',
  'say.airing.tomorrow': 'Nouvel épisode demain.',
  'say.airing.inDays.one': 'Nouvel épisode dans {n} jour.',
  'say.airing.inDays.other': 'Nouvel épisode dans {n} jours.',
  'say.airing.justAired': 'Un épisode vient de sortir.',
  'say.airing.lastAired.one': 'Dernier épisode il y a {n} jour.',
  'say.airing.lastAired.other': 'Dernier épisode il y a {n} jours.',
  'say.airing.plain': 'Des épisodes sortent en ce moment.',
  'say.between.plain': 'Saison terminée, la suite est attendue.',
  'say.between.since.one': 'Saison terminée il y a {n} mois. La suite est attendue.',
  'say.between.since.other': 'Saison terminée il y a {n} mois. La suite est attendue.',
  'say.awaiting.plain': 'Annoncée comme revenant, sans signe de vie.',
  'say.awaiting.since.one': 'Annoncée comme revenant, mais aucun épisode depuis {n} mois.',
  'say.awaiting.since.other': 'Annoncée comme revenant, mais aucun épisode depuis {n} mois.',
  // Ces deux phrases ne s'affichent **jamais seules** : `StatusBadge` les colle a la
  // pastille, qui dit deja « Terminee » / « Annulee ». Elles le repetaient mot pour mot —
  // vu a l'ecran le 2026-08-07, « Terminee · Terminee. Elle a une fin. ». La pastille dit
  // l'etat, la phrase dit ce qu'il **implique pour le spectateur** ; c'est son seul travail.
  'say.ended': 'Elle a une fin.',
  'say.cancelled': 'Elle peut s’arrêter sans conclusion.',
  'say.upcoming': 'Annoncée, rien n’a encore été diffusé.',
  'say.unknown': 'Données de diffusion insuffisantes pour trancher.',

  'chip.today': 'ép. aujourd’hui',
  'chip.tomorrow': 'ép. demain',
  'chip.inDays.one': 'ép. dans {n} j',
  'chip.inDays.other': 'ép. dans {n} j',
  'chip.airing': 'en cours',
  'chip.waiting': 'en attente',
  'chip.waitingSince.one': 'en attente · {n} mois',
  'chip.waitingSince.other': 'en attente · {n} mois',
  'chip.silent': 'sans nouvelle',
  'chip.silentSince.one': 'sans nouvelle · {n} mois',
  'chip.silentSince.other': 'sans nouvelle · {n} mois',
  'chip.cancelled': 'annulée',
  'chip.upcoming': 'à venir',


  'commit.underHour': 'moins d’une heure',
  'commit.hours.one': '{n} heure',
  'commit.hours.other': '{n} heures',
  'commit.days.one': '{n} heures — {d} jour plein',
  'commit.days.other': '{n} heures — {d} jours pleins',
  'commit.daysAndHours.one': '{n} heures — {d} jour et {r} h',
  'commit.daysAndHours.other': '{n} heures — {d} jours et {r} h',

  // Espaces compris : c'est un separateur, pas un mot. « et » en francais, « and » en
  // anglais — et la langue suivante pourrait n'avoir ni l'un ni l'autre.
  'join.and': ' et ',
  'series.unavailableTitle': 'Série indisponible',
  'series.unavailableHeading': 'Catalogue indisponible',
  'series.unavailableBody':
    'Impossible de récupérer cette série pour le moment. Réessayez dans un instant.',
  'series.seasons.one': '{n} saison',
  'series.seasons.other': '{n} saisons',
  'series.episodes.one': '{n} épisode',
  'series.episodes.other': '{n} épisodes',
  'series.airsOn': 'le {date}',
  'series.demands': 'Ce que la série demande',
  'series.sameCreator': 'Du même créateur',
  // ⚠️ « Ce que les gens regardent aussi » et non « Recommandé pour vous » : la phrase dit
  // d'où vient la liste. Rien ici ne connaît le lecteur, et le libellé ne doit pas le
  // laisser croire — voir la note de position au point de montage de `Recommended`.
  'series.recommended': 'Ce que les gens regardent aussi',
  'series.recommended.why': 'Ce que regardent aussi ceux qui suivent celle-ci.',
  'series.trailer': 'Bande-annonce',
  'cast.title': 'À l’écran',
  'cast.why': 'Les rôles principaux, toutes saisons confondues.',
  // F6 — tout arrivait déjà dans la réponse TMDB et n'était pas lu.
  'details.title': 'Derrière',
  'details.why': 'Qui la fabrique, et d’où elle vient.',
  'details.genres': 'Genres',
  'details.network': 'Diffuseur',
  'details.country': 'Pays',
  'details.language': 'Langue d’origine',
  'person.unknownTitle':
    'Nom inconnu',
  'person.description':
    'Les séries avec {name}, et où chacune en est.',
  'person.count.one':
    '{n} série',
  'person.count.other':
    '{n} séries',
  // Deux sections plutôt qu'une grille : on ne pouvait pas savoir si quelqu'un avait joué
  // dans une série ou l'avait écrite, alors que TMDB le dit dans la même réponse.
  'person.asCast': 'À l’écran',
  'person.asCrew': 'Derrière la caméra',
  'person.dept.acting': 'Acteur ou actrice',
  'person.dept.directing': 'Réalisation',
  'person.dept.writing': 'Écriture',
  'person.dept.production': 'Production',
  'person.dept.creator': 'Création',
  'person.noneTitle':
    'Rien à montrer ici',
  'person.noneBody':
    'Le catalogue crédite ce nom, mais sur aucune série — c’est courant pour quelqu’un qui travaille au cinéma. Ce produit ne connaît que la télévision.',
  'stat.seasons': 'Saisons',
  'stat.episodes': 'Épisodes',
  'stat.commitment': 'Durée estimée',
  'series.beforeStarting': 'Avant de te lancer',
  'series.beforeStatus': 'Statut',
  'stat.lastEpisode': 'Dernier épisode',
  'stat.public': 'Note du public',
  // ⚠️ L'effectif n'est pas decoratif : une moyenne sans son nombre de votants ne se
  // compare a rien, et c'est exactement le defaut que `MIN_SHOWCASE_VOTES` corrige deja
  // dans la vitrine. Le dire ici evite de le redecouvrir a chaque fiche.
  'stat.publicVotes.one': '{n} vote',
  'stat.publicVotes.other': '{n} votes',

  'meta.description':
    'Où en est une série, combien de temps elle demande, et jusqu’où elle reste bonne.',
  'nav.tagline': 'est-ce que ça vaut le coup ?',
  'nav.library': 'Ma bibliothèque',
  'nav.language.aria': 'Langue',
  // Le premier lien de chaque page, invisible tant qu'on ne tabule pas dessus.
  'nav.skip': 'Aller au contenu',
  // Le volet de l'en-tete — ce que les six faces ne portent pas. ⚠️ `nav.browse` avait ete
  // retiree le 2026-08-15 comme traduite sans appelant : elle avait ete ecrite pour un
  // septieme onglet, qui aurait casse les six faces. Elle revient pour une entree de menu.
  'nav.menu.aria': 'Mes pages et mon compte',
  'nav.profile': 'Mon profil public',
  'nav.profile.claim': 'Choisir mon pseudo',
  'nav.browse': 'Parcourir le catalogue',
  // Les faces du cube. Une face existe si elle repond a une question qu'on se pose a un
  // moment different — pas a un contenu different.
  'face.discover': 'Découvrir',
  'face.library': 'Ma bibliothèque',
  'face.calendar': 'Calendrier',
  'face.tally': 'Mon bilan',
  'faces.aria': 'Navigation principale',
  // L'ecran calendrier, distinct de l'export .ics qui vit dans la bibliotheque.
  // Le journal daté. ⚠️ « Journal » et non « Historique » : un historique se subit, un
  // journal se tient. Le mot est le même dans les deux langues, donc l'URL aussi.
  'library.toJournal': 'Voir mon journal, par date →',
  'home.browse': 'Ou parcourir par genre et par époque →',
  'browse.title': 'Parcourir',
  'browse.lede': 'Sans savoir le titre : par genre, par époque, par ce que les gens en disent.',
  'browse.genre': 'Genre',
  'browse.decade': 'Époque',
  'browse.length': 'Un épisode dure',
  'browse.length.short': '25 min ou moins',
  'browse.length.half': '26 à 45 min',
  'browse.length.long': '46 min et plus',
  'browse.sort': 'Classer par',
  'browse.any': 'Tout',
  'browse.decadeLabel': 'Années {d}',
  'browse.sort.popular': 'Popularité',
  'browse.sort.rating': 'Note',
  'browse.sort.recent': 'Plus récentes',
  'browse.apply': 'Voir',
  'browse.run': 'État',
  'browse.run.ended': 'Elle est finie',
  'browse.run.running': 'Elle continue',
  'browse.page': 'page {n}',
  'browse.pages': 'Pages de résultats',
  'browse.previous': '← Précédente',
  'browse.next': 'Suivante →',
  'browse.count.one': '{n} série',
  'browse.count.other': '{n} séries',
  'browse.noneTitle': 'Rien sous cette combinaison',
  'browse.noneBody':
    'Le catalogue ne rend rien pour ces critères — c’est fréquent sur un genre rare croisé avec une époque proche. Élargissez l’un des deux juste au-dessus.',
  'browse.genre.action': 'Action & aventure',
  'browse.genre.animation': 'Animation',
  'browse.genre.comedy': 'Comédie',
  'browse.genre.crime': 'Policier',
  'browse.genre.documentary': 'Documentaire',
  'browse.genre.drama': 'Drame',
  'browse.genre.family': 'Famille',
  'browse.genre.kids': 'Jeunesse',
  'browse.genre.mystery': 'Mystère',
  'browse.genre.sciFi': 'SF & fantastique',
  'browse.genre.war': 'Guerre & politique',
  'browse.genre.western': 'Western',
  'hubs.directoryTitle': 'Sélections de séries',
  'hubs.directoryLede':
    'Des collections prêtes à choisir selon votre temps et votre envie : séries terminées, formats courts, drames, policiers, SF ou diffusion en cours.',
  'hubs.sectionTitle': 'Choisir par sélection',
  'hubs.sectionSubtitle': 'Séries terminées, formats courts ou en cours de diffusion.',
  'hubs.allLink': 'Toutes les sélections →',
  'hubs.browseMore': 'Affiner cette sélection dans le catalogue →',
  'hubs.otherTitle': 'Autres sélections',
  'hubs.otherAria': 'Autres sélections de séries',
  'hubs.emptyTitle': 'Sélection momentanément indisponible',
  'hubs.emptyBody':
    'Le catalogue ne répond pas pour cette sélection. Essayez de parcourir avec vos propres critères.',
  'hub.short_completed.label': 'Formats courts terminés',
  'hub.short_completed.title': 'Meilleures séries courtes terminées (25 min ou moins)',
  'hub.short_completed.description':
    'Séries terminées aux épisodes de 25 minutes ou moins : une vraie fin, un engagement léger et les notes par saison sur Voltface.',
  'hub.short_completed.lede':
    'Des séries finies aux épisodes courts (25 min ou moins) pour avancer vite sans s’engager pour six mois.',
  'hub.completed_crime.label': 'Policier terminé',
  'hub.completed_crime.title': 'Meilleures séries policières et thrillers terminés',
  'hub.completed_crime.description':
    'Enquêtes, polars et thrillers arrivés au bout : vérifiez la durée totale, la tenue saison par saison et où les regarder.',
  'hub.completed_crime.lede':
    'Des séries policières déjà terminées, classées par note, avec leur durée réelle avant de commencer.',
  'hub.completed_scifi.label': 'SF & fantastique terminé',
  'hub.completed_scifi.title': 'Meilleures séries de science-fiction et fantastique terminées',
  'hub.completed_scifi.description':
    'Séries de SF et de fantastique avec une fin connue : durée estimée, trajectoire des saisons et disponibilité streaming.',
  'hub.completed_scifi.lede':
    'Des mondes de science-fiction et de fantastique arrivés à terme — plus besoin d’attendre un renouvellement incertain.',
  'hub.completed_drama.label': 'Drame terminé',
  'hub.completed_drama.title': 'Meilleures séries dramatiques terminées à voir en entier',
  'hub.completed_drama.description':
    'Grands drames télévisés terminés : comparez le nombre d’épisodes, la durée en heures et la courbe de qualité sur Voltface.',
  'hub.completed_drama.lede':
    'Des drames complets du premier au dernier épisode, pour choisir en sachant exactement combien de temps ils demandent.',
  'hub.completed_comedy.label': 'Comédie terminée',
  'hub.completed_comedy.title': 'Meilleures séries comiques terminées',
  'hub.completed_comedy.description':
    'Comédies télévisées achevées, classées par note : durée totale, nombre d’épisodes et tenue sur la durée.',
  'hub.completed_comedy.lede':
    'Des comédies bouclées du début à la fin, prêtes à lancer sans craindre une annulation brutale.',
  'hub.completed_animation.label': 'Animation terminée',
  'hub.completed_animation.title': 'Meilleures séries d’animation terminées',
  'hub.completed_animation.description':
    'Séries animées et animes terminés : vérifiez le nombre de saisons, le temps total de visionnage et les plateformes.',
  'hub.completed_animation.lede':
    'Animation et séries animées complètes, avec le vrai compte d’épisodes et la courbe par saison.',
  'hub.long_completed.label': 'Grandes séries terminées',
  'hub.long_completed.title': 'Grandes séries terminées aux épisodes longs (46 min et plus)',
  'hub.long_completed.description':
    'Séries prestige et fresques terminées aux épisodes de 46 minutes ou plus : estimez vos soirées avant de vous lancer.',
  'hub.long_completed.lede':
    'Des séries achevées aux épisodes longs (46 min et plus) pour s’installer dans une grande histoire qui a une fin.',
  'hub.currently_airing.label': 'En cours de diffusion',
  'hub.currently_airing.title': 'Séries actuellement en cours de diffusion',
  'hub.currently_airing.description':
    'Les séries suivies qui diffusent de nouveaux épisodes en ce moment : dates de retour, statut réel et temps de rattrapage.',
  'hub.currently_airing.lede':
    'Ce qui diffuse vraiment aujourd’hui — pour suivre la cadence ou calculer le temps de rattrapage avant la suite.',
  'tags.title': 'Mes mots',
  // 🔴 « Rangés par vous, pour vous » était vrai jusqu'au 2026-08-17, et cesserait de l'être
  // en silence dès que quelqu'un accepte de les montrer. La phrase dit donc l'état réel, et
  // c'est le composant qui choisit laquelle des deux afficher.
  'tags.why': 'Rangés par vous, pour vous.',
  'tags.why.shared': 'Rangés par vous, et montrés sur votre profil.',
  'tags.why.change': 'Changer',
  // --- Montrer ses mots (F11) ----------------------------------------------
  'tags.share.title': 'Vos mots sur votre profil',
  'tags.share.off':
    'Vos mots restent dans ce navigateur. Vous pouvez choisir de les montrer sur votre profil : ils suivront alors la visibilité que vous avez réglée plus haut — publique, ou réservée à ceux qui vous suivent.',
  'tags.share.on':
    'Vos mots sont montrés sur votre profil, selon la visibilité réglée plus haut. Les reprendre les efface : ils ne sont pas seulement masqués.',
  'tags.share.start': 'Montrer mes mots',
  'tags.share.stop': 'Reprendre mes mots',
  'tags.placeholder': 'à revoir, le dimanche, avec Léa…',
  'tags.add': 'Ajouter',
  'tags.remove': 'Retirer le mot « {tag} »',
  'tags.reuse': 'Des mots que vous employez déjà :',
  'tags.usedOn.one': 'sur {n} série',
  'tags.usedOn.other': 'sur {n} séries',
  // Chercher dans sa propre bibliotheque : tout est deja dans le navigateur, donc zero appel.
  'library.search': 'Chercher dans ma bibliothèque',
  'library.search.clear': 'Effacer',
  'library.noMatchTitle': 'Aucune de vos séries ne porte ce titre',
  'library.noMatchBody':
    'La recherche ne regarde que ce que vous suivez déjà. Pour trouver une série que vous n’avez pas encore, passez par la recherche du site.',
  'library.noTagTitle': 'Rien sous ce mot',
  'library.noTagBody':
    'Aucune série de votre bibliothèque ne porte ce mot pour l’instant. Choisissez « Tous » juste au-dessus, ou posez-le depuis une fiche.',
  'tags.seePage': 'Qui d’autre range sous ce mot ?',
  'tags.filter': 'Mot',
  'tags.all': 'Tous',
  'favorites.title': 'Ma carte de visite',
  'favorites.why': 'Quatre séries, pas une de plus.',
  'favorites.slot': 'à choisir',
  'favorites.unpin': 'Décrocher',
  'favorites.pin': 'Épingler au profil',
  'favorites.pinned': 'Épinglée',
  'favorites.full': 'Vos quatre emplacements sont pris.',
  'favorites.manage': 'En décrocher une',
  'favorites.empty':
    'Rien d’épinglé pour l’instant. Le geste est sur la fiche d’une série, sous « Où j’en suis ».',
  'favorites.find': 'Chercher une série',
  'timeline.title': 'Mon journal',
  'timeline.lede': 'Ce que vous avez fait, dans l’ordre où vous l’avez fait.',
  'timeline.emptyTitle': 'Rien à raconter pour l’instant',
  'timeline.emptyBody':
    'Chaque geste que vous posez — une note, une position, un cœur, une critique — arrive ici avec sa date. Ouvrez une série et dites où vous en êtes.',
  'timeline.findSeries': 'Chercher une série',
  'timeline.myLibrary': 'Ma bibliothèque',
  'timeline.year': 'Année',
  'timeline.allYears': 'Toutes',
  'timeline.kind': 'Genre',
  'timeline.allKinds': 'Tout',
  'timeline.noMatchTitle': 'Rien avec ces filtres',
  'timeline.noMatchBody':
    'Aucun fait ne répond à cette combinaison. Élargissez l’année ou le genre juste au-dessus.',
  'timeline.imported': 'repris d’un import',
  'timeline.importedWhy':
    'La date affichée est celle de l’import, pas celle du visionnage : elle n’était pas dans le fichier.',
  'timeline.kind.wanted': 'Envies',
  'timeline.kind.position': 'Positions',
  'timeline.kind.ratedSeason': 'Notes de saison',
  'timeline.kind.ratedEpisode': 'Notes d’épisode',
  'timeline.kind.episodeMark': 'Épisodes sautés ou vus en avance',
  'timeline.kind.reviewed': 'Critiques',
  'timeline.kind.liked': 'Coups de cœur',
  'timeline.kind.decided': 'Décisions',
  'timeline.kind.completed': 'Visionnages achevés',
  'timeline.said.wanted': 'Ajoutée à vos envies',
  'timeline.said.liked': 'Coup de cœur',
  'timeline.said.position': 'Arrivé à la saison {s}, épisode {e}',
  'timeline.said.ratedSeason': 'Saison {s} notée {n}/5',
  'timeline.said.ratedEpisode': 'S{s}E{e} noté {n}/5',
  'timeline.said.decided': 'Décidé : {d}',
  'timeline.said.completed': 'Vue en entier',
  'timeline.said.reviewed': 'Critique écrite',
  'timeline.said.reviewedSeason': 'Critique de la saison {s}',
  'timeline.said.skipped': 'S{s}E{e} sauté',
  'timeline.said.watchedAhead': 'S{s}E{e} vu en avance',

  'agenda.title': 'Ce qui revient',
  'agenda.lede': 'Les dates que le catalogue annonce, pour les séries que vous suivez.',
  'agenda.empty.title': 'Aucune date annoncée',
  'agenda.empty.body':
    'Rien à afficher tant qu’aucune série suivie n’a de retour annoncé. C’est le cas le plus fréquent : une date n’existe qu’une fois la diffusion programmée.',
  'agenda.today': 'aujourd’hui',
  'agenda.tomorrow': 'demain',
  'agenda.inDays.one': 'dans {n} jour',
  'agenda.inDays.other': 'dans {n} jours',
  'legal.title': 'Mentions légales',
  'legal.publisher': 'Éditeur',
  'legal.director': 'Directeur de la publication',
  'legal.host': 'Hébergeur',
  'legal.contact': 'Contact',
  'legal.incomplete.title': 'Ces mentions sont incomplètes',
  'legal.incomplete.body':
    'L’identité de l’éditeur n’est pas encore renseignée. Elle doit l’être avant l’ouverture des comptes, et en tout état de cause avant toute activité commerciale.',
  'legal.tmdb': 'Les données de séries proviennent de TMDB, qui n’approuve ni ne cautionne ce site.',

  // Le compte. ⚠️ Aucun de ces textes ne promet la synchronisation : elle n'existe pas
  // encore, et annoncer une fonctionnalite absente est la seule chose qu'on ne rattrape
  // pas — quelqu'un fermerait son navigateur en croyant ses notes en securite ailleurs.
  'account.title': 'Mon compte',
  'account.lede':
    'Un compte sert à retrouver vos notes ailleurs. Tout le reste du site fonctionne sans.',
  'account.aria': 'Connexion et compte',
  'account.nav': 'Compte',
  'account.email.label': 'Votre adresse e-mail',
  'account.email.placeholder': 'vous@exemple.fr',
  // ⚠️ Le seuil est interpole depuis `MINIMUM_AGE`, jamais recopie : meme procede que les
  // motifs de `/regles`. Changer le domaine sans changer le texte publie serait annoncer
  // une regle qu'on n'applique pas.
  'account.age': 'J’ai {age} ans ou plus',
  'account.ageWhy':
    'Nous ne demandons pas votre date de naissance : une déclaration suffit, et un âge exact serait une donnée de plus à protéger.',
  'account.send': 'Recevoir un lien de connexion',
  'account.sending': 'Envoi…',
  'account.sent':
    'Regardez vos e-mails. Le lien est à ouvrir dans ce navigateur-ci — c’est ce qui fait qu’il ne peut servir à personne d’autre.',
  'account.rateLimited':
    'Trop d’envois pour le moment. Réessayez dans quelques minutes.',
  'account.failed': 'L’envoi a échoué. Réessayez dans un instant.',
  'account.google': 'Continuer avec Google',
  'account.google.failed':
    'La connexion avec Google n’a pas pu démarrer. Utilisez le lien par e-mail ci-dessus.',
  'account.or': 'ou',
  'account.code.label': 'Ou saisissez le code reçu par e-mail',
  'account.code.placeholder': '123456',
  'account.code.submit': 'Valider le code',
  'account.code.failed': 'Ce code n’est pas valide, ou il a expiré.',
  'account.code.why':
    'Utile si vous lisez vos e-mails sur un autre appareil que celui-ci.',
  'account.signedInAs': 'Connecté en tant que {email}.',
  'account.signOut': 'Se déconnecter',
  'account.gives.title': 'Ce qu’un compte ajoute',
  'account.gives.friends.title': 'Suivre vos proches',
  'account.gives.friends.body':
    'Voir ce qu’ils regardent et lire ce qu’ils écrivent, sans que rien ne vous dévoile la suite de ce que vous n’avez pas vu.',
  'account.gives.lists.title': 'Tenir des listes',
  'account.gives.lists.body':
    'Ranger des séries pour plus tard, ou pour quelqu’un — et lui en donner l’adresse.',
  'account.gives.devices.title': 'Retrouver votre journal ailleurs',
  'account.gives.devices.body':
    'Vos notes restent dans ce navigateur, et une copie suit votre compte jusqu’à vos autres appareils.',
  'account.unavailable.title': 'Les comptes ne sont pas encore ouverts',
  'account.unavailable.body':
    'Cette installation n’est pas reliée à une base de données. Vos notes restent dans ce navigateur, et la bibliothèque fonctionne normalement.',
  'account.notSynced':
    'Vos notes suivent désormais votre compte : elles restent dans ce navigateur et une copie part sur nos serveurs, pour les retrouver sur vos autres appareils. Si le serveur est injoignable, rien ne s’arrête — tout continue ici.',
  // La question de l'appareil partagé. Le défaut est **non**, et le texte doit rendre ce
  // « non » confortable : garder un journal hors d'un compte se répare, l'y avoir versé
  // par erreur ne se répare pas.
  'report.open': 'Signaler',
  'report.which': 'Pour quel motif ? Cette liste est celle des règles, et rien d’autre ne se retire.',
  'report.cancel': 'Annuler',
  'report.sent': 'Signalement reçu. Nous répondons sous {hours} h, à l’adresse des règles.',
  'report.failed': 'Le signalement n’est pas parti. Réessayez, ou écrivez-nous.',
  'face.friends': 'Mes amis',
  'face.lists': 'Mes listes',

  'discover.aria': 'Des gens à découvrir',
  'discover.title': 'Des gens à découvrir',
  // ⚠️ La phrase dit POURQUOI ces gens-là et pas d'autres. Sans elle, la section
  // ressemblerait à un annuaire — ce que ce produit s'interdit.
  'discover.why':
    'Ces personnes ont choisi de rendre leur profil public. Personne d’autre n’apparaît ici.',
  // Ce qu'il y a à lire chez quelqu'un — critiques et listes confondues. Absent quand il
  // n'y a rien : on ne compte pas zéro.
  'discover.wrote.one': '{n} à lire',
  'discover.wrote.other': '{n} à lire',
  // ⚠️ Le vide **explique le réglage**, il ne compte pas zéro. C'est la nuance qui a fait
  // sauter la doctrine du silence : « 0 profil » n'apprend rien, « personne ne s'y met par
  // inadvertance » explique pourquoi c'est vide ET pourquoi le produit est fait ainsi.
  'discover.nobody':
    'Personne pour l’instant : la visibilité par défaut est « seulement mes abonnés », donc on n’apparaît ici qu’en l’ayant demandé.',

  // --- La porte du compte (2026-08-11) -------------------------------------
  // Trois écrans la montrent : /amis, /listes, et le bilan vide. Elle ne dit jamais
  // « inscrivez-vous pour continuer » — ce serait faux, et le mensonge se paie au clic
  // suivant. Le second bouton mène toujours à quelque chose qui marche tout de suite.
  'gate.create': 'Ouvrir un compte',
  'gate.browse': 'Parcourir les séries',
  'gate.search': 'Chercher une série',
  'gate.library': 'Ma bibliothèque',
  'gate.rest':
    'Tout le reste — vos notes, votre position, vos critiques, le calendrier — marche sans compte et reste dans ce navigateur.',

  'year.aria': 'Mon année',
  'year.title': 'Votre {year}',
  'year.pick': 'Choisir une année',
  'year.stat.hours': 'Temps passé',
  'year.stat.finished': 'Menées au bout',
  'year.stat.rated': 'Saisons notées',
  'year.stat.written': 'Critiques',
  'year.stat.liked': 'Coups de cœur',
  // ⚠️ « ce que pèsent les séries terminées », jamais « ce que vous avez regardé » : un
  // visionnage achevé en janvier a pu commencer l'année d'avant. Le journal ne sait pas
  // quand chaque épisode a été vu, et ce produit ne comble pas ce qu'il ignore.
  'year.best': 'La saison que vous avez le mieux notée',
  'year.thin': 'Peu de choses cette année-là.',

  // --- Les listes (8.13) ---------------------------------------------------
  // Le premier objet que ce produit fabrique POUR QUELQU'UN D'AUTRE : une note, une
  // position, une critique parlent de soi ; une liste se tend.
  'listsPage.title': 'Mes listes',
  'listsPage.intro':
    'Ce que vous rangez pour plus tard, ou pour quelqu’un. Vos listes sont visibles par les mêmes personnes que votre profil.',
  'lists.new': 'Nouvelle liste',
  'lists.newAria': 'Créer une liste',
  'lists.titleLabel': 'Titre de la liste',
  'lists.titlePlaceholder': 'À faire voir à ma mère',
  'lists.noteLabel': 'Une phrase, si vous voulez',
  'lists.notePlaceholder': 'Pourquoi celles-là (facultatif)',
  'lists.create': 'Créer la liste',
  'lists.cancel': 'Annuler',
  'lists.none': 'Vous n’avez pas encore de liste.',
  'lists.noneOther': 'Aucune liste à lire ici pour l’instant.',
  'lists.count.one': '{n} série',
  'lists.count.other': '{n} séries',
  'lists.open': 'Voir',
  'lists.close': 'Replier',
  // La date que la base rendait depuis toujours et que personne n'affichait — voir
  // `src/domain/list-order.ts`. Les trois tris se lisent avec le libellé `browse.sort`
  // (« Classer par »), déjà écrit pour `/parcourir` : la même question, le même mot.
  'lists.updated': 'Modifiée le {date}',
  'lists.sort.updated': 'Modification récente',
  'lists.sort.title': 'Titre',
  'lists.sort.size': 'Nombre de séries',
  'lists.discover.title': 'Ce que rangent les autres',
  // ⚠️ Dit **pourquoi** c'est vide, et pas seulement que ça l'est : la cause est que personne
  // n'a rendu son profil public, pas que personne ne range rien. Sans elle, quelqu'un dont
  // les amis ont tous des listes croirait la page cassée.
  'lists.discover.none':
    'Personne n’a encore de liste sur un profil public. Les profils sont privés par défaut — celles que vous voyez ici sont celles que leurs auteurs ont choisi de montrer.',
  'lists.empty': 'Cette liste est vide. Ajoutez-y une série depuis sa fiche.',
  // --- Une liste, seule, à son adresse -------------------------------------
  // ⚠️ « N’existe pas OU n’est pas montrée » en une seule phrase, exprès : distinguer les
  // deux ferait de cette adresse un oracle à listes — voir `PublicList.tsx`.
  'list.title': 'Une liste',
  'list.unknown.title': 'Cette liste ne s’ouvre pas',
  'list.unknown.body':
    'Soit elle n’existe pas, soit la personne qui la tient ne la montre pas. Les profils sont privés par défaut.',
  'list.unknown.browse': 'Voir les listes publiques',
  // N3 — le cœur d'une liste. Les réponses sur une liste sont refusées, et c'est écrit
  // dans `028_list_likes.sql` : un fil est une surface de modération entière.
  'list.mineEdit': 'Modifier cette liste',
  'list.needAccount': 'Reprendre cette liste ou l’aimer demande un compte.',
  'list.like': 'J’aime cette liste',
  'list.unlike': 'Retirer mon cœur',
  // F5 — la reprise. Le titre dit d'où elle vient : une copie sans provenance devient, au
  // bout de trois, une liste dont on ne sait plus qui l'a faite.
  'list.copy': 'Reprendre cette liste',
  'list.copying': 'Reprise…',
  'list.copyTitle': '{title} — d’après @{who}',
  'list.copied': 'Elle est chez vous.',
  'list.copied.open': 'Voir mes listes',
  'list.copyFailed': 'La reprise n’est pas partie. Réessayez.',
  // 032 — deux fleches plutot qu'un glisser-deposer : le glisser n'existe pas au clavier
  // sans reimplementer un protocole entier, et il se comporte mal sur un ecran qui defile.
  'lists.moveUp': 'Monter {title}',
  'lists.moveDown': 'Descendre {title}',
  'lists.export': 'Emporter mes listes (tableau)',
  'lists.remove': 'Retirer',
  'lists.delete': 'Supprimer la liste',
  // `lists_update` existait depuis le premier jour, sans appelant : corriger un titre
  // demandait de supprimer la liste, donc son contenu et son adresse.
  'lists.rename': 'Modifier le titre',
  'lists.save': 'Enregistrer',
  'lists.renameKeepsUrl':
    'L’adresse de la liste ne change pas : les liens déjà envoyés continuent de fonctionner.',
  // 🔴 `lists.needAccount` disait la bonne chose dans un paragraphe gris seul sur la page.
  // Le texte est repris tel quel ; ce qui change est qu'il porte désormais un titre, deux
  // boutons, et — juste dessous — la démonstration avec les séries du lecteur.
  'lists.gate.title': 'Ranger des séries pour plus tard, ou pour quelqu’un',
  'lists.gate.body':
    'Une liste vit sur nos serveurs, parce qu’une liste que personne ne peut lire n’est pas une liste. C’est la seule partie du produit qui demande un compte.',
  'lists.preview.title': 'Ce qu’une liste rangerait',
  'lists.preview.body.one':
    'La série que vous suivez déjà, ici, dans ce navigateur. Une liste la range, la nomme, et se tend à quelqu’un.',
  'lists.preview.body.other':
    'Les {n} séries que vous suivez déjà, ici, dans ce navigateur. Une liste les range, les nomme, et se tend à quelqu’un.',
  'lists.error.empty': 'Une liste a besoin d’un titre.',
  'lists.error.too_long': 'Ce titre est trop long.',
  'lists.error.note_too_long': 'Cette phrase est trop longue.',
  'lists.error.unusable_title':
    'Ce titre ne donne aucune adresse lisible. Ajoutez-y au moins deux lettres ou chiffres.',
  'lists.error.failed': 'La liste n’a pas pu être créée. Réessayez.',
  'addToList.label': 'Ajouter à une liste',
  'addToList.added': '{title} ✓',
  'addToList.none': 'Vous n’avez pas encore de liste.',
  'addToList.goToLists': 'En créer une',
  // La porte, nommée. Elle remplace un `return null` qui rendait les listes invisibles à
  // quiconque n'avait pas déjà de compte — c'est-à-dire à tous ceux qu'il fallait convaincre.
  'addToList.locked': 'Ajouter à une liste demande un compte.',
  'addToList.signIn': 'En ouvrir un',
  'friendsPage.title': 'Mes amis',
  'friendsPage.lede':
    'Ce que vos proches regardent, sans que rien ne vous dévoile la suite de ce que vous n’avez pas vu.',
  'friends.gate.title': 'Voir ce que regardent vos proches',
  'friends.gate.body':
    'Un compte sert à deux choses ici : porter votre nom, et suivre les gens qui vous intéressent. Rien de ce que vous écrivez ne devient visible sans que vous l’ayez décidé.',
  'friends.claim.title': 'Choisissez votre nom',
  'friends.claim.body':
    'C’est ainsi que vos proches vous trouveront. Trois à vingt caractères, lettres minuscules, chiffres et tirets bas. Il ne se change pas : un nom rendu ne peut pas être repris par quelqu’un d’autre sans casser les liens qui pointaient vers vous.',
  'friends.claim.placeholder': 'votrenom',
  'friends.claim.submit': 'Prendre ce nom',
  'friends.claim.taken': 'Ce nom n’est pas disponible.',
  'friends.claim.shape':
    'Trois à vingt caractères : lettres minuscules, chiffres et tirets bas uniquement.',
  'friends.claim.failed': 'Impossible pour l’instant. Réessayez.',
  'friends.you': 'Vous êtes @{handle}. Votre activité n’est visible que par ceux qui vous suivent.',
  'friends.follow.placeholder': 'sonnom',
  'friends.follow.submit': 'Suivre',
  'friends.follow.notFound':
    'Personne sous ce nom. On ne cherche que par nom exact : il n’y a pas d’annuaire ici, et c’est voulu.',
  'friends.feed.title': 'Ce qu’ils font',
  'friends.feed.empty':
    'Rien pour l’instant. Suivez quelqu’un, ou donnez-lui votre nom — le fil se remplit à mesure.',
  // ⚠️ Ce texte existe parce qu'un fil vide et un fil illisible donnaient le MÊME écran, et
  // que c'est ce qui a laissé 10.0 invisible trois sessions durant. Il ne s'excuse pas et ne
  // promet rien : il dit ce qu'on sait, c'est-à-dire qu'on ne sait pas.
  'friends.feed.unreadable':
    'Le fil n’a pas pu être chargé. Ce n’est pas qu’il est vide — réessayez dans un instant.',
  // 🔴 Mesure le 2026-08-18 : quand la base ne repond pas, `/amis` affichait « Choisissez
  // votre nom » a quelqu'un qui en a un. Un ecran qui affirme le contraire de la verite est
  // pire qu'un ecran vide — il invite a un geste qui n'a aucun sens.
  'friends.unreadable.title': 'Votre profil n’a pas pu être lu',
  'friends.unreadable.body':
    'Ce n’est pas que vous n’avez pas de nom : la connexion à nos serveurs a échoué. Vos notes, elles, sont sur cet appareil et n’ont pas bougé.',
  'friends.unreadable.retry': 'Réessayer',
  'friends.item.rated_season': 'a noté',
  'friends.item.finished': 'a terminé une série',
  'friends.item.started': 'a commencé une série',
  'friends.item.wanted': 'veut voir une série',
  'friends.item.liked': 'aime une série',
  // ⚠️ Le seul fait du fil qui nomme l'œuvre, parce que c'est le seul qui la porte : le
  // titre vient de l'instantané local du lecteur, sans un appel de plus. Les autres disent
  // « une série » faute de pouvoir le payer.
  'friends.item.reviewed': 'a écrit sur',
  'feed.someSeries': 'une série',

  // N1 — le retour au retour. Les cœurs ne nomment personne : `review_like_counts` ne
  // projette pas `liker_id`, et un agrégat n'est pas un annuaire.
  'feedback.title': 'Ce que vos textes ont reçu',
  'feedback.lede':
    'Les cœurs, les réponses et les nouveaux abonnés arrivent chacun sur une page différente. Ils sont rassemblés ici pour que vous n’ayez pas à y repasser.',
  'feedback.hearts.one': '{n} cœur',
  'feedback.hearts.other': '{n} cœurs',
  'feedback.listHearts.one': '{n} cœur sur votre liste',
  'feedback.listHearts.other': '{n} cœurs sur votre liste',
  'feedback.someList': 'une de vos listes',
  'feedback.reply': '{who} vous a répondu',
  'feedback.follow': '{who} vous suit',
  'feedback.new': 'nouveau',

  // N2 — la page d'un mot. Un mot est un index, pas une etiquette.
  'word.title': 'Un mot',
  'word.people.one': '{n} personne',
  'word.people.other': '{n} personnes',
  'word.series.one': '{n} série',
  'word.series.other': '{n} séries',
  'word.none.title': 'Personne ne range de série sous ce mot',
  'word.none.body':
    'Vos mots se posent depuis la fiche d’une série, et ne sont publiés que si vous l’avez demandé. Le premier à employer un mot lui donne son sens.',
  'word.none.browse': 'Parcourir les séries',
  'word.search': 'Mots',
  'word.searchCount.one': '{n} série rangée sous ce mot',
  'word.searchCount.other': '{n} séries rangées sous ce mot',

  // F1 — les compteurs sociaux. « Au moins » n'est pas une prudence de style : la fonction
  // ne compte que les profils publics (`027_counts.sql`), donc annoncer un total serait faux.
  'counts.here': 'Ici, au moins',
  'counts.watched.one': '{n} personne l’a regardée',
  'counts.watched.other': '{n} personnes l’ont regardée',
  'counts.loved.one': '{n} l’aime',
  'counts.loved.other': '{n} l’aiment',
  'counts.listed.one': 'dans {n} liste',
  'counts.listed.other': 'dans {n} listes',

  // F2 — abonnés et abonnements. Absents si le profil n'est pas visible : un compteur sur
  // un profil fermé en ferait un oracle (voir `follow_counts`).
  'profile.followers.one': '{n} abonné',
  'profile.followers.other': '{n} abonnés',
  'profile.following.one': '{n} abonnement',
  'profile.following.other': '{n} abonnements',
  // Le quiz personnel. ⚠️ Il se calcule sur le journal local : aucune de ces phrases ne
  // doit promettre un score ou un classement — il n'y en a pas, et il ne peut pas y en
  // avoir sans un calcul serveur.
  'quiz.title': 'Une question pour vous',
  'quiz.onDay': 'Quelle série regardiez-vous le {date} ?',
  'quiz.byCurve': 'Quelle série a cette trajectoire ?',
  'quiz.byEpisodes': 'Quelle série est-ce, épisode par épisode ?',
  // La manche du jour — les mêmes questions pour tout le monde, chronométrées.
  'friendQuiz.title': 'Votre monde',
  'friendQuiz.liked': 'Quelle série @{handle} a-t-il aimée ?',
  'friendQuiz.curve': 'Quelle série @{handle} a-t-il notée ainsi ?',
  'round.title': 'La manche du jour',
  'round.progress': 'Question {n}',
  'round.board': 'Le classement du jour',
  // ⚠️ Ce texte sert AUSSI quand aucune manche n'a été construite : il ne doit donc
  // jamais promettre un classement qui existerait ailleurs.
  'round.empty': 'Rien à afficher pour aujourd’hui.',
  'round.right': 'Juste — {points} points.',
  'round.wrong': 'Raté.',
  'round.next': 'Question suivante',
  'round.ask.cast': 'Quelle série ces acteurs jouent-ils ?',
  'round.ask.rating': 'Quelle série a cette note globale ?',
  'round.ask.seasons': 'Quelle série a ces notes de saison ?',
  'round.ask.episodes': 'Quelle série a ces notes d’épisode ?',
  'round.ask.poster': 'Quelle série est-ce ?',
  'round.ask.dates': 'Quelle série a ces dates de diffusion ?',
  'quiz.right': 'C’est bien ça.',
  'quiz.wrong': 'Non — c’était {title}.',
  'friends.followingLabel': 'Vous suivez',
  'friends.unfollow': 'ne plus suivre',
  'friends.followersLabel': 'Vous suivent',
  'friends.followBack': 'suivre en retour',
  'friends.visibility': 'Qui peut voir ce que vous publiez',
  // Sur `/amis` : l'état courant en une phrase, et le chemin vers le seul contrôle. Voir
  // `ProfileSettings` — deux bascules sur le même état en feraient une qui ment.
  'friends.visibility.now': 'Qui peut voir ce que vous publiez :',
  'friends.visibility.change': 'Le changer dans Mon compte',
  'friends.visibility.private': 'Personne',
  'friends.visibility.followers': 'Ceux qui vous suivent',
  'friends.visibility.public': 'Tout le monde',
  'friends.item.season': 'la saison {season} — {stars} ★',
  'sync.adopt.title': 'Un journal existe déjà sur cet appareil',
  'sync.adopt.body.one':
    'Il contient {n} série. Est-il à vous ? Si cet appareil est partagé, répondez non : ce journal restera où il est.',
  'sync.adopt.body.other':
    'Il contient {n} séries. Est-il à vous ? Si cet appareil est partagé, répondez non : ce journal restera où il est.',
  'sync.adopt.yes': 'Oui, c’est le mien',
  'sync.adopt.no': 'Non, le laisser ici',
  'account.delete.title': 'Supprimer mon compte',
  'account.delete.body':
    'Immédiatement, sans délai de grâce. Exportez d’abord vos notes : elles vivent dans ce navigateur et n’en partiront pas, mais votre compte, lui, ne se rétablit pas.',
  'account.delete.confirm': 'Supprimer définitivement',
  'account.delete.failed': 'La suppression a échoué. Réessayez, ou écrivez-nous.',
  'account.callback.working': 'Connexion en cours…',
  'account.callback.done': 'C’est bon, vous êtes connecté.',
  'account.callback.wrongBrowser':
    'Ce lien a été demandé depuis un autre navigateur. Ouvrez-le là où vous l’avez demandé, ou saisissez le code à six chiffres du même e-mail.',
  'account.callback.expired':
    'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.',
  'account.callback.nothing': 'Il n’y a rien à valider ici.',
  'account.callback.back': 'Retour à mon compte',
  'privacy.title': 'Confidentialité',
  'privacy.updated': 'À jour du 17 août 2026.',
  'privacy.now.title': 'Sans compte, vos notes ne quittent pas ce navigateur',
  'privacy.now.body':
    'Il n’y a ni traceur, ni mesure d’audience, ni cookie publicitaire. Vos positions, vos notes et vos décisions sont écrites dans le stockage local de cet appareil. Sans compte, elles ne sont envoyées nulle part — et vous pouvez le vérifier : la politique de sécurité du site n’autorise le navigateur à contacter aucun serveur en dehors du nôtre.',
  'privacy.account.title': 'Si vous créez un compte',
  'privacy.account.body':
    'Le compte est facultatif : tout le site se visite et s’utilise sans. Si vous en créez un, nous traitons votre adresse e-mail — c’est elle qui reçoit le lien de connexion, et il n’y a pas de mot de passe à retenir. Elle est conservée par notre hébergeur de base de données, dans l’Union européenne, et ne sert qu’à vous reconnaître. Supprimer votre compte l’efface immédiatement, sans délai ni condition.',
  'privacy.sync.title': 'Ce que la synchronisation envoie',
  'privacy.sync.body':
    'Avec un compte, une copie de votre journal — positions, notes, décisions — est envoyée à cette même base, pour que vous le retrouviez sur vos autres appareils. Elle reste lisible par vous seul : la base refuse toute lecture qui ne vient pas de votre compte. L’original, lui, reste dans ce navigateur, et c’est lui qui fait foi : si nos serveurs tombent, le site continue de fonctionner.',
  'privacy.stops.title': 'La carte des abandons',
  'privacy.stops.body':
    'Avec un compte, une seconde donnée part : pour chaque série, jusqu’où vous êtes allé et, si vous l’avez abandonnée, à quelle saison. Elle est enregistrée séparément, sans votre nom, dans une table que personne ne peut lire — pas même vous, pas même depuis votre propre compte. Elle ne sert qu’à un total : « sur ceux qui arrivent à la saison 4, tant s’y arrêtent », et ce total ne s’affiche qu’à partir de cinq personnes. Vous pouvez ne pas y participer depuis la page Compte ; le refus retire aussi ce qui y avait déjà été posé.',
  'privacy.tmdb.title': 'Ce qui vient d’ailleurs',
  'privacy.tmdb.body':
    'Les fiches de séries et les affiches proviennent de TMDB. Charger une affiche adresse une requête à leur serveur d’images, qui voit donc votre adresse IP — comme pour toute image sur le web. Nous ne leur transmettons rien d’autre.',
  'privacy.hosting.title': 'Hébergement',
  'privacy.hosting.body':
    'Le site est hébergé par Vercel, qui conserve des journaux techniques de connexion. Nous n’y ajoutons aucune mesure d’audience et n’installons aucun cookie.',
  'privacy.rights.title': 'Vos données, et comment les récupérer',
  'privacy.rights.body':
    'L’export intégral est immédiat et sans condition : il se trouve dans votre bibliothèque, et il est calculé ici, sans rien demander à personne. Sans compte, effacer les données du navigateur suffit à tout supprimer. Avec un compte, il faut aussi supprimer le compte — c’est ce qui efface la copie conservée sur nos serveurs, et cela se fait en un clic depuis la page Compte.',
  // 🔴 **Cette page annoncait le social au futur, six jours apres son ouverture.**
  // `privacy.next` disait « viendront ensuite les profils et le fil d activite », et
  // promettait dans la meme phrase que la page serait mise a jour « avant, pas apres ».
  // Les profils, les critiques, les listes, les mots et les reponses sont publics depuis le
  // 2026-08-11. La section decrit donc ce qui existe, et ce qui le rend reversible.
  'privacy.public.title': 'Ce qui devient visible par d’autres, et quand',
  'privacy.public.body':
    'Rien ne sort de votre navigateur tant que vous n’avez pas pris un nom public. Une fois que vous en avez un, quatre choses peuvent être vues selon la visibilité réglée dans Compte : vos critiques publiées, vos listes, votre fil d’activité (ce que vous commencez, terminez, notez, aimez) et vos réponses aux critiques des autres. Vos mots, eux, restent privés tant que vous ne les partagez pas explicitement — c’est un réglage à part, fermé par défaut.',
  'privacy.public.control.title': 'Ce que vous pouvez défaire',
  'privacy.public.control.body':
    'La visibilité se change à tout moment et vaut pour tout d’un coup : privé, réservé à vos abonnés, ou public. Une critique se retire, une liste se supprime, une réponse s’efface — par vous, immédiatement, sans passer par nous. Vous pouvez aussi bloquer quelqu’un : vous cessez de vous voir tous les deux, l’abonnement tombe des deux côtés, et la personne n’en est pas informée. Enfin, supprimer votre compte efface la copie serveur ; le journal de ce navigateur, lui, reste à vous.',
  'privacy.next.title': 'Ce qui changera ensuite',
  'privacy.next.body':
    'Cette page a annoncé les profils au futur pendant six jours après leur ouverture, alors qu’elle promettait d’être mise à jour avant et non après. C’est corrigé, et c’est noté ici plutôt qu’effacé : une page qui dit ce que le produit héberge se relit à chaque fois qu’il héberge quelque chose de nouveau. Ce qui viendra ensuite y sera écrit avant d’exister.',
  'tallyPage.title': 'Mon bilan',
  'tallyPage.lede': 'Ce que vos séries disent de vous. Calculé ici, dans ce navigateur.',
  'tallyPage.empty.title': 'Rien à mesurer pour l’instant',
  // ⚠️ Le texte du dessous s'adressait à quelqu'un qui n'a rien fait. Celui-ci s'adresse à
  // quelqu'un qui a TOUT fait et à qui il manque le catalogue — le cas de l'import, donc le
  // parcours d'arrivée le plus important. Lui dire « vous n'avez rien noté » serait faux.
  'tallyPage.empty.uncounted.one':
    '{n} série est suivie, mais le catalogue ne l’a pas encore renseignée : ouvrez sa fiche une fois et les heures se comptent.',
  'tallyPage.empty.uncounted.other':
    '{n} séries sont suivies, mais le catalogue ne les a pas encore renseignées : ouvrez leur fiche une fois et les heures se comptent.',
  'tallyPage.empty.body':
    'Le bilan apparaît dès que vous avez noté ou positionné quelques séries. Il ne demande aucun compte et ne quitte pas cet appareil.',
  // Un écran vide porte une action. Celui-ci n'en avait aucune : il constatait, et la page
  // s'arrêtait là — sur la seule face qui parle du lecteur plutôt que des séries.
  'tallyPage.empty.search': 'Trouver une série',
  'agenda.thisWeek': 'Cette semaine',
  'agenda.thisMonth': 'Ce mois-ci',
  'agenda.later': 'Plus tard',
  'nav.convert': 'Vous venez de TV Time, Trakt ou Simkl ? Reprenez votre historique.',

  'home.h1': 'Une série n’est pas un long film.',
  // Decoupe en trois parce que le milieu est en italique. Une seule chaine avec du
  // balisage dedans obligerait a faire confiance au traducteur sur du HTML.
  'home.lede.before': 'On ne demande pas à une série si elle est bien. On demande ',
  'home.lede.em': 'si elle le reste',
  'home.lede.after':
    ' — combien de temps elle prend, où elle décroche, et depuis combien de temps on attend la suite.',
  'home.waiting.title': 'En attente',
  'home.waiting.subtitle': 'Depuis combien de temps, exactement.',
  'home.week.title': 'Cette semaine',
  'home.week.subtitle': 'Ce dont tout le monde parle en ce moment.',
  'home.airing.title': 'En cours de diffusion',
  'home.airing.subtitle': 'Le prochain épisode arrive vraiment.',
  'home.unavailable':
    'Le catalogue est momentanément indisponible. La recherche fonctionne peut-être encore.',

  // Les rangées de découverte des faces vides — voir `FaceDiscovery`. Chaque face tire d'une
  // source différente du catalogue, et le sous-titre dit ce que la face fera de la série une
  // fois qu'on l'aura prise : c'est ce qui fait la différence entre montrer des affiches et
  // expliquer à quoi sert l'écran.
  'discovery.library.title': 'Commencez par l’une d’elles',
  'discovery.library.subtitle': 'Ouvrez-en une, dites où vous en êtes, elle atterrit ici.',
  'discovery.calendar.title': 'Elles diffusent en ce moment',
  'discovery.calendar.subtitle': 'Suivez-en une, et sa prochaine date s’affiche sur cette page.',
  'discovery.tally.title': 'Vous en avez forcément fini une',
  'discovery.tally.subtitle': 'Notez-la, et le bilan aura enfin quelque chose à mesurer.',
  'discovery.lists.title': 'De quoi commencer une liste',
  'discovery.lists.subtitle':
    'Une liste, c’est une poignée de séries et une raison de les mettre ensemble.',
  'discovery.friends.title': 'Ce que les gens regardent',
  'discovery.friends.subtitle': 'En attendant que vous suiviez quelqu’un, voici la version publique.',
  'discovery.search.title': 'Le temps de choisir',
  'discovery.search.subtitle': 'Celles sur lesquelles on revient.',
  // La rangee d'un echec de recherche. Titre distinct de `discovery.search.*` : ici on ne
  // choisit pas, on vient de rater — et distinct de `discovery.notFound.*`, qui parle a
  // quelqu'un arrive sur une adresse morte sans avoir rien demande.
  // ⚠️ Le nom de la rangee est dans le libelle : il y a trois rangees sur l'accueil, donc
  // « Suivant » seul laisserait un lecteur d'ecran devant trois boutons identiques.
  'rail.prev': 'Reculer dans « {row} »',
  'rail.next': 'Avancer dans « {row} »',
  'discovery.none.title': 'En attendant',
  'discovery.none.subtitle': 'Ce que les autres regardent, le temps de retrouver le bon titre.',

  'safety.title': 'Ces notes ne vivent que dans ce navigateur',
  'safety.body':
    'Rien n’est envoye ailleurs — c’est voulu. Mais un navigateur oublie : effacer les donnees de navigation, ou simplement ne pas revenir pendant quelques jours sur iPhone, suffit a tout perdre.',
  'safety.install': 'Installer l’application',
  // ⚠️ Ces deux lignes etaient sans accents — « Installee sur l'ecran » —, et c'est la
  // premiere chose que lit quelqu'un qui a des notes sans compte. Trouve **sur une capture
  // d'ecran**, le 2026-08-05 : ni le typage, ni la suite de tests, ni le build ne voient qu'un
  // texte francais a perdu ses accents. C'est exactement ce que la passe « a l'oeil » du
  // lot 7 existe pour trouver, et les deux sessions precedentes n'avaient pu prendre
  // aucune capture.
  'safety.installWhy': 'Installée sur l’écran d’accueil, elle garde vos notes.',
  'safety.iosHint': 'Sur iPhone : bouton Partager, puis « Sur l’écran d’accueil ».',
  'safety.export': 'Enregistrer une copie',
  'safety.later': 'Plus tard',
  'safety.done': 'C’est fait — vos notes sont a l’abri.',

  // --- Saisons -------------------------------------------------------------
  'seasons.title': 'Saisons',
  'seasons.none': 'Rien n’a encore été diffusé.',
  'seasons.seasonN': 'Saison {n}',
  'seasons.specials': 'Épisodes spéciaux disponibles, hors de la continuité principale.',
  'seasons.warn.split.one':
    'Saison {list} probablement diffusée en deux parties — le découpage du catalogue peut différer de celui du diffuseur.',
  'seasons.warn.split.other':
    'Saisons {list} probablement diffusées en deux parties — le découpage du catalogue peut différer de celui du diffuseur.',
  'seasons.warn.unaired.one': 'Saison {list} annoncée mais pas encore diffusée.',
  'seasons.warn.unaired.other': 'Saisons {list} annoncées mais pas encore diffusées.',
  'seasons.warn.single': 'Mini-série : une seule saison, et c’est toute l’histoire.',

  // --- Courbe --------------------------------------------------------------
  'chart.aria': 'Note par saison',
  // Les bornes de l'axe. Elles se disent parce qu'il ne part pas de zero : cadrer est ce qui
  // rend la forme lisible, le taire serait un mensonge.
  'chart.scale': 'Échelle {lo} – {hi}, et non 0 – 5 : sinon toutes les saisons se ressemblent.',
  'chart.seasonTitle': 'Saison {n} — {v}/5',
  'chart.shape': 'Forme',
  'chart.peak': 'Pic',
  'chart.trough': 'Creux',
  'chart.consistency': 'Constance',
  'shape.masterpiece': 'Tenue de bout en bout',
  'shape.steady': 'Constante',
  'shape.decline': 'Décroche en route',
  'shape.grower': 'S’améliore',
  'shape.erratic': 'En dents de scie',
  'shape.undifferentiated': 'Trop homogène pour conclure',
  'shape.insufficient_data': 'Pas assez de saisons notées',
  'chart.break.one':
    'Décrochage après la saison {after} — {drop} étoile de moins à la saison {before}{gap}.',
  'chart.break.other':
    'Décrochage après la saison {after} — {drop} étoiles de moins à la saison {before}{gap}.',
  'chart.break.gap': ' (saisons non contiguës)',

  // --- Hors ligne et page introuvable --------------------------------------
  'offline.title': 'Hors ligne',
  'offline.heading': 'Pas de réseau',
  'offline.body':
    'Le catalogue a besoin d’une connexion. Votre bibliothèque, elle, est gardée dans ce navigateur : elle reste consultable.',
  'offline.open': 'Ouvrir ma bibliothèque',
  'notFound.heading': 'Rien ici.',
  'notFound.body': 'Cette série n’existe pas dans le catalogue, ou son identifiant a changé.',
  'discovery.notFound.title': 'Puisque vous êtes là',
  'discovery.notFound.subtitle': 'Celles que tout le monde a vues, au cas où vous cherchiez autre chose.',

  // --- Recherche -----------------------------------------------------------
  // ⚠️ Les trois phrases de cette recherche annoncent ce qu'elle cherche, et elles bougent
  // ENSEMBLE : elles disaient « une série » alors que trois index répondent depuis le
  // 2026-08-15 — les séries du catalogue, les gens d'ici, et leurs listes. Un champ qui
  // sous-annonce ce qu'il sait faire est un champ que personne n'essaie autrement.
  'search.placeholder': 'Chercher une série, quelqu’un, une liste…',
  'search.submit': 'Chercher',
  'search.title': 'Recherche',
  // Les guillemets font partie de la traduction : le francais met des chevrons et une
  // espace insecable, l'anglais des guillemets courbes colles au mot.
  'search.titleQuery': '« {q} »',
  'search.prompt': 'Tapez le nom d’une série, de quelqu’un d’ici, ou d’une de ses listes.',
  'search.unavailable': 'Le catalogue est momentanément indisponible. Réessayez dans un instant.',
  'search.none': 'Aucun résultat pour « {q} ».',
  // ⚠️ Aucun code, aucun chemin PostgREST : « 42501 » n'apprend rien à qui vient de cliquer.
  // La phrase dit ce qui s'est passé et ce qu'on peut faire — toutes les écritures de ce
  // produit sont idempotentes, donc « recommencez » est vrai.
  // Les quatre épinglées, sur un profil public — voir `021_profile_favorites.sql`.
  'profile.pinned': 'Ce qu’il ou elle garde épinglé',
  'profile.pinned.none': 'Vous n’avez encore rien épinglé.',
  'profile.pinned.where': 'Épingler quatre séries depuis votre bibliothèque',

  // Le profil, sur « Mon compte » — voir `ProfileSettings`.
  'account.profile.title': 'Mon profil ici',
  // 030 — le nom lisible existait dans le schema depuis `003`, sans chemin d'ecriture.
  'account.profile.name': 'Votre nom, tel qu’il s’affiche',
  'account.profile.namePlaceholder': 'Accents, espaces, majuscules — ce qu’un pseudo interdit',
  'account.profile.bio': 'Une phrase sur vous',
  'account.profile.bioPlaceholder': 'Ce que vous regardez, ce que vous cherchez…',
  'account.profile.save': 'Enregistrer',
  'account.profile.ok': 'Enregistré.',
  'account.profile.too_long': 'Trop long : le nom tient en 40 caractères, la phrase en 160.',
  'account.profile.failed': 'L’enregistrement n’est pas parti. Réessayez.',
  'account.profile.youAre': 'Vous êtes',
  'account.profile.noHandle':
    'Vous n’avez pas encore choisi de nom, donc personne ne peut vous suivre.',
  'account.profile.claimThere': 'En choisir un sur Amis',

  'write.failed.title': 'Ce geste n’est pas parti.',
  'write.failed.body':
    'Votre dernière action n’a pas atteint le serveur. Rien n’est perdu sur cet appareil — refaites-la, elle passera.',
  'write.failed.dismiss': 'Fermer',

  'search.people': 'Des gens',
  'search.lists': 'Des listes',
  'search.reviews': 'Ce que les gens en ont écrit',
  // ⚠️ Le conseil dit ce que le catalogue **ne contient pas**. C'est la seule cause d'echec
  // qu'on connaisse a l'avance et que le chercheur ne peut pas deviner : rien a l'ecran ne
  // dit qu'un film n'a aucune chance d'etre trouve ici.
  'search.none.hint':
    'Vérifiez l’orthographe, ou essayez le titre original. Le catalogue ne porte que des séries — un film ne s’y trouvera pas — à côté des gens et des listes de Voltface.',
  'search.count.one': '{n} résultat pour « {q} »',
  'search.count.other': '{n} résultats pour « {q} »',

  // --- Noter ---------------------------------------------------------------
  'rating.of': 'Note de {what}',
  'rating.stars': '{n} sur 5',
  'rating.season': 'la saison {n}',
  'rating.episode': 'l’épisode S{s}E{e}',

  // --- Ma progression ------------------------------------------------------
  'progress.aria': 'Ma progression',
  // Le panneau de l'en-tete. Un nom **different** de `progress.aria` : deux reperes de page
  // portant le meme nom ne se distinguent pas dans la liste d'un lecteur d'ecran.
  'progress.quickAria': 'Où j’en suis — les gestes à un tap',
  'progress.title': 'Où j’en suis',
  'lives.local': 'gardé sur cet appareil, rien n’est envoyé',
  'lives.synced': 'gardé sur cet appareil, et sur votre compte',
  'progress.want': 'Je veux la voir',
  'progress.wanted': '✓ Dans ma liste',
  'progress.like': 'J’aime',
  'progress.liked': 'Aimée',
  // 🔴 **Deux boutons, un seul libellé visible, jusqu'au 2026-08-16.** L'un notait la saison,
  // l'autre la série, à quelques centimètres l'un de l'autre dans la même colonne — et ils ne
  // se distinguaient que par un suffixe `sr-only`. Un lecteur d'écran les séparait ; un œil,
  // non. La cible est nommée **dans** le libellé, pas à côté.
  'review.write.series': 'Écrire ce que j’ai pensé de la série',
  'review.write.season': 'Écrire ce que j’ai pensé de la saison {n}',
  'review.edit.series': 'Modifier ce que j’ai écrit sur la série',
  'review.edit.season': 'Modifier ce que j’ai écrit sur la saison {n}',
  'review.onSeries': 'Sur la série',
  'review.onSeason': 'Sur la saison {n}',
  'review.placeholder': 'Ce que vous en avez pensé, pour vous — et pour ceux qui hésitent.',
  'review.save': 'Enregistrer',
  'review.noSpoiler': 'Sans spoiler',
  'review.spoilerThrough': 'Va jusqu’à la saison {n}',
  'review.tooLong': 'Trop long : {n} caractères au maximum.',
  'review.publishLocked': 'Publier n’est pas encore possible : la voie de signalement n’est pas ouverte.',
  'review.hidden': 'Écrit sur la saison {n} — au-delà de là où vous en êtes.',
  'review.hiddenSeries': 'Contient des révélations sur la suite.',
  'review.reveal': 'Afficher quand même',
  // ⚠️ Cette chaîne était traduite dans les deux langues et **appelée nulle part** : l'écran
  // qui aurait dû la rendre faisait `return null`. C'est la doctrine du silence prise en
  // flagrant délit — deux traductions écrites pour un vide.
  'review.none': 'Personne n’a encore écrit sur cette série.',
  'reviews.discover.title':
    'Ce que les gens écrivent',
  // F3 — le titre dit LEQUEL des deux on lit : « les plus aimées cette semaine » au-dessus
  // des six plus récentes de tous les temps serait un classement inventé.
  'reviews.popular.title':
    'Les critiques les plus aimées cette semaine',
  'reviews.discover.none':
    'Personne n’a encore publié de critique. La vôtre serait la première — le geste vit sur n’importe quelle fiche série, sous « Où j’en suis ».',
  'review.beFirst':
    'La vôtre s’écrit dans « Où j’en suis », sans compte : elle reste dans ce navigateur tant que vous n’en ouvrez pas un.',
  'review.sort': 'Trier',
  'review.sortRecent': 'Les plus récentes',
  'review.sortLiked': 'Les plus aimées',
  'review.audience': 'Montrer',
  'review.audienceEveryone': 'Tout le monde',
  'review.audienceFollowing': 'Les gens que je suis',
  'review.audienceMine': 'Les miennes',
  // ⚠️ « parmi ceux que vous suivez », et surtout pas « personne n'a écrit » : la série a des
  // critiques — c'est le filtre qui n'en trouve pas. Confondre le vide d'un filtre avec celui
  // du contenu est ce qui ferait croire le produit désert à qui suit trois personnes.
  'review.noneFollowing': 'Personne parmi ceux que vous suivez n’a écrit sur cette série.',
  'review.noneMine': 'Vous n’avez rien écrit sur cette série.',
  'review.showEveryone': 'Voir toutes les critiques',
  'review.count.one': '{n} critique',
  'review.count.other': '{n} critiques',
  // F10 — le retrait, en deux temps. Le second libelle dit ce qui va disparaitre avec le
  // texte : les cœurs et les reponses tombent avec lui (cascade de `015` et `024`), et
  // l'apprendre apres coup serait une perte que personne n'a acceptee.
  'review.remove': 'Retirer ma critique',
  'review.removeConfirm': 'Confirmer : retirer le texte, ses cœurs et ses réponses',
  'review.removeCancel': 'Garder',
  'review.removeFailed': 'Le retrait n’est pas parti. Réessayez.',
  'review.removeKept':
    'Retirée d’ici. Le texte reste dans votre journal et dans votre export.',

  // ⚠️ Une seule phrase pour « ce nom n'existe pas » ET « ce profil ne vous est pas
  // visible ». Les distinguer ferait de la page un oracle : on testerait des noms un par un
  // pour savoir lesquels sont pris. La visibilité par défaut étant `followers`, presque tous
  // les profils sont invisibles à un inconnu — l'oracle marcherait donc sur tout le monde.
  'profile.unknown': 'Ce nom ne correspond à personne, ou ce profil n’est pas visible pour vous.',
  // ⚠️ Distinct de `profile.reviews` : constaté au navigateur, l'onglet s'intitulait « Ce
  // qu'elle ou il a écrit », ce qui ne désigne pas une page. Un titre nomme la page, une
  // section nomme son contenu — les confondre marche tant qu'on ne regarde pas l'onglet.
  'profile.title': 'Profil',
  'profile.lists': 'Ses listes',
  'profile.reviews': 'Ce qu’elle ou il a écrit',
  'profile.loves': 'Ce qu’il ou elle aime',
  // ⚠️ « Ce qu’il regarde » et non « son journal » : le mot « journal » désigne déjà la page
  // personnelle, qui contient bien plus et ne sort jamais du navigateur. Deux noms pour deux
  // choses différentes — voir `journalBy`.
  'profile.journal': 'Ce qu’il ou elle regarde',
  'profile.words': 'Ses mots',
  // ⚠️ Ne dit PAS « elle ne les montre pas » : un refus qui se voit est un refus qu'on
  // doit justifier. La même phrase couvre « aucun mot » et « aucun accord ».
  'profile.noWords': 'Aucun mot à lire ici.',
  'profile.noJournal': 'Rien de publié pour l’instant.',
  'profile.none': 'Rien de public à lire ici pour l’instant.',
  'profile.tabs': 'Ce qu’il ou elle publie',
  'profile.noLoves': 'Aucun coup de cœur public pour l’instant.',
  // ⚠️ Absente à zéro, et c'est une exception assumée à la règle 4 : sur /bilan « 0 critique »
  // est une porte — votre écran, votre geste ; ici le lecteur ne peut rien pour ce que
  // quelqu'un d'autre n'a pas écrit, et la section plus bas le dit déjà.
  'profile.count.one': '{n} critique publiée',
  'profile.count.other': '{n} critiques publiées',
  'profile.follow': 'Suivre',
  'profile.unfollow': 'Ne plus suivre',
  'profile.self': 'C’est vous.',
  // 031 — bloquer se soustrait, signaler demande qu'on regarde. Les deux cote à côte.
  'profile.block': 'Bloquer',
  'profile.blockConfirm': 'Confirmer : ne plus se voir',
  'profile.blockCancel': 'Annuler',
  'profile.blocked.title': 'Vous ne verrez plus {who}',
  'profile.blocked.body':
    'Et cette personne ne vous verra plus non plus. Elle n’en est pas informée, rien n’est effacé, et l’abonnement est retiré des deux côtés. Vous pouvez revenir dessus quand vous voulez.',
  'profile.blocked.manage': 'Voir mes blocages',
  'account.blocks.title': 'Les personnes que vous avez bloquées',
  'account.blocks.none': 'Vous n’avez bloqué personne.',
  'account.blocks.undo': 'Débloquer',
  'profile.unreadable.title': 'Ce profil n’a pas pu être lu',
  'profile.unreadable.body':
    'Ce n’est pas qu’il n’existe pas : la connexion à nos serveurs a échoué. Réessayez dans un instant.',
  'list.unreadable.title': 'Cette liste n’a pas pu être lue',
  'list.unreadable.body':
    'Ce n’est pas qu’elle n’existe pas : la connexion à nos serveurs a échoué. Réessayez dans un instant.',
  // 🔴 Une lecture ratee et un vide rendaient le meme ecran sur sept surfaces (2026-08-18).
  // Cette phrase est celle des vitrines ; les trois pages ou le mensonge coutait le plus —
  // « choisissez un nom », « ce profil n'existe pas », « cette liste ne s'ouvre pas » — ont
  // la leur, parce qu'elles doivent dire QUOI n'a pas pu etre lu.
  'read.failed':
    'Cette partie n’a pas pu être chargée. Ce n’est pas qu’elle est vide — réessayez dans un instant.',
  'read.failed.title': 'Rien n’a pu être lu',
  // 🔴 L'apercu d'un lien partage parlait du site, pas de ce qu'on envoyait (2026-08-18).
  // Le nom vient de l'adresse et il est verifie : sinon la carte serait ecrite par celui qui
  // envoie le lien.
  'list.share.title': 'Une liste de @{who}',
  'list.share.body':
    'Des séries rangées par quelqu’un, sur Voltface. Ouvrez-la pour voir ce qu’il y a dedans.',
  'profile.share.title': '@{who} sur Voltface',
  'profile.share.body':
    'Ce que cette personne regarde, note et écrit — série par série, saison par saison.',
  'profile.followsYou': 'vous suit',
  'profile.needName': 'Prenez un nom pour suivre',
  // Les trois faces (9.1). ⚠️ Ce sont des LIBELLÉS, pas des noms de baptême : les vrais
  // noms des trois équipes sont un choix de Tristan. Ils décrivent le comportement observé,
  // ce qui est au moins vrai en attendant.
  'face.finisher': 'Va au bout',
  'face.cutter': 'Coupe net',
  'face.rewatcher': 'Revient toujours',
  'face.title': 'Votre face',
  'face.why.finisher': 'Vous menez au bout ce que vous commencez.',
  'face.why.cutter': 'Vous coupez tôt, et sans regret.',
  'face.why.rewatcher': 'Vous revenez à celles que vous aimez.',
  // ⚠️ Ce texte est le seul écran de la face au démarrage à froid, et il doit dire « pas
  // encore », jamais « rien ». Une identité ne se refuse pas, elle se mérite.
  'face.pending':
    'Votre face se découvre. Elle apparaîtra quand vous aurez mené assez de séries jusqu’à une décision — terminée, abandonnée, ou revue.',
  // 9.3 — l'annonce de la bascule. Deux phrases parce que ce ne sont pas deux moments :
  // découvrir sa face pour la première fois n'est pas basculer, et dire « vous avez
  // basculé » à quelqu'un qui n'avait rien serait faux.
  'face.switch.first': 'Votre face est apparue.',
  'face.switch.changed': 'Vous avez fait volte-face.',
  'people.title': 'Qui d’autre l’a vue',
  'people.liked': 'l’aime',
  'people.finished': 'l’a terminée',
  // 🔴 C'était « Ce qu'en disent les gens que vous suivez » — un titre qui annonçait un filtre
  // qui n'a jamais existé. `reviewsFor()` demande les critiques de la série et RLS décide qui
  // peut les lire : un visiteur sans compte, qui ne suit personne, en voyait donc sous une
  // phrase qui prétendait le contraire. Le filtre existe désormais pour de bon, dans la rangée
  // « Montrer » — et c'est lui qui porte cette promesse-là, une fois qu'on la choisit.
  'review.title': 'Ce qu’en disent les gens',
  'progress.start': 'Je l’ai commencée',
  'progress.resumePicker': 'J’en suis déjà à…',
  'progress.lastSeen': 'Dernier épisode vu',
  'progress.resumeAt': 'À reprendre : {code}',
  'progress.noKnownNext': 'Aucun épisode suivant connu.',
  'progress.noRemaining': 'Aucun épisode restant parmi les épisodes connus.',
  'progress.remainingEstimate': 'Temps restant estimé : {time}',
  'series.slowHorses.title': '{title} : saison 6, épisodes et durée',
  'series.metaTitle': '{title} : durée, épisodes et statut',
  'series.metaDescription':
    '{title} ({status}) : {seasons}, {episodes}{commitment}. Statut réel, temps de visionnage, trajectoire par saison et plateformes.',
  'series.metaCommitment': ', ~{duration} ({evenings})',
  'series.metaEvenings.one': '~{n} soirée',
  'series.metaEvenings.other': '~{n} soirées',
  'series.slowHorses.description': 'Slow Horses : la saison 6 compte six épisodes. Retrouvez les dates Apple TV, la durée estimée de la série et votre point de reprise, sans spoiler.',
  'series.slowHorses.sectionTitle': 'Slow Horses : la saison 6 sans spoiler',
  'series.slowHorses.sectionBody': 'La saison 6 compte six épisodes, diffusés sur Apple TV du 16 septembre au 21 octobre 2026. C’est une suite, pas un nouveau point de départ : si vous avez terminé la saison 5, reprenez à S6E1. La durée estimée en haut de cette fiche concerne la série, pas seulement la saison 6.',
  'series.slowHorses.sourceLink': 'Vérifier les dates chez Apple TV',
  'progress.seasonStrip': 'Progression par saison',
  'progress.eveningPlan': 'Plan de soirée',
  'progress.eveningBudget': 'Temps disponible par soirée',
  'progress.evenings.one': 'Environ {n} soirée',
  'progress.evenings.other': 'Environ {n} soirées',
  'progress.episodesPerEvening.one': 'Jusqu’à {n} épisode par soirée',
  'progress.episodesPerEvening.other': 'Jusqu’à {n} épisodes par soirée',
  'progress.eveningTooShort': 'Prévois un créneau plus long.',
  'progress.eveningEstimate': 'Estimation sur la durée moyenne, sans fractionner les épisodes. Certains épisodes comptés peuvent ne pas encore être diffusés.',
  'progress.remainingEpisodes': 'Reste à voir : {episodes}',
  'progress.savePosition': 'Enregistrer ma position',
  'progress.season': 'Saison',
  'progress.episode': 'Épisode',
  'progress.orGrid': 'ou cliquez un épisode dans la grille',
  'progress.seasonRatings': 'Mes notes de saison',
  'progress.seasonN': 'Saison {n}',
  'progress.suggest': 'vos épisodes donnent {v}',
  'progress.remaining': 'Il vous reste {episodes} · {time}',
  // 🔴 Disait « Vous venez de finir la saison {n} », et `seasonToRate` refuse explicitement
  // de verifier ça : il rend « la saison la plus récente entièrement vue et non notée »,
  // et son propre commentaire explique pourquoi le critère strict serait inutilisable (la
  // fenêtre se refermerait dès l'épisode suivant). Vu à l'écran le 2026-08-11 : position
  // S5E16, saison 5 notée, et le rappel annonçait « vous venez de finir la saison 4 ».
  // Le texte affirmait ce que le code avait décidé de ne pas savoir.
  'progress.rateSeason': 'Vous avez vu la saison {n} et vous ne l’avez pas notée — elle valait combien ?',
  'decision.continuing': 'Je continue',
  'decision.paused': 'En pause',
  'decision.abandoned': 'J’abandonne',
  'decision.completed': 'Terminée',

  // --- Grille d'episodes ---------------------------------------------------
  'grid.public': 'Notes du public',
  'grid.mine': 'Mes notes',
  'grid.captionMine': 'Vos notes par épisode, saison par saison',
  'grid.captionPublic': 'Note du public par épisode, saison par saison',
  'grid.cell': 'Saison {s}, épisode {e} : {v} sur 10',
  'grid.cellMine': ', votre note {n} sur 5',
  'grid.here': 'J’en suis là',
  'grid.skip': 'Sauté',
  'grid.ahead': 'Vu en avance',
  'grid.publicShort': 'public',
  'grid.you': 'vous',
  'grid.scaleStars': '5 étoiles',
  'grid.scaleCeiling': '{n}/10 et plus',

  // --- Ma bibliotheque -----------------------------------------------------
  'library.title': 'Ma bibliothèque',
  'library.lede': 'Ce que vous suivez, ce qui revient, et ce que vous vous étiez promis.',
  'library.returning.title': 'Ça revient',
  'library.returning.subtitle': 'Ce que vous suivez et qui repasse bientôt.',
  'library.resuming.title': 'Reprendre',
  'library.resuming.subtitle': 'Là où vous vous étiez arrêté.',
  'library.wanted.title': 'À voir',
  'library.wanted.subtitle': 'Ce que vous vous êtes promis.',
  'library.finished.title': 'Terminées et abandonnées',
  'library.finished.subtitle': 'Ce qui est derrière vous.',
  'library.empty.title': 'Rien ici pour l’instant',
  'library.empty.before': 'Ouvrez une série et dites ',
  'library.empty.em': '« je veux la voir »',
  'library.empty.after':
    ', ou cliquez un épisode pour marquer où vous en êtes.',
  'library.empty.browse': 'Parcourir',
  'library.empty.search': 'Chercher une série',
  'library.card.tracked': 'Série suivie',
  'library.card.today': 'nouvel épisode aujourd’hui',
  'library.card.tomorrow': 'nouvel épisode demain',
  'library.card.inDays.one': 'nouvel épisode dans {n} j',
  'library.card.inDays.other': 'nouvel épisode dans {n} j',
  'library.card.toWatch': 'à voir',
  'want.add': 'Je veux voir {title}',
  'want.remove': 'Retirer {title} de mes envies',
  // ⚠️ Le titre entre dans le nom accessible : sur une grille, quarante boutons qui
  // s'annoncent « J'aime » sont quarante fois le même mot sans dire de quoi il parle.
  'library.card.like': 'J’aime {title}',
  'library.card.unlike': 'Ne plus aimer {title}',

  // --- Reprendre (accueil) -------------------------------------------------
  'resume.returning': 'Ça revient',
  'resume.resume': 'Reprendre',
  'resume.yourSeries': 'votre série en cours',
  'resume.today': 'aujourd’hui',
  'resume.tomorrow': 'demain',
  'resume.inDays.one': 'dans {n} jour',
  'resume.inDays.other': 'dans {n} jours',
  'resume.at': 'vous en étiez à S{s}E{e}',
  'resume.library': 'ma bibliothèque →',
  // ⚠️ Le bouton **nomme l'épisode** au lieu de dire « suivant » : c'est le seul endroit du
  // produit où l'on écrit dans le journal sans voir la série, et un tracker qui avance la
  // mauvaise chose est pire qu'un tracker qu'on n'utilise pas.
  'resume.watched': 'J’ai vu S{s}E{e}',

  // --- Sauvegarde ----------------------------------------------------------
  'backup.aria': 'Sauvegarde',
  'backup.title': 'Sauvegarder, ou changer d’appareil',
  'backup.body.before': 'Votre bibliothèque est gardée ',
  'backup.body.em': 'dans ce navigateur',
  'backup.body.after':
    ', et nulle part ailleurs. Elle ne suit pas d’un appareil à l’autre, et vider les données du navigateur l’efface. Le fichier ci-dessous est votre copie : il se relit ici même, ou sur un autre appareil — l’import complète, il ne remplace pas.',
  'backup.export': 'Exporter mon journal',
  // F6 — aucun service n'est nomme : je n'ai vu ni l'importeur de Trakt ni celui de Simkl,
  // et Letterboxd ne prend que des films. Le nom dit ce que le fichier EST.
  'backup.exportCsv': 'Emporter ailleurs (tableau)',
  'backup.exportedCsv':
    'Tableau téléchargé : une ligne par série, une par saison notée ou commentée. La première colonne est l’identifiant TMDB — c’est elle que les autres outils savent lire.',
  'backup.import': 'Importer un fichier',
  'backup.exported.one': '{n} série exportée.',
  'backup.exported.other': '{n} séries exportées.',
  'backup.unreadable': 'Ce fichier ne contient pas de journal lisible. Rien n’a été modifié.',
  'backup.merged.one': 'Fusionné. Votre bibliothèque compte {n} série.',
  'backup.merged.other': 'Fusionné. Votre bibliothèque compte {n} séries.',

  // --- Reprendre un historique venu d'ailleurs ------------------------------
  'convert.metaTitle': 'Alternative à TV Time : importer votre export TV Time, Trakt ou Simkl',
  'convert.metaDescription':
    'Vous cherchez une alternative à TV Time ? Importez votre export TV Time, Trakt ou Simkl (JSON ou CSV) dans votre navigateur — gratuit, sans pub, sans compte obligatoire et réversible.',
  'convert.title': 'Alternative à TV Time — reprendre votre historique',
  'convert.lede':
    'TV Time a fermé le 15 juillet 2026. Si vous avez gardé un export TV Time, Trakt, Simkl ou un autre fichier JSON ou CSV, déposez-le ici pour retrouver vos séries dans votre navigateur — gratuit, sans pub et réversible.',
  'convert.aria': 'Import',
  'convert.pick': 'Choisir un fichier',
  'convert.local':
    'Le fichier est lu dans votre navigateur. Il n’est envoyé nulle part, et nous n’en gardons rien.',
  'convert.imported.one': '{n} série reprise.',
  'convert.imported.other': '{n} séries reprises.',
  'convert.skipped.one':
    '{n} série n’a pas pu être reprise : son identifiant TMDB manque dans le fichier.',
  'convert.skipped.other':
    '{n} séries n’ont pas pu être reprises : leur identifiant TMDB manque dans le fichier.',
  'convert.unreadable':
    'Rien de reconnaissable dans ce fichier. Votre bibliothèque est intacte — rien n’a été modifié.',
  'convert.tooBig': 'Ce fichier est trop volumineux pour être un export de séries.',
  'convert.honestTitle': 'Ce qui marche, et ce qui ne marche pas',
  'convert.honestBody':
    'Nous ne prétendons connaître aucun format en particulier : nous cherchons des identifiants TMDB partout où ils se trouvent, dans un JSON comme dans un tableau. Une série sans identifiant n’est pas reprise — la retrouver par son titre demanderait une recherche par série, et se tromperait sur les remakes, qui portent le même nom. Le compte de ce qui n’est pas passé s’affiche : gardez votre fichier d’origine.',
  'convert.leaveTitle': 'Et pour repartir ailleurs',
  'convert.leaveBody':
    'Le même journal se télécharge en tableau — une ligne par série, une par saison notée ou commentée, avec l’identifiant TMDB en première colonne. C’est ce que les autres outils savent lire, et ça s’ouvre aussi dans un tableur.',
  'convert.leaveLink': 'Prendre le fichier depuis ma bibliothèque',
  'convert.mergeTitle': 'L’import complète, il ne remplace pas',
  'convert.mergeBody':
    'Importer sur un appareil déjà utilisé n’efface rien de ce que vous y avez fait. Vous pouvez donc importer plusieurs fichiers à la suite.',
  'convert.stepsTitle': 'Comment importer un export TV Time, Trakt ou Simkl',
  'convert.step1.name': 'Récupérez votre fichier d’export',
  'convert.step1.text':
    'Exportez vos données depuis TV Time (archive RGPD), Trakt, Simkl ou un tableur contenant une colonne d’identifiant TMDB (JSON ou CSV).',
  'convert.step2.name': 'Déposez le fichier ci-dessus',
  'convert.step2.text':
    'Cliquez sur « Choisir un fichier » : Voltface lit le fichier localement dans votre navigateur, sans inscription obligatoire, et fusionne avec votre bibliothèque existante.',
  'convert.step3.name': 'Vérifiez votre bilan et ouvrez votre bibliothèque',
  'convert.step3.text':
    'Téléchargez ou copiez le bilan de votre export, vérifiez les titres éventuellement ignorés faute d’identifiant TMDB, puis reprenez vos séries dans votre bibliothèque.',
  'convert.compareTitle': 'Voltface face aux autres alternatives à TV Time',
  'convert.compareIntro':
    'Un comparatif direct avec TV Time, Trakt, Simkl et Serializd sur ce qui compte pour ne plus perdre dix ans d’historique.',
  'convert.compare.criterion': 'Critère',
  'convert.compare.row.free': 'Gratuit et sans publicité',
  'convert.compare.row.portability': 'Import & export ouverts (sans verrouillage)',
  'convert.compare.row.noAccount': 'Utilisable sans compte',
  'convert.compare.row.bilingual': 'Interface complète en français et anglais',
  'convert.compare.row.decision': 'Statut réel, durée totale et décrochage avant de lancer',
  'convert.compare.voltface.free': 'Oui, gratuit et sans pub',
  'convert.compare.tvtime.free': 'Fermé (juillet 2026)',
  'convert.compare.trakt.free': 'Freemium (VIP payant)',
  'convert.compare.simkl.free': 'Freemium (VIP payant)',
  'convert.compare.serializd.free': 'Gratuit (option soutien)',
  'convert.compare.voltface.portability': 'Import JSON/CSV + export JSON et CSV complet',
  'convert.compare.tvtime.portability': 'Export uniquement avant fermeture',
  'convert.compare.trakt.portability': 'Export complet lié au VIP / API',
  'convert.compare.simkl.portability': 'Import et export disponibles',
  'convert.compare.serializd.portability': 'Export limité',
  'convert.compare.voltface.noAccount': 'Oui, local d’abord dans le navigateur',
  'convert.compare.tvtime.noAccount': 'Compte obligatoire',
  'convert.compare.trakt.noAccount': 'Compte obligatoire',
  'convert.compare.simkl.noAccount': 'Compte obligatoire',
  'convert.compare.serializd.noAccount': 'Compte obligatoire',
  'convert.compare.voltface.bilingual': 'Oui (FR et EN complets)',
  'convert.compare.tvtime.bilingual': 'Multilingue',
  'convert.compare.trakt.bilingual': 'Principalement anglais',
  'convert.compare.simkl.bilingual': 'Principalement anglais',
  'convert.compare.serializd.bilingual': 'Anglais uniquement',
  'convert.compare.voltface.decision': 'Oui : mois d’attente, heures totales, courbe par saison',
  'convert.compare.tvtime.decision': 'Suivi basique',
  'convert.compare.trakt.decision': 'Suivi basique',
  'convert.compare.simkl.decision': 'Suivi basique',
  'convert.compare.serializd.decision': 'Suivi et critiques',
  'convert.summary.title': 'Bilan de ton export',
  'convert.summary.subtitle': 'Calculé dans ton navigateur, sans compte requis.',
  'convert.summary.series': 'Séries importées',
  'convert.summary.episodes': 'Épisodes relevés',
  'convert.summary.watchTime': 'Temps estimé',
  'convert.summary.evenings.one': '~{n} soirée',
  'convert.summary.evenings.other': '~{n} soirées',
  'convert.summary.completedDropped': 'Terminées / abandonnées',
  'convert.summary.completedDroppedValue': '{completed} terminées · {dropped} abandonnées',
  'convert.summary.noEpisodes': 'Position non fournie',
  'convert.summary.copy': 'Copier le bilan',
  'convert.summary.copied': 'Bilan copié.',
  'convert.summary.download': 'Télécharger la carte (PNG)',
  'convert.summary.downloaded': 'Carte PNG enregistrée.',
  'convert.summary.openLibrary': 'Ouvrir ma bibliothèque →',
  'convert.summary.shareLine':
    'Mon export de séries sur Voltface : {series} séries, {episodes} épisodes ({time}, {evenings}), {completed} terminées · {dropped} abandonnées — {url}',
  'convert.summary.shareLineShort':
    'Mon export de séries sur Voltface : {series} séries importées ({completed} terminées · {dropped} abandonnées) — {url}',
  'convert.summary.cardCaption': 'Bilan de ton export de séries',
  'convert.summary.cardIncluding': 'Dont : {titles}',

  // --- Calendrier ----------------------------------------------------------
  'calendar.aria': 'Calendrier',
  'calendar.title': 'Les retours, dans mon agenda',
  'calendar.body':
    'Une saison sort tous les trois mois, et personne ne revient entre-temps. Ce fichier dépose les dates connues dans le calendrier que vous avez déjà : il vous rappellera la suite même si vous ne rouvrez pas ce site. Rien n’est envoyé nulle part, et aucune autorisation ne vous est demandée.',
  'calendar.download': 'Ajouter à mon calendrier',
  'calendar.count.one': '{n} date connue',
  'calendar.count.other': '{n} dates connues',
  'calendar.saved': 'Fichier enregistré.',

  // --- Mon gout ------------------------------------------------------------
  'taste.aria': 'Mon goût',
  'taste.title': 'La forme de mon goût',
  'taste.average': 'Ma moyenne',
  'taste.vsPublic': 'Face au public',
  'taste.aligned': 'aligné',
  'taste.onSeries.one': 'sur {n} série',
  'taste.onSeries.other': 'sur {n} séries',
  'taste.severe': 'plus sévère',
  'taste.generous': 'plus généreux',
  'taste.completedLabel': 'Menées au bout',
  'taste.finished.one': '{n} finie',
  'taste.finished.other': '{n} finies',
  'taste.dropped.one': '{n} abandonnée',
  'taste.dropped.other': '{n} abandonnées',
  'taste.abandonAt': 'J’abandonne en',
  'taste.seasonN': 'saison {n}',
  'taste.median': 'en médiane',
  'taste.basis.one': 'Calculé sur votre {n} note de saison{extra}. Rien de tout cela ne quitte ce navigateur.',
  'taste.basis.other': 'Calculé sur vos {n} notes de saison{extra}. Rien de tout cela ne quitte ce navigateur.',
  'taste.basisEpisodes.one': ' et {n} d’épisode',
  'taste.basisEpisodes.other': ' et {n} d’épisode',

  // --- Mes plateformes -----------------------------------------------------
  // Mes pays. ⚠️ Le texte ne promet pas de deviner : on choisit, on n'est pas devine.
  // Choisir son affiche. ⚠️ Aucun texte ne doit suggérer qu'on peut *envoyer* une image :
  // on ne propose que ce que le catalogue porte déjà.
  // ⚠️ « Masqué » et non « désactivé » : le calcul continue, seul l'affichage se tait.
  // Le cœur d'une critique. ⚠️ Libellés d'accessibilité : le symbole seul n'apprend rien
  // à un lecteur d'écran, et « aimer » n'est pas « noter ».
  'shareReview.save': 'Partager en image',
  // --- Répondre à une critique (F5) ----------------------------------------
  // ⚠️ « Réponses » et non « commentaires » : le mot dit qu'on répond à quelqu'un, pas
  // qu'on annote un objet. Voir 024_review_comments.sql pour ce que ce fil n'ouvre PAS.
  'comments.count.one': '{n} réponse',
  'comments.count.other': '{n} réponses',
  'comments.write': 'Répondre à cette critique',
  'comments.placeholder': 'Votre réponse…',
  'comments.send': 'Répondre',
  'comments.remove': 'Retirer ma réponse',
  'comments.failed': 'Votre réponse n’est pas partie. Réessayez.',
  'comments.needAccount': 'Répondre demande un compte.',
  'comments.openOne': 'En ouvrir un',
  'review.like': 'J’aime cette critique',
  'review.unlike': 'Retirer mon cœur',
  'convert.missedTitle': 'Voir lesquelles',
  'tally.hide': 'Masquer ce chiffre',
  'tally.hidden': 'Le temps passé est masqué.',
  'tally.show': 'L’afficher à nouveau',
  'artwork.aria': 'Choisir l’affiche',
  'artwork.open': 'Changer l’affiche',
  'artwork.close': 'Fermer',
  'artwork.poster': 'Affiche',
  'artwork.backdrop': 'Bannière',
  'artwork.default': 'Par défaut',
  'regions.aria': 'Mes pays',
  'regions.title': 'Mes pays',
  'regions.subtitle':
    'Où vous regardez. Choisissez-en plusieurs si vous voyagez — on ne devine rien.',
  'platforms.aria': 'Mes plateformes',
  'platforms.title': 'Mes abonnements',
  'platforms.subtitle':
    'Pour repérer d’un coup d’œil ce que vous pouvez regarder tout de suite.',

  // --- Ou la regarder ------------------------------------------------------
  'watch.aria': 'Où regarder',
  'watch.title': 'Où la regarder',
  'watch.allOffers': 'Voir toutes les offres et leur prix sur JustWatch →',
  'watch.youHave': 'Vous l’avez déjà : {list}.',
  'watch.flatrate': 'Inclus dans l’abonnement',
  'watch.free': 'Gratuit',
  'watch.ads': 'Gratuit avec publicité',
  'watch.rent': 'En location',
  'watch.buy': 'À l’achat',
  'watch.region': 'Disponibilité : {region}.',
  // ⚠️ Elle dit **où l'on a cherché**, jamais « disponible nulle part » : le catalogue ignore
  // des offres, et le pays de repli se déduit de la langue — donc un francophone hors de
  // France voyait le vide d'un pays qui n'est pas le sien, sans jamais l'apprendre.
  'watch.nowhere':
    'Rien trouvé pour {regions}. Le catalogue ne connaît pas toutes les offres, et le pays est celui de votre langue tant que vous n’en avez pas choisi un.',
  'watch.changeRegions': 'Choisir mes pays',

  // --- Regles et moderation (5.0a) -----------------------------------------
  //
  // ⚖️ Textes a faire relire par quelqu'un dont c'est le metier. Ce qui est certain :
  // improviser au moment ou le premier signalement arrive est la pire des options.
  'rules.title': 'Les règles, et comment signaler',
  'rules.intro':
    'Ce que vous écrivez ici est visible par d’autres. Ces règles disent ce qui est retiré, comment le signaler, et ce que vous pouvez faire si vous n’êtes pas d’accord.',
  'rules.grounds.title': 'Ce qui est retiré',
  'rules.grounds.intro': 'Cette liste est courte, et c’est délibéré : ce qui n’y figure pas ne se retire pas.',
  'rules.ground.illegal': 'Contenu illicite — ce qui relève de la loi, pas de nos goûts.',
  'rules.ground.abuse': 'Harcèlement, menace, incitation à la haine visant une personne.',
  'rules.ground.privacy': 'Divulgation de la vie privée d’autrui : adresse, identité, image.',
  'rules.ground.spam': 'Spam, publicité, contenu automatisé.',
  'rules.ground.spoiler':
    'Révéler l’intrigue au-delà de ce qui est annoncé. Ailleurs c’est une impolitesse ; ici c’est une atteinte à la promesse du produit.',
  'rules.how.title': 'Comment signaler',
  'rules.how.body':
    'Écrivez à l’adresse de contact ci-dessous, en indiquant la page concernée et le motif. Un formulaire arrivera en même temps que les contenus publics.',
  'rules.how.noContact':
    'L’adresse de contact n’est pas encore renseignée. Tant qu’elle manque, aucun contenu public ne sera ouvert.',
  'rules.delay.title': 'Le délai',
  'rules.delay.body':
    'Réponse sous {hours} heures. Les signalements pour contenu illicite, harcèlement ou vie privée sont traités sans attendre ce délai.',
  'rules.delay.why':
    'Ce délai est celui d’une personne seule qui peut être absente un week-end. Annoncer plus court serait une promesse qu’un seul déplacement casse.',
  'rules.decision.title': 'Ce qui se passe ensuite',
  'rules.decision.hidden':
    'Un contenu retiré est **masqué, jamais supprimé** : son auteur le voit toujours, et une erreur de notre part reste réparable.',
  'rules.decision.told':
    'Son auteur est informé, avec le motif — pas seulement « votre contenu a été retiré ».',
  'rules.decision.contest':
    'Il peut contester à la même adresse. Un dispositif qui sait retirer mais pas rendre n’est pas de la modération.',
  // ⚠️ Cette section existe parce que le code la rendait necessaire, et non l'inverse.
  // `unpublishReview()` avait ete retiree le 2026-08-07 avec ce motif : *« aucune regle
  // publiee ne dit ce que fait ce geste »*. La regle est ecrite ici, le geste peut exister.
  'rules.yours.title': 'Retirer ce que vous avez écrit',
  'rules.yours.body':
    'Masquer est une décision de modération ; retirer est la vôtre. Une critique, une réponse ou une liste que vous retirez vous-même est **réellement supprimée**, avec les cœurs et les réponses qu’elle portait.',
  'rules.yours.journal':
    'Le texte, lui, reste dans votre journal, sur votre appareil et dans votre export : retirer une critique la dépublie, ça ne vous la reprend pas.',
  // 031 — bloquer se soustrait, signaler demande qu'on regarde. La page qui dit les recours
  // doit dire les deux, sinon elle n'en annonce qu'un.
  'rules.block.title': 'Vous soustraire, sans attendre de réponse',
  'rules.block.body':
    'Signaler demande qu’on regarde, et cela prend jusqu’à {hours} heures. **Bloquer est immédiat et ne dépend de personne** : depuis le profil de la personne, vous cessez de vous voir tous les deux, l’abonnement tombe des deux côtés, et elle n’en est pas informée.',
  'rules.block.limits':
    'Le blocage ne supprime rien de ce qui est déjà écrit, et il n’est pas un signalement : si quelque chose enfreint les règles ci-dessus, dites-le aussi — c’est ce qui permet d’agir pour les autres, et pas seulement pour vous.',
  'rules.contact.title': 'Point de contact',

  // --- Decoupages concurrents (4.4) ----------------------------------------
  //
  // Formulation deliberee : **on annonce la convention suivie, on ne crie pas a
  // l'erreur**. Nos chiffres ne sont pas faux — ils suivent l'ordre de diffusion de
  // TMDB. Ce qui serait faux est de laisser croire qu'il n'y en a qu'un, alors que
  // quelqu'un qui regarde sur Netflix compte autrement. Regle 8 : on signale.
  'ordering.title': 'Ce découpage n’est pas le seul',
  'ordering.explain':
    'Les chiffres de cette page suivent l’ordre de diffusion : {seasons} · {episodes}.',
  'ordering.seasons.one': '{n} saison',
  'ordering.seasons.other': '{n} saisons',
  'ordering.episodes.one': '{n} épisode',
  'ordering.episodes.other': '{n} épisodes',
  'ordering.alsoKnown': 'Elle existe aussi en :',
  'ordering.entry': '{name} — {seasons}, {episodes}',
  'ordering.more.one': 'et {n} autre découpage.',
  'ordering.more.other': 'et {n} autres découpages.',
  'ordering.caution':
    'Si vous la suivez dans un autre découpage, vos numéros de saison ne correspondent pas à ceux-ci.',

  // --- Revisionnage --------------------------------------------------------
  'rewatch.done.one': 'Vue une fois, en entier.',
  'rewatch.done.other': 'Vue {n} fois, en entier.',
  'rewatch.again.one': 'Vous la revoyez.',
  'rewatch.again.other': '{n}e visionnage.',
  'rewatch.mark': 'Je l’ai revue',
  'rewatch.today': 'enregistré aujourd’hui',
  'taste.rewatched': 'Ma série-refuge',
  'taste.rewatchedTimes.one': 'vue {n} fois',
  'taste.rewatchedTimes.other': 'vue {n} fois',

  // --- Le temps passé ------------------------------------------------------
  // « Au moins », toujours : les instantanés expirent, les séries visitées avant que le
  // journal mémorise la forme des séries ne sont pas comptées, et le catalogue ignore
  // souvent la durée d'un épisode. Le chiffre est un minorant et le dit.
  'tally.aria': 'Mon temps passé',
  'tally.title': 'Le temps que j’y ai passé',
  'tally.atLeast': 'Au moins {commitment}.',
  'tally.episodes.one': '{n} épisode',
  'tally.episodes.other': '{n} épisodes',
  'tally.onSeries.one': '{episodes}, sur {n} série comptée',
  'tally.onSeries.other': '{episodes}, sur {n} séries comptées',
  'tally.heaviest': 'Surtout',
  'tally.heaviestOnce': '{title} : {commitment}',
  'tally.heaviestPasses.one': '{title} : {commitment}, vue {n} fois',
  'tally.heaviestPasses.other': '{title} : {commitment}, vue {n} fois',
  'tally.missing.one':
    '{n} série suivie n’a pas pu être comptée : son instantané a expiré, ou le catalogue ignore la durée de ses épisodes. Le vrai total est plus élevé.',
  'tally.missing.other':
    '{n} séries suivies n’ont pas pu être comptées : leur instantané a expiré, ou le catalogue ignore la durée de leurs épisodes. Le vrai total est plus élevé.',
  // 9.0 — la provenance. Ces heures-là, le produit ne les a pas vues passer : il les a
  // lues dans un fichier importé. Le taire ferait passer un historique repris d'ailleurs
  // pour du temps vécu ici.
  // ⚠️ **Aucun accord ne porte sur `{commitment}`**, et c'est une contrainte, pas un
  // style : `formatCommitment` rend « 30 heures » (féminin pluriel) comme « 2 jours et
  // 12 h » (masculin). Le participe s'accorde donc avec « historique » et « temps », qui
  // sont écrits ici. Même règle que la ponctuation française de 9.6 — on compose sur le
  // modèle, jamais sur la valeur interpolée.
  'tally.declared':
    'Dont {commitment} d’historique repris d’un import — du temps que vous n’avez pas passé ici.',
  'taste.pending':
    'Votre profil de goût s’affiche à partir de {need} séries notées — vous en avez {n}.',
  'tally.pending':
    'Le total s’affichera quand assez de séries auront une durée connue. {n} chiffrable pour l’instant.',
  'tally.private': 'Calculé ici — ce chiffre ne part nulle part,',

  // --- Saison en cours -----------------------------------------------------
  'season.aired.one': '{n} épisode sorti',
  'season.aired.other': '{n} épisodes sortis',
  // Un fait sur ce qui est diffusé, jamais un pronostic sur la suite.
  'season.below':
    'Saison {season} — {episodes}, notés {current}/10, soit {gap} sous la moyenne de la série.',
  'season.above':
    'Saison {season} — {episodes}, notés {current}/10, soit {gap} au-dessus de la moyenne de la série.',

  // --- Rattrapage ----------------------------------------------------------
  'catchup.days.one': '{n} jour',
  'catchup.days.other': '{n} jours',
  'catchup.pace': '{episodes} en {days} avant la suite — {time} par jour.',
  // Formulation distincte quand le rythme ne tient pas dans une soirée : « il faudrait »
  // reconnaît que ce n'est pas un plan, au lieu de le présenter comme tel.
  'catchup.tight': '{episodes} en {days} avant la suite — il faudrait {time} par jour.',
  'catchup.plain': '{episodes} en {days} avant la suite.',

  // --- Point d'entree ------------------------------------------------------
  'entry.title': 'Elle démarre lentement',
  'entry.body.one':
    'Le premier épisode est noté {before}/10 ; la suite, {after}/10. Ça décolle à S{s}E{e}.',
  'entry.body.other':
    'Les {n} premiers épisodes sont notés {before}/10 ; la suite, {after}/10. Ça décolle à S{s}E{e}.',

  // --- Trajectoire ---------------------------------------------------------
  // --- L’action de l’en-tête (D12) -----------------------------------------
  // ⚠️ « J’ai vu… » et non « Noter » : le geste que ce volet rend possible est celui de
  // TV Time, et il s’écrit dans le journal sans quitter la page. Un libellé « Noter »
  // aurait promis la page de la série, c’est-à-dire exactement le détour qu’on supprime.
  // ⚠️ Le préfixe est `advance.` et non `watch.` : `watch.aria` existe déjà, et c'est
  // « Où regarder » — la section des plateformes. Deux familles de sens différents sous le
  // même mot finiraient par se marcher dessus ; `tsc` l'a signalé au premier essai.
  'advance.nav': 'J’ai vu…',
  'advance.aria': 'Avancer une série',
  'advance.none': 'Rien à avancer : vous ne suivez encore aucune série.',
  'advance.browse': 'Parcourir les séries',
  'advance.all': 'Toute ma bibliothèque',
  'traj.aria': 'Trajectoire',
  'traj.srTitle': 'Trajectoire saison par saison',
  'traj.yours': 'Jusqu’où vous en êtes',
  'traj.seasonsTo': 'saisons 1 à {n}',
  'traj.hidden.one': '{n} saison au-delà de votre position n’est pas affichée.',
  'traj.hidden.other': '{n} saisons au-delà de votre position ne sont pas affichées.',
  'traj.seeMore': 'Voir la suite de la trajectoire',
  'traj.seeAll': 'Voir la trajectoire saison par saison',
  // Pour qui a tout vu : la courbe est deja au-dessus, et le depliant ne porte plus que
  // le detail. Ni le libelle ni l'avertissement de spoiler ne tiendraient ici.
  'traj.seeDetail': 'Le détail, épisode par épisode',
  'traj.warning': 'contient un jugement sur les saisons suivantes',
  'traj.episodeByEpisode': 'Épisode par épisode',
  'traj.clickHint': 'Cliquez un épisode pour dire où vous en êtes, ou le noter.',
  'traj.stop.before': 'S’arrêter après la saison {n} ramène la série à ',
  'traj.stop.after': ', au lieu de ~ {full}.',
  'traj.source':
    'Établie à partir des notes du public TMDB, saison par saison — pas des notes de ce site. Ces notes se ressemblent beaucoup d’une saison à l’autre : les écarts comptent plus que les valeurs.',
  // --- La dispersion des épisodes ------------------------------------------
  // ⚠️ Le titre pose la question à laquelle la donnée sait répondre — « les épisodes se
  // ressemblent-ils ? » — et surtout pas « ce qu’en pensent les gens » : TMDB ne sert
  // aucun histogramme de votants, et le laisser croire serait un mensonge de libellé.
  'spread.title': 'Les épisodes se ressemblent-ils ?',
  'spread.aria': 'Répartition des épisodes par note',
  'spread.axis': '{n} épisodes assez notés, rangés par demi-point sur 10.',
  'spread.bucket': '{n} entre {from} et {to}',
  'spread.apart.one':
    '1 épisode sur {counted} s’écarte de plus d’un demi-point de la médiane, qui est à {median}/10.',
  'spread.apart.other':
    '{n} épisodes sur {counted} s’écartent de plus d’un demi-point de la médiane, qui est à {median}/10.',
  'spread.none':
    'Aucun épisode ne s’écarte de plus d’un demi-point de la médiane, qui est à {median}/10 : la série est régulière.',
  'spread.range': 'Du plus bas, S{ws}E{we} à {wv}/10, au plus haut, S{bs}E{be} à {bv}/10.',
  // --- La carte des abandons -----------------------------------------------
  // ⚠️ Le mot « abandon » est assume : c'est ce que le geste dit, et l'adoucir
  // (« interruption », « pause ») rendrait la mesure incomprehensible.
  'stops.aria': 'Où l’on décroche',
  'stops.title': 'Où l’on décroche',
  'stops.verdict': '{rate} % de ceux qui arrivent à la saison {s} s’y arrêtent.',
  'stops.basis': 'mesuré sur {people}',
  'stops.people.one': '1 personne',
  'stops.people.other': '{n} personnes',
  'stops.hidden': 'Il se passe quelque chose plus loin.',
  'stops.seeAll': 'Voir la carte entière',
  'stops.warning': 'contient la saison où l’on décroche',
  'stops.reached.one': '1 arrivé',
  'stops.reached.other': '{n} arrivés',
  'stops.left.one': '1 s’arrête',
  'stops.left.other': '{n} s’arrêtent',
  // ⚠️ Cette phrase est la raison d'etre de tout l'encart : elle dit **pourquoi** ce chiffre
  // n'est pas le meme que celui du dessus, et sans elle les deux se contredisent sans
  // explication.
  'stops.source':
    'Calculé sur les abandons déclarés ici, jamais sur les notes du public — celles-ci ne recueillent que l’avis de ceux qui ont persévéré.',
  'stops.opt.title': 'La carte des abandons',
  'stops.opt.body':
    'Jusqu’où vous allez dans une série, et où vous vous arrêtez, entrent sans votre nom dans une statistique que personne ne peut relire ligne à ligne. C’est elle qui permet de dire où une série perd son public — ce qu’aucune note ne dit, puisque seuls ceux qui sont restés notent.',
  'stops.opt.leave': 'Ne pas y participer',
  'stops.opt.left':
    'Vous n’entrez pas dans la carte des abandons, et ce qui y avait été posé a été retiré.',
  'stops.opt.rejoin': 'Y participer à nouveau',

  'traj.youAndPublic': 'Vous, et le public',
  'traj.you': 'vous {v}',
  'traj.publicIs': 'public {v}',
  'traj.likeMore': 'vous aimez plus',
  'traj.likeLess': 'vous aimez moins',
  'share.save': 'Enregistrer cette courbe en image',
  'share.saved': 'Image enregistrée.',
  'share.caption': 'saison par saison',
  'share.legendMine': 'mes notes · le public en gris',
  'share.legendPublic': 'notes du public TMDB',

  // --- Calculateur de duree et de soirees ----------------------------------
  'nav.calculator': 'Calculateur de durée',
  'home.calculator': 'Calculer le nombre de soirées d’une série →',
  'calc.metaTitle': 'Calculateur de durée de série : combien de soirées pour finir une série ?',
  'calc.metaDescription':
    'Calculateur de durée de série honnête en épisodes entiers : estimez les heures totales, le nombre de soirées et les semaines nécessaires pour finir une série.',
  'calc.title': 'Combien de soirées pour finir une série ?',
  'calc.lede':
    'Un épisode ne se coupe pas en deux quand l’heure tourne. Ce calculateur compte en épisodes entiers pour dire combien de soirées une série demande vraiment.',
  'calc.presets.title': 'Séries repères',
  'calc.presets.subtitle':
    'Cliquez sur une série pour charger son nombre d’épisodes et sa durée moyenne.',
  'calc.presets.meta': '{episodes} ép. · {minutes} min · {status}',
  'calc.presets.openDossier': 'Ouvrir la fiche {title} sur Voltface →',
  'calc.inputs.title': 'Votre rythme',
  'calc.inputs.episodes': 'Nombre d’épisodes',
  'calc.inputs.episodeMinutes': 'Durée moyenne d’un épisode (min)',
  'calc.inputs.eveningMinutes': 'Temps disponible par soirée (min)',
  'calc.inputs.eveningsPerWeek': 'Soirées par semaine',
  'calc.inputs.minUnit': '{n} min',
  'calc.inputs.perWeekUnit.one': '{n} soirée / sem.',
  'calc.inputs.perWeekUnit.other': '{n} soirées / sem.',
  'calc.results.title': 'Le verdict en épisodes entiers',
  'calc.results.totalRuntime': 'Durée totale',
  'calc.results.hoursMinutes': '{h} h {m} min',
  'calc.results.hoursOnly': '{h} h',
  'calc.results.minutesOnly': '{m} min',
  'calc.results.perEvening': 'Par soirée',
  'calc.results.episodesPerEvening.one': '{n} épisode',
  'calc.results.episodesPerEvening.other': '{n} épisodes',
  'calc.results.minutesPerEvening': '{m} min par soirée',
  'calc.results.eveningsNeeded': 'Soirées nécessaires',
  'calc.results.eveningsValue.one': '{n} soirée',
  'calc.results.eveningsValue.other': '{n} soirées',
  'calc.results.calendarDuration': 'Durée au calendrier',
  'calc.results.weeksOnly.one': '{n} semaine',
  'calc.results.weeksOnly.other': '{n} semaines',
  'calc.results.weeksAndEvenings': '{weeks} et {evenings}',
  'calc.results.underWeek': 'Moins d’une semaine',
  'calc.results.approxDays.one': '~ {n} jour',
  'calc.results.approxDays.other': '~ {n} jours',
  'calc.results.exceedsBudget':
    'Un seul épisode ({episode} min) dépasse votre budget de {budget} min de {overflow} min : il faut compter 1 soirée par épisode.',
  'calc.share.copy': 'Copier le calcul',
  'calc.share.copied': 'Résumé copié dans le presse-papiers.',
  'calc.share.lineWithShow':
    '{title} ({episodes} ép. × {episodeMin} min) : {runtime}, soit {evenings} ({perEvening}/soir, {duration} à {pace}/sem.) — {url}',
  'calc.share.lineCustom':
    'Série de {episodes} ép. × {episodeMin} min : {runtime}, soit {evenings} ({perEvening}/soir, {duration} à {pace}/sem.) — {url}',
  'calc.method.title': 'Pourquoi compter en épisodes entiers ?',
  'calc.method.body':
    'Diviser la durée totale par votre temps du soir sous-estime presque toujours le résultat. Avec des épisodes de 50 minutes et 90 minutes par soirée, vous regardez un épisode par soir, pas 1,8. Voltface applique cette règle sur toutes ses fiches séries.',
  'calc.links.selections': 'Parcourir les sélections terminées →',
  'calc.links.convert': 'Importer mon historique TV Time ou Trakt →',
} as const;

/**
 * Le jeu de cles du produit — **defini par le francais**, et par lui seul.
 *
 * ⚠️ Il vit ici et non dans `lib/i18n.ts` depuis 8.10, et le deplacement n'est pas cosmetique :
 * le moteur (`engine.ts`) a besoin de ce type, et l'aller chercher dans `lib/i18n.ts`
 * l'aurait fait dependre du module qui importe **les deux** dictionnaires. Un `import type`
 * s'efface a la compilation, mais la regle qu'on veut tenir est plus simple a verifier ainsi :
 * le moteur ne nomme aucun dictionnaire.
 */
export type MessageKey = keyof typeof FR;
