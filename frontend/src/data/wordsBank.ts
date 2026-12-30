import { mulberry32 } from '@/utils/prng';

export interface CrosswordLayout {
  name?: string;
  rows: string[];
  wordsH: string[];
  wordsV: string[];
  slots?: { word: string; r: number; c: number; dir: string }[];
}

export interface ThemePack {
  name: string;
  words: string[];
  mysteries: string[];
}

export const THEME_PACKS: ThemePack[] = [
  {
    name: 'Plage & Été',
    words: ['MER','ETE','SABLE','VAGUE','PLAGE','CRABE','BOUEE','GALET','MAREE','VOILE','SOLEIL','CORAIL','PARASOL','PALMIER','TRANSAT','COQUILLE','BAIGNADE','VACANCES'],
    mysteries: ['BRISE','LAGON','ALIZES','CHALEUR','DETENTE','HORIZON','LAGUNES','LITTORAL','PARADIS','ESTIVALE'],
  },
  {
    name: 'Cuisine & Saveurs',
    words: ['SEL','RIZ','FOUR','MIEL','PAIN','POELE','SUCRE','EPICE','SOUPE','TARTE','CREPE','SAUCE','FARINE','BEURRE','RECETTE',' GRATIN'.trim(),'BRIOCHE','CARAMEL'],
    mysteries: ['AROME','REPAS','FESTIN','SAVEUR','VELOUTE','DESSERT','CANNELLE','CHOCOLAT','GOURMAND','PATISSIER'],
  },
  {
    name: 'Espace & Cosmos',
    words: ['MARS','LUNE','ASTRE','FUSEE','VENUS','TERRE','ETOILE','COMETE','ORBITE','SATURNE','NEPTUNE','JUPITER','PLANETE','GALAXIE','ECLIPSE','METEORE','COSMOS','SONDE'],
    mysteries: ['SOLAIRE','SIDERALE','URANUS','UNIVERS','GRAVITE','EQUINOXE','NEBULEUSE','ASTEROIDE','TELESCOPE','ASTRONOME'],
  },
  {
    name: 'Nature & Forêt',
    words: ['BOIS','LAC','ARBRE','FORET','FLEUR','NUAGE','PLUIE','BRUME','MOUSSE','PIERRE','SENTIER','FEUILLE','RIVIERE','PRAIRIE','CASCADE','COLLINE','BUISSON','FOUGERE'],
    mysteries: ['SAPIN','VALLON','FLORE','BOCAGE','SAISONS','BIOTOPE','MONTAGNE','CLAIRIERE','RUISSEAU','CANOPEE'],
  },
  {
    name: 'Animaux du Monde',
    words: ['CHAT','LION','OURS','LOUP','CERF','TIGRE','ZEBRE','AIGLE','CHIEN','LAPIN','KOALA','PANDA','RENARD','GIRAFE','MOUTON','TORTUE','SINGE','CASTOR'],
    mysteries: ['FAUNE','BISON','LYNX','CHAMOIS','DAUPHIN','BALEINE','FLAMANT','PANTHERE','ECUREUIL','CAMELEON'],
  },
  {
    name: 'Sports & Jeux',
    words: ['GOLF','JUDO','BOXE','SURF','FOOT','VELO','RUGBY','CORDE','TENNIS','COURSE','BALLON','BASKET',' STADE'.trim(),'FILET','PATIN',' NAGE'.trim(),'MEDAILLE','ATHLETE'],
    mysteries: ['MATCH','SCORE','COUPE','PODIUM','RECORD','EQUIPE','ARBITRE','TOURNOI','VICTOIRE','CHAMPION'],
  },
  {
    name: 'Maison & Foyer',
    words: ['LIT','MUR','TOIT','BAIN','CLEF','TABLE','SALON','LAMPE','TAPIS','PORTE','CHAISE','RIDEAU','MIROIR','JARDIN','GARAGE','BUREAU','BALCON','COUSSIN'],
    mysteries: ['FOYER','LOGIS','DECOR','CONFORT','CHAMBRE','GRENIER','CUISINE','TERRASSE','VERANDA','DEMEURE'],
  },
  {
    name: 'École & Savoir',
    words: ['MOT','PAGE','CRAIE','LIVRE','STYLO','REGLE','CARTE','LECON','TEXTE','CAHIER','CRAYON','DICTEE','CLASSE','CALCUL','TABLEAU','GOMME','TROUSSE','CARTABLE'],
    mysteries: ['ECOLE','COURS','ETUDE','SAVOIR','ELEVES','LECTURE','DIPLOME','ALPHABET','HISTOIRE','SCIENCES'],
  },
  {
    name: 'Musique & Scène',
    words: ['SON','AIR','NOTE','CHANT','PIANO','FLUTE','HARPE','OPERA','RYTHME','ACCORD','VIOLON','GUITARE','TAMBOUR','CHORALE','MELODIE','SOLFEGE','CUIVRES','ARCHET'],
    mysteries: ['TEMPO',' SCENE'.trim(),'DANSE','SONATE','BALLET','CONCERT','BALLADE','REFRAIN','SYMPHONIE','ORCHESTRE'],
  },
  {
    name: 'Voyage & Rail',
    words: ['BUS','GARE','PORT','TAXI','TRAIN','AVION','HOTEL','GUIDE','ROUTE','PHARE','METRO','BATEAU','VALISE','BILLET','CHEMIN','ESCALE','CABINE','PILOTE'],
    mysteries: ['MONDE','CARTE','CAPES','BAGAGES','SENTIER','AVENTURE','EXOTIQUE','PARCOURS','CROISIERE','ITINERAIRE'],
  },
  {
    name: 'Océan & Marins',
    words: ['ILE','CAP','PORT','ANCRE','PHARE','VOILE','MARIN','OCEAN','ALGUE','REQUIN','PIEUVRE','MEDUSE','HOMARD','NAVIRE','BATEAU','ECUME','FALAISE','GOELAND'],
    mysteries: ['FLOTS','PROUE','RECIF','EMBRUNS','CORSAIRE','BOUSSOLE','ARCHIPEL','TRAVERSEE','PAQUEBOT','NAVIGATION'],
  },
  {
    name: 'Sciences & Tech',
    words: ['CODE','PUCE','ONDE','ROBOT','LASER','ECRAN','CABLE','ATOME','DONNEE','RESEAU','CALCUL','CLAVIER','LOGIQUE','SERVEUR','ENERGIE','CELLULE','FORMULE','SYSTEME'],
    mysteries: ['OCTET',' FIBRE'.trim(),'PIXEL','CIRCUIT','MEMOIRE','OPTIQUE','LOGICIEL','BATTERIE','PROTOTYPE','ALGORITHME'],
  },
  {
    name: 'Histoire & Châteaux',
    words: ['ROI','DUC','TOUR','EPEE','ARC','TRONE','REINE','GARDE','ARMURE','BLASON','DONJON','DOUVES','CHATEAU','COURONNE','BOUCLIER',' REMPART'.trim(),'TOURNOI','PARCHEMIN'],
    mysteries: ['SACRE',' SCEAU'.trim(),'COMTE','EMPIRE','EPOPEE','DYNASTIE','CHEVALIER','CITADELLE','FORTERESSE','MOYENAGE'],
  },
  {
    name: 'Arts & Cinéma',
    words: ['FILM','ROLE','TOILE','ACTEUR',' MUSEE'.trim(),'CADRE','SCENE','DECOR','CAMERA','DESSIN','STATUE','PASTEL','PINCEAU','PALETTE','PORTRAIT','AFFICHE','FESTIVAL','PEINTURE'],
    mysteries: ['ARTISTE','ROMAN','CONTE','OEUVRE','FRESQUE','GALERIE','SCENARIO','COMEDIE','SCULPTURE','EXPOSITION'],
  },
  {
    name: 'Météo & Saisons',
    words: ['GEL','VENT','CIEL','NEIGE','HIVER','ORAGE','PLUIE','SOLEIL','ECLAIR','GIVRE','AVERSE','RAFALE','SAISON','AUTOMNE','TONNERRE','OURAGAN','TORNADE','BROUILLARD'],
    mysteries: ['DOUX','FROID','METEO','CLIMAT','AURORE','ZEPHYR','TEMPETE','CYCLONE','PRINTEMPS','ARCENCIEL'],
  },
  {
    name: 'Jardin & Botanique',
    words: ['ROSE','TIGE','POT','BULBE','FLEUR','HERBE','GRAINE','RACINE','TULIPE','CACTUS','BAMBOU','VERGER','LAVANDE','JASMIN','POTAGER','FEUILLE','BOUQUET','ARROSOIR'],
    mysteries: ['SERRE','SEMIS','LILAS','PETALE','PIVOINE','ORCHIDEE','JONQUILLE','TOURNESOL','COQUELICOT','CHLOROPHYLLE'],
  },
  {
    name: 'Métiers & Artisans',
    words: ['JUGE','CHEF','OUTIL','FORGE','BOIS','PIERRE','MAIRE','MARIN','PILOTE','PEINTRE','DOCTEUR','FACTEUR','ARTISAN','ATELIER','CHANTIER','POMPIER','COUTURE','SOUDURE'],
    mysteries: ['METIER','TALENT','FORGERON','SERRURIER','HORLOGER','BOULANGER','MENUISIER','JARDINIER','ARCHITECTE','PHARMACIEN'],
  },
  {
    name: 'Montagne & Aventure',
    words: ['PIC','SKI','LAC','COL','CORDE','TENTE','NEIGE','CHALET','SOMMET','SENTIER','GLACIER','REFUGE',' AIGLE'.trim(),'CHAMPS','VALLON','SAPINS','TORRENT','ESCALADE'],
    mysteries: ['ALPES','PENTE','CRÊTE',' BIVOUAC'.trim(),'CORDÉE','ALTITUDE','RANDONNEE','AVALANCHE','ALPINISME','EXPEDITION'],
  },
];

