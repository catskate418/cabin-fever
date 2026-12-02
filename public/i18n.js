/* UI language (English / Français) for the TV and phones.
 *
 * The room's language is a TV lobby setting (state.settings.lang). Templates stay in
 * English; when French is on, a MutationObserver swaps known UI text (exact strings
 * and {n}-style patterns) in text nodes and placeholder/aria/title attributes as they
 * appear. Player-written answers and prompts are never in the dictionary, so they're
 * left alone. Prompt games draw the French content pack (games/library.js, lang).
 * AGPLv3 — see LICENSE.
 */
'use strict';

(function () {
  /** @type {Record<string, string>} exact UI strings (trimmed) */
  const FR = {
    // join + lobby (phone)
    'Join a room': 'Rejoindre une partie', 'Room code': 'Code de la partie', 'Nickname': 'Surnom', 'Your name': 'Ton nom',
    'Your profile picture': 'Ta photo de profil', '🧑 Make your character': '🧑 Crée ton personnage', '🐾 Pick an animal': '🐾 Choisis un animal',
    'Join': 'Rejoindre', 'Leave': 'Quitter', "You're in!": "T'es dedans !", '🧑 Edit my character': '🧑 Modifier mon personnage',
    'Save my character': 'Enregistrer mon personnage', 'Watch the TV — the host is picking a game.': "Regarde la télé — l'hôte choisit un jeu.",
    'Watch the TV for the next game.': 'Regarde la télé pour le prochain jeu.', 'Game over': 'Partie terminée', 'Room closed': 'Partie fermée',
    'The host ended the room.': "L'hôte a fermé la partie.", 'You were removed from the room': 'Tu as été retiré de la partie',
    'Join again': 'Rejoindre à nouveau', 'Join another': 'Rejoindre une autre partie',
    'Lost connection to the server — reconnecting…': 'Connexion perdue — reconnexion…', 'Connecting…': 'Connexion…',
    // generic in-game (phone)
    'Eyes on the TV 📺': 'Les yeux sur la télé 📺', 'Waiting for the other players…': 'On attend les autres joueurs…',
    'Waiting for the slowpokes… send some taunts below 👇': 'On attend les tortues… envoie des taquineries 👇',
    'Send it': 'Envoyer', 'Submit': 'Envoyer', 'Done': 'Terminé', 'Lock it in': 'Verrouiller', 'Locked in': 'Verrouillé',
    'Vote cast': 'Vote enregistré', 'Vote in': 'Vote enregistré', 'Ready': 'Prêt', 'Clue sent': 'Indice envoyé',
    'Lie submitted': 'Mensonge envoyé', 'Passed it on': 'Transmis', 'Card played': 'Carte jouée', 'Card played ✓': 'Carte jouée ✓', 'Favourite locked in ❤': 'Préférée choisie ❤', 'Tap your favourite: its author gets bonus points.': 'Touche ta préférée : son auteur gagne des points bonus.', 'Everyone else: ❤ your favourite on your phone!': 'Les autres : ❤ votre préférée sur le téléphone !', '❤ Room favourite': '❤ Préférée de la salle',
    'Guess locked': 'Réponse verrouillée', 'Guess locked in ✓': 'Réponse verrouillée ✓', 'Answer + bet locked': 'Réponse + pari verrouillés',
    'Your answer…': 'Ta réponse…', 'Your funniest answer…': 'Ta réponse la plus drôle…', 'Your convincing lie…': 'Ton mensonge convaincant…',
    'Describe it…': 'Décris-le…', 'One-word clue': 'Indice en un mot', 'Which is funnier?': 'Laquelle est la plus drôle ?',
    'Which one is the truth?': 'Laquelle est la vérité ?', 'Pick a card:': 'Choisis une carte :', 'Pick the winner:': 'Choisis le gagnant :',
    "You're the Card Czar": "C'est toi le Tsar des cartes", 'Sit tight — everyone else is picking a card.': 'Patience — les autres choisissent une carte.',
    'Round winner': 'Gagnant de la manche', 'Make up a fake answer to fool everyone:': 'Invente une fausse réponse pour berner tout le monde :',
    "That\\'s the real answer! Write a convincing fake instead.": "C'est la vraie réponse ! Écris plutôt un faux convaincant.",
    "That's the real answer! Write a convincing fake instead.": "C'est la vraie réponse ! Écris plutôt un faux convaincant.",
    'Say what you think most people will say.': 'Dis ce que la plupart des gens vont dire.', 'How many others will say the same?': 'Combien diront la même chose ?',
    'Write something to draw': 'Écris quelque chose à dessiner', 'What is this?': "Qu'est-ce que c'est ?", 'Draw:': 'Dessine :',
    'Best doodle?': 'Le meilleur dessin ?', 'Favourite step? ❤': 'Ton étape préférée ? ❤', 'Favourite picked ❤': 'Choix enregistré ❤',
    'The chains are being revealed…': 'On dévoile les chaînes…', 'Everyone else is picking a favourite step…': 'Les autres choisissent leur étape préférée…',
    'Nothing to vote on': 'Rien à voter', "Who's the imposter?": "Qui est l'imposteur ?", 'You are the IMPOSTER': "Tu es l'IMPOSTEUR",
    'Secret word:': 'Mot secret :', 'You were caught! Guess the word to steal points:': 'Démasqué ! Devine le mot pour voler des points :',
    'Blend in! Give a clue that fits the category.': 'Fonds-toi dans la masse ! Donne un indice qui colle à la catégorie.',
    'Give a one-word clue — not too obvious, the imposter is listening!': "Donne un indice en un mot — pas trop évident, l'imposteur écoute !",
    'True thing #1': 'Vérité nº 1', 'True thing #2': 'Vérité nº 2', 'Your lie 🤥': 'Ton mensonge 🤥', "It's about you!": "C'est à propos de toi !",
    'Keep a straight face 😐': 'Garde ton sérieux 😐', 'Category round!': 'Manche catégorie !', 'Category round': 'Manche catégorie',
    "You're in last place 😅": 'Tu es en dernière place 😅', 'So YOU pick the next category:': 'Alors c\'est TOI qui choisis la catégorie :',
    'Nice! ✓': 'Bravo ! ✓', 'Nope ✗': 'Raté ✗', 'No answer ⏱': 'Pas de réponse ⏱', 'You found it! ✓': 'Trouvé ! ✓', 'Fooled ✗': 'Berné ✗', 'All alone ✗': 'Tout seul ✗',
    'Dead heat!': 'Égalité parfaite !', 'Ouch. 💀': 'Aïe. 💀', 'You won the matchup! 🏆': 'Tu as gagné le duel ! 🏆',
    'With the crowd! +100': 'Avec la foule ! +100', 'Against the grain ✗': 'À contre-courant ✗', 'No vote': 'Pas de vote', 'No guess': 'Pas de réponse',
    'Spotted it! +100': 'Repéré ! +100',
    'Place a side bet while everyone votes:': 'Fais un pari pendant que les autres votent :',
    "🤞 I'll win · +100 / −50": '🤞 Je vais gagner · +100 / −50', '🔥 Landslide (75%+) · +250 / −100': '🔥 Raz-de-marée (75 %+) · +250 / −100', 'Too early!': 'Trop tôt !', 'TAP!': 'TAPE !', 'TAP! TAP! TAP!': 'TAPE ! TAPE ! TAPE !', 'WAIT…': 'ATTENDS…',
    'GO!': 'GO !', 'HOLD TO ROAST': 'MAINTIENS POUR GRILLER', 'Let go at 3.0 s': 'Lâche à 3,0 s', 'Roasted': 'Grillé', 'Tapped': 'Tapé',
    'How many fireflies?': 'Combien de lucioles ?', 'Count the fireflies!': 'Compte les lucioles !', 'Get ready…': 'Prépare-toi…',
    'What do we play next?': 'On joue à quoi ensuite ?', 'Next up:': 'Prochain jeu :',
    '🎲 Double Down? ×2 if right · −300 if wrong (once per game)': '🎲 Quitte ou double ? ×2 si juste · −300 si faux (une fois par partie)',
    '🎲 Double Down? ×2 if you finish in the top half · −200 if not (once per game)': '🎲 Quitte ou double ? ×2 si tu finis dans la première moitié · −200 sinon (une fois par partie)',
    '🔄 Skip this question': '🔄 Passer cette question', '⏩ Hurry them up': '⏩ On accélère', '▶ Next': '▶ Suivant',
    'Voted to skip': 'Vote pour passer', 'Voted to hurry': 'Vote pour accélérer',
    // TV
    'PRESS START': 'APPUIE SUR START', 'press OK on the remote (or click) · turns on music': 'appuie sur OK sur la télécommande (ou clique) · lance la musique',
    'Scan to join · room code': 'Scanne pour jouer · code', 'Scan or go to': 'Scanne ou va sur', 'Nobody here yet': "Personne pour l'instant",
    'Choose a game': 'Choisis un jeu', 'Play again?': 'On rejoue ?', 'Rounds': 'Manches', 'Timers': 'Minuteurs', 'Default': 'Par défaut',
    'Fast': 'Rapide', 'Normal': 'Normal', 'Relaxed': 'Détendu', 'Extra slow': 'Très lent', '🌶 18+ content': '🌶 Contenu 18+',
    '👥 Teams': '👥 Équipes', '👁 Colour-blind colours': '👁 Couleurs daltoniens', '🕊 Calm': '🕊 Calme', '🗣 Narrator voice': '🗣 Voix du narrateur',
    '⚙ House rules & content': '⚙ Règles maison et contenu', '🏆 Hall of fame': '🏆 Temple de la renommée', 'Skip ⏭': 'Passer ⏭', 'End': 'Fin',
    '🏆 Final scores': '🏆 Scores finaux', '🏆 Grand champion of the night': '🏆 Grand champion de la soirée',
    'Press End to go back to the menu.': 'Appuie sur Fin pour revenir au menu.', 'Check your phone 🤫': 'Regarde ton téléphone 🤫',
    'Check your phones!': 'Regardez vos téléphones !', 'Everyone else, play your worst card!': 'Les autres, jouez votre pire carte !',
    'Vote for the best doodle!': 'Votez pour le meilleur dessin !', 'Porch Confessions': 'Confessions sur la galerie',
    'Campfire Quips': 'Répliques au coin du feu', 'Fish Tales': 'Histoires de pêche', 'Lakeside Quiz': 'Quiz au bord du lac',
    'Closest Cast': 'Le lancer le plus proche', 'Campfire Consensus': 'Consensus au coin du feu', 'Cabin Superlatives': 'Les superlatifs du chalet',
    'Odd Duck Out': 'Le vilain petit canard', 'Message in a Bottle': 'Bouteille à la mer', 'Cottage Olympics': 'Olympiades du chalet',
    'Rainy Day Cards': 'Cartes de jour de pluie', 'Loon Call': 'Le chant du huard', 'Lantern Lake': 'Le lac aux lanternes',
    'Storm Watch': 'Alerte tempête', 'Cottage Crush': 'Béguin au chalet',
    'Sweat it out while everyone votes…': 'Transpire pendant que tout le monde vote…', 'No votes. Cowards.': 'Aucun vote. Bande de peureux.',
    'SHUTOUT!': 'BLANCHISSAGE !', 'BULLSEYE!': 'EN PLEIN DANS LE MILLE !', 'Game night': 'Soirée de jeux', 'Remove bots': 'Retirer les robots',
    // rules + blurbs
    'You get 2 prompts — a rival gets each one too': 'Tu reçois 2 invites — un rival a chacune aussi',
    "Everyone else votes: who's funnier?": 'Les autres votent : qui est le plus drôle ?', 'Win every vote = SHUTOUT bonus (4+ players)': 'Tous les votes = bonus BLANCHISSAGE (4 joueurs et +)',
    'Write a believable fake answer': 'Écris une fausse réponse crédible', 'Find the TRUE answer among the lies': 'Trouve la VRAIE réponse parmi les mensonges',
    'Points for every friend you fool': 'Des points pour chaque ami berné', 'Pick the right answer — fast!': 'Choisis la bonne réponse — vite !',
    'Answer streaks add bonus points 🔥': 'Les séries rapportent des bonus 🔥', 'Last place picks the next category': 'Le dernier choisit la prochaine catégorie',
    'Guess the number': 'Devine le nombre', 'Closest gets the most points': 'Le plus proche gagne le plus', 'Exact hit = BULLSEYE bonus': 'Pile dessus = bonus',
    'Type what everyone ELSE will say': 'Écris ce que les AUTRES vont dire', 'Match the crowd to score': 'Fais comme la foule pour marquer',
    'Unique answers get nothing': 'Les réponses uniques ne rapportent rien', 'Vote which friend fits the prompt': "Vote pour l'ami qui correspond",
    'Vote with the majority to score': 'Vote avec la majorité pour marquer', 'No hard feelings… probably': 'Sans rancune… probablement',
    'Everyone gets a secret word — except one': 'Tout le monde a un mot secret — sauf un', 'Give a one-word clue': 'Donne un indice en un mot',
    'Vote out the imposter!': "Démasquez l'imposteur !", 'Your phone secretly says TRUTH or LIE': 'Ton téléphone te dit en secret VÉRITÉ ou MENSONGE', 'Answer the confession — real or made up': 'Réponds à la confession — vraie ou inventée', 'Call everyone else\'s: points for right calls and for fooling people': 'Devine pour les autres : des points pour chaque bon choix et chaque personne bernée',
    "Spot everyone else's lie": 'Trouve le mensonge des autres', 'Points for each person you fool': 'Des points pour chaque personne bernée',
    'Write a phrase, draw, describe, repeat': 'Écris, dessine, décris, recommence', 'Watch the chains go off the rails': 'Regarde les chaînes dérailler',
    'Vote for the best doodle': 'Vote pour le meilleur dessin', 'A Card Czar reads the prompt': 'Le Tsar des cartes lit la carte',
    'Everyone plays their worst card': 'Tout le monde joue sa pire carte', 'The Czar picks a winner — everyone else ❤ a favourite': 'Le Tsar choisit le gagnant — les autres ❤ leur préférée',
    'Slip notes to your crushes — phones only': 'Glisse des mots doux à tes béguins — sur les téléphones',
    'Reply, then secretly pick a date': 'Réponds, puis choisis secrètement un rendez-vous',
    'It’s a date only if they pick you too': 'C’est un rendez-vous seulement si l’autre te choisit aussi',
    'A singles weekend at the lake: slip notes, reply, pick a date. It’s a date only if they pick you too.': 'Un week-end de célibataires au lac : mots doux, réponses, rendez-vous. C’est un rendez-vous seulement si l’autre te choisit aussi.',
    'Every round, everyone secretly picks a spell and a target': 'À chaque manche, chacun choisit en secret un sort et une cible',
    'All spells go off together — shields first, then mirrors, bolts, heals': 'Tous les sorts partent ensemble — boucliers, miroirs, éclairs, soins',
    'Knocked out? Haunt or bless the living as a ghost': 'K.-O. ? Hante ou bénis les vivants en fantôme',
    'A spell duel around the campfire: everyone casts at once — bolts, shields, mirrors, meteors. Knocked out? Haunt them as a ghost.': 'Un duel de sorts autour du feu de camp : tout le monde lance en même temps. K.-O. ? Hante-les en fantôme.',
    'Secret roles: most of you are Cottagers — a few are Raccoons': 'Rôles secrets : la plupart sont des Chalétains — quelques-uns sont des Ratons',
    'The leader picks a crew; everyone votes; the crew secretly helps or sabotages': "Le chef choisit une équipe ; tout le monde vote ; l'équipe aide ou sabote en secret",
    'Three chores done: Cottagers win. Three ruined: Raccoons win': 'Trois corvées faites : les Chalétains gagnent. Trois ratées : les Ratons gagnent',
    'A storm is coming and some guests are raccoons in disguise. Pick crews, vote, sabotage — 10–15 min strategy.': 'Une tempête approche et certains invités sont des ratons déguisés. Équipes, votes, sabotage — stratégie de 10 à 15 min.',
    'Check your secret role': 'Regarde ton rôle secret', 'Send this crew?': 'Envoyer cette équipe ?', 'The crew is at work…': "L'équipe est au travail…", 'Who was a raccoon?': 'Qui était un raton ?',
    'Tilt your phone to glide (or drag on the circle)': 'Penche ton téléphone pour glisser (ou glisse le doigt dans le cercle)',
    'Catch fireflies, hog the moonbeam': 'Attrape les lucioles, accapare le reflet de lune', 'Then steer one raft together': 'Puis dirigez un seul radeau ensemble',
    'Tilt your phone to glide a lantern-boat at dusk: catch fireflies, hog the moonbeam, steer one raft together.': 'Penche ton téléphone pour guider un bateau-lanterne au crépuscule : lucioles, reflet de lune, et un radeau à diriger ensemble.',
    'Firefly Catch': 'Chasse aux lucioles', 'Moonbeam': 'Reflet de lune', 'Raft Run': 'Course de radeau',
    'Glide into the fireflies — gold ones are worth triple!': 'Fonce dans les lucioles — les dorées valent le triple !',
    'Stay in the moon’s reflection. Bump the others out!': 'Reste dans le reflet de la lune. Pousse les autres dehors !',
    'One raft, everyone steers. Tilt together to catch the lanterns!': 'Un radeau, tout le monde dirige. Penchez ensemble pour attraper les lanternes !',
    'Drag on the circle to steer.': 'Glisse le doigt dans le cercle pour diriger.', 'Tilt your phone to glide. Hold it flat to stop.': "Penche ton téléphone pour glisser. Tiens-le à plat pour t'arrêter.",
    "Listen to the loon's call": "Écoute l'appel du huard", 'Tap the same rhythm back on your phone': 'Tape le même rythme sur ton téléphone',
    'Nail it together for IN SYNC bonuses': 'Réussissez ensemble pour les bonus EN RYTHME',
    'A rhythm game for the whole room: listen to the loon, then echo the call on your phone — together.': "Un jeu de rythme pour tout le monde : écoute le huard, puis répète son appel sur ton téléphone — ensemble.",
    'Nailed it!': 'Parfait !', 'Close enough': 'Presque', 'Off the beat': 'À côté du rythme', 'IN SYNC!': 'EN RYTHME !',
    'Tune-up': 'Accordage', 'Your Call': 'Ton appel', 'Dawn Chorus': "Chœur de l'aube", 'Paddle Groove': 'Groove de pagaie', 'Moonlight Remix': 'Remix au clair de lune',
    'Tap along with the clicks': 'Tape en même temps que les clics', 'LISTEN…': 'ÉCOUTE…', 'ECHO!': 'RÉPÈTE !',
    'The Deep End': 'Le grand plongeon',
    'Name something in the category, but not the obvious thing. Rare answers dive deep; the one everyone says barely gets you wet.': 'Nomme quelque chose de la catégorie, mais pas l’évidence. Les réponses rares plongent profond ; celle que tout le monde dit te mouille à peine.',
    'Name something in the category: not the obvious thing': 'Nomme quelque chose de la catégorie : pas l’évidence',
    'The rarer your answer, the deeper you dive': 'Plus ta réponse est rare, plus tu plonges profond',
    'Off the chart? The judge 🤖 or the room decides if it counts': 'Pas sur la carte ? Le juge 🤖 ou la salle décide si ça compte',
    'Quick real-time challenges on your phone': 'Des défis éclair en temps réel sur ton téléphone',
    'Tap, react, count, roast — rules shown each time': 'Tape, réagis, compte, grille — règles affichées à chaque fois',
    'Turn on Teams for Red vs Blue!': 'Active les équipes pour Rouges contre Bleus !',
    'Fill in the blank. Whoever the Card Czar picks wins the round.': 'Complète la phrase. Celui que le Tsar choisit gagne la manche.',
    "Bluffing trivia — invent a fake answer, then spot the real one hidden among everyone's lies.": 'Quiz de bluff — invente une fausse réponse, puis trouve la vraie parmi les mensonges.',
    'Fast trivia in category rounds — last place picks the next category.': 'Quiz éclair par catégories — le dernier choisit la suivante.',
    'Fourteen quick real-time phone challenges: tap, react, count, roast, swat, paddle, stack, aim. Best with Teams on!': 'Quatorze défis éclair sur le téléphone : tape, réagis, compte, grille, écrase, pagaie, empile, vise. Meilleur en équipes !',
    'Head-to-head comedy: two players, one prompt, everyone else votes.': 'Duel comique : deux joueurs, une invite, les autres votent.',
    'Guess the number. Nearest wins — exact hits earn a bonus.': 'Devine le nombre. Le plus proche gagne — pile dessus, bonus.',
    'Vote which friend fits the prompt. Score by agreeing with the crowd.': "Vote pour l'ami qui correspond. Marque en suivant la foule.",
    'Write, draw, describe, repeat. Watch your phrase get hilariously mangled.': 'Écris, dessine, décris, recommence. Regarde ta phrase se faire massacrer.',
    'Write two facts and one fib about yourself. Can your friends spot it?': 'Deux vérités et un mensonge sur toi. Tes amis vont-ils trouver ?',
    'Then the room votes which answers count as the herd': 'Puis la salle vote pour les réponses qui comptent comme le troupeau',
    'Match anyone to score — the bigger the herd, the more you get': 'Tombe d\'accord avec quelqu\'un pour marquer — plus le troupeau est grand, plus tu gagnes',
    'Three chores done: Cottagers win — unless the Raccoons unmask the Lookout': 'Trois corvées faites : les Chalets gagnent — sauf si les Ratons démasquent la Vigie',
    'Four scenes: fireflies, moonbeam, tag, lily pad, ducklings…': 'Quatre scènes : lucioles, reflet de lune, chat, nénuphar, canetons…',
    'One of them: everyone steers the same raft': 'Dans l\'une d\'elles : tout le monde dirige le même radeau',
    'Fourteen minis — the rules show before each one': 'Quatorze mini-jeux — les règles s\'affichent avant chacun',
    'Tilt your phone to glide a lantern-boat at dusk: fireflies, moonbeams, tag, a shrinking lily pad, ducklings — and one raft steered together.': 'Penche ton téléphone pour guider un bateau-lanterne au crépuscule : lucioles, reflets de lune, chat, nénuphar qui rétrécit, canetons — et un radeau à diriger ensemble.',
    'A new confession every round — your phone secretly tells you to tell the truth or lie. Who\'s making it up?': 'Une nouvelle confession à chaque manche — ton téléphone te dit en secret de dire vrai ou de mentir. Qui invente ?',
    'Answer what you think everyone else will. Matching the herd pays.': 'Réponds comme les autres. Suivre le troupeau, ça paie.',
    'Everyone knows the secret word — except the imposter. Give clues, find the faker.': "Tout le monde connaît le mot secret — sauf l'imposteur. Indices et démasquage.",
  };

  /** Russian UI strings (same keys as FR: the English text on screen). Short, imperative hints. */
  const RU = {
    // join + lobby (phone)
    'Join a room': 'Войти в игру', 'Room code': 'Код комнаты', 'Nickname': 'Ник', 'Your name': 'Твоё имя',
    'Your profile picture': 'Твой аватар', '🧑 Make your character': '🧑 Собери персонажа', '🐾 Pick an animal': '🐾 Выбери зверя',
    'Join': 'Войти', 'Leave': 'Выйти', "You're in!": 'Ты в игре!', '🧑 Edit my character': '🧑 Изменить персонажа',
    'Save my character': 'Сохранить персонажа', 'Watch the TV — the host is picking a game.': 'Смотри на ТВ — ведущий выбирает игру.',
    'Watch the TV for the next game.': 'Смотри на ТВ: скоро следующая игра.', 'Game over': 'Игра окончена', 'Room closed': 'Комната закрыта',
    'The host ended the room.': 'Ведущий закрыл комнату.', 'You were removed from the room': 'Тебя убрали из комнаты',
    'Join again': 'Войти снова', 'Join another': 'Войти в другую',
    'Lost connection to the server — reconnecting…': 'Связь с сервером потеряна — переподключаемся…', 'Connecting…': 'Подключение…',
    // generic in-game (phone)
    'Eyes on the TV 📺': 'Смотри на ТВ 📺', 'Waiting for the other players…': 'Ждём остальных игроков…',
    'Waiting for the slowpokes… send some taunts below 👇': 'Ждём копуш… подкалывай их ниже 👇',
    'Send it': 'Отправить', 'Submit': 'Отправить', 'Done': 'Готово', 'Lock it in': 'Зафиксировать', 'Locked in': 'Зафиксировано',
    'Vote cast': 'Голос учтён', 'Vote in': 'Голос учтён', 'Ready': 'Готов', 'Clue sent': 'Подсказка отправлена',
    'Lie submitted': 'Выдумка отправлена', 'Passed it on': 'Передано', 'Card played': 'Карта сыграна', 'Card played ✓': 'Карта сыграна ✓',
    'Favourite locked in ❤': 'Фаворит выбран ❤', 'Tap your favourite: its author gets bonus points.': 'Выбери фаворита: его автору — бонус.',
    'Everyone else: ❤ your favourite on your phone!': 'Все остальные: ❤ фаворита на телефоне!', '❤ Room favourite': '❤ Фаворит комнаты',
    'Guess locked': 'Ответ зафиксирован', 'Guess locked in ✓': 'Ответ зафиксирован ✓', 'Answer + bet locked': 'Ответ и ставка готовы',
    'Your answer…': 'Твой ответ…', 'Your funniest answer…': 'Твой самый смешной ответ…', 'Your convincing lie…': 'Твоя правдоподобная ложь…',
    'Describe it…': 'Опиши…', 'One-word clue': 'Подсказка одним словом', 'Which is funnier?': 'Что смешнее?',
    'Which one is the truth?': 'Где правда?', 'Pick a card:': 'Выбери карту:', 'Pick the winner:': 'Выбери победителя:',
    "You're the Card Czar": 'Ты — Карточный царь', 'Sit tight — everyone else is picking a card.': 'Подожди — остальные выбирают карту.',
    'Round winner': 'Победитель раунда', 'Make up a fake answer to fool everyone:': 'Придумай ложный ответ, чтобы обмануть всех:',
    "That\\'s the real answer! Write a convincing fake instead.": 'Это правда! Напиши правдоподобную выдумку.',
    "That's the real answer! Write a convincing fake instead.": 'Это правда! Напиши правдоподобную выдумку.',
    'Say what you think most people will say.': 'Напиши, что, по-твоему, скажут большинство.', 'How many others will say the same?': 'Сколько ещё скажут то же?',
    'Write something to draw': 'Напиши, что рисовать', 'What is this?': 'Что это?', 'Draw:': 'Нарисуй:',
    'Best doodle?': 'Лучший рисунок?', 'Favourite step? ❤': 'Любимый шаг? ❤', 'Favourite picked ❤': 'Фаворит выбран ❤',
    'The chains are being revealed…': 'Показываем цепочки…', 'Everyone else is picking a favourite step…': 'Остальные выбирают любимый шаг…',
    'Nothing to vote on': 'Не за что голосовать', "Who's the imposter?": 'Кто самозванец?', 'You are the IMPOSTER': 'Ты — САМОЗВАНЕЦ',
    'Secret word:': 'Секретное слово:', 'You were caught! Guess the word to steal points:': 'Тебя раскрыли! Угадай слово и забери очки:',
    'Blend in! Give a clue that fits the category.': 'Слейся с толпой! Дай подсказку по категории.',
    'Give a one-word clue — not too obvious, the imposter is listening!': 'Подсказка одним словом — не слишком явно, самозванец слушает!',
    'True thing #1': 'Правда №1', 'True thing #2': 'Правда №2', 'Your lie 🤥': 'Твоя ложь 🤥', "It's about you!": 'Это про тебя!',
    'Keep a straight face 😐': 'Сохраняй серьёзное лицо 😐', 'Category round!': 'Раунд категорий!', 'Category round': 'Раунд категорий',
    "You're in last place 😅": 'Ты на последнем месте 😅', 'So YOU pick the next category:': 'Значит, ТЫ выбираешь следующую категорию:',
    'Nice! ✓': 'Верно! ✓', 'Nope ✗': 'Мимо ✗', 'No answer ⏱': 'Нет ответа ⏱', 'You found it! ✓': 'Ты нашёл правду! ✓', 'Fooled ✗': 'Обманули ✗', 'All alone ✗': 'Ты один такой ✗',
    'Dead heat!': 'Ничья!', 'Ouch. 💀': 'Ой. 💀', 'You won the matchup! 🏆': 'Ты выиграл дуэль! 🏆',
    'With the crowd! +100': 'С большинством! +100', 'Against the grain ✗': 'Против течения ✗', 'No vote': 'Нет голоса', 'No guess': 'Нет ответа',
    'Spotted it! +100': 'Раскусил! +100',
    'Place a side bet while everyone votes:': 'Сделай ставку, пока все голосуют:',
    "🤞 I'll win · +100 / −50": '🤞 Я выиграю · +100 / −50', '🔥 Landslide (75%+) · +250 / −100': '🔥 Разгром (75 %+) · +250 / −100',
    'Too early!': 'Слишком рано!', 'TAP!': 'ЖМИ!', 'TAP! TAP! TAP!': 'ЖМИ! ЖМИ! ЖМИ!', 'WAIT…': 'ЖДИ…',
    'GO!': 'ЖМИ!', 'HOLD TO ROAST': 'ДЕРЖИ, ЧТОБЫ ПОДЖАРИТЬ', 'Let go at 3.0 s': 'Отпусти на 3,0 с', 'Roasted': 'Поджарено', 'Tapped': 'Нажато',
    'How many fireflies?': 'Сколько светлячков?', 'Count the fireflies!': 'Сосчитай светлячков!', 'Get ready…': 'Приготовься…',
    'What do we play next?': 'Во что играем дальше?', 'Next up:': 'Дальше:',
    '🎲 Double Down? ×2 if right · −300 if wrong (once per game)': '🎲 Удвоить? ×2 за верный · −300 за неверный (раз за игру)',
    '🎲 Double Down? ×2 if you finish in the top half · −200 if not (once per game)': '🎲 Удвоить? ×2, если войдёшь в половину лучших · −200 иначе (раз за игру)',
    '🔄 Skip this question': '🔄 Пропустить вопрос', '⏩ Hurry them up': '⏩ Поторопить', '▶ Next': '▶ Дальше',
    'Voted to skip': 'За пропуск', 'Voted to hurry': 'За ускорение',
    // TV
    'PRESS START': 'НАЖМИ START', 'press OK on the remote (or click) · turns on music': 'нажми OK на пульте (или клик) · включит музыку',
    'Scan to join · room code': 'Сканируй · код комнаты', 'Scan or go to': 'Сканируй или открой', 'Nobody here yet': 'Пока никого',
    'Choose a game': 'Выбери игру', 'Play again?': 'Ещё раз?', 'Rounds': 'Раунды', 'Timers': 'Таймеры', 'Default': 'По умолчанию',
    'Language': 'Язык', 'Questions in English': 'Вопросы на английском',
    '⚙ Settings': '⚙ Настройки', 'Game': 'Игра', 'Sound & screen': 'Звук и экран', 'Narrator & language': 'Ведущий и язык',
    'This cottage': 'Этот домик', 'Music': 'Музыка', 'Sounds': 'Звуки', 'Fullscreen': 'Во весь экран',
    'Read things aloud': 'Читать вслух', 'Voice': 'Голос', 'Teams (red vs blue)': 'Команды (красные против синих)',
    '18+ prompts': 'Задания 18+', 'Calm (no shakes or flashes)': 'Спокойствие (без тряски и вспышек)',
    'House rules': 'Правила дома', 'Fresh room (everyone rejoins)': 'Новая комната (всем зайти заново)',
    'Stats': 'Статистика', 'Tonight': 'Сегодня', 'Hall of fame': 'Зал славы',
    'Best moments & hall of fame': 'Лучшие моменты и зал славы',
    'The best moments and scores of this room': 'Лучшие моменты и очки этой комнаты',
    'All-time champions, records and ratings': 'Чемпионы, рекорды и оценки за всё время',
    'Kinds of game': 'Типы игр', 'All': 'Все', 'Laugh': 'Смех', 'Think': 'Думать', 'Move': 'Двигаться', 'Scheme': 'Хитрить',
    'Comedy': 'Комедия', 'Bluffing': 'Блеф', 'Trivia': 'Викторина', 'Guessing': 'Угадайка', 'Mind-reading': 'Чтение мыслей',
    'Party vote': 'Голосование', 'Romance': 'Романтика', 'Deduction': 'Дедукция', 'Hidden roles': 'Скрытые роли',
    'Drawing': 'Рисование', 'Action': 'Экшн', 'Tilt': 'Наклон', 'Rhythm': 'Ритм', 'Words': 'Слова',
    'Comedy · Write': 'Комедия · Пиши', 'Pick a game — or add a few to the lineup to play them back to back.': 'Выбери игру — или добавь несколько в список и играй подряд.',
    'Add to lineup': 'В список', 'Lineup': 'Список', 'Pick games with ＋ Add to lineup': 'Добавляй игры кнопкой «В список»',
    'Surprise us': 'Удиви нас', 'Scores': 'Очки', 'Clear': 'Очистить', 'Play': 'Играть',
    'Scan the code with your phone to join.': 'Сканируй код телефоном, чтобы войти.',
    'Players': 'Игроки', 'Edit': 'Изменить',
    'Needs 3+ players': 'Нужно 3+ игроков', 'Real-time: no answer timer': 'Реальное время: без таймера',
    'Narrator': 'Ведущий',
    'Fast': 'Быстро', 'Normal': 'Обычно', 'Relaxed': 'Спокойно', 'Extra slow': 'Очень медленно', '🌶 18+ content': '🌶 Контент 18+',
    '👥 Teams': '👥 Команды', '👁 Colour-blind colours': '👁 Цвета для дальтоников', '🕊 Calm': '🕊 Спокойствие', '🗣 Narrator voice': '🗣 Голос ведущего',
    '⚙ House rules & content': '⚙ Правила и контент', '🏆 Hall of fame': '🏆 Зал славы', 'Skip ⏭': 'Пропустить ⏭', 'End': 'Конец',
    '🏆 Final scores': '🏆 Итоговые очки', '🏆 Grand champion of the night': '🏆 Чемпион вечера',
    'Press End to go back to the menu.': 'Нажми «Конец», чтобы вернуться в меню.', 'Check your phone 🤫': 'Загляни в телефон 🤫',
    'Check your phones!': 'Проверьте телефоны!', 'Everyone else, play your worst card!': 'Все остальные, играйте худшую карту!',
    'Vote for the best doodle!': 'Голосуйте за лучший рисунок!', 'Porch Confessions': 'Признания на крыльце',
    'Campfire Quips': 'Шутки у костра', 'Fish Tales': 'Рыбацкие байки', 'Lakeside Quiz': 'Викторина у озера',
    'Closest Cast': 'Ближе всех', 'Campfire Consensus': 'Хором', 'Cabin Superlatives': 'Хиты хижины',
    'Odd Duck Out': 'Белая ворона', 'Message in a Bottle': 'Послание в бутылке', 'Cottage Olympics': 'Олимпиада в домике',
    'Rainy Day Cards': 'Карты на дождливый день', 'Loon Call': 'Зов гагары', 'Lantern Lake': 'Озеро фонариков',
    'Storm Watch': 'Штормовое предупреждение', 'Cottage Crush': 'Симпатия в домике', 'The Deep End': 'Глубина',
    'Sweat it out while everyone votes…': 'Потей, пока все голосуют…', 'No votes. Cowards.': 'Нет голосов. Трусы.',
    'SHUTOUT!': 'ВСУХУЮ!', 'BULLSEYE!': 'В ЯБЛОЧКО!', 'Game night': 'Вечер игр', 'Remove bots': 'Убрать ботов',
    // rules + blurbs
    'You get 2 prompts — a rival gets each one too': 'Ты получаешь 2 задания — соперник тоже каждое',
    "Everyone else votes: who's funnier?": 'Остальные голосуют: кто смешнее?', 'Win every vote = SHUTOUT bonus (4+ players)': 'Все голоса = бонус «ВСУХУЮ» (от 4 игроков)',
    'Write a believable fake answer': 'Напиши правдоподобный ложный ответ', 'Find the TRUE answer among the lies': 'Найди ПРАВДУ среди выдумок',
    'Points for every friend you fool': 'Очки за каждого обманутого друга', 'Pick the right answer — fast!': 'Выбери верный ответ — быстро!',
    'Answer streaks add bonus points 🔥': 'Серии верных ответов дают бонус 🔥', 'Last place picks the next category': 'Последний выбирает следующую категорию',
    'Guess the number': 'Угадай число', 'Closest gets the most points': 'Ближайший получает больше всех', 'Exact hit = BULLSEYE bonus': 'Точное попадание = бонус «В ЯБЛОЧКО»',
    'Type what everyone ELSE will say': 'Напиши, что скажут ОСТАЛЬНЫЕ', 'Match the crowd to score': 'Совпади с толпой — получишь очки',
    'Unique answers get nothing': 'Уникальные ответы не приносят очков', 'Vote which friend fits the prompt': 'Голосуй, кому подходит задание',
    'Vote with the majority to score': 'Голосуй с большинством, чтобы получить очки', 'No hard feelings… probably': 'Без обид… наверное',
    'Everyone gets a secret word — except one': 'У всех секретное слово — кроме одного', 'Give a one-word clue': 'Дай подсказку одним словом',
    'Vote out the imposter!': 'Вычисли самозванца!', 'Your phone secretly says TRUTH or LIE': 'Телефон тайно шепчет: ПРАВДА или ЛОЖЬ', 'Answer the confession — real or made up': 'Ответь на признание — правда или выдумка', 'Call everyone else\'s: points for right calls and for fooling people': 'Угадывай чужие: очки за верный выбор и за обманутых',
    "Spot everyone else's lie": 'Найди чужую ложь', 'Points for each person you fool': 'Очки за каждого обманутого',
    'Write a phrase, draw, describe, repeat': 'Напиши фразу, нарисуй, опиши, повтори', 'Watch the chains go off the rails': 'Смотри, как цепочки сходят с рельсов',
    'Vote for the best doodle': 'Голосуй за лучший рисунок', 'A Card Czar reads the prompt': 'Карточный царь читает задание',
    'Everyone plays their worst card': 'Все играют худшую карту', 'The Czar picks a winner — everyone else ❤ a favourite': 'Царь выбирает победителя — остальные ❤ фаворита',
    'Slip notes to your crushes — phones only': 'Передавай записки симпатиям — только с телефона',
    'Reply, then secretly pick a date': 'Ответь, потом тайно выбери пару',
    'It’s a date only if they pick you too': 'Свидание только если тебя тоже выбрали',
    'A singles weekend at the lake: slip notes, reply, pick a date. It’s a date only if they pick you too.': 'Выходные для одиночек у озера: записки, ответы, тайный выбор. Свидание только если тебя тоже выбрали.',
    'Every round, everyone secretly picks a spell and a target': 'Каждый раунд все тайно выбирают заклинание и цель',
    'All spells go off together — shields first, then mirrors, bolts, heals': 'Все заклинания срабатывают сразу — щиты, затем зеркала, молнии, лечение',
    'Knocked out? Haunt or bless the living as a ghost': 'Выбили? Призраком пугай или благословляй живых',
    'A spell duel around the campfire: everyone casts at once — bolts, shields, mirrors, meteors. Knocked out? Haunt them as a ghost.': 'Дуэль заклинаний у костра: все колдуют разом — молнии, щиты, зеркала, метеоры. Выбили? Стань призраком.',
    'Secret roles: most of you are Cottagers — a few are Raccoons': 'Тайные роли: большинство — Дачники, некоторые — Еноты',
    'The leader picks a crew; everyone votes; the crew secretly helps or sabotages': 'Лидер собирает бригаду; все голосуют; бригада тайно помогает или вредит',
    'Three chores done: Cottagers win. Three ruined: Raccoons win': 'Три дела сделаны — победа Дачников. Три провалены — победа Енотов',
    'A storm is coming and some guests are raccoons in disguise. Pick crews, vote, sabotage — 10–15 min strategy.': 'Приближается шторм, а часть гостей — переодетые еноты. Бригады, голосования, саботаж — стратегия на 10–15 мин.',
    'Check your secret role': 'Посмотри свою тайную роль', 'Send this crew?': 'Отправить эту бригаду?', 'The crew is at work…': 'Бригада работает…', 'Who was a raccoon?': 'Кто был енотом?',
    'Tilt your phone to glide (or drag on the circle)': 'Наклоняй телефон, чтобы скользить (или тяни в круге)',
    'Catch fireflies, hog the moonbeam': 'Лови светлячков, займи лунную дорожку', 'Then steer one raft together': 'Потом вместе управляй одним плотом',
    'Tilt your phone to glide a lantern-boat at dusk: catch fireflies, hog the moonbeam, steer one raft together.': 'Наклоняй телефон и веди лодку с фонариком в сумерках: лови светлячков, займи лунную дорожку, вместе правь плотом.',
    'Firefly Catch': 'Ловля светлячков', 'Moonbeam': 'Лунная дорожка', 'Raft Run': 'Заплыв на плоту',
    'Glide into the fireflies — gold ones are worth triple!': 'Влетай в светлячков — золотые дают втройне!',
    'Stay in the moon’s reflection. Bump the others out!': 'Держись в лунной дорожке. Выталкивай остальных!',
    'One raft, everyone steers. Tilt together to catch the lanterns!': 'Один плот, все правят. Наклоняйтесь вместе и ловите фонарики!',
    'Drag on the circle to steer.': 'Тяни в круге, чтобы править.', 'Tilt your phone to glide. Hold it flat to stop.': 'Наклоняй телефон, чтобы скользить. Держи ровно — стоп.',
    "Listen to the loon's call": 'Слушай зов гагары', 'Tap the same rhythm back on your phone': 'Повтори ритм на телефоне',
    'Nail it together for IN SYNC bonuses': 'Сыграйте вместе для бонуса «В ТАКТ»',
    'A rhythm game for the whole room: listen to the loon, then echo the call on your phone — together.': 'Ритм-игра для всех: послушай гагару и повтори зов на телефоне — вместе.',
    'Nailed it!': 'В точку!', 'Close enough': 'Почти', 'Off the beat': 'Мимо ритма', 'IN SYNC!': 'В ТАКТ!',
    'Tune-up': 'Настройка', 'Your Call': 'Твой зов', 'Dawn Chorus': 'Рассветный хор', 'Paddle Groove': 'Ритм весла', 'Moonlight Remix': 'Лунный ремикс',
    'Tap along with the clicks': 'Отбивай вместе со щелчками', 'LISTEN…': 'СЛУШАЙ…', 'ECHO!': 'ПОВТОРИ!',
    'Name something in the category, but not the obvious thing. Rare answers dive deep; the one everyone says barely gets you wet.': 'Назови что-то из категории, но не самое очевидное. Редкие ответы ныряют глубоко; то, что говорят все, почти не мочит.',
    'Name something in the category: not the obvious thing': 'Назови что-то из категории: не самое очевидное',
    'The rarer your answer, the deeper you dive': 'Чем реже ответ, тем глубже нырок',
    'Off the chart? The judge 🤖 or the room decides if it counts': 'Не по карте? Судья 🤖 или комната решают, засчитать ли',
    'Quick real-time challenges on your phone': 'Быстрые испытания в реальном времени на телефоне',
    'Tap, react, count, roast — rules shown each time': 'Жми, реагируй, считай, поджаривай — правила каждый раз',
    'Turn on Teams for Red vs Blue!': 'Включи команды: Красные против Синих!',
    'Fill in the blank. Whoever the Card Czar picks wins the round.': 'Заполни пропуск. Кого выберет Карточный царь — тот и выиграл раунд.',
    "Bluffing trivia — invent a fake answer, then spot the real one hidden among everyone's lies.": 'Блеф-викторина — придумай ложь, потом найди правду среди чужих выдумок.',
    'Fast trivia in category rounds — last place picks the next category.': 'Быстрая викторина по категориям — последний выбирает следующую.',
    'Fourteen quick real-time phone challenges: tap, react, count, roast, swat, paddle, stack, aim. Best with Teams on!': 'Четырнадцать быстрых испытаний на телефоне: жми, реагируй, считай, поджаривай, отбивай, греби, ставь, целься. Лучше с командами!',
    'Head-to-head comedy: two players, one prompt, everyone else votes.': 'Дуэль юмора: два игрока, одно задание, остальные голосуют.',
    'Guess the number. Nearest wins — exact hits earn a bonus.': 'Угадай число. Ближайший побеждает — точное попадание даёт бонус.',
    'Vote which friend fits the prompt. Score by agreeing with the crowd.': 'Голосуй, кому подходит задание. Очки за согласие с толпой.',
    'Write, draw, describe, repeat. Watch your phrase get hilariously mangled.': 'Пиши, рисуй, описывай, повторяй. Смотри, как фраза смешно ломается.',
    'Write two facts and one fib about yourself. Can your friends spot it?': 'Две правды и одна выдумка о себе. Друзья найдут ложь?',
    'Then the room votes which answers count as the herd': 'Потом комната решает, какие ответы считаются «стадом»',
    'Match anyone to score — the bigger the herd, the more you get': 'Совпади с кем-нибудь — чем больше стадо, тем больше очков',
    'Three chores done: Cottagers win — unless the Raccoons unmask the Lookout': 'Три дела сделаны — победа Дачников, если Еноты не раскроют Дозорного',
    'Four scenes: fireflies, moonbeam, tag, lily pad, ducklings…': 'Четыре сцены: светлячки, лунная дорожка, салки, кувшинка, утята…',
    'One of them: everyone steers the same raft': 'В одной из них все правят общим плотом',
    'Fourteen minis — the rules show before each one': 'Четырнадцать мини-игр — правила перед каждой',
    'Tilt your phone to glide a lantern-boat at dusk: fireflies, moonbeams, tag, a shrinking lily pad, ducklings — and one raft steered together.': 'Наклоняй телефон и веди лодку с фонариком в сумерках: светлячки, лунные дорожки, салки, сжимающаяся кувшинка, утята — и один плот на всех.',
    'A new confession every round — your phone secretly tells you to tell the truth or lie. Who\'s making it up?': 'Новое признание каждый раунд — телефон тайно велит сказать правду или соврать. Кто выдумывает?',
    'Answer what you think everyone else will. Matching the herd pays.': 'Отвечай так, как ответят остальные. Совпадение со стадом приносит очки.',
    'Everyone knows the secret word — except the imposter. Give clues, find the faker.': 'Все знают секретное слово — кроме самозванца. Подсказки, поиск фальшивки.',
  };

  /** @type {[RegExp, string][]} dynamic UI lines */
  const PATTERNS = [
    [/^Round (\d+) of (\d+)$/, 'Manche $1 sur $2'],
    [/^Question (\d+) of (\d+)$/, 'Question $1 sur $2'],
    [/^Step (\d+) of (\d+)$/, 'Étape $1 sur $2'],
    [/^Player (\d+) of (\d+)$/, 'Joueur $1 sur $2'],
    [/^Minigame (\d+) of (\d+)$/, 'Mini-jeu $1 sur $2'],
    [/^Prompt (\d+) of (\d+)$/, 'Invite $1 sur $2'],
    [/^(\d+) \/ (\d+) (answers in|votes in|guesses in|clues in|done|ready|lies in|cards in|bets placed|picked)$/, '$1 / $2 ✓'],
    [/^(\d+)× POINTS$/, 'POINTS ×$1'],
    [/^Needs (\d+)\+ players$/, '$1+ joueurs requis'],
    [/^(\d+)\+ players$/, '$1+ joueurs'],
    [/^(\d+)\/(\d+) joined$/, '$1/$2 joueurs'],
    [/^(\d+) games$/, '$1 jeux'],
    [/^Matched (\d+) others?!$/, '$1 réponse(s) identique(s) !'],
    [/^You bet (\d+)\.$/, 'Tu as parié $1.'],
    [/^You finished #(\d+) with$/, 'Tu termines nº $1 avec'],
    [/^(.+) wins with (\d+)!$/, '$1 gagne avec $2 !'],
    [/^Still (writing|drawing|guessing):$/, 'Encore en cours :'],
    [/^Category: (.+)$/, 'Catégorie : $1'],
    [/^The truth: (.+)$/, 'La vérité : $1'],
    [/^The word was: (.+)$/, 'Le mot était : $1'],
    [/^Card Czar: (.*)$/, 'Tsar des cartes : $1'],
    [/^(.+) is picking a winner…$/, '$1 choisit le gagnant…'],
    [/^(.+) is judging…$/, '$1 juge…'],
    [/^(\d+) \/ (\d+) favourites in$/, '$1 / $2 ❤'],
    [/^(.+) is guessing…$/, '$1 devine…'],
    [/^(.+) wins the round!$/, '$1 gagne la manche !'],
  ];
  // The rest of the screens (game renderers, phone, TV chrome). Whole phrases, kept beside their English.
  Object.assign(RU, {
    // TV chrome
    'Now playing': 'Сейчас играет', 'QUESTION SKIPPED!\nFresh one coming up': 'ВОПРОС ПРОПУЩЕН!\nСейчас будет новый',
    'ROUND OVER!\nThe room voted to move on': 'РАУНД ОКОНЧЕН!\nКомната решила идти дальше',
    'SOMETHING WENT WRONG!\nPress Skip — or End if it stays stuck': 'ЧТО-ТО ПОШЛО НЕ ТАК!\nНажми «Пропустить» — или «Конец», если застряло',
    'End this game?': 'Закончить игру?', 'Kick': 'Убрать', 'End game': 'Закончить игру',
    'End this game and go back to the menu?': 'Закончить игру и вернуться в меню?',
    'Close this room and make a new one? Everyone will need to rejoin.': 'Закрыть комнату и создать новую? Всем придётся зайти заново.',
    'New room': 'Новая комната', 'Beep boop. Classic voice.': 'Бип-буп. Классический голос.',
    'Hi! I will be your host tonight.': 'Привет! Сегодня я ваш ведущий.', 'This game': 'Эта игра',
    'Timer for this game': 'Таймер для этой игры', 'Settings': 'Настройки',
    'Connected through the internet (slower) — same Wi-Fi?': 'Связь через интернет (медленнее) — вы в одной сети?',
    'Connected through the internet (slower)': 'Связь через интернет (медленнее)',
    'Left out of votes and notes about people': 'Не участвует в голосованиях и записках о людях',
    'QR code to join': 'QR-код для входа', 'No screen shakes, wipes, confetti or lightning flashes': 'Без тряски, шторок, конфетти и вспышек молний',
    'Started': 'Начато', 'Source:': 'Источник:', 'Press BACK again to leave Cabin Fever': 'Нажми НАЗАД ещё раз, чтобы выйти из Cabin Fever',
    'Rocco the host': 'Рокко, ведущий', 'Natural — US female': 'Естественный — США, женский', 'Natural — US male': 'Естественный — США, мужской',
    'Natural — UK female': 'Естественный — Британия, женский', 'Natural — UK male': 'Естественный — Британия, мужской',
    'Classic robot': 'Классический робот', 'Ann wins the round!': 'Энн выигрывает раунд!',
    'No Russian voice on this server': 'На этом сервере нет русского голоса',
    'Байя — женский': 'Байя — женский', 'Айдар — мужской': 'Айдар — мужской', 'Ксения — женский': 'Ксения — женский',
    'Евгений — мужской': 'Евгений — мужской',
    'The lineup is over': 'Список игр пройден', 'Skipped: not enough players': 'Пропущено: мало игроков',
    '🏆 The lineup is over': '🏆 Список игр пройден', 'Nobody scored — no champion tonight.': 'Никто не набрал очков — сегодня без чемпиона.',
    '▶ NEXT GAME': '▶ СЛЕДУЮЩАЯ ИГРА', 'pts': 'очк.',
    // phone
    'Customise': 'Настроить', 'Send': 'Отправить', 'Joining…': 'Входим…',
    'The TV did not respond. Check the room code and try again.': 'ТВ не ответил. Проверь код комнаты и попробуй снова.',
    'Join ▶': 'Войти ▶', 'Leave this room? Your score in this game is lost.': 'Выйти из комнаты? Очки в этой игре пропадут.',
    'Connected to the TV': 'Связь с ТВ есть', 'Reconnecting…': 'Переподключаемся…', 'Getting your seat back…': 'Возвращаем твоё место…',
    'No room with that code': 'Нет комнаты с таким кодом', 'A game': 'Игра', 'Could not join.': 'Не удалось войти.',
    'Connection lost. Try joining again when the TV reconnects.': 'Связь потеряна. Попробуй войти снова, когда ТВ подключится.',
    'Connection lost — getting back in line when it reconnects…': 'Связь потеряна — вернёмся в очередь после переподключения…',
    'Sending…': 'Отправляем…', 'TV disconnected — waiting for it to come back…': 'ТВ отключился — ждём его возвращения…',
    'Get a friend to scan the QR code on the TV.': 'Пусть друг отсканирует QR-код на ТВ.',
    'The host is picking a game on the TV.': 'Ведущий выбирает игру на ТВ.',
    'Never the answer in votes about people, no notes or date picks': 'Никогда не стану ответом в голосованиях о людях, без записок и выбора пары',
    'TV is offline — waiting for it…': 'ТВ не в сети — ждём его…', 'Waiting for more players to join…': 'Ждём остальных игроков…',
    'Waiting for the host to pick a game…': 'Ждём, пока ведущий выберет игру…', 'Next game of the lineup coming up…': 'Скоро следующая игра из списка…',
    'Game over — waiting for the host to pick the next game': 'Игра окончена — ждём выбора следующей', 'Get ready — the game is starting': 'Приготовься — игра начинается',
    'Waiting for the others…': 'Ждём остальных…', 'Voted to end it': 'За окончание раунда',
    'Thanks — noted! 🙏': 'Спасибо — записал! 🙏', 'How was that game?': 'Как тебе игра?',
    '📸 Tonight\'s highlights & hall of fame': '📸 Лучшие моменты и зал славы',
    'Change your look': 'Сменить образ', 'Change my look': 'Сменить образ', '✏️ Change my look': '✏️ Сменить образ',
    '🙈 Leave me out': '🙈 Без меня', '🙈 Left out ✓': '🙈 Без меня ✓',
    'You\'re left out of votes & notes about people. Tap again to join in.': 'Ты вне голосований и записок о людях. Нажми снова, чтобы вернуться.',
    'Switch to': 'Перейти в', 'You\'re on': 'Ты в команде', 'players here': 'игроков здесь',
    '(tied)': '(поровну)', 'boring': 'скучно', 'good': 'хорошо', 'great': 'отлично',
    'Change text size': 'Изменить размер текста', 'Colour-blind friendly colours': 'Цвета для дальтоников', 'Leave the room': 'Выйти из комнаты',
    'Room': 'Комната', 'Your look': 'Твой образ', 'Name': 'Имя', 'Character': 'Персонаж', 'Animal': 'Зверь',
    'Your screen may go to sleep during the game — turn off low-power mode, or tap now and then.': 'Экран может уснуть во время игры — отключи экономию энергии или постукивай по экрану.',
    '🧑 Character': '🧑 Персонаж', '🐾 Animal': '🐾 Зверь', 'Random': 'Случайно', 'Undo': 'Отменить',
    // games: shared
    'Round': 'Раунд', 'Step': 'Шаг', 'Target:': 'Цель:', 'Make': 'Итог',
    // Cottage Olympics
    'Where will it land?': 'Куда он упадёт?', 'Follow it until the fog swallows it…': 'Провожай его взглядом, пока туман не поглотит его…',
    'Swing the arm on your phone': 'Двигай руку на телефоне', 'Somewhere between 1 and 1000…': 'Где-то между 1 и 1000…',
    'Next one! 💪': 'Ещё один! 💪', 'Count the fireflies on the TV!': 'Сосчитай светлячков на ТВ!', 'Nice throwing!': 'Хороший бросок!',
    'Spotted!': 'Замечен!', 'Balanced': 'Удержался', 'Sequence in': 'Повторено', 'Drag to swing the arm': 'Тяни, чтобы двигать руку',
    'Tap where it goes': 'Нажми, где он упадёт', 'Pile done': 'Поленница готова', 'Arm set — lock it in': 'Угол выставлен — фиксируй',
    'Rope marked — lock it in': 'Отметка готова — фиксируй', 'Drag on the dial first': 'Сначала потяни по шкале', 'Tap the pad first': 'Сначала нажми по полю',
    // The Deep End
    'Some of you went off the chart. Does it count?': 'Кто-то ушёл за пределы карты. Это засчитать?',
    'Everybody off the dock. Let’s see who hit the bottom.': 'Все с причала. Посмотрим, кто дошёл до дна.',
    'Change it until time is up:': 'Меняй, пока есть время:', 'The rarer the deeper. Obvious ones barely count.': 'Чем реже, тем глубже. Очевидные почти не считаются.',
    'Your rarest answer…': 'Твой самый редкий ответ…', 'Change answer': 'Изменить ответ', 'Dive in 🤿': 'Ныряй 🤿',
    'Nothing for you to judge': 'Тебе нечего судить', 'The room is deciding what counts…': 'Комната решает, что засчитать…',
    'Belly flop! 💦': 'Плюх! 💦', 'You stayed on the dock': 'Ты остался на причале', 'Dive in next time!': 'В следующий раз ныряй!',
    // Campfire Consensus
    'Herd call in': 'Голос стада отдан', 'The room decides which answers count as the same…': 'Комната решает, какие ответы считать одинаковыми…',
    // Closest Cast
    'Closest! 🎯': 'Ближе всех! 🎯',
    // Porch Confessions
    'Real, or made up? Call it.': 'Правда или выдумка? Решай.', 'Confess…': 'Признайся…', 'Confession in': 'Признание отправлено',
    'Poker face on 😐': 'Держи лицо 😐', 'Your best lie…': 'Твоя лучшая ложь…', 'What really happened…': 'Что было на самом деле…',
    'Confess': 'Признаться', 'Calls in': 'Ответы собраны', 'Your lie': 'Твоя ложь', 'Your truth': 'Твоя правда',
    'Nobody fooled 😅': 'Никого не обманул 😅',
    // Cottage Crush
    'Welcome to the singles weekend. Slip a note to someone special.': 'Добро пожаловать на выходные для одиночек. Передай записку тому, кто нравится.',
    'Time to answer your admirers.': 'Пора ответить поклонникам.', 'Who will you ask out tonight?': 'Кого позовёшь на свидание?',
    'Nobody matched tonight. Ouch.': 'Сегодня никто не совпал. Ой.', 'Your own reply…': 'Твой ответ…', 'Watch the dock 📺': 'Смотри на причал 📺',
    'Your turn next': 'Скоро твой ход', 'Landslide': 'Разгром', 'Both answers in': 'Оба ответа готовы',
    // Loon Call
    'The loons are… still learning.': 'Гагары ещё… учатся.', 'Count-in, then tap your own rhythm for one bar!': 'Отсчёт, потом отбей свой ритм на один такт!',
    'Listen to the call on the TV, then tap it back': 'Послушай зов на ТВ и повтори его', 'Tap on the beat': 'Попадай в долю',
    'A bit late': 'Чуть поздно', 'A bit early': 'Чуть рано', 'Too late': 'Слишком поздно', 'Too early': 'Слишком рано',
    // Storm Watch
    'Crews voted down in a row': 'Бригады подряд провалены', 'The chore': 'Дело', 'The crew heads out.': 'Бригада отправляется.',
    'Voted down!': 'Провалено голосованием!', 'Watch the cards flip…': 'Смотри, как открываются карты…', 'Guess in': 'Ответ получен',
    'Did you find the Lookout?': 'Нашёл Дозорного?', 'Accused': 'Обвинён', 'Your side won! 🎉': 'Твоя сторона победила! 🎉', 'Your side lost': 'Твоя сторона проиграла',
    'A storm is rolling in over the lake. Check your secret role — and trust no one.': 'Над озером собирается шторм. Посмотри свою тайную роль — и никому не верь.',
    'The crew heads out into the wind.': 'Бригада уходит в ветер.', 'Too much arguing. The storm is here.': 'Слишком долго спорили. Шторм пришёл.',
    'Voted down! The storm creeps closer.': 'Провалено! Шторм подкрадывается ближе.',
    'The cottage is ready. But the raccoons are hunting for the Lookout…': 'Домик готов. Но еноты ищут Дозорного…',
    'The raccoons win! Now — who were they?': 'Еноты победили! А кто это был?', 'The masks come off.': 'Маски сброшены.',
    // Message in a Bottle
    'Write a silly phrase for someone else to draw!': 'Напиши смешную фразу, которую будет рисовать другой!',
    'Draw what your phone says!': 'Нарисуй то, что написано на телефоне!', 'Describe the drawing on your phone!': 'Опиши рисунок на телефоне!',
    'Draw something first ✏️': 'Сначала что-нибудь нарисуй ✏️', 'Floated ✓ — draw another?': 'Отправлено ✓ — ещё рисунок?', 'Submit a blank drawing?': 'Отправить пустой рисунок?',
    'Oops — no note': 'Ой — нет записки',
    "Not connected to the TV — tap again when it's back": 'Нет связи с ТВ — нажми снова, когда она вернётся',
    "The TV didn't take that — try again": 'ТВ не принял ответ — попробуй ещё раз',
    "That didn't reach the TV — tap again": 'Не дошло до ТВ — нажми ещё раз',
    "Time's up — waiting for the TV…": 'Время вышло — ждём ТВ…',
    'PHONES CAN\'T JOIN YET\nStill opening the room — give it a minute': 'ТЕЛЕФОНЫ ПОКА НЕ МОГУТ ВОЙТИ\nКомната открывается — подожди минуту',
    'G\'day! I will be your host tonight.': 'Привет! Сегодня я ваш ведущий.',
    'Let\'s see who was honest…': 'Посмотрим, кто был честен…',
    'The crew is back. Let\'s see the cards…': 'Бригада вернулась. Открываем карты…',
    "Australian — this TV's browser has none": 'Австралийский — в браузере этого ТВ его нет',
    '— THE TRUTH!': '— ЭТО ПРАВДА!', 'found by': 'нашёл', 'fooled': 'обманулся',
    // admin + highlights (their own pages)
    '⚙ House rules': '⚙ Правила дома', 'Timers per game': 'Таймеры по играм',
    "Multiplies the TV's timer setting for that game (1× = normal).": 'Умножает настройку таймера для этой игры (1× = обычно).',
    '🌶 18+ share': '🌶 Доля 18+', 'When 18+ is on, how often a prompt comes from the spicy side.': 'Когда 18+ включён — как часто задание берётся из взрослой части.',
    '🚫 Banned words': '🚫 Запрещённые слова', 'Comma-separated. Masked in answers (d★★k) and never drawn in prompts.': 'Через запятую. Маскируются в ответах (д★★к) и не попадают в задания.',
    'Save house rules': 'Сохранить правила', '✏️ Content': '✏️ Контент', 'Search…': 'Поиск…', 'Show more': 'Показать ещё',
    'Add your own': 'Добавить своё', 'Pool': 'Банк', 'Add': 'Добавить', 'Saved ✓ — applies to the next question.': 'Сохранено ✓ — применится к следующему вопросу.',
    'Delete': 'Удалить', 'Disable': 'Выключить', 'Enable': 'Включить', 'items': 'записей', '(yours)': '(твоё)',
    '📸 Highlights': '📸 Лучшие моменты', 'All time': 'За всё время', '🤩 Ratings': '🤩 Оценки',
    'Nothing yet — play a few rounds!': 'Пока пусто — сыграйте пару раундов!',
    'No ratings yet — phones can rate each game when it ends.': 'Оценок пока нет — телефоны могут оценить игру после финала.',
    'No games recorded yet.': 'Пока нет сыгранных игр.', 'Could not load highlights.': 'Не удалось загрузить моменты.',
    'No achievements yet': 'Достижений пока нет', 'Loading…': 'Загружаем…', 'win': 'победа', 'wins': 'побед', 'games': 'игр', 'points': 'очков',
    'game night': 'вечер игр', 'game nights': 'вечеров игр', 'vote': 'голос', 'votes': 'голосов',
    // Remaining phone/game lines
    'Card Czar:': 'Карточный царь:', 'The game': 'Игра',
    "You're playing in another tab": 'Ты играешь в другой вкладке',
    "Next round's prompt is locked in ✓ — now wait for the cards.": 'Задание следующего раунда зафиксировано ✓ — теперь ждём карты.',
    "While everyone plays a card, choose next round's prompt:": 'Пока все играют карту, выбери задание следующего раунда:',
    "That's the real answer! Write a convincing fake instead. (Finding it in the vote won't score this round.)": 'Это правда! Напиши правдоподобную выдумку. (Найти её в голосовании в этом раунде не засчитается.)',
    "While you wait: 👍 the answers that made you laugh (+50 each to whoever wrote them, if it's a lie).": 'Пока ждёшь: 👍 ответы, которые тебя рассмешили (+50 автору, если это ложь).',
    "You're next! {game} is on right now — you'll join as soon as it ends. Keep this page open.": 'Ты следующий! Сейчас идёт «{game}» — войдёшь, как только она закончится. Не закрывай страницу.',
    "I'll win": 'Я выиграю', "I've seen my role": 'Я видел свою роль', "Time's up!": 'Время вышло!',
    'Nobody wrote to you tonight 😢<br><small>Watch for replies to your notes below</small>': 'Сегодня тебе никто не написал 😢<br><small>Следи за ответами на твои записки ниже</small>',
    'Your call! Echo it with everyone — you also score for every note they get right 🎤': 'Твой зов! Повтори его со всеми — ты получаешь очки и за каждую верно отбитую ноту 🎤',
    'No room with that code.': 'Комнаты с таким кодом нет.', 'Pick a nickname.': 'Введи ник.',
    'That nickname is taken.': 'Этот ник уже занят.', 'Room is full ({max} players max).': 'Комната заполнена (максимум {max} игроков).',
    // Campfire Quips (game screens)
    'Check your phones!': 'Проверьте телефоны!', 'answers in': 'ответов', 'votes in': 'голосов',
    'You each have <b>2 prompts</b>. Someone else got the same prompt — be funnier than them.': 'У каждого по <b>2 задания</b>. Кто-то получил то же — будь смешнее.',
    'Vote on your phones!': 'Голосуйте на телефонах!', 'Someone else has this prompt too — beat them.': 'Кто-то ещё получил это задание — обыграй его.',
    'That\'s yours! 😬': 'Это твоё! 😬', 'Side bet placed:': 'Ставка сделана:',
    'Sweat it out…': 'Потей…', 'Sweat it out while everyone votes… (side bets open once you have points to stake)': 'Потей, пока все голосуют… (ставки откроются, когда будет чем рискнуть)',
    'Place a side bet while everyone votes:': 'Сделай ставку, пока все голосуют:',
    'Which is funnier?': 'Что смешнее?', 'Vote cast': 'Голос учтён', 'You won the matchup! 🏆': 'Ты выиграл дуэль! 🏆',
    'Dead heat!': 'Ничья!', 'Ouch. 💀': 'Ой. 💀', 'of the votes': 'голосов', 'won': 'выиграл', 'lost': 'проиграл',
    'Eyes on the TV 📺': 'Смотри на ТВ 📺', 'Someone else has this prompt too': 'Кто-то ещё получил это задание',
    // Cottage Olympics / Lantern Lake
    'Minigame': 'Мини-игра', 'Cottage Olympics': 'Олимпиада в домике', 'Tug of Lake': 'Перетягивание озера',
    'Quick Draw': 'Быстрая рука', 'Firefly Count': 'Счёт светлячков', 'Marshmallow Roast': 'Жарка маршмеллоу',
    'Skip Stones': 'Блинчики по воде', 'Loon Spotting': 'Поиск гагары', 'Mosquito Swat': 'Отбивание комаров',
    'Dock Balance': 'Баланс на причале', 'Canoe Sprint': 'Заплыв на каноэ', 'Campfire Sequence': 'Последовательность у костра',
    'Woodpile Stack': 'Поленница', 'Track the Ball': 'Следи за мячом', 'Angle Match': 'Попади в угол', 'Split the Rope': 'Разрежь верёвку',
    'RED': 'КРАСНЫЕ', 'BLUE': 'СИНИЕ', 'Red': 'Красные', 'Blue': 'Синие',
    'TEAMS TIED!': 'НИЧЬЯ В КОМАНДАХ!', 'TEAM WINS!': 'ПОБЕДА КОМАНДЫ!',
    // Storm Watch
    'Cottager': 'Дачник', 'Lookout': 'Дозорный', 'Handyman': 'Мастер', 'Snoop': 'Соглядатай', 'Raccoon': 'Енот',
    'Big Chore': 'Большое дело', 'Thunder': 'Гром', 'Power Outage': 'Отключение света', 'Bonfire': 'Костёр',
    'Bear Sighting': 'Медведь', 'Lucky Loon': 'Удачная гагара', 'Leaky Canoe': 'Протекающее каноэ', 'Calm Evening': 'Тихий вечер',
    'Second Wind': 'Второе дыхание', 'Cold Snap': 'Похолодание', 'The Lookout': 'Дозорный',
    // Deep End tiers
    'Splash': 'Плюх', 'Shallows': 'Отмель', 'Weed Bed': 'Заросли', 'Drop-off': 'Обрыв', 'Lake Bottom': 'Дно озера',
    'm': 'м', 'Splash!': 'Плюх!',
    // Loon Call songs
    'Dawn Chorus': 'Рассветный хор', 'Loon Waltz': 'Вальс гагары', 'Paddle Groove': 'Ритм весла', 'Swamp Swing': 'Болотный свинг',
    'Rain on the Roof': 'Дождь по крыше', 'Moonlight Remix': 'Лунный ремикс', 'Firefly Funk': 'Фанк светлячков',
    'Northern Lights': 'Северное сияние', 'Tune-up': 'Настройка', 'Your Call': 'Твой зов',
    // Fish Tales / Rainy Day Cards / Message in a Bottle
    'Write a believable LIE on your phone!': 'Напиши правдоподобную ЛОЖЬ на телефоне!',
    'One of these is TRUE. Find it!': 'Одно из этого — ПРАВДА. Найди!', 'lies in': 'лжи', 'guesses in': 'ответов',
    'THE TRUTH!': 'ЭТО ПРАВДА!',
    'Everyone else, play your worst card!': 'Все остальные, играйте худшую карту!', 'cards in': 'карт',
    'favourites in': 'фаворитов', 'Room favourite': 'Фаворит комнаты',
  });

  /** @type {[RegExp, (m: RegExpMatchArray) => string][]} Russian dynamic lines (plurals go through Intl) */
  const RU_PATTERNS = /** @type {[RegExp, (m: RegExpMatchArray) => string][]} */ ([
    [/^Round (\d+) of (\d+)$/, (m) => `Раунд ${m[1]} из ${m[2]}`],
    [/^Question (\d+) of (\d+)$/, (m) => `Вопрос ${m[1]} из ${m[2]}`],
    [/^Step (\d+) of (\d+)$/, (m) => `Шаг ${m[1]} из ${m[2]}`],
    [/^Player (\d+) of (\d+)$/, (m) => `Игрок ${m[1]} из ${m[2]}`],
    [/^Minigame (\d+) of (\d+)$/, (m) => `Мини-игра ${m[1]} из ${m[2]}`],
    [/^Prompt (\d+) of (\d+)$/, (m) => `Задание ${m[1]} из ${m[2]}`],
    [/^(\d+) \/ (\d+) (answers in|votes in|guesses in|clues in|done|ready|lies in|cards in|bets placed|picked)$/, (m) => `${m[1]} / ${m[2]} ✓`],
    [/^(\d+)× POINTS$/, (m) => `ОЧКИ ×${m[1]}`],
    [/^Needs (\d+)\+ players$/, (m) => `Нужно ${m[1]}+ игроков`],
    [/^(\d+)\+ players$/, (m) => `${m[1]}+ игроков`],
    [/^(\d+)\/(\d+) joined$/, (m) => `${m[1]}/${m[2]} игроков`],
    [/^(\d+) games$/, (m) => plural(Number(m[1]), { one: `${m[1]} игра`, few: `${m[1]} игры`, many: `${m[1]} игр` })],
    [/^Matched (\d+) others?!$/, (m) => plural(Number(m[1]), { one: `Совпало с ${m[1]}!`, few: `Совпало с ${m[1]}!`, many: `Совпало с ${m[1]}!` })],
    [/^You bet (\d+)\.$/, (m) => `Ты поставил ${m[1]}.`],
    [/^You finished #(\d+) with$/, (m) => `Ты на ${m[1]} месте с`],
    [/^(.+) wins with (\d+)!$/, (m) => `${m[1]} побеждает с ${m[2]}!`],
    [/^Still (writing|drawing|guessing):$/, () => 'Ещё не готовы:'],
    [/^Category: (.+)$/, (m) => `Категория: ${m[1]}`],
    [/^The truth: (.+)$/, (m) => `Правда: ${m[1]}`],
    [/^The word was: (.+)$/, (m) => `Слово было: ${m[1]}`],
    [/^Card Czar: (.*)$/, (m) => `Карточный царь: ${m[1]}`],
    [/^(.+) is picking a winner…$/, (m) => `${m[1]} выбирает победителя…`],
    [/^(.+) is judging…$/, (m) => `${m[1]} судит…`],
    [/^(\d+) \/ (\d+) favourites in$/, (m) => `${m[1]} / ${m[2]} ❤`],
    [/^(.+) is guessing…$/, (m) => `${m[1]} угадывает…`],
    [/^(.+) wins the round!$/, (m) => `${m[1]} выигрывает раунд!`],
    [/^Remove (.+)$/, (m) => `Убрать: ${m[1]}`],
    [/^Take (.+) out$/, (m) => `Убрать ${m[1]} из списка`],
    [/^Kick (.+)\?$/, (m) => `Убрать ${m[1]}?`],
    [/^Loading (.+)…$/, (m) => `Загружаем «${m[1]}»…`],
    [/^(.+) is in last place…$/, (m) => `${m[1]} на последнем месте…`],
    [/^(.+) is picking the next category… 🤔$/, (m) => `${m[1]} выбирает следующую категорию… 🤔`],
    [/^(.+) is IT\.$/, (m) => `${m[1]} — водящий.`],
    [/^(.+) and (.+) tie with (\d+)!$/, (m) => `${m[1]} и ${m[2]} делят первое место с ${m[3]}!`],
    [/^It's a tie! (.+), with (\d+) points!$/, (m) => `Ничья! ${m[1]} — по ${m[2]} очков!`],
  ]);
  /** Which dictionary and pattern list belong to each language. */
  const DICTS = /** @type {Record<string, Record<string, string>>} */ ({ fr: FR, ru: RU });
  const PATS = /** @type {Record<string, [RegExp, string | ((m: RegExpMatchArray) => string)][]>} */ ({ fr: PATTERNS, ru: RU_PATTERNS });
  /** Game display names (the server sends the English ones; the game ids are stable). */
  const GAME_RU = /** @type {Record<string, string>} */ ({
    quiplash: 'Шутки у костра', fibbage: 'Рыбацкие байки', trivia: 'Викторина у озера', closest: 'Ближе всех',
    majority: 'Хором', mostlikely: 'Хиты хижины', imposter: 'Белая ворона', twotruths: 'Признания на крыльце',
    telephone: 'Послание в бутылке', minigames: 'Олимпиада в домике', looncall: 'Зов гагары', lantern: 'Озеро фонариков',
    storm: 'Штормовое предупреждение', crush: 'Симпатия в домике', cah: 'Карты на дождливый день', deepend: 'Глубина',
    night: 'Список игр',
  });

  /** Plural form for n in the current language: forms = {one, few, many} (ru) / {one, other} (en, fr). */
  /** @param {number} n @param {{ one: string, few?: string, many?: string, other?: string }} forms @returns {string} */
  function plural(n, forms) {
    const cat = new Intl.PluralRules(lang === 'ru' ? 'ru-RU' : lang === 'fr' ? 'fr-FR' : 'en').select(n);
    /** @type {Record<string, string | undefined>} */ const byCat = forms;
    return byCat[cat] || forms.other || forms.many || forms.few || forms.one;
  }

  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  /** Elements whose text is the players' own (nicknames, answers, prompts, drawings): never translated. */
  const SKIP = '#debug-panel, #rocco, #player-list, .lobby-crew, .answers, .scored-list, .vote-list, .voters, #me-tag, .byline, .big-answer, .prompt, .prompt-quote, .hand-btn, .chain, .note, .submission, .cat-banner, textarea, [data-i18n-skip], .podium, .awards, .standings, .waiting-on, .versus, .crush-admirers, .mg-guesses, .chain-steps, [data-keep]';

  let lang = 'en';
  /** A text node that is just a player's nickname is that player's text: never translated (a player
   * called "Ready" stayed "Ready" in a Russian room). */
  /** @param {string} t */
  function isPlayerText(t) {
    const st = window.Rumpus.getState && window.Rumpus.getState();
    if (!st || !Array.isArray(st.players)) return false;
    const low = t.trim().toLowerCase();
    if (!low) return false;
    return st.players.some((/** @type {any} */ p) => String(p.nickname || '').trim().toLowerCase() === low);
  }
  /** Text nodes/attributes this page translated, and what they said before (put back for English). */
  /** @type {Map<Node, string>} */
  const originals = new Map();
  /** @type {Map<Element, Record<string, string>>} */
  const attrOriginals = new Map();
  /** A label's emoji/symbol prefix ("🔁 Rounds", "🌶 18+ prompts"): the dictionary holds the words. */
  const PREFIX = /^([^\p{L}\p{N}]+)\s*(?=[\p{L}\p{N}])/u;
  /** @param {string} s @returns {string | null} */
  function tr(s) {
    const t = s.trim();
    if (!t || lang === 'en') return null;
    // A player's own nickname is never UI text (a player called "Ready" stayed "Ready").
    if (isPlayerText(t)) return null;
    const dict = DICTS[lang] || FR;
    let out = dict[t];
    if (out === undefined) {
      // "🔁 Rounds" → "🔁 Раунды": translate the words, keep the icon in front.
      const m = t.match(PREFIX);
      if (m) {
        const rest = t.slice(m[0].length);
        const word = dict[rest];
        // …but never a nickname behind the icon: "👑 Ready" is a player called Ready.
        // m[1] already carries the icon and the spaces after it ("🎲 ", "🕊 "): no extra space.
        if (word !== undefined && !isPlayerText(rest)) out = m[1] + word;
      }
    }
    if (out === undefined) {
      for (const [re, rep] of PATS[lang] || PATTERNS) {
        const m = t.match(re);
        if (m) { out = typeof rep === 'function' ? rep(m) : t.replace(re, rep); break; }
      }
    }
    return out === undefined ? null : s.replace(t, out);
  }
  /** @param {Node} n */
  function fix(n) {
    if (n.nodeType === 3) {
      const parent = n.parentElement;
      if (parent && parent.closest(SKIP)) return;
      if (isPlayerText(n.nodeValue || '')) return;
      const v = tr(n.nodeValue || '');
      if (v !== null && v !== n.nodeValue) {
        if (!originals.has(n)) originals.set(n, /** @type {string} */ (n.nodeValue));
        n.nodeValue = v;
      }
      return;
    }
    if (n.nodeType !== 1) return;
    // Headless (unit tests): no tree walker to walk — the dictionary is all that matters there.
    if (typeof document.createTreeWalker !== 'function' || typeof NodeFilter === 'undefined') return;
    const el = /** @type {Element} */ (n);
    if (el.closest(SKIP)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute(a); const t = v && tr(v);
      if (t && t !== v) {
        const had = attrOriginals.get(el) || {};
        if (!(a in had)) had[a] = /** @type {string} */ (v);
        attrOriginals.set(el, had);
        el.setAttribute(a, t);
      }
    }
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let c = w.nextNode(); c; c = w.nextNode()) {
      if (c.nodeType === 1) {
        const e = /** @type {Element} */ (c);
        if (e.closest(SKIP)) continue;
        for (const a of ATTRS) {
          const v = e.getAttribute(a); const t = v && tr(v);
          if (t && t !== v) {
            const had = attrOriginals.get(e) || {};
            if (!(a in had)) had[a] = /** @type {string} */ (v);
            attrOriginals.set(e, had);
            e.setAttribute(a, t);
          }
        }
      } else fix(c);
    }
  }
  /** Put the English text back (switching language, or back to English). */
  function restore() {
    for (const [n, v] of originals) if (n.isConnected) n.nodeValue = v;
    originals.clear();
    for (const [el, had] of attrOriginals) if (el.isConnected) for (const [a, v] of Object.entries(had)) el.setAttribute(a, v);
    attrOriginals.clear();
  }
  const obs = new MutationObserver((muts) => {
    if (lang === 'en') return;
    for (const m of muts) {
      if (m.type === 'characterData') fix(m.target);
      else if (m.type === 'attributes') fix(m.target);
      else m.addedNodes.forEach(fix);
    }
  });

  /** Pages that carry their own translations (admin, highlights): an element with data-i18n (its English
   * text, the dictionary key) and data-ru (the Russian text) says its own language; attributes use
   * data-ru-placeholder / data-ru-title / data-ru-aria-label. `?lang=ru` is only a first-screen hint:
   * a page that gets room state afterwards follows the room (play.js / host.js setLang). */
  const STATIC = '[data-i18n], [data-ru-placeholder], [data-ru-title], [data-ru-aria-label]';
  /** @param {boolean} ru */
  function staticText(ru) {
    for (const el of document.querySelectorAll(STATIC)) {
      const e = /** @type {HTMLElement} */ (el);
      const key = e.getAttribute('data-i18n');
      if (key != null) e.textContent = ru ? (e.getAttribute('data-ru') || key) : key;
      for (const [attr, data] of /** @type {const} */ ([['placeholder', 'data-ru-placeholder'], ['title', 'data-ru-title'], ['aria-label', 'data-ru-aria-label']])) {
        const v = e.getAttribute(data);
        if (v != null) e.setAttribute(attr, ru ? v : (e.getAttribute(data + '-en') || e.getAttribute(attr) || v));
      }
    }
  }

  window.Rumpus = window.Rumpus || /** @type {RumpusNS} */ ({});
  /** `?lang=ru` on a page with no room (the TV links /admin and /highlights with it): a hint only. */
  const hint = (() => { try { return new URLSearchParams(location.search).get('lang'); } catch (e) { return null; } })();
  if (hint === 'ru' || hint === 'fr') {
    lang = hint;
    document.documentElement.lang = lang;
    // The page is already parsed (this script loads at the end of the body): translate what is on it
    // now, or a page opened with ?lang=ru would stay English until something changed the language.
    if (typeof document.querySelectorAll === 'function') staticText(lang === 'ru');
  }

  window.Rumpus.i18n = {
    FR, RU, PATTERNS,
    tr,
    lang: () => lang,
    /** A UI string by its English text (the key), with the Russian one beside it: renderers keep both,
     * so no call site has to compare translated text. Parameters go in as data, never HTML.
     * @param {string} en @param {string} ru @param {Record<string, string | number>} [params] @returns {string} */
    t(en, ru, params) {
      let out = lang === 'ru' ? ru : en;
      if (params) for (const [k, v] of Object.entries(params)) out = out.split('{' + k + '}').join(String(v));
      return out;
    },
    /** Plural forms: ru {one, few, many}, en/fr {one, other}. Picks by Intl.PluralRules for the room's language.
     * @param {number} n @param {{ one: string, few?: string, many?: string, other?: string }} forms @returns {string} */
    count(n, forms) { return plural(n, forms); },
    /** A game's display name in the room's language (the server sends the English name). @param {string} id @param {string} en */
    game(id, en) { const ru = GAME_RU[id]; return lang === 'ru' && ru ? ru : en; },
    /** @param {string | undefined} l */
    setLang(l) {
      const next = l === 'fr' || l === 'ru' ? l : 'en';
      if (next === lang) return;
      restore();
      lang = next;
      document.documentElement.lang = lang;
      staticText(lang === 'ru');
      if (lang === 'en') { obs.disconnect(); return; } // English: the next render puts the original text back
      fix(document.body);
      obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    },
  };
})();
