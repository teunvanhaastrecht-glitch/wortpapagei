/* WortPapagei — naamvallen oefenen. Maakt zinnen met een gat: lidwoord, voornaamwoord of bijvoeglijk naamwoord invullen,
   of kiezen welke naamval een zinsdeel heeft. Elke zin weet waaróm het die naamval is (werkwoord of voorzetsel),
   zodat de uitleg en de tip van de kanarie bij precies deze zin passen. Werkt volledig offline. */
(function () {
  'use strict';
  const CASES = [
    { id: 'nom', label: 'Nominativ', nl: 'onderwerp' },
    { id: 'akk', label: 'Akkusativ', nl: 'lijdend voorwerp' },
    { id: 'dat', label: 'Dativ', nl: 'meewerkend voorwerp' },
    { id: 'gen', label: 'Genitiv', nl: 'bezit' },
  ];
  const PARTS = [
    { id: 'art', label: 'Lidwoorden', sub: 'der, den, dem, des, einen…' },
    { id: 'pron', label: 'Voornaam\u00adwoorden', sub: 'mich, mir, ihn, ihm…' },
    { id: 'adj', label: 'Bijv. naam\u00adwoorden', sub: 'kleine, kleinen, kleinem…' },
    { id: 'which', label: 'Welke naamval?', sub: 'Herken de naamval' },
  ];
  const CI = { nom: 0, akk: 1, dat: 2, gen: 3 };
  const caseLabel = id => CASES[CI[id]].label;
  const GENDER_NL = { m: 'mannelijk', f: 'vrouwelijk', n: 'onzijdig', pl: 'meervoud' };
  const NOM_ART = { m: 'der', f: 'die', n: 'das', pl: 'die' };

  // ---------- Vormen ----------
  const DEF = { m: ['der', 'den', 'dem', 'des'], f: ['die', 'die', 'der', 'der'], n: ['das', 'das', 'dem', 'des'], pl: ['die', 'die', 'den', 'der'] };
  // Uitgangen van ein/kein/mein (ein zelf heeft geen meervoud).
  const EIN = { m: ['', 'en', 'em', 'es'], f: ['e', 'e', 'er', 'er'], n: ['', '', 'em', 'es'], pl: ['e', 'e', 'en', 'er'] };
  // Bijvoeglijk naamwoord: zwak (na der/die/das), gemengd (na ein/kein/mein), sterk (zonder lidwoord).
  const ADJ = {
    def: { m: ['e', 'en', 'en', 'en'], f: ['e', 'e', 'en', 'en'], n: ['e', 'e', 'en', 'en'], pl: ['en', 'en', 'en', 'en'] },
    ein: { m: ['er', 'en', 'en', 'en'], f: ['e', 'e', 'en', 'en'], n: ['es', 'es', 'en', 'en'], pl: ['en', 'en', 'en', 'en'] },
    none: { m: ['er', 'en', 'em', 'en'], f: ['e', 'e', 'er', 'er'], n: ['es', 'es', 'em', 'en'], pl: ['e', 'e', 'en', 'er'] },
  };
  const DETS = {
    def: { label: 'bepaald lidwoord', cue: '' },
    ein: { label: 'ein', cue: 'ein' },
    kein: { label: 'kein', cue: 'kein' },
    mein: { label: 'mein', cue: 'mein' },
    dein: { label: 'dein', cue: 'dein' },
    unser: { label: 'unser', cue: 'unser' },
    ihr: { label: 'ihr', cue: 'ihr' },
    sein: { label: 'sein', cue: 'sein' },
    none: { label: 'zonder lidwoord', cue: '' },
  };
  const POSS = ['mein', 'dein', 'unser'];
  function detForm(det, g, c) {
    const k = CI[c];
    if (det === 'def') return DEF[g][k];
    if (det === 'none') return '';
    return det + EIN[g][k];
  }
  // Samentrekkingen van voorzetsel en bepaald lidwoord.
  const CONTRACT = { 'zu dem': 'zum', 'zu der': 'zur', 'bei dem': 'beim', 'von dem': 'vom', 'in dem': 'im', 'in das': 'ins', 'an dem': 'am', 'an das': 'ans' };

  // ---------- Zelfstandige naamwoorden: geslacht, Genitiv (m/o), meervoud met Dativ-meervoud, Nederlands ----------
  // Regel: "m Mann Mannes man" · "f Frau vrouw" · "n Kind Kindes kind" · "pl Kinder Kindern kinderen"
  function nouns(src) {
    return src.trim().split(/\n/).map(l => {
      const [g, ...w] = l.trim().split(/\s+/);
      if (g === 'f') return { g, s: w[0], gen: w[0], nl: w.slice(1).join(' ') };
      return { g, s: w[0], gen: w[1], nl: w.slice(2).join(' ') };
    });
  }
  const N = {
    pers: nouns(`
      m Mann Mannes de man
      m Vater Vaters de vader
      m Bruder Bruders de broer
      m Freund Freundes de vriend
      m Lehrer Lehrers de leraar
      m Chef Chefs de baas
      m Onkel Onkels de oom
      m Sohn Sohnes de zoon
      f Frau de vrouw
      f Mutter de moeder
      f Schwester de zus
      f Freundin de vriendin
      f Lehrerin de lerares
      f Chefin de bazin
      f Tante de tante
      f Tochter de dochter
      n Kind Kindes het kind
      n Mädchen Mädchens het meisje
      n Baby Babys de baby
      pl Kinder Kindern de kinderen
      pl Eltern Eltern de ouders
      pl Freunde Freunden de vrienden
      pl Großeltern Großeltern de grootouders`),
    thing: nouns(`
      m Schlüssel Schlüssels de sleutel
      m Mantel Mantels de jas
      m Rucksack Rucksacks de rugzak
      m Computer Computers de computer
      m Regenschirm Regenschirms de paraplu
      m Pullover Pullovers de trui
      f Tasche de tas
      f Jacke de jas
      f Uhr het horloge
      f Brille de bril
      f Zeitung de krant
      f Kamera de camera
      n Buch Buches het boek
      n Handy Handys de mobiel
      n Fahrrad Fahrrads de fiets
      n Heft Heftes het schrift
      n Geschenk Geschenks het cadeau
      pl Bücher Büchern de boeken
      pl Schuhe Schuhen de schoenen
      pl Blumen Blumen de bloemen`),
    place: nouns(`
      m Park Parks het park
      m Garten Gartens de tuin
      m Supermarkt Supermarkts de supermarkt
      m Keller Kellers de kelder
      f Stadt de stad
      f Küche de keuken
      f Schule de school
      f Bibliothek de bibliotheek
      n Kino Kinos de bioscoop
      n Büro Büros het kantoor
      n Restaurant Restaurants het restaurant
      n Zimmer Zimmers de kamer
      n Museum Museums het museum`),
    walk: nouns(`
      m Park Parks het park
      m Wald Waldes het bos
      m Garten Gartens de tuin
      f Stadt de stad
      f Altstadt de oude binnenstad
      n Zentrum Zentrums het centrum
      n Dorf Dorfes het dorp`),
    surface: nouns(`
      m Tisch Tisches de tafel
      m Stuhl Stuhls de stoel
      m Schrank Schranks de kast
      f Kommode de ladekast
      f Bank de (zit)bank
      n Bett Bettes het bed
      n Sofa Sofas de bank
      n Regal Regals de boekenplank`),
    wall: nouns(`
      m Kühlschrank Kühlschranks de koelkast
      f Wand de muur
      f Tür de deur
      n Fenster Fensters het raam`),
    building: nouns(`
      m Bahnhof Bahnhofs het station
      m Baum Baums de boom
      f Schule de school
      f Garage de garage
      f Kirche de kerk
      n Haus Hauses het huis
      n Hotel Hotels het hotel`),
    dest: nouns(`
      m Arzt Arztes de dokter
      m Bäcker Bäckers de bakker
      m Bahnhof Bahnhofs het station
      m Friseur Friseurs de kapper
      m Zahnarzt Zahnarztes de tandarts
      f Post het postkantoor
      f Bank de bank
      f Apotheke de apotheek
      n Rathaus Rathauses het gemeentehuis
      n Krankenhaus Krankenhauses het ziekenhuis
      n Hotel Hotels het hotel`),
    shop: nouns(`
      m Arzt Arztes de dokter
      m Bäcker Bäckers de bakker
      m Friseur Friseurs de kapper
      m Zahnarzt Zahnarztes de tandarts
      f Post het postkantoor
      f Bank de bank
      f Apotheke de apotheek
      n Reisebüro Reisebüros het reisbureau`),
    transport: nouns(`
      m Bus Busses de bus
      m Zug Zuges de trein
      f Straßenbahn de tram
      f U-Bahn de metro
      n Auto Autos de auto
      n Fahrrad Fahrrads de fiets
      n Taxi Taxis de taxi`),
    time: nouns(`
      m Monat Monats de maand
      f Woche de week
      n Jahr Jahres het jaar`),
    event: nouns(`
      m Unterricht Unterrichts de les
      m Film Films de film
      m Urlaub Urlaubs de vakantie
      f Arbeit het werk
      f Pause de pauze
      f Party het feest
      n Essen Essens het eten
      n Konzert Konzerts het concert
      n Spiel Spiels de wedstrijd`),
    cause: nouns(`
      m Regen Regens de regen
      m Stau Staus de file
      m Streik Streiks de staking
      m Sturm Sturms de storm
      f Kälte de kou
      f Hitze de hitte
      f Erkältung de verkoudheid
      n Gewitter Gewitters het onweer
      n Wetter Wetters het weer`),
    weather: nouns(`
      m Regen Regens de regen
      m Sturm Sturms de storm
      f Kälte de kou
      f Hitze de hitte
      n Gewitter Gewitters het onweer`),
    around: nouns(`
      m See Sees het meer
      m Tisch Tisches de tafel
      m Platz Platzes het plein
      f Ecke de hoek
      n Haus Hauses het huis`),
    crash: nouns(`
      m Baum Baums de boom
      f Wand de muur
      n Tor Tores het hek`),
    drink: nouns(`
      m Kaffee Kaffees de koffie
      m Tee Tees de thee
      m Wein Weins de wijn
      m Saft Saftes het sap
      f Milch de melk
      f Limonade de limonade
      n Wasser Wassers het water
      n Bier Biers het bier`),
    fam: nouns(`
      m Vater Vaters de vader
      m Bruder Bruders de broer
      m Freund Freundes de vriend
      m Onkel Onkels de oom
      m Opa Opas de opa
      f Mutter de moeder
      f Schwester de zus
      f Freundin de vriendin
      f Tante de tante
      f Oma de oma
      pl Eltern Eltern de ouders
      pl Großeltern Großeltern de grootouders`),
  };
  // Meervoudsvormen: woord in de 1e/4e naamval, Dativ (met -n) en Genitiv.
  function nounForm(nn, c) {
    if (nn.g === 'pl') return c === 'dat' ? nn.gen : nn.s;
    if (c === 'gen' && nn.g !== 'f') return nn.gen;
    return nn.s;
  }

  // ---------- Bijvoeglijke naamwoorden per soort zelfstandig naamwoord ----------
  const ADJS = {
    pers: ['nett', 'jung', 'freundlich', 'lieb'],
    thing: ['neu', 'alt', 'klein', 'groß', 'schön', 'rot', 'schwarz', 'blau'],
    place: ['neu', 'alt', 'klein', 'groß', 'schön'],
    walk: ['klein', 'groß', 'schön', 'ruhig'],
    surface: ['neu', 'alt', 'klein', 'groß', 'weiß'],
    building: ['alt', 'neu', 'groß', 'klein'],
    transport: ['neu', 'alt', 'rot', 'schnell', 'voll'],
    event: ['lang', 'kurz', 'spannend', 'langweilig'],
    weather: ['stark', 'heftig'],
    fam: ['alt', 'jung', 'lieb', 'nett'],
    drink: ['heiß', 'kalt', 'frisch', 'gut', 'warm'],
  };

  // ---------- Zinnen ----------
  // s: zin met {} op de plek van de woordgroep; [sg|pl] kiest de werkwoordsvorm bij enkelvoud of meervoud.
  // c: naamval; n: soort woord; d: toegestane lidwoorden; p: voorzetsel (voor samentrekking);
  // why: waarom deze naamval (getoond na het antwoord); tip: hint van de kanarie bij "Welke naamval?".
  const VERB_A = { tip: 'Wie of wat doet de handeling? En wie of wat ondergaat haar?' };
  const VERB_D = { tip: 'Aan of voor wie gebeurt het? Of let op het werkwoord.' };
  const F = [
    // Nominativ
    { s: '{} [wohnt|wohnen] in Berlin.', c: 'nom', n: 'pers', d: 'def ein mein dein unser', why: 'Onderwerp van de zin → Nominativ', tip: 'Wie woont in Berlijn? Dat is het onderwerp.', adj: 1 },
    { s: '{} [kommt|kommen] heute Abend.', c: 'nom', n: 'pers', d: 'def mein dein unser', why: 'Onderwerp van de zin → Nominativ', tip: 'Wie komt er? Dat is het onderwerp.', adj: 1 },
    { s: 'Hier [liegt|liegen] {}.', c: 'nom', n: 'thing', d: 'def ein kein mein dein', why: 'Onderwerp van de zin → Nominativ', tip: 'Wat ligt hier? Dat is het onderwerp, ook al staat het achteraan.', adj: 1 },
    { s: 'Das [ist|sind] {}.', c: 'nom', n: 'thing', d: 'def ein kein mein dein unser', why: 'Na sein: naamwoordelijk deel → Nominativ', tip: 'Na sein (ist/sind) blijft het de 1e naamval.', adj: 1 },
    { s: 'Wo [ist|sind] {}?', c: 'nom', n: 'thing', d: 'def mein dein', why: 'Onderwerp van de zin → Nominativ', tip: 'Wat is er zoek? Dat is het onderwerp.', adj: 1 },
    // Akkusativ: werkwoorden
    { s: 'Ich suche {}.', c: 'akk', n: 'thing', d: 'def ein mein', why: 'suchen: wat zoek ik? Lijdend voorwerp → Akkusativ', ...VERB_A, adj: 1 },
    { s: 'Wir kaufen {}.', c: 'akk', n: 'thing', d: 'def ein kein', why: 'kaufen: wat kopen we? Lijdend voorwerp → Akkusativ', ...VERB_A, adj: 1 },
    { s: 'Ich brauche {}.', c: 'akk', n: 'thing', d: 'def ein kein', why: 'brauchen: wat heb ik nodig? Lijdend voorwerp → Akkusativ', ...VERB_A, adj: 1 },
    { s: 'Hast du {}?', c: 'akk', n: 'thing', d: 'ein kein mein', why: 'haben: wat heb je? Lijdend voorwerp → Akkusativ', ...VERB_A, adj: 1 },
    { s: 'Er vergisst immer {}.', c: 'akk', n: 'thing', d: 'def mein', why: 'vergessen: wat vergeet hij? Lijdend voorwerp → Akkusativ', ...VERB_A },
    { s: 'Ich besuche morgen {}.', c: 'akk', n: 'pers', d: 'def mein unser', why: 'besuchen: wie bezoek ik? Lijdend voorwerp → Akkusativ', ...VERB_A, adj: 1 },
    { s: 'Kennst du {}?', c: 'akk', n: 'pers', d: 'def mein', why: 'kennen: wie ken je? Lijdend voorwerp → Akkusativ', ...VERB_A, adj: 1 },
    { s: 'Wir fragen {}.', c: 'akk', n: 'pers', d: 'def unser', why: 'fragen neemt de Akkusativ (anders dan vragen aan in het Nederlands)', tip: 'Let op: fragen neemt in het Duits geen Dativ.' },
    { s: 'Ich rufe {} an.', c: 'akk', n: 'pers', d: 'def mein', why: 'anrufen: wie bel ik? Lijdend voorwerp → Akkusativ', ...VERB_A },
    { s: 'Ich schenke meiner Mutter {}.', c: 'akk', n: 'thing', d: 'def ein', why: 'schenken: wát geef ik? Lijdend voorwerp → Akkusativ (aan wie = Dativ)', tip: 'Twee voorwerpen: wát geef je (4e) en aan wíe (3e)?', adj: 1 },
    // Dativ: werkwoorden
    { s: 'Ich helfe {}.', c: 'dat', n: 'pers', d: 'def ein mein dein unser', why: 'helfen neemt altijd de Dativ', tip: 'Let op het werkwoord: helfen neemt altijd dezelfde naamval.', adj: 1 },
    { s: 'Das Handy gehört {}.', c: 'dat', n: 'pers', d: 'def mein dein', why: 'gehören neemt altijd de Dativ', tip: 'Let op het werkwoord: gehören neemt altijd dezelfde naamval.', adj: 1 },
    { s: 'Wir danken {}.', c: 'dat', n: 'pers', d: 'def unser', why: 'danken neemt altijd de Dativ', tip: 'Let op het werkwoord: danken neemt altijd dezelfde naamval.' },
    { s: 'Das Essen schmeckt {} nicht.', c: 'dat', n: 'pers', d: 'def mein unser', why: 'schmecken: wie smaakt het (niet)? → Dativ', ...VERB_D },
    { s: 'Ich gebe {} das Geld.', c: 'dat', n: 'pers', d: 'def ein mein', why: 'geben: aan wie geef ik het? Meewerkend voorwerp → Dativ', ...VERB_D, adj: 1 },
    { s: 'Sie zeigt {} die Stadt.', c: 'dat', n: 'pers', d: 'def ihr', why: 'zeigen: aan wie laat ze het zien? Meewerkend voorwerp → Dativ', ...VERB_D },
    { s: 'Er erklärt {} die Aufgabe.', c: 'dat', n: 'pers', d: 'def sein', why: 'erklären: aan wie legt hij het uit? Meewerkend voorwerp → Dativ', ...VERB_D },
    // Akkusativ: voorzetsels
    { s: 'Das Geschenk ist für {}.', c: 'akk', n: 'pers', d: 'def mein dein unser', p: 'für', why: 'für + Akkusativ', tip: 'Kijk naar het voorzetsel: für.', adj: 1 },
    { s: 'Ohne {} gehe ich nicht.', c: 'akk', n: 'thing', d: 'def mein', p: 'ohne', why: 'ohne + Akkusativ', tip: 'Kijk naar het voorzetsel: ohne.', adj: 1 },
    { s: 'Wir laufen durch {}.', c: 'akk', n: 'walk', d: 'def', p: 'durch', why: 'durch + Akkusativ', tip: 'Kijk naar het voorzetsel: durch.', adj: 1 },
    { s: 'Das Auto fährt gegen {}.', c: 'akk', n: 'crash', d: 'def ein', p: 'gegen', why: 'gegen + Akkusativ', tip: 'Kijk naar het voorzetsel: gegen.' },
    { s: 'Wir gehen um {}.', c: 'akk', n: 'around', d: 'def', p: 'um', why: 'um + Akkusativ', tip: 'Kijk naar het voorzetsel: um.' },
    // Dativ: voorzetsels
    { s: 'Ich fahre mit {} zur Arbeit.', c: 'dat', n: 'transport', d: 'def ein mein', p: 'mit', why: 'mit + Dativ', tip: 'Kijk naar het voorzetsel: mit.', adj: 1 },
    { s: 'Ich gehe mit {} ins Kino.', c: 'dat', n: 'pers', d: 'def mein dein unser', p: 'mit', why: 'mit + Dativ', tip: 'Kijk naar het voorzetsel: mit.', adj: 1 },
    { s: 'Ich gehe morgen zu {}.', c: 'dat', n: 'dest', d: 'def', p: 'zu', why: 'zu + Dativ', tip: 'Kijk naar het voorzetsel: zu.' },
    { s: 'Ich komme gerade von {}.', c: 'dat', n: 'dest', d: 'def', p: 'von', why: 'von + Dativ', tip: 'Kijk naar het voorzetsel: von.' },
    { s: 'Ich war gestern bei {}.', c: 'dat', n: 'shop', d: 'def', p: 'bei', why: 'bei + Dativ', tip: 'Kijk naar het voorzetsel: bei.' },
    { s: 'Ich wohne bei {}.', c: 'dat', n: 'fam', d: 'mein unser', p: 'bei', why: 'bei + Dativ', tip: 'Kijk naar het voorzetsel: bei.', adj: 1 },
    { s: 'Er kommt gerade aus {}.', c: 'dat', n: 'place', d: 'def', p: 'aus', why: 'aus + Dativ', tip: 'Kijk naar het voorzetsel: aus.', adj: 1 },
    { s: 'Ich lerne seit {} Deutsch.', c: 'dat', n: 'time', d: 'ein', p: 'seit', why: 'seit + Dativ', tip: 'Kijk naar het voorzetsel: seit.' },
    { s: 'Nach {} gehen wir nach Hause.', c: 'dat', n: 'event', d: 'def', p: 'nach', why: 'nach + Dativ', tip: 'Kijk naar het voorzetsel: nach.', adj: 1 },
    { s: 'Ich habe einen Brief von {} bekommen.', c: 'dat', n: 'fam', d: 'mein unser', p: 'von', why: 'von + Dativ', tip: 'Kijk naar het voorzetsel: von.', adj: 1 },
    // Wisselvoorzetsels: wo? → Dativ, wohin? → Akkusativ
    { s: 'Wir gehen heute in {}.', c: 'akk', n: 'place', d: 'def', p: 'in', why: 'in + wohin? (richting) → Akkusativ', tip: 'in is een wisselvoorzetsel: gaat het om waar (wo?) of waarheen (wohin?)?', adj: 1 },
    { s: 'Wir treffen uns in {}.', c: 'dat', n: 'place', d: 'def', p: 'in', why: 'in + wo? (plaats) → Dativ', tip: 'in is een wisselvoorzetsel: gaat het om waar (wo?) of waarheen (wohin?)?', adj: 1 },
    { s: 'Ich lege den Schlüssel auf {}.', c: 'akk', n: 'surface', d: 'def', p: 'auf', why: 'auf + wohin? (legen = richting) → Akkusativ', tip: 'auf is een wisselvoorzetsel: legen is een beweging, wohin?', adj: 1 },
    { s: 'Das Buch liegt auf {}.', c: 'dat', n: 'surface', d: 'def', p: 'auf', why: 'auf + wo? (liegen = plaats) → Dativ', tip: 'auf is een wisselvoorzetsel: liegen is een plaats, wo?', adj: 1 },
    { s: 'Die Katze schläft unter {}.', c: 'dat', n: 'surface', d: 'def', p: 'unter', why: 'unter + wo? (plaats) → Dativ', tip: 'unter is een wisselvoorzetsel: waar slaapt de kat, wo?' },
    { s: 'Die Katze läuft unter {}.', c: 'akk', n: 'surface', d: 'def', p: 'unter', why: 'unter + wohin? (de kat loopt eronder) → Akkusativ', tip: 'unter is een wisselvoorzetsel: waarheen loopt de kat, wohin?' },
    { s: 'Ich hänge das Bild an {}.', c: 'akk', n: 'wall', d: 'def', p: 'an', why: 'an + wohin? (hängen als handeling) → Akkusativ', tip: 'an is een wisselvoorzetsel: je hangt iets ergens heen, wohin?' },
    { s: 'Das Bild hängt an {}.', c: 'dat', n: 'wall', d: 'def', p: 'an', why: 'an + wo? (het hangt daar) → Dativ', tip: 'an is een wisselvoorzetsel: waar hangt het, wo?' },
    { s: 'Das Fahrrad steht vor {}.', c: 'dat', n: 'building', d: 'def unser', p: 'vor', why: 'vor + wo? (stehen = plaats) → Dativ', tip: 'vor is een wisselvoorzetsel: stehen is een plaats, wo?', adj: 1 },
    { s: 'Ich stelle das Fahrrad hinter {}.', c: 'akk', n: 'building', d: 'def unser', p: 'hinter', why: 'hinter + wohin? (stellen = richting) → Akkusativ', tip: 'hinter is een wisselvoorzetsel: stellen is een beweging, wohin?', adj: 1 },
    { s: 'Die Lampe steht neben {}.', c: 'dat', n: 'surface', d: 'def', p: 'neben', why: 'neben + wo? (stehen = plaats) → Dativ', tip: 'neben is een wisselvoorzetsel: stehen is een plaats, wo?' },
    { s: 'Ich stelle die Lampe neben {}.', c: 'akk', n: 'surface', d: 'def', p: 'neben', why: 'neben + wohin? (stellen = richting) → Akkusativ', tip: 'neben is een wisselvoorzetsel: stellen is een beweging, wohin?' },
    // Genitiv
    { s: 'Das ist das Auto {}.', c: 'gen', n: 'fam', d: 'def mein unser', why: 'Van wie is het? Bezit → Genitiv', tip: 'Van wie is het auto? Dat is bezit.', adj: 1 },
    { s: 'Wegen {} komme ich zu spät.', c: 'gen', n: 'cause', d: 'def', p: 'wegen', why: 'wegen + Genitiv', tip: 'Kijk naar het voorzetsel: wegen.' },
    { s: 'Wegen {} bleiben wir zu Hause.', c: 'gen', n: 'weather', d: 'def', p: 'wegen', why: 'wegen + Genitiv', tip: 'Kijk naar het voorzetsel: wegen.', adj: 1 },
    { s: 'Trotz {} gehen wir spazieren.', c: 'gen', n: 'weather', d: 'def', p: 'trotz', why: 'trotz + Genitiv', tip: 'Kijk naar het voorzetsel: trotz.', adj: 1 },
    { s: 'Während {} schläft er.', c: 'gen', n: 'event', d: 'def', p: 'während', why: 'während + Genitiv', tip: 'Kijk naar het voorzetsel: während.', adj: 1 },
    // Zonder lidwoord (alleen voor bijvoeglijke naamwoorden)
    { s: 'Ich trinke gern {}.', c: 'akk', n: 'drink', d: 'none', why: 'trinken: wat drink ik? → Akkusativ, zonder lidwoord', ...VERB_A, adj: 2 },
    { s: 'Mit {} schmeckt es besser.', c: 'dat', n: 'drink', d: 'none', p: 'mit', why: 'mit + Dativ, zonder lidwoord', tip: 'Kijk naar het voorzetsel: mit.', adj: 2 },
    { s: 'Hier gibt es {}.', c: 'akk', n: 'drink', d: 'none', why: 'es gibt + Akkusativ, zonder lidwoord', tip: 'Na es gibt komt altijd dezelfde naamval.', adj: 2 },
  ];

  // ---------- Voornaamwoorden ----------
  const PERS = [
    { id: 'ich', cue: 'ich', f: ['ich', 'mich', 'mir'] },
    { id: 'du', cue: 'du', f: ['du', 'dich', 'dir'] },
    { id: 'er', cue: 'er', f: ['er', 'ihn', 'ihm'] },
    { id: 'sie', cue: 'sie, enkelvoud', f: ['sie', 'sie', 'ihr'] },
    { id: 'es', cue: 'es', f: ['es', 'es', 'ihm'] },
    { id: 'wir', cue: 'wir', f: ['wir', 'uns', 'uns'] },
    { id: 'ihr', cue: 'ihr', f: ['ihr', 'euch', 'euch'] },
    { id: 'siepl', cue: 'sie, meervoud', f: ['sie', 'sie', 'ihnen'] },
    { id: 'Sie', cue: 'Sie, beleefd', f: ['Sie', 'Sie', 'Ihnen'] },
  ];
  // not: personen die hier niet passen (zelfde persoon als het onderwerp)
  const PF = [
    { s: 'Ich sehe {} morgen.', c: 'akk', not: 'ich wir', why: 'sehen: wie zie ik? Lijdend voorwerp → Akkusativ' },
    { s: 'Kennst du {}?', c: 'akk', not: 'du ihr', why: 'kennen: wie ken je? Lijdend voorwerp → Akkusativ' },
    { s: 'Wir besuchen {} am Sonntag.', c: 'akk', not: 'wir ich', why: 'besuchen: wie bezoeken we? Lijdend voorwerp → Akkusativ' },
    { s: 'Das Geschenk ist für {}.', c: 'akk', why: 'für + Akkusativ' },
    { s: 'Ohne {} macht es keinen Spaß.', c: 'akk', why: 'ohne + Akkusativ' },
    { s: 'Ich warte auf {}.', c: 'akk', not: 'ich wir', why: 'warten auf + Akkusativ' },
    { s: 'Ich frage {} morgen.', c: 'akk', not: 'ich wir', why: 'fragen neemt de Akkusativ' },
    { s: 'Ich helfe {} gern.', c: 'dat', not: 'ich wir', why: 'helfen neemt altijd de Dativ' },
    { s: 'Kannst du {} helfen?', c: 'dat', not: 'du ihr', why: 'helfen neemt altijd de Dativ' },
    { s: 'Das Buch gehört {}.', c: 'dat', why: 'gehören neemt altijd de Dativ' },
    { s: 'Wie geht es {}?', c: 'dat', not: 'es', why: 'Es geht + Dativ (wie gaat het met …?)' },
    { s: 'Ich komme mit {}.', c: 'dat', not: 'ich wir', why: 'mit + Dativ' },
    { s: 'Er gibt {} das Geld.', c: 'dat', not: 'er', why: 'geben: aan wie? Meewerkend voorwerp → Dativ' },
    { s: 'Das Essen schmeckt {} gut.', c: 'dat', not: 'es', why: 'schmecken + Dativ' },
    { s: 'Wir danken {}.', c: 'dat', not: 'wir ich', why: 'danken neemt altijd de Dativ' },
    { s: 'Ich wohne bei {}.', c: 'dat', not: 'ich wir', why: 'bei + Dativ' },
  ];

  // ---------- Hulpfuncties ----------
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  function verbNumber(s, pl) { return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g, (m, a, b) => pl ? b : a); }
  function split(s) { const i = s.indexOf('{}'); return [s.slice(0, i), s.slice(i + 2)]; }
  const detsOf = f => f.d.split(' ');

  // Woordgroep met lidwoord (en evt. voorzetsel en bijvoeglijk naamwoord).
  function phrase(f, nn, det, adj) {
    const c = f.c;
    let art = detForm(det, nn.g, c);
    const a = adj ? adj + ADJ[det === 'def' ? 'def' : det === 'none' ? 'none' : 'ein'][nn.g][CI[c]] : '';
    const noun = nounForm(nn, c);
    let prep = f.p || '';
    let full = [art, a, noun].filter(Boolean).join(' ');
    let contracted = null;
    if (prep && det === 'def' && CONTRACT[prep + ' ' + art]) contracted = CONTRACT[prep + ' ' + art];
    return { art, a, noun, prep, contracted, full };
  }
  function cueFor(nn, det) {
    const base = nn.g === 'pl' ? `die ${nn.s} (mv)` : `${NOM_ART[nn.g]} ${nn.s}`;
    return DETS[det].cue && det !== 'def' ? `${DETS[det].cue} · ${base}` : base;
  }
  function okFrame(f, nn, det) {
    if (nn.g === 'pl' && det === 'ein') return false; // ein heeft geen meervoud
    return true;
  }

  // ---------- Vraag maken ----------
  function artQuestion(f) {
    const dets = detsOf(f).filter(d => d !== 'none');
    if (!dets.length) return null;
    const nn = pick(N[f.n]);
    const det = pick(dets);
    if (!okFrame(f, nn, det)) return null;
    const ph = phrase(f, nn, det, '');
    const s = verbNumber(f.s, nn.g === 'pl');
    let [before, after] = split(s);
    const start = before === '';
    let answers, show, cue = cueFor(nn, det);
    if (ph.contracted) {
      // Het voorzetsel hoort bij het gat: zum, im, ins … (zu dem enz. is ook goed).
      before = before.replace(new RegExp(ph.prep + ' $'), '');
      answers = [ph.contracted, ph.prep + ' ' + ph.art];
      show = ph.contracted + ' ' + ph.noun;
      cue = `${ph.prep} + ${cue}`;
    } else {
      answers = [ph.art];
      show = (ph.prep ? ph.prep + ' ' : '') + ph.art + ' ' + ph.noun;
    }
    if (start) answers = answers.map(cap);
    return {
      kind: 'case', part: 'art', c: f.c, before, after: ' ' + ph.noun + after,
      answers, show, cue, nl: nn.nl, why: f.why, tip: f.tip || f.why, g: nn.g,
      detail: `${GENDER_NL[nn.g]}, ${caseLabel(f.c)}`,
    };
  }
  function adjQuestion(f) {
    if (!f.adj) return null;
    const dets = detsOf(f);
    const nn = pick(N[f.n]);
    const det = pick(dets);
    if (!okFrame(f, nn, det)) return null;
    const adj = pick(ADJS[f.n] || ADJS.thing);
    const ph = phrase(f, nn, det, adj);
    const s = verbNumber(f.s, nn.g === 'pl');
    const [b, after] = split(s);
    const lead = ph.contracted ? b.replace(new RegExp(ph.prep + ' $'), '') + ph.contracted + ' ' : b + (ph.art ? ph.art + ' ' : '');
    const kind = det === 'def' ? 'def' : det === 'none' ? 'none' : 'ein';
    const end = ADJ[kind][nn.g][CI[f.c]];
    let rule;
    if (kind === 'def') rule = end === 'e' ? `Na ${ph.art} (${caseLabel(f.c)}) krijgt het bijv. naamwoord -e.` : `Na ${ph.art} krijgt het bijv. naamwoord hier -en: alleen in de Nominativ enkelvoud en bij die/das in de Akkusativ is het -e.`;
    else if (kind === 'ein') rule = ph.art.endsWith(det) ? `${ph.art} laat het geslacht niet zien, dus doet het bijv. naamwoord dat: -${end} (zoals ${end === 'er' ? 'der' : 'das'}).` : `${ph.art} laat de naamval al zien, dus krijgt het bijv. naamwoord -${end}.`;
    else rule = f.c === 'gen' && nn.g !== 'f' && nn.g !== 'pl' ? 'Zonder lidwoord, Genitiv mannelijk/onzijdig: -en (het zelfstandig naamwoord krijgt al -s).' : `Zonder lidwoord neemt het bijv. naamwoord de uitgang van het lidwoord over: ${DEF[nn.g][CI[f.c]]} → -${end}.`;
    const before = b ? lead : cap(lead);
    let answers = [ph.a];
    if (!before) answers = answers.map(cap);
    return {
      kind: 'case', part: 'adj', c: f.c, before, after: ' ' + ph.noun + after,
      answers, show: [ph.contracted || [ph.prep, ph.art].filter(Boolean).join(' '), ph.a, ph.noun].filter(Boolean).join(' '),
      cue: `${adj} · ${nn.g === 'pl' ? 'die ' + nn.s + ' (mv)' : NOM_ART[nn.g] + ' ' + nn.s}`, nl: nn.nl,
      why: f.why, tip: (f.tip || f.why), rule, g: nn.g, detail: `${GENDER_NL[nn.g]}, ${caseLabel(f.c)}`, hard: kind === 'none' || f.c === 'gen',
    };
  }
  function pronQuestion(f) {
    const not = (f.not || '').split(' ');
    const choices = PERS.filter(p => !not.includes(p.id));
    const p = pick(choices);
    const form = p.f[f.c === 'akk' ? 1 : 2];
    const [before, after] = split(f.s);
    // sie (ev) en sie (mv) hebben in de Akkusativ dezelfde vorm, Sie/sie verschillen alleen in hoofdletter.
    return {
      kind: 'case', part: 'pron', c: f.c, before, after, answers: [form], show: form, cue: p.cue, nl: '',
      why: f.why, tip: f.why.replace(/ → .*$/, '').replace(/ neemt.*$/, ': welke naamval hoort daarbij?'), detail: caseLabel(f.c),
    };
  }
  function whichQuestion(f) {
    const dets = detsOf(f).filter(d => d !== 'none');
    if (!dets.length) return null;
    const nn = pick(N[f.n]);
    const det = pick(dets);
    if (!okFrame(f, nn, det)) return null;
    const ph = phrase(f, nn, det, '');
    const [b, a] = split(verbNumber(f.s, nn.g === 'pl'));
    let before = b, mark = ph.art + ' ' + ph.noun;
    if (ph.contracted) { before = b.replace(new RegExp(ph.prep + ' $'), ''); mark = ph.contracted + ' ' + ph.noun; }
    if (!before) mark = cap(mark);
    return {
      kind: 'case', part: 'which', c: f.c, before, mark, after: a, answers: [f.c], show: caseLabel(f.c),
      cue: '', nl: '', why: f.why, tip: f.tip || 'Wie of wat? Aan wie? Waar of waarheen? Of staat er een voorzetsel?',
      detail: `${GENDER_NL[nn.g]}, ${caseLabel(f.c)}`, g: nn.g,
    };
  }

  function make(part, cases, hard) {
    for (let tries = 0; tries < 60; tries++) {
      let q = null;
      if (part === 'pron') {
        const fs = PF.filter(f => cases.includes(f.c));
        if (!fs.length) return null;
        q = pronQuestion(pick(fs));
      } else {
        let fs = F.filter(f => cases.includes(f.c));
        if (part === 'adj') fs = fs.filter(f => f.adj);
        else fs = fs.filter(f => f.d !== 'none');
        if (hard && part === 'adj') { const h = fs.filter(f => f.adj === 2 || f.c === 'gen'); if (h.length) fs = h; }
        if (!fs.length) return null;
        const f = pick(fs);
        q = part === 'art' ? artQuestion(f) : part === 'adj' ? adjQuestion(f) : whichQuestion(f);
      }
      if (q) { q.id = q.part + '|' + q.before + '|' + (q.mark || '') + '|' + q.after + '|' + q.answers[0]; return q; }
    }
    return null;
  }
  // Welke onderdelen kunnen met deze naamvallen? (Voornaamwoorden hebben hier geen Genitiv en geen Nominativ.)
  function usableParts(parts, cases) {
    return parts.filter(p => make(p, cases));
  }
  function build(parts, cases, n) {
    const ok = usableParts(parts, cases);
    if (!ok.length) return [];
    const qs = [];
    const seen = new Set();
    for (let tries = 0; qs.length < n && tries < n * 30; tries++) {
      const q = make(pick(ok), cases);
      if (!q || seen.has(q.id)) continue;
      seen.add(q.id); qs.push(q);
    }
    return qs;
  }
  // De raaf: een moeilijkere vraag uit de eigen keuze (bijv. naamwoord zonder lidwoord of Genitiv, anders een andere vorm).
  function harder(parts, cases) {
    const order = ['adj', 'art', 'pron', 'which'].filter(p => parts.includes(p));
    for (const p of order) {
      const pool = cases.includes('gen') && p !== 'pron' ? ['gen'] : cases.filter(c => c !== 'nom');
      const q = make(p, pool.length ? pool : cases, true);
      if (q) return q;
    }
    return null;
  }

  // ---------- Naslag ----------
  const TABLES = {
    def: DEF,
    ein: { m: ['ein', 'einen', 'einem', 'eines'], f: ['eine', 'eine', 'einer', 'einer'], n: ['ein', 'ein', 'einem', 'eines'], pl: ['–', '–', '–', '–'] },
    kein: { m: ['kein', 'keinen', 'keinem', 'keines'], f: ['keine', 'keine', 'keiner', 'keiner'], n: ['kein', 'kein', 'keinem', 'keines'], pl: ['keine', 'keine', 'keinen', 'keiner'] },
    adj: ADJ,
    pers: PERS,
    preps: [
      { c: 'akk', list: 'durch, für, gegen, ohne, um', note: 'altijd Akkusativ' },
      { c: 'dat', list: 'aus, bei, mit, nach, seit, von, zu, gegenüber', note: 'altijd Dativ' },
      { c: 'wechsel', list: 'an, auf, hinter, in, neben, über, unter, vor, zwischen', note: 'wo? → Dativ · wohin? → Akkusativ' },
      { c: 'gen', list: 'wegen, trotz, während, statt, innerhalb, außerhalb', note: 'Genitiv (in spreektaal vaak Dativ)' },
    ],
    contract: CONTRACT,
  };

  window.WortPapageiCases = { CASES, PARTS, build, make, harder, usableParts, TABLES, caseLabel, _test: { F, PF, N, phrase, detForm, ADJ, nounForm, artQuestion, adjQuestion, pronQuestion, whichQuestion } };
})();