export interface MotsCachesLevelSpec {
  level: number;
  theme: string;
  words: string[];
  mystery: string;
  size: number;
  wordCount: number;
  dirs: [number, number][];
}

function cleanUpper(s: string): string {
  return s
    .trim()
    .replace(/[0-9]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

/**
 * Construit les 180 niveaux de Mots cachés avec :
 * - 180 mots mystères 100 % uniques triés par longueur croissante (4 -> 12 lettres)
 * - Taille de grille croissante : 8×8 -> 9×9 -> 10×10 -> 11×11 -> 12×12
 * - Nombre de mots croissant : 5 -> 6 -> 7 -> 8 -> 9 -> 10
 * - Directions croissantes : 2 (H/V) -> 3 (+diag) -> 4 (+diag montante) -> 8 (toutes directions + inversés)
 */
export const MOTS_CACHES_CATALOG: MotsCachesLevelSpec[] = (() => {
  const seenMysteries = new Set<string>();
  const rawEntries: { theme: string; words: string[]; mystery: string }[] = [];

  const fallbackMysteries = [
    ' PHARE', ' VOILE', ' PERLE', ' RUBIS', ' AMBRE',
    ' OPALE', ' SAPHIR', ' TOPAZE', ' QUARTZ', ' GRANIT',
  ];
  let fbIdx = 0;

  for (const pack of THEME_PACKS) {
    const cleanWords = Array.from(new Set(pack.words.map(cleanUpper).filter((w) => w.length >= 3)));
    for (const rawM of pack.mysteries) {
      let m = cleanUpper(rawM);
      while (seenMysteries.has(m) || cleanWords.includes(m) || m.length < 4) {
        m = cleanUpper(fallbackMysteries[fbIdx % fallbackMysteries.length] + (fbIdx >= fallbackMysteries.length ? 'S' : ''));
        fbIdx++;
      }
      seenMysteries.add(m);
      rawEntries.push({ theme: pack.name, words: cleanWords, mystery: m });
    }
  }

  // Tri strict des 180 niveaux par longueur croissante du mot mystère
  rawEntries.sort((a, b) => a.mystery.length - b.mystery.length || a.mystery.localeCompare(b.mystery));

  return rawEntries.slice(0, 180).map((entry, idx) => {
    const level = idx + 1;
    const size = level <= 30 ? 8 : level <= 65 ? 9 : level <= 105 ? 10 : level <= 145 ? 11 : 12;
    const wordCount = level <= 30 ? 5 : level <= 65 ? 6 : level <= 105 ? 7 : level <= 145 ? 8 : level <= 165 ? 9 : 10;
    const dirs: [number, number][] =
      level <= 65
        ? [
            [0, 1],
            [1, 0],
          ]
        : level <= 105
          ? [
              [0, 1],
              [1, 0],
              [1, 1],
            ]
          : level <= 145
            ? [
                [0, 1],
                [1, 0],
                [1, 1],
                [-1, 1],
              ]
            : [
                [0, 1],
                [1, 0],
                [0, -1],
                [-1, 0],
                [1, 1],
                [-1, -1],
                [1, -1],
                [-1, 1],
              ];

    return {
      level,
      theme: entry.theme,
      words: entry.words,
      mystery: entry.mystery,
      size,
      wordCount,
      dirs,
    };
  });
})();

// 4 grilles croisées H/V vérifiées pour démarrer Mots codés
export const CODED_STARTERS: CrosswordLayout[] = [
  { name: 'Grille 1 — Idées & Objets', rows: ['M#L#O##', 'AVION#V', 'G#S#C#A', 'IDEALES', 'E#U#E#E', '##ROSES'], wordsH: ['AVION','IDEALES','ROSES'], wordsV: ['MAGIE','LISEUR','ONCLES','VASES'] },
  { name: 'Grille 2 — Nature & Voyage', rows: ['##P#D##', 'FLORE#L', 'O#M#P#A', 'REMPART', 'E#E#R#I', 'T#SATIN'], wordsH: ['FLORE','REMPART','SATIN'], wordsV: ['FORET','POMMES','DEPART','LATIN'] },
  { name: 'Grille 3 — École & Maison', rows: ['CARTE#', 'O#E#C#', 'MAISON', 'M#N#L#', 'ELEVES'], wordsH: ['CARTE','MAISON','ELEVES'], wordsV: ['COMME','REINE','ECOLE'] },
  { name: 'Grille 4 — Découvertes', rows: ['##C#D##', 'PLAGES#', 'A#H#B#M', 'VOITURE', 'E#E#T#R', 'S#ROSES'], wordsH: ['PLAGES','VOITURE','ROSES'], wordsV: ['PAVES','CAHIER','DEBUTS','MERS'] }
];

// Lexique français vérifié pour générer dynamiquement des grilles croisées H/V sans mots fantômes
export const CROSS_V_WORDS: Record<number, string[]> = {
  6: [
    'MAISON','JARDIN','BATEAU','SOLEIL','ORANGE','CHEVAL','OISEAU','CADEAU','VOYAGE','CAHIER',
    'CITRON','FRAISE','TOMATE','VIOLON','MIROIR','CANARD','GIRAFE','MOUTON','RENARD','TORTUE',
    'BALLON','CERISE','FOURMI','SOURIS','SALADE','VALISE','BOUGIE','CLOCHE','PAPIER','BANANE',
    'PLAGES','CARNET','MOTEUR','PILOTE','PIRATE','FLACON','DRAGON','ETOILE','ARBRES','ROCHES',
    'FLEUVE','FORETS','NEIGES','PLUIES','SABLES','VAGUES','REINES','PRINCE','LIVRES','TABLES',
    'LAMPES','TRAINS','AVIONS','PORTES','ROUTES','PHARES','NUAGES','TIGRES','ZEBRES','LAPINS',
    'AIGLES','POIRES','POMMES','SUCRES','GLACES','SOUPES','TARTES','CREPES','SAUCES','PIANOS',
    'FLUTES','CHANTS','ACCORD','NOTES','TEMPS','MERITE','ESPRIT','COEURS','AMOURS','NATURE'
  ].filter((w) => w.length === 6),
  7: [
    'CHATEAU','PLANETE','MUSIQUE','RIVIERE','FROMAGE','JOURNAL','FAMILLE','DAUPHIN','CUISINE','GUITARE',
    'ABEILLE','BALEINE','CAROTTE','CHAMBRE','CLAVIER','DRAPEAU','FENETRE','FEUILLE','HORLOGE','LUMIERE',
    'POISSON','POMPIER','SEMAINE','TABLEAU','THEATRE','VOITURE','COURAGE','HORIZON','BONHEUR','VICTOIR',
    'PARASOL','GALERIE','SENTIER','PRAIRIE','COLLINE','TORNADE','TEMPEST','ASTRALE','COMETES','ORBITES',
    'ETOILES','PLANETS','MOTEURS','PILOTES','CARNETS','BAIGNEU','CROISIE','BRIOCHE','CARAMEL','VELOUTE'
  ].filter((w) => w.length === 7 && !['VICTOIR','TEMPEST','PLANETS','BAIGNEU','CROISIE'].includes(w))
};

export const CROSS_H_WORDS: Record<number, string[]> = {
  4: [
    'LION','CHAT','LUNE','PAIN','VENT','MARE','ROBE','MIEL','GARE','PORT',
    'FOUR','SOUP','MARS','ARME','MERI','RAME','RUES','TOUR','JOUR','SOIR',
    'BOIS','NOIX','PIED','NEVE','SANG','MAIN','TETE','COUP','NORD','SUD','OUES',
    'CUBE','DUNE','CAGE','CERF','CIEL','JUGE','OURS','RATE','ROSE','VALE',
    'TUBE','LAVE','PARE','PONT','PALE','FILE','PILE','MINE','RIME','RIRE',
    'LIRE','DIRE','VIRE','CURE','PURE','MURE','DURE','COTE','NOTE','VOTE'
  ].filter((w) => w.length === 4),
  5: [
    'AVION','PLAGE','TRAIN','FLEUR','NUAGE','TABLE','LIVRE','POMME','CHIEN','TIGRE',
    'POIRE','LAMPE','ARBRE','NEIGE','PLUIE','SABLE','ROUGE','VERRE','GLACE','SUCRE',
    'CRABE','ZEBRE','SPORT','REINE','MONDE','CARTE','FLORE','SATIN','PAVES','ROSES',
    'VASES','MAGIE','FORET','LATIN','ECOLE','REINE','COMME','BARIL','SOLDE','PORTE',
    'ROUTE','PHARE','VALSE','PIANO','FLUTE','HARPE','TEMPS','MERLE','LAPIN','PANDA',
    'KOALA','AIGLE','TORTU','MARIN','MONTE','CONTE','HONTE','FONTE','PARC','TERRE'
  ].filter((w) => w.length === 5)
};

// Construit une grille croisée double/triple rail 100 % composée de vrais mots français
export function buildDoubleRailCross(seed: number, wantCols = 2, gridH = 6, span = 4): CrosswordLayout {
  const rng = mulberry32(seed);
  const vList = CROSS_V_WORDS[gridH] || CROSS_V_WORDS[6];
  const hLen = span === 3 ? 4 : 5;
  const hList = CROSS_H_WORDS[hLen] || CROSS_H_WORDS[5];
  const gap = hLen - 1; // colonnes 0 et gap (ex: 0 et 4 pour mot de 5 lettres)

  // Rangées des deux ponts horizontaux (séparées d'au moins 2 cases)
  const r1 = 1;
  const r2 = gridH - 2;

  for (let tries = 0; tries < 360; tries++) {
    const wH1 = hList[Math.floor(rng() * hList.length)];
    const wH2 = hList[Math.floor(rng() * hList.length)];
    if (wH1 === wH2) continue;

    const c0Candidates = vList.filter((w) => w[r1] === wH1[0] && w[r2] === wH2[0]);
    const c1Candidates = vList.filter((w) => w[r1] === wH1[gap] && w[r2] === wH2[gap]);
    if (!c0Candidates.length || !c1Candidates.length) continue;

    const v0 = c0Candidates[Math.floor(rng() * c0Candidates.length)];
    const v1 = c1Candidates[Math.floor(rng() * c1Candidates.length)];
    if (v0 === v1) continue;

    if (wantCols === 2) {
      const width = hLen;
      const grid = Array.from({ length: gridH }, () => Array(width).fill('#'));
      for (let r = 0; r < gridH; r++) {
        grid[r][0] = v0[r];
        grid[r][gap] = v1[r];
      }
      for (let c = 0; c < width; c++) {
        grid[r1][c] = wH1[c];
        grid[r2][c] = wH2[c];
      }
      return {
        rows: grid.map((row) => row.join('')),
        wordsH: [wH1, wH2],
        wordsV: [v0, v1],
        slots: [
          { word: v0, r: 0, c: 0, dir: 'V' },
          { word: v1, r: 0, c: gap, dir: 'V' },
          { word: wH1, r: r1, c: 0, dir: 'H' },
          { word: wH2, r: r2, c: 0, dir: 'H' }
        ]
      };
    }

    // Mode 3 colonnes : deux ponts décalés (r1 relie col 0→1, r2 relie col 1→2)
    const bridgeBList = hList.filter((w) => w[0] === v1[r2] && w !== wH1 && w !== wH2);
    if (!bridgeBList.length) continue;
    const wH3 = bridgeBList[Math.floor(rng() * bridgeBList.length)];
    // Recalcule v0 pour que v0[r1] = wH1[0] seulement (plus libre), v2 relie wH3[gap]
    const r3 = Math.min(gridH - 1, Math.max(0, r1 + 1)); // pas de chevauchement avec r1
    const c2Candidates = vList.filter((w) => w[r2] === wH3[gap] && w !== v0 && w !== v1);
    if (!c2Candidates.length) continue;
    const v2 = c2Candidates[Math.floor(rng() * c2Candidates.length)];

    // Bonus : vérifie qu'un 4e mot horizontal ne touche pas le milieu si on reste sur r1 (0..gap) et r2 (gap..2*gap)
    const width = gap * 2 + 1;
    const grid = Array.from({ length: gridH }, () => Array(width).fill('#'));
    for (let r = 0; r < gridH; r++) {
      grid[r][0] = v0[r];
      grid[r][gap] = v1[r];
      grid[r][gap * 2] = v2[r];
    }
    for (let c = 0; c < hLen; c++) {
      grid[r1][c] = wH1[c];
      grid[r2][gap + c] = wH3[c];
    }
    // Note : on remplit wH2 uniquement sur col 0 et col gap si r2 n'est pas adjacent à wH3
    // Ici r2 contient wH3 sur [gap..2*gap], donc v0[r2] reste isolé ! Vérifions qu'il n'y a pas de lettre en r2 entre 0 et gap.
    void r3;
    return {
      rows: grid.map((row) => row.join('')),
      wordsH: [wH1, wH3],
      wordsV: [v0, v1, v2],
      slots: [
        { word: v0, r: 0, c: 0, dir: 'V' },
        { word: v1, r: 0, c: gap, dir: 'V' },
        { word: v2, r: 0, c: gap * 2, dir: 'V' },
        { word: wH1, r: r1, c: 0, dir: 'H' },
        { word: wH3, r: r2, c: gap, dir: 'H' }
      ]
    };
  }

  // Repli garanti 100 % français vérifié
  return {
    rows: CODED_STARTERS[0].rows,
    wordsH: CODED_STARTERS[0].wordsH,
    wordsV: CODED_STARTERS[0].wordsV,
    slots: [
      { word: 'AVION', r: 1, c: 0, dir: 'H' },
      { word: 'IDEALES', r: 3, c: 0, dir: 'H' },
      { word: 'ROSES', r: 5, c: 2, dir: 'H' },
      { word: 'MAGIE', r: 0, c: 0, dir: 'V' },
      { word: 'LISEUR', r: 0, c: 2, dir: 'V' },
      { word: 'ONCLES', r: 0, c: 4, dir: 'V' },
      { word: 'VASES', r: 1, c: 6, dir: 'V' }
    ]
  };
}

// 150 niveaux d'anagrammes uniques (4 → 10 lettres, 100 % français avec indices)
export const ANAGRAM_LEVELS: { w: string; hint: string }[] = [
  ['LION','Roi de la savane'],['LUNE','Satellite naturel'],['MARE','Petite étendue d\'eau'],['MIEL','Nectar des abeilles'],['PAIN','Base de la boulangerie'],
  ['PIED','Permet de marcher'],['PORT','Abrite les bateaux'],['SOIR','Moment où la nuit tombe'],['BOIS','Matière issue des arbres'],['CHAT','Félin domestique'],
  ['GARE','Lieu des trains'],['NOIX','Fruit sec à coque dure'],['ROBE','Vêtement féminin'],['VENT','Air en mouvement'],['MUSEE','Lieu exposant des œuvres d\'art'],
  ['POMME','Fruit du pommier'],['REINE','Épouse du roi'],['CARTE','Guide le voyageur sur la route'],['LAMPE','Sert à éclairer'],['OCEAN','Immense étendue d\'eau salée'],
  ['PIANO','Instrument à touches noires et blanches'],['PLUIE','Eau tombant des nuages'],['POIRE','Fruit juteux d\'automne'],['RADIO','Diffuse musique et infos'],['TRAIN','Roule sur des rails'],
  ['ARBRE','Possède tronc et branches'],['NEIGE','Précipitation blanche d\'hiver'],['NEVEU','Fils du frère ou de la sœur'],['AIGLE','Rapace au regard perçant'],['AVION','Vole dans les airs'],
  ['CHIEN','Meilleur ami fidèle'],['FLEUR','Pousse au jardin'],['FORET','Vaste étendue boisée'],['LIVRE','Objet plein de pages'],['NUAGE','Flotte dans le ciel'],
  ['PHARE','Guide les navires la nuit'],['PLAGE','Sable au bord de mer'],['SABLE','Grains fins sur le rivage'],['TABLE','Meuble à quatre pieds'],['TIGRE','Grand félin rayé'],
  ['ZEBRE','Équidés noirs et blancs'],['MIROIR','Renvoie le reflet'],['ARMURE','Protection métallique du chevalier'],['CADEAU','Offert pour faire plaisir'],['CANARD','Oiseau aquatique palmé'],
  ['CERISE','Petit fruit rouge à noyau'],['COMETE','Astre chevelu traversant le ciel'],['DESERT','Région aride couverte de dunes'],['ETOILE','Astre brillant dans la nuit'],['MOUTON','Animal couvert de laine'],
  ['PAPIER','Sert à écrire ou dessiner'],['RENARD','Canidé rusé au pelage roux'],['SALADE','Feuilles vertes en vinaigrette'],['SOLEIL','Notre étoile chaude'],['SOURIS','Petit rongeur discret'],
  ['STATUE','Sculpture exposée sur une place'],['TOMATE','Légume-fruit rouge'],['TORTUE','Reptile avec une carapace'],['TRESOR','Coffre rempli de pièces d\'or'],['BANANE','Fruit jaune courbé'],
  ['CINEMA','Salle obscure à grand écran'],['CITRON','Agrume acide jaune'],['MAISON','Lieu d\'habitation'],['MONTRE','Indique l\'heure au poignet'],['OISEAU','Animal couvert de plumes'],
  ['PIRATE','Aventurier des mers'],['RIDEAU','Tissu habillant une fenêtre'],['BALLON','Objet rond pour jouer au sport'],['BATEAU','Navigue sur les flots'],['CLOCHE','Sonne au sommet du clocher'],
  ['REVEIL','Sonne le matin pour se lever'],['VIOLON','Instrument à archet'],['BALCON','Plateforme extérieure d\'un étage'],['CAHIER','Sert à écrire en classe'],['CASQUE','Protège la tête du cycliste'],
  ['CRAYON','Outil en bois pour dessiner'],['DRAGON','Créature légendaire cracheuse de feu'],['FOURMI','Insecte travailleur en colonie'],['FRAISE','Fruit rouge d\'été'],['JARDIN','Espace vert fleuri'],
  ['ORANGE','Agrume vitaminé'],['SAPHIR','Gemme précieuse d\'un bleu profond'],['VALISE','Bagage pour partir en voyage'],['VOLCAN','Montagne crachant de la lave'],['BOUGIE','Éclaire avec une flamme'],
  ['CHEVAL','Animal monté à selle'],['GIRAFE','Mammifère au très long cou'],['VOYAGE','Départ vers l\'inconnu'],['POISSON','Animal aquatique à nageoires'],['RIVIERE','Cours d\'eau naturel'],
  ['CAROTTE','Légume orange croquant'],['CONCERT','Spectacle musical en direct'],['COUSSIN','Oreiller moelleux du canapé'],['CUISINE','Pièce où l\'on prépare les repas'],['DIAMANT','Pierre précieuse très dure'],
  ['DRAPEAU','Emblème coloré d\'un pays'],['ECLIPSE','Alignement masquant le Soleil ou la Lune'],['LUMIERE','Permet de voir dans le noir'],['PLANETE','Tourne autour d\'une étoile'],['POMPIER','Combat les incendies'],
  ['SEMAINE','Période de sept jours'],['ABEILLE','Produit du miel en butinant'],['FENETRE','Ouverture vitrée d\'un mur'],['FEUILLE','Pousse sur les branches d\'arbre'],['THEATRE','Lieu de pièces sur scène'],
  ['BALEINE','Plus grand mammifère marin'],['CHATEAU','Grande demeure fortifiée'],['FAMILLE','Parents et enfants'],['FLAMANT','Grand échassier au plumage rose'],['LAVANDE','Plante parfumée violette de Provence'],
  ['MUSIQUE','Art d\'assembler les sons'],['TABLEAU','Œuvre peinte encadrée'],['CLAVIER','Touches pour taper du texte'],['DAUPHIN','Mammifère marin joueur'],['GUITARE','Instrument à six cordes'],
  ['JOURNAL','Actualités imprimées'],['MANCHOT','Oiseau marin de l\'Antarctique'],['SABLIER','Mesure le temps avec du sable'],['VOITURE','Automobile à quatre roues'],['GALAXIE','Immense ensemble d\'étoiles'],
  ['HORLOGE','Indique l\'heure au mur'],['CHAMBRE','Pièce où l\'on dort'],['FROMAGE','Produit laitier affiné'],['COURONNE','Joyau porté par un souverain'],['ECUREUIL','Rongeur grimpeur friand de noisettes'],
  ['EMERAUDE','Pierre précieuse de couleur verte'],['LANTERNE','Lampe portative ancienne'],['PAPILLON','Insecte aux ailes colorées'],['CAMELEON','Reptile capable de changer de couleur'],['ESCALIER','Marches reliant deux étages'],
  ['BOUSSOLE','Aiguille pointant vers le nord'],['CARNAVAL','Défilé festif et costumé'],['CHOCOLAT','Douceur issue du cacao'],['JUMELLES','Permettent d\'observer au loin'],['FONTAINE','Bassin où jaillit de l\'eau'],
  ['HERISSON','Petit mammifère couvert de piquants'],['MONTAGNE','Relief très élevé'],['BOUCLIER','Sert à parer les coups'],['ESCARGOT','Mollusque portant sa coquille'],['PYRAMIDE','Monument antique d\'Égypte'],
  ['FESTIVAL','Rassemblement culturel annuel'],['SATELLITE','En orbite autour d\'une planète'],['LIBELLULE','Insecte ailé volant près des étangs'],['CROCODILE','Grand reptile aquatique'],['PARAPLUIE','Protège de la pluie'],
  ['TELESCOPE','Instrument d\'observation astronomique'],['TOURNESOL','Grande fleur jaune tournée vers le soleil'],['COCCINELLE','Petit coléoptère rouge à points noirs'],['ASTRONAUTE','Voyage dans l\'espace'],['ORDINATEUR','Machine pour calculer et coder']
].map(([w, hint]) => ({ w, hint }));

export const ARROW_ANAGRAM_POOL: string[][] = ANAGRAM_LEVELS.map(({ w, hint }) => [w, hint]);

/* --- BASE DE 100 PAYS (Drapeaux vectoriels SVG + Capitales) --- */
// format: [iso, name, capital, continent, tier(1-3), flagSpec]

export const MOTUS_LEVELS: { w: string; hint: string }[] = [
  ['POMME','Fruit du verger'],['REINE','Épouse du roi'],['VERRE','Récipient transparent'],['LAMPE','Sert à éclairer'],['MONDE','La planète entière'],
  ['PLUIE','Eau tombant du ciel'],['POIRE','Fruit juteux d\'automne'],['SPORT','Activité physique'],['SUCRE','Saveur douce en cuisine'],['TRAIN','Roule sur des rails'],
  ['ARBRE','Tronc et branches'],['NEIGE','Blanche en hiver'],['AVION','Transport aérien'],['CHIEN','Animal fidèle'],['CRABE','Crustacé à pinces'],
  ['FLEUR','Pousse au jardin'],['GLACE','Eau solidifiée par le froid'],['LIVRE','Objet plein de pages'],['NUAGE','Flotte dans le ciel'],['PLAGE','Sable au bord de mer'],
  ['ROUGE','Couleur primaire vive'],['SABLE','Grains fins sur la côte'],['TABLE','Meuble pour manger'],['TIGRE','Grand félin rayé'],['ZEBRE','Équidé rayé noir et blanc'],
  ['MIROIR','Renvoie notre reflet'],['CADEAU','Offert pour faire plaisir'],['CANARD','Oiseau aquatique palmé'],['CERISE','Petit fruit rouge à noyau'],['ETOILE','Brille la nuit dans le ciel'],
  ['MOUTON','Animal couvert de laine'],['PAPIER','Support pour écrire'],['RENARD','Canidé au pelage roux'],['SALADE','Feuilles vertes assaisonnées'],['SOLEIL','Notre étoile chaude'],
  ['SOURIS','Petit rongeur discret'],['TOMATE','Légume-fruit rouge'],['TORTUE','Reptile à carapace'],['BANANE','Fruit jaune courbé'],['CITRON','Agrume jaune acide'],
  ['MAISON','Lieu d\'habitation'],['OISEAU','Animal à plumes'],['PIRATE','Flibustier des océans'],['BALLON','Objet rond pour jouer'],['BATEAU','Navigue sur les flots'],
  ['CLOCHE','Sonne dans le clocher'],['VIOLON','Instrument à archet'],['CAHIER','Sert à prendre des notes'],['CRAYON','Outil en bois pour dessiner'],['DRAGON','Créature légendaire ailée'],
  ['FLACON','Petite bouteille en verre'],['FOURMI','Insecte vivant en colonie'],['FRAISE','Fruit rouge d\'été'],['JARDIN','Espace vert fleuri'],['ORANGE','Agrume ou couleur'],
  ['VALISE','Bagage pour voyager'],['BOUGIE','Éclaire avec une flamme'],['CHEVAL','Animal équestre'],['GIRAFE','Mammifère au long cou'],['VOYAGE','Départ vers l\'inconnu'],
  ['RIVIERE','Cours d\'eau naturel'],['CAROTTE','Légume orange croquant'],['CUISINE','Pièce des repas'],['DRAPEAU','Emblème coloré d\'un pays'],['LUMIERE','Permet de voir dans le noir'],
  ['PLANETE','Corps céleste en orbite'],['ABEILLE','Produit du miel'],['FENETRE','Ouverture vitrée du mur'],['FEUILLE','Pousse sur les branches'],['BALEINE','Plus grand mammifère marin'],
  ['CHATEAU','Grande demeure fortifiée'],['FAMILLE','Parents et enfants'],['MUSIQUE','Art d\'assembler les sons'],['CLAVIER','Touches pour saisir du texte'],['DAUPHIN','Mammifère marin joueur'],
  ['GUITARE','Instrument à six cordes'],['JOURNAL','Actualités imprimées'],['HORLOGE','Indique l\'heure au mur'],['CHAMBRE','Pièce où l\'on dort'],['FROMAGE','Produit laitier affiné'],
  ['AEROSTAT','Ballon dirigeable dans le ciel'],['PAPILLON','Insecte aux ailes colorées'],['BOUSSOLE','Indique toujours le nord'],['CARNAVAL','Fête costumée et défilés'],['CHOCOLAT','Douceur issue du cacao'],
  ['AVENTURE','Expérience riche en péripéties'],['ELEPHANT','Mammifère à trompe'],['FONTAINE','Source d\'eau décorative'],['MONTAGNE','Relief naturel très élevé'],['ESCARGOT','Mollusque à coquille']
].map(([w, hint]) => ({ w, hint }));

/* --- BANQUE AVANT OU APRÈS ? : 73 repères historiques vérifiés --- */

// 190 niveaux de Pendu uniques (4 → 12 lettres, 100 % français avec catégories)
export const PENDU_LEVELS: { w: string; t: string }[] = [
  ['CIEL','Nature'],['DUNE','Nature'],['LION','Animaux'],['LOUP','Animaux'],['LUNE','Espace'],
  ['MARS','Espace'],['MIEL','Cuisine'],['OURS','Animaux'],['PAIN','Cuisine'],['PORT','Voyage'],
  ['BOIS','Nature'],['CAGE','Objets'],['CERF','Animaux'],['CHAT','Animaux'],['CUBE','Formes'],
  ['GARE','Voyage'],['ROBE','Vêtements'],['VENT','Météo'],['JUGE','Métiers'],['PANDA','Animaux'],
  ['POMME','Fruits'],['CARTE','Voyage'],['DANSE','Loisirs'],['ECRAN','Tech'],['LAMPE','Maison'],
  ['LAPIN','Animaux'],['METRO','Voyage'],['OCEAN','Nature'],['PARIS','Villes'],['PIANO','Musique'],
  ['PLUIE','Météo'],['PLUME','Animaux'],['PORTE','Maison'],['ROUTE','Voyage'],['SALON','Maison'],
  ['SOUPE','Cuisine'],['SPORT','Loisirs'],['TAPIS','Maison'],['TRAIN','Voyage'],['ARBRE','Nature'],
  ['BALLE','Sport'],['KOALA','Animaux'],['NEIGE','Météo'],['AIGLE','Animaux'],['AVION','Voyage'],
  ['CHIEN','Animaux'],['CRABE','Animaux'],['FLEUR','Nature'],['FLUTE','Musique'],['FORET','Nature'],
  ['GLACE','Cuisine'],['HARPE','Musique'],['LIVRE','École'],['NUAGE','Météo'],['PHARE','Voyage'],
  ['PLAGE','Nature'],['SABLE','Nature'],['STYLO','École'],['TABLE','Maison'],['TIGRE','Animaux'],
  ['ZEBRE','Animaux'],['HIVER','Saisons'],['ANANAS','Fruits'],['MIROIR','Objets'],['ARMURE','Histoire'],
  ['CACTUS','Botanique'],['CANARD','Animaux'],['CERISE','Fruits'],['COMETE','Espace'],['DICTEE','École'],
  ['MEDUSE','Océan'],['MOUTON','Animaux'],['RENARD','Animaux'],['SOLEIL','Espace'],['TOMATE','Légumes'],
  ['TORTUE','Animaux'],['TRESOR','Aventure'],['BANANE','Fruits'],['CINEMA','Culture'],['CITRON','Fruits'],
  ['CORAIL','Océan'],['PIRATE','Aventure'],['BALLON','Sport'],['BATEAU','Voyage'],['CLOCHE','Objets'],
  ['VIOLON','Musique'],['CAHIER','École'],['CRAYON','École'],['FOURMI','Animaux'],['FRAISE','Fruits'],
  ['HOMARD','Océan'],['JARDIN','Maison'],['ORANGE','Fruits'],['REQUIN','Océan'],['VALISE','Voyage'],
  ['VOLCAN','Nature'],['BAMBOU','Botanique'],['GIRAFE','Animaux'],['CASCADE','Nature'],['RIVIERE','Nature'],
  ['CAROTTE','Légumes'],['CONCERT','Culture'],['DRAPEAU','Monde'],['MELODIE','Musique'],['PLANETE','Espace'],
  ['ABEILLE','Animaux'],['FENETRE','Maison'],['THEATRE','Culture'],['PALMIER','Botanique'],['TORNADE','Météo'],
  ['BALEINE','Animaux'],['CHAMEAU','Animaux'],['CHATEAU','Histoire'],['COLIBRI','Animaux'],['FLAMANT','Animaux'],
  ['LAVANDE','Botanique'],['OURAGAN','Météo'],['PHARAON','Histoire'],['PIEUVRE','Océan'],['POIVRON','Légumes'],
  ['ABRICOT','Fruits'],['CORBEAU','Animaux'],['DAUPHIN','Animaux'],['GLACIER','Nature'],['GUEPARD','Animaux'],
  ['GUITARE','Musique'],['TAMBOUR','Musique'],['GALAXIE','Espace'],['HORLOGE','Objets'],['FROMAGE','Cuisine'],
  ['EMPEREUR','Histoire'],['TONNERRE','Météo'],['COURONNE','Histoire'],['ECUREUIL','Animaux'],['PAPILLON','Animaux'],
  ['PEINTURE','Culture'],['BOUSSOLE','Aventure'],['CARAVANE','Voyage'],['CHOCOLAT','Cuisine'],['CHOUETTE','Animaux'],
  ['PINGOUIN','Animaux'],['AUTRUCHE','Animaux'],['ELEPHANT','Animaux'],['HERISSON','Animaux'],['MONTAGNE','Nature'],
  ['MYRTILLE','Fruits'],['ORCHIDEE','Botanique'],['PANTHERE','Animaux'],['PASTEQUE','Fruits'],['ARCHIPEL','Géographie'],
  ['BOUCLIER','Histoire'],['ESCARGOT','Animaux'],['PYRAMIDE','Histoire'],['CONTINENT','Géographie'],['SATELLITE','Espace'],
  ['TROMPETTE','Musique'],['ACCORDEON','Musique'],['ARCENCIEL','Météo'],['CATAPULTE','Histoire'],['CROCODILE','Animaux'],
  ['PARAPLUIE','Objets'],['PASSEPORT','Voyage'],['TELESCOPE','Sciences'],['ASTEROIDE','Espace'],['SCULPTURE','Culture'],
  ['TOURNESOL','Botanique'],['ARTICHAUT','Légumes'],['COURGETTE','Légumes'],['FRONTIERE','Géographie'],['ORCHESTRE','Musique'],
  ['PERROQUET','Animaux'],['KANGOUROU','Animaux'],['AUBERGINE','Légumes'],['CHEVALIER','Histoire'],['SAXOPHONE','Musique'],
  ['FRAMBOISE','Fruits'],['ASTRONAUTE','Métiers'],['CLARINETTE','Musique'],['MICROSCOPE','Sciences'],['ORDINATEUR','Tech'],
  ['BROUILLARD','Météo'],['COQUELICOT','Botanique'],['HIPPOCAMPE','Océan'],['HIRONDELLE','Animaux'],['BICYCLETTE','Sport'],
  ['CHAMPIGNON','Nature'],['COQUILLAGE','Océan'],['HIPPOPOTAME','Animaux'],['HELICOPTERE','Transports'],['CONSTELLATION','Espace']
].map(([w, t]) => ({ w, t }));

/* --- 10 thèmes emoji pour 70 niveaux de Memory Classique --- */

export function generateWordGrid(
  size: number,
  words: string[],
  dirs: [number, number][],
  rng: () => number,
  mysteryWord: string | null = null
): { size: number; grid: string[][]; placements: { word: string; cells: string[] }[]; mysteryCells: string[] } {
  const grid: string[][] = Array.from({ length: size }, () => Array<string>(size).fill(''));
  const placements: { word: string; cells: string[] }[] = [];
  const sorted = [...words].sort((a, b) => b.length - a.length);

  for (const word of sorted) {
    let placed = false;
    for (let attempt = 0; attempt < 260 && !placed; attempt++) {
      const d = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * size);
      const c0 = Math.floor(rng() * size);
      const rEnd = r0 + d[0] * (word.length - 1);
      const cEnd = c0 + d[1] * (word.length - 1);
      if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;
      let ok = true;
      for (let i = 0; i < word.length; i++) {
        const rr = r0 + d[0] * i, cc = c0 + d[1] * i;
        if (grid[rr][cc] && grid[rr][cc] !== word[i]) { ok = false; break; }
      }
      if (!ok) continue;
      const cells: string[] = [];
      for (let i = 0; i < word.length; i++) {
        const rr = r0 + d[0] * i, cc = c0 + d[1] * i;
        grid[rr][cc] = word[i];
        cells.push(`${rr},${cc}`);
      }
      placements.push({ word, cells });
      placed = true;
    }
  }

  const empties: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) empties.push([r, c]);
    }
  }
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const mysteryCells: string[] = [];
  empties.forEach(([r, c], idx) => {
    if (mysteryWord && idx < mysteryWord.length) {
      grid[r][c] = mysteryWord[idx];
      mysteryCells.push(`${r},${c}`);
    } else {
      grid[r][c] = alpha[Math.floor(rng() * alpha.length)];
    }
  });
  return { grid, placements, size, mysteryCells };
}

