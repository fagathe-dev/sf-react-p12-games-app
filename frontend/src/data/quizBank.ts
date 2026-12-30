import { mulberry32, seededShuffle } from '@/utils/prng';
import { COUNTRIES_DB } from './countriesBank';

export interface QuizQuestionItem {
  sec: string;
  cat: string;
  q: string;
  opts: string[];
  a: number;
  expl: string;
}

export const QUIZ_SECTIONS: Record<string, { title: string; color: string; icon: string }> = {
  culture: { title: 'Culture & Sciences', color: '#3B5BDB', icon: '🌍' },
  divert: { title: 'Divertissement', color: '#0C7BB3', icon: '🎵' },
  nature: { title: 'Nature', color: '#0B7A4B', icon: '🌿' },
  langues: { title: 'Langues', color: '#7048E8', icon: '💬' },
  vie: { title: 'Vie Quotidienne', color: '#E8590C', icon: '🧰' },
  motscles: { title: 'Mots Clés', color: '#334155', icon: '🏷️' }
};

const MANUAL_QUIZ: QuizQuestionItem[] = [
  // Apollo 11 & Sciences (dont les 2 cartes de référence !)
  { sec:'culture', cat:'Sciences', q:'Quel astronaute est resté seul dans le vaisseau principal durant la mission Apollo 11 ?', opts:['Michael Collins','Buzz Aldrin','Neil Armstrong'], a:0, expl:'Michael Collins pilotait le module de commande Columbia pendant que ses deux coéquipiers marchaient sur la Lune.' },
  { sec:'culture', cat:'Sciences', q:'À partir de quelle altitude considère-t-on que l\'espace commence ?', opts:['10 km','100 km','1 000 km'], a:1, expl:'La ligne de Kármán se situe à 100 km d\'altitude.' },
  { sec:'culture', cat:'Sciences', q:'Combien de planètes composent le système solaire ?', opts:['7','8','9'], a:1, expl:'Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus et Neptune.' },
  { sec:'culture', cat:'Sciences', q:'Quelle planète est surnommée la « planète rouge » ?', opts:['Vénus','Mars','Mercure'], a:1, expl:'Sa couleur vient de l\'oxyde de fer (rouille) présent sur son sol.' },
  { sec:'culture', cat:'Sciences', q:'Quelle est la vitesse approximative de la lumière dans le vide ?', opts:['300 000 km/s','30 000 km/s','3 000 km/s'], a:0, expl:'La lumière parcourt près de 299 792 km chaque seconde.' },
  { sec:'culture', cat:'Sciences', q:'Quel gaz représente environ 78 % de l\'atmosphère terrestre ?', opts:['Oxygène','Azote (Diazote)','Dioxyde de carbone'], a:1, expl:'L\'air contient environ 78 % de diazote et 21 % de dioxygène.' },
  { sec:'culture', cat:'Sciences', q:'Combien d\'os compte le squelette d\'un adulte humain ?', opts:['106','206','306'], a:1, expl:'Un nouveau-né en possède environ 300, certains fusionnent ensuite.' },
  { sec:'culture', cat:'Sciences', q:'Quelle est la formule chimique de l\'eau ?', opts:['CO₂','H₂O','O₂'], a:1, expl:'Deux atomes d\'hydrogène et un atome d\'oxygène.' },
  { sec:'culture', cat:'Sciences', q:'Quel est l\'organe principal qui pompe le sang dans le corps ?', opts:['Le foie','Le cœur','Le poumon'], a:1, expl:'Le cœur bat environ 100 000 fois par jour.' },
  { sec:'culture', cat:'Sciences', q:'Quelle planète possède les anneaux les plus spectaculaires ?', opts:['Jupiter','Saturne','Uranus'], a:1, expl:'Les anneaux de Saturne sont composés de glace et de roches.' },
  { sec:'culture', cat:'Sciences', q:'Quelle est la température d\'ébullition de l\'eau au niveau de la mer ?', opts:['90 °C','100 °C','120 °C'], a:1, expl:'À pression atmosphérique normale (1 atm), l\'eau bout à 100 °C.' },
  { sec:'culture', cat:'Sciences', q:'Quel instrument mesure la pression atmosphérique ?', opts:['Thermomètre','Baromètre','Anémomètre'], a:1, expl:'Le baromètre permet de suivre les dépressions et anticyclones.' },
  { sec:'culture', cat:'Sciences', q:'Quel scientifique a formulé la théorie de la relativité ?', opts:['Isaac Newton','Albert Einstein','Galilée'], a:1, expl:'Einstein publia la relativité restreinte en 1905.' },
  { sec:'culture', cat:'Sciences', q:'De quel groupe sanguin parle-t-on comme « donneur universel » de globules rouges ?', opts:['AB+','O−','A+'], a:1, expl:'Le groupe O négatif peut être transfusé en urgence à la majorité des patients.' },
  { sec:'culture', cat:'Sciences', q:'Quel est le plus grand organe du corps humain ?', opts:['Le cerveau','La peau','L\'intestin'], a:1, expl:'La peau couvre environ 1,8 m² chez un adulte.' },
  { sec:'culture', cat:'Sciences', q:'Quelle étoile est la plus proche de la Terre ?', opts:['Alpha du Centaure','Le Soleil','Sirius'], a:1, expl:'Le Soleil se trouve à environ 150 millions de km (1 UA).' },
  { sec:'culture', cat:'Sciences', q:'Combien de chromosomes possède une cellule humaine standard ?', opts:['23','46','48'], a:1, expl:'Soit 23 paires de chromosomes.' },
  { sec:'culture', cat:'Sciences', q:'Quel métal est liquide à température ambiante ?', opts:['Le zinc','Le mercure','Le plomb'], a:1, expl:'Le mercure reste liquide jusqu\'à −38,8 °C.' },
  { sec:'culture', cat:'Sciences', q:'Quelle planète est la plus grande du système solaire ?', opts:['Saturne','Jupiter','Neptune'], a:1, expl:'Jupiter est si vaste qu\'elle pourrait contenir plus de 1 300 Terres.' },
  { sec:'culture', cat:'Sciences', q:'Quelle particule porte une charge électrique négative ?', opts:['Proton','Neutron','Électron'], a:2, expl:'Les électrons gravitent autour du noyau atomique.' },
  // Mathématiques
  { sec:'culture', cat:'Mathématiques', q:'Combien de côtés possède un hexagone ?', opts:['5','6','8'], a:1, expl:'Du grec hexa (six).' },
  { sec:'culture', cat:'Mathématiques', q:'Combien vaut la racine carrée de 144 ?', opts:['11','12','14'], a:1, expl:'12 × 12 = 144.' },
  { sec:'culture', cat:'Mathématiques', q:'Quelle est la somme des angles d\'un triangle euclidien ?', opts:['90°','180°','360°'], a:1, expl:'La somme vaut toujours 180 degrés.' },
  { sec:'culture', cat:'Mathématiques', q:'Quel est le seul nombre premier pair ?', opts:['0','2','4'], a:1, expl:'2 n\'est divisible que par 1 et par lui-même.' },
  { sec:'culture', cat:'Mathématiques', q:'Combien font 7 × 8 ?', opts:['54','56','58'], a:1, expl:'7 × 8 = 56.' },
  { sec:'culture', cat:'Mathématiques', q:'Quelle est la valeur approchée de π (pi) à deux décimales ?', opts:['3,12','3,14','3,16'], a:1, expl:'π ≈ 3,14159…' },
  { sec:'culture', cat:'Mathématiques', q:'Combien de faces compte un cube ?', opts:['4','6','8'], a:1, expl:'Un dé classique possède 6 faces carrées.' },
  { sec:'culture', cat:'Mathématiques', q:'Combien de zéros contient un milliard ?', opts:['6','9','12'], a:1, expl:'1 000 000 000 = 10⁹.' },
  { sec:'culture', cat:'Mathématiques', q:'Combien vaut 2 puissance 5 (2⁵) ?', opts:['16','32','64'], a:1, expl:'2×2×2×2×2 = 32.' },
  { sec:'culture', cat:'Mathématiques', q:'Comment appelle-t-on un polygone à 8 côtés ?', opts:['Heptagone','Octogone','Ennéagone'], a:1, expl:'Comme un panneau STOP !' },
  // Histoire
  { sec:'culture', cat:'Histoire', q:'En quelle année eut lieu la prise de la Bastille ?', opts:['1776','1789','1815'], a:1, expl:'Le 14 juillet 1789 marqua le début de la Révolution française.' },
  { sec:'culture', cat:'Histoire', q:'En quelle année le mur de Berlin est-il tombé ?', opts:['1985','1989','1991'], a:1, expl:'Dans la nuit du 9 au 10 novembre 1989.' },
  { sec:'culture', cat:'Histoire', q:'Qui était le premier empereur romain ?', opts:['Jules César','Auguste','Néron'], a:1, expl:'Auguste (Octave) devint premier empereur en 27 av. J.-C.' },
  { sec:'culture', cat:'Histoire', q:'Quel peuple antique construisit les pyramides de Gizeh ?', opts:['Les Romains','Les Égyptiens','Les Grecs'], a:1, expl:'Elles furent édifiées vers 2560 av. J.-C. sous l\'Ancien Empire.' },
  { sec:'culture', cat:'Histoire', q:'Qui fut surnommé le « Roi-Soleil » ?', opts:['Henri IV','Louis XIV','François Ier'], a:1, expl:'Louis XIV régna sur la France pendant 72 ans.' },
  { sec:'culture', cat:'Histoire', q:'En quelle année Christophe Colomb atteignit-il les Amériques ?', opts:['1453','1492','1515'], a:1, expl:'Le 12 octobre 1492.' },
  { sec:'culture', cat:'Histoire', q:'En quelle année a eu lieu la bataille de Marignan ?', opts:['1492','1515','1610'], a:1, expl:'Remportée par François Ier en 1515.' },
  { sec:'culture', cat:'Histoire', q:'Quel navigateur dirigea la première expédition à faire le tour du monde ?', opts:['Magellan','Vasco de Gama','Jacques Cartier'], a:0, expl:'Partie en 1519 sous Magellan, achevée par Elcano en 1522.' },
  { sec:'culture', cat:'Histoire', q:'Quelle héroïne française a libéré Orléans en 1429 ?', opts:['Aliénor d\'Aquitaine','Jeanne d\'Arc','Marie Curie'], a:1, expl:'Jeanne d\'Arc fut une figure clé de la guerre de Cent Ans.' },
  { sec:'culture', cat:'Histoire', q:'Quelle cité romaine fut ensevelie par le Vésuve en 79 ap. J.-C. ?', opts:['Carthage','Pompéi','Ostie'], a:1, expl:'Pompéi et Herculanum furent figées sous les cendres.' },
  // Géographie & France
  { sec:'culture', cat:'Géographie', q:'Quel est le plus long fleuve d\'Afrique ?', opts:['Le Congo','Le Nil','Le Niger'], a:1, expl:'Le Nil mesure environ 6 650 km.' },
  { sec:'culture', cat:'Géographie', q:'Quel est le plus grand océan du monde ?', opts:['Atlantique','Indien','Pacifique'], a:2, expl:'Il couvre environ un tiers de la surface du globe.' },
  { sec:'culture', cat:'Géographie', q:'Quelle chaîne sépare naturellement la France et l\'Espagne ?', opts:['Les Alpes','Les Pyrénées','Les Vosges'], a:1, expl:'Les Pyrénées relient l\'Atlantique à la Méditerranée.' },
  { sec:'culture', cat:'Géographie', q:'Quel est le sommet le plus élevé d\'Europe occidentale ?', opts:['Le mont Blanc','Le Cervin','L\'Etna'], a:0, expl:'Le mont Blanc culmine à environ 4 805 m.' },
  { sec:'culture', cat:'Géographie', q:'Quel est le plus grand désert chaud du monde ?', opts:['Le Gobi','Le Sahara','Le Kalahari'], a:1, expl:'Le Sahara s\'étend sur plus de 9 millions de km².' },
  { sec:'culture', cat:'Géographie', q:'Quel fleuve traverse Paris ?', opts:['La Loire','La Seine','Le Rhône'], a:1, expl:'La Seine traverse la capitale d\'est en ouest.' },
  { sec:'culture', cat:'Géographie', q:'Quel pays possède le plus grand fuseau horaire unique malgré sa taille ?', opts:['Russie','Chine','Canada'], a:1, expl:'Toute la Chine vit à l\'heure de Pékin (UTC+8).' },
  { sec:'culture', cat:'Géographie', q:'Dans quel océan se trouve l\'île de Madagascar ?', opts:['Atlantique','Indien','Pacifique'], a:1, expl:'Au large de la côte sud-est de l\'Afrique.' },
  { sec:'culture', cat:'France', q:'Quelle est la plus longue rivière/fleuve coulant entièrement en France ?', opts:['La Seine','La Loire','La Garonne'], a:1, expl:'La Loire parcourt plus de 1 006 km.' },
  { sec:'culture', cat:'France', q:'Quelle région française est célèbre pour ses menhirs et ses crêpes ?', opts:['La Bretagne','La Normandie','La Corse'], a:0, expl:'Carnac en Bretagne regroupe des milliers de mégalithes.' },
  // Divertissement (Cinéma, Musique, Littérature, Jeux vidéo, Séries)
  { sec:'divert', cat:'Cinéma', q:'Quel réalisateur a signé « Jurassic Park » en 1993 ?', opts:['Steven Spielberg','James Cameron','George Lucas'], a:0, expl:'Adaptation du roman de Michael Crichton.' },
  { sec:'divert', cat:'Cinéma', q:'Quel est le nom du poisson clown amnésique dans « Le Monde de Nemo » ?', opts:['Marin','Dory','Crush'], a:1, expl:'Dory est un poisson-chirurgien bleu célèbre pour ses oublis.' },
  { sec:'divert', cat:'Cinéma', q:'Dans quel film découvre-t-on le parc « Poudlard » (école de sorcellerie) ?', opts:['Narnia','Harry Potter','Eragon'], a:1, expl:'Poudlard est dirigé par Albus Dumbledore.' },
  { sec:'divert', cat:'Cinéma', q:'Quel lionceau doit reconquérir sa terre natale dans un classique Disney de 1994 ?', opts:['Simba','Mufasa','Kovu'], a:0, expl:'Le Roi Lion se déroule dans la savane africaine.' },
  { sec:'divert', cat:'Cinéma', q:'Quel film d\'animation met en scène une rat cuisinier à Paris ?', opts:['Là-haut','Ratatouille','Soul'], a:1, expl:'Rémy rêve de devenir grand chef chez Gusteau.' },
  { sec:'divert', cat:'Cinéma', q:'Qui a réalisé « Titanic » et « Avatar » ?', opts:['James Cameron','Christopher Nolan','Ridley Scott'], a:0, expl:'Deux des plus grands succès du box-office mondial.' },
  { sec:'divert', cat:'Cinéma', q:'Comment s\'appelle la planète d\'origine de Luke Skywalker ?', opts:['Tatooine','Naboo','Endor'], a:0, expl:'Une planète désertique éclairée par deux soleils.' },
  { sec:'divert', cat:'Cinéma', q:'Dans « Toy Story », qui est le ranger de l\'espace ?', opts:['Woody','Buzz l\'Éclair','Rex'], a:1, expl:'« Vers l\'infini et au-delà ! »' },
  { sec:'divert', cat:'Musique', q:'Combien de cordes possède une guitare classique standard ?', opts:['4','6','8'], a:1, expl:'Mi, La, Ré, Sol, Si, Mi.' },
  { sec:'divert', cat:'Musique', q:'Combien de touches noires et blanches compte un piano classique ?', opts:['66','88','96'], a:1, expl:'52 blanches et 36 noires.' },
  { sec:'divert', cat:'Musique', q:'Quel compositeur est devenu sourd tout en écrivant sa 9e Symphonie ?', opts:['Mozart','Beethoven','Chopin'], a:1, expl:'L\'Ode à la Joie est l\'hymne de l\'Union européenne.' },
  { sec:'divert', cat:'Musique', q:'De quel groupe britannique Paul McCartney était-il le bassiste ?', opts:['Queen','The Beatles','Pink Floyd'], a:1, expl:'Formé à Liverpool en 1960.' },
  { sec:'divert', cat:'Musique', q:'Combien de cordes compte un violon ?', opts:['3','4','5'], a:1, expl:'Sol, Ré, La, Mi.' },
  { sec:'divert', cat:'Musique', q:'Quel artiste est surnommé le « Roi de la Pop » ?', opts:['Elvis Presley','Michael Jackson','Prince'], a:1, expl:'Son album Thriller reste l\'un des plus vendus au monde.' },
  { sec:'divert', cat:'Jeux Vidéo', q:'Quel plombier est la mascotte emblématique de Nintendo ?', opts:['Sonic','Mario','Link'], a:1, expl:'Apparu dès 1981 dans Donkey Kong.' },
  { sec:'divert', cat:'Jeux Vidéo', q:'Dans quel jeu empile-t-on des blocs tombants appelés tétrominos ?', opts:['Pac-Man','Tetris','Pong'], a:1, expl:'Créé en 1984 par Alexeï Pajitnov.' },
  { sec:'divert', cat:'Jeux Vidéo', q:'Quel hérisson bleu est le rival historique de Mario ?', opts:['Tails','Sonic','Crash'], a:1, expl:'Mascotte de Sega lancée en 1991.' },
  { sec:'divert', cat:'Jeux Vidéo', q:'Quel jeu cubique permet de miner et construire des mondes entiers ?', opts:['Fortnite','Minecraft','Terraria'], a:1, expl:'Développé initialement par Markus Persson (Notch).' },
  { sec:'divert', cat:'Jeux Vidéo', q:'Quel est le nom du héros en tunique verte dans « The Legend of Zelda » ?', opts:['Zelda','Link','Ganon'], a:1, expl:'Zelda est le nom de la princesse !' },
  { sec:'divert', cat:'Séries TV', q:'Dans quelle série apparaît la ville fictive de Hawkins ?', opts:['Stranger Things','Dark','Lost'], a:0, expl:'Les aventures d\'Eleven, Mike et leurs amis.' },
  { sec:'divert', cat:'Séries TV', q:'Dans « Friends », quel est le nom du café où les amis se retrouvent ?', opts:['Central Perk','MacLaren\'s','Luke\'s'], a:0, expl:'Tenue par Gunther à Manhattan.' },
  { sec:'divert', cat:'Séries TV', q:'Comment s\'appelle le dragon de poche de Sacha dans Pokémon ?', opts:['Salamèche','Pikachu','Bulbizarre'], a:1, expl:'Pikachu est de type Électrik (souris jaune).' },
  // Nature & Animaux & Écologie
  { sec:'nature', cat:'Animaux', q:'Quel est le plus grand mammifère vivant sur Terre ?', opts:['Éléphant','Baleine bleue','Orque'], a:1, expl:'Elle peut dépasser 30 mètres de long.' },
  { sec:'nature', cat:'Animaux', q:'Combien de cœurs possède une pieuvre ?', opts:['1','2','3'], a:2, expl:'Deux pour les branchies, un pour le corps.' },
  { sec:'nature', cat:'Animaux', q:'Quel est l\'animal terrestre le plus rapide ?', opts:['Guépard','Lion','Antilope'], a:0, expl:'Il atteint environ 110 km/h sur de courtes distances.' },
  { sec:'nature', cat:'Animaux', q:'Combien de pattes possède une araignée ?', opts:['6','8','10'], a:1, expl:'Les arachnides ont 8 pattes (les insectes en ont 6).' },
  { sec:'nature', cat:'Animaux', q:'Quel oiseau est capable de voler à reculons ?', opts:['Colibri','Aigle','Hirondelle'], a:0, expl:'Ses battements d\'ailes forment un huit ultrarapide.' },
  { sec:'nature', cat:'Animaux', q:'Quel mammifère pond des œufs ?', opts:['Loutre','Ornithorynque','Kangourou'], a:1, expl:'C\'est un monotrème originaire d\'Australie.' },
  { sec:'nature', cat:'Plantes', q:'Par quel processus les plantes convertissent-elles la lumière en énergie ?', opts:['Fermentation','Photosynthèse','Osmose'], a:1, expl:'Elle produit du dioxygène à partir d\'eau et de CO₂.' },
  { sec:'nature', cat:'Plantes', q:'Quelle fleur est le symbole des Pays-Bas ?', opts:['La rose','La tulipe','Le tournesol'], a:1, expl:'Des millions de tulipes fleurissent au printemps.' },
  { sec:'nature', cat:'Notre planète', q:'Quel est le plus long massif montagneux terrestre ?', opts:['Les Alpes','La cordillère des Andes','L\'Himalaya'], a:1, expl:'Près de 7 000 km le long de l\'Amérique du Sud.' },
  { sec:'nature', cat:'Écologie', q:'Quelle source d\'énergie est renouvelable ?', opts:['Charbon','Solaire','Gaz naturel'], a:1, expl:'Les rayons du soleil sont inépuisables à l\'échelle humaine.' },
  // Langue Française
  { sec:'langues', cat:'Langue Française', q:'Quel est le synonyme exact de « rapide » ?', opts:['Lent','Véloce','Pesant'], a:1, expl:'Véloce signifie vif et rapide.' },
  { sec:'langues', cat:'Langue Française', q:'Comment appelle-t-on un mot qui se lit dans les deux sens (ex: kayak) ?', opts:['Un antonyme','Un palindrome','Un homonyme'], a:1, expl:'Exemples : kayak, radar, été.' },
  { sec:'langues', cat:'Langue Française', q:'Quel est le contraire de « généreux » ?', opts:['Avare','Sincère','Vaillant'], a:0, expl:'Une personne avare peine à partager.' },
  { sec:'langues', cat:'Langue Française', q:'Combien de lettres compte l\'alphabet français ?', opts:['24','26','28'], a:1, expl:'6 voyelles et 20 consonnes.' },
  { sec:'langues', cat:'Langue Française', q:'Quel est le pluriel de « cheval » ?', opts:['Chevals','Chevaux','Chevails'], a:1, expl:'Comme journal → journaux.' },
  { sec:'langues', cat:'Langue Française', q:'Quelle ponctuation termine une question directe ?', opts:['Point-virgule','Point d\'interrogation','Deux-points'], a:1, expl:'Le point d\'interrogation (?).' },
  // Vie quotidienne & Alimentation & Code de la route
  { sec:'vie', cat:'Alimentation', q:'De quel pays la pizza moderne est-elle originaire ?', opts:['Espagne','Italie','Grèce'], a:1, expl:'Née à Naples au XVIIIe siècle.' },
  { sec:'vie', cat:'Alimentation', q:'Quel fruit est séché pour devenir un pruneau ?', opts:['La figue','La prune','La datte'], a:1, expl:'Célèbre spécialité d\'Agen.' },
  { sec:'vie', cat:'Alimentation', q:'Quel ingrédient de base compose le guacamole ?', opts:['Tomate','Avocat','Poivron'], a:1, expl:'Écrasé avec du citron vert et de la coriandre.' },
  { sec:'vie', cat:'Alimentation', q:'Quelle vitamine trouve-t-on en abondance dans les agrumes ?', opts:['Vitamine A','Vitamine C','Vitamine D'], a:1, expl:'Indispensable aux défenses immunitaires.' },
  { sec:'vie', cat:'Loisirs', q:'Combien de cases compte un échiquier ?', opts:['36','64','81'], a:1, expl:'8 rangées × 8 colonnes = 64 cases.' },
  { sec:'vie', cat:'Loisirs', q:'Combien de cartes contient un jeu classique (hors jokers) ?', opts:['48','52','56'], a:1, expl:'4 familles de 13 cartes.' },
  { sec:'vie', cat:'Loisirs', q:'Quelle couleur de carte exclut définitivement un joueur au football ?', opts:['Verte','Jaune','Rouge'], a:2, expl:'Deux jaunes ou un rouge direct entraînent l\'expulsion.' },
  { sec:'vie', cat:'Code de la route', q:'Que signifie un panneau octogonal rouge ?', opts:['Cédez le passage','STOP','Sens interdit'], a:1, expl:'L\'arrêt complet des roues est obligatoire.' },
  { sec:'vie', cat:'Code de la route', q:'Quelle est la vitesse maximale par temps sec en agglomération en France ?', opts:['30 km/h','50 km/h','70 km/h'], a:1, expl:'Sauf indication locale abaissée à 30 km/h.' },
  { sec:'vie', cat:'Code de la route', q:'Que signifie un panneau circulaire bleu avec une flèche blanche ?', opts:['Indication','Obligation','Interdiction'], a:1, expl:'Les panneaux ronds bleus imposent une obligation.' },
  // Mots clés & Vrai ou Faux
  { sec:'motscles', cat:'Vrai ou Faux', q:'Les chauves-souris sont des oiseaux.', opts:['Vrai','Faux'], a:1, expl:'Ce sont des mammifères volants.' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'L\'eau bout plus vite au sommet de l\'Everest qu\'au niveau de la mer.', opts:['Vrai','Faux'], a:0, expl:'À basse pression, elle bout vers 70 °C.' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'Le requin est un mammifère marin.', opts:['Vrai','Faux'], a:1, expl:'C\'est un poisson cartilagineux (à l\'inverse du dauphin).' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'Une année bissextile dure 366 jours.', opts:['Vrai','Faux'], a:0, expl:'On ajoute le 29 février tous les 4 ans (sauf exceptions séculaires).' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'La capitale de l\'Australie est Sydney.', opts:['Vrai','Faux'], a:1, expl:'C\'est Canberra !' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'Le cœur d\'une crevette se situe dans sa tête (céphalothorax).', opts:['Vrai','Faux'], a:0, expl:'Sa tête et son thorax sont fusionnés.' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'Les pingouins vivent uniquement au pôle Sud.', opts:['Vrai','Faux'], a:1, expl:'Les pingouins vivent dans l\'hémisphère Nord ; ce sont les manchots qui vivent en Antarctique !' },
  { sec:'motscles', cat:'Vrai ou Faux', q:'La Grande Muraille de Chine est visible à l\'œil nu depuis la Lune.', opts:['Vrai','Faux'], a:1, expl:'Elle est bien trop étroite pour être aperçue depuis la Lune.' },
  { sec:'motscles', cat:'Pays du Monde', q:'Quel pays arbore une feuille d\'érable sur son drapeau ?', opts:['Suisse','Canada','Australie'], a:1, expl:'Officiel depuis 1965.' },
  { sec:'motscles', cat:'Villes', q:'Dans quel pays se trouve la ville de Marrakech ?', opts:['Tunisie','Maroc','Algérie'], a:1, expl:'Surnommée la « ville ocre ».' },
  { sec:'motscles', cat:'Villes', q:'Dans quel pays se trouve la ville de Venise ?', opts:['France','Italie','Grèce'], a:1, expl:'Célèbre pour ses canaux et ses gondoles.' },
  { sec:'motscles', cat:'Villes', q:'Quelle ville est surnommée « la Grosse Pomme » ?', opts:['Chicago','New York','Los Angeles'], a:1, expl:'The Big Apple !' }
];

const ELEMENTS_DB = [
  ['H','Hydrogène'],['He','Hélium'],['Li','Lithium'],['C','Carbone'],['N','Azote'],
  ['O','Oxygène'],['F','Fluor'],['Ne','Néon'],['Na','Sodium'],['Mg','Magnésium'],
  ['Al','Aluminium'],['Si','Silicium'],['P','Phosphore'],['S','Soufre'],['Cl','Chlore'],
  ['K','Potassium'],['Ca','Calcium'],['Ti','Titane'],['Fe','Fer'],['Ni','Nickel'],
  ['Cu','Cuivre'],['Zn','Zinc'],['Ag','Argent'],['Sn','Étain'],['I','Iode'],
  ['Pt','Platine'],['Au','Or'],['Hg','Mercure'],['Pb','Plomb'],['U','Uranium']
];

const MONUMENTS_DB = [
  ['La tour Eiffel','Paris (France)'],['Le Colisée','Rome (Italie)'],['La Sagrada Família','Barcelone (Espagne)'],
  ['Le Taj Mahal','Agra (Inde)'],['Le Machu Picchu','Pérou'],['Le Christ Rédempteur','Rio de Janeiro (Brésil)'],
  ['Big Ben','Londres (Royaume-Uni)'],['La statue de la Liberté','New York (États-Unis)'],['Le Parthénon','Athènes (Grèce)'],
  ['Les pyramides de Gizeh','Le Caire (Égypte)'],['Pétra','Jordanie'],['Angkor Vat','Cambodge'],
  ['La Cité interdite','Pékin (Chine)'],['La tour de Pise','Pise (Italie)'],['L\'Alhambra','Grenade (Espagne)'],
  ['Chichén Itzá','Mexique'],['Le mont Saint-Michel','Normandie (France)'],['Le pont du Gard','Occitanie (France)'],
  ['Sainte-Sophie','Istanbul (Turquie)'],['Le château de Versailles','Versailles (France)'],['Stonehenge','Angleterre'],
  ['L\'opéra de Sydney','Sydney (Australie)'],['La porte de Brandebourg','Berlin (Allemagne)'],['Le château de Neuschwanstein','Bavière (Allemagne)'],
  ['Burj Khalifa','Dubaï (Émirats arabes unis)'],['La cathédrale Notre-Dame','Paris (France)'],['Le Atomium','Bruxelles (Belgique)'],
  ['Le Kremlin','Moscou (Russie)'],['La tour CN','Toronto (Canada)'],['Le parc Güell','Barcelone (Espagne)']
];

const BOOKS_DB = [
  ['Les Misérables','Victor Hugo'],['Le Petit Prince','Antoine de Saint-Exupéry'],['Le Comte de Monte-Cristo','Alexandre Dumas'],
  ['Madame Bovary','Gustave Flaubert'],['L\'Étranger','Albert Camus'],['Germinal','Émile Zola'],
  ['Voyage au centre de la Terre','Jules Verne'],['Le Tour du monde en 80 jours','Jules Verne'],['Vingt Mille Lieues sous les mers','Jules Verne'],
  ['Notre-Dame de Paris','Victor Hugo'],['Les Trois Mousquetaires','Alexandre Dumas'],['Candide','Voltaire'],
  ['Le Malade imaginaire','Molière'],['L\'Avare','Molière'],['Cyrano de Bergerac','Edmond Rostand'],
  ['Harry Potter à l\'école des sorciers','J.K. Rowling'],['Le Seigneur des Anneaux','J.R.R. Tolkien'],['1984','George Orwell'],
  ['La Ferme des animaux','George Orwell'],['Orgueil et Préjugés','Jane Austen'],['Don Quichotte','Miguel de Cervantès'],
  ['Le Vieil Homme et la Mer','Ernest Hemingway'],['Sherlock Holmes','Arthur Conan Doyle'],['Le Meilleur des mondes','Aldous Huxley'],
  ['Fahrenheit 451','Ray Bradbury'],['Crime et Châtiment','Fiodor Dostoïevski'],['Roméo et Juliette','William Shakespeare'],
  ['Hamlet','William Shakespeare'],['Alice au pays des merveilles','Lewis Carroll'],['Pinocchio','Carlo Collodi']
];

const PAINTINGS_DB = [
  ['La Joconde','Léonard de Vinci'],['La Nuit étoilée','Vincent van Gogh'],['Le Cri','Edvard Munch'],
  ['Guernica','Pablo Picasso'],['La Jeune Fille à la perle','Johannes Vermeer'],['Les Nymphéas','Claude Monet'],
  ['La Persistance de la mémoire','Salvador Dalí'],['La Liberté guidant le peuple','Eugène Delacroix'],['Le Radeau de la Méduse','Théodore Géricault'],
  ['La Naissance de Vénus','Sandro Botticelli'],['Le Baiser','Gustav Klimt'],['Impression, soleil levant','Claude Monet'],
  ['Les Tournesols','Vincent van Gogh'],['La Cène','Léonard de Vinci'],['La Création d\'Adam','Michel-Ange'],
  ['Le Déjeuner sur l\'herbe','Édouard Manet'],['Bal du moulin de la Galette','Auguste Renoir'],['Les Ménines','Diego Vélasquez'],
  ['La Ronde de nuit','Rembrandt'],['La Grande Vague de Kanagawa','Hokusai']
];

const VOCAB_EN_DB = [
  ['Library','Bibliothèque'],['Bookshop','Librairie'],['Apple','Pomme'],['Sun','Soleil'],
  ['Moon','Lune'],['House','Maison'],['Water','Eau'],['Bread','Pain'],
  ['Cat','Chat'],['Dog','Chien'],['Tree','Arbre'],['Bird','Oiseau'],
  ['Friend','Ami'],['School','École'],['Garden','Jardin'],['Flower','Fleur'],
  ['River','Rivière'],['Mountain','Montagne'],['Cloud','Nuage'],['Rain','Pluie'],
  ['Snow','Neige'],['Window','Fenêtre'],['Door','Porte'],['Table','Table'],
  ['Chair','Chaise'],['Night','Nuit'],['Morning','Matin'],['Summer','Été'],
  ['Winter','Hiver'],['Red','Rouge'],['Blue','Bleu'],['Green','Vert'],
  ['Yellow','Jaune'],['Happy','Heureux'],['Fast','Rapide']
];

const VOCAB_ES_DB = [
  ['Gracias','Merci'],['Gato','Chat'],['Perro','Chien'],['Sol','Soleil'],
  ['Luna','Lune'],['Casa','Maison'],['Agua','Eau'],['Libro','Livre'],
  ['Flor','Fleur'],['Rojo','Rouge'],['Azul','Bleu'],['Pan','Pain'],
  ['Verano','Été'],['Invierno','Hiver'],['Amigo','Ami'],['Ciudad','Ville'],
  ['Manzana','Pomme'],['Noche','Nuit'],['Día','Jour'],['Árbol','Arbre'],
  ['Mar','Mer'],['Río','Rivière'],['Escuela','École'],['Ventana','Fenêtre'],
  ['Puerta','Porte'],['Mesa','Table'],['Silla','Chaise'],['Lluvia','Pluie'],
  ['Nieve','Neige'],['Verde','Vert']
];

const INVENTIONS_DB = [
  ['la radio (télégraphie sans fil)','Guglielmo Marconi'],['la dynamite','Alfred Nobel'],
  ['la vaccination contre la variole','Edward Jenner'],['le moteur Diesel','Rudolf Diesel'],
  ['la machine à vapeur perfectionnée','James Watt'],['l\'alphabet braille','Louis Braille'],
  ['le stéthoscope','René Laennec'],['le code Morse','Samuel Morse'],
  ['le daguerréotype (photographie)','Louis Daguerre'],['le cinématographe','Frères Lumière'],
  ['la montgolfière','Frères Montgolfier'],['le paratonnerre','Benjamin Franklin'],
  ['la pile électrique','Alessandro Volta'],['le tableau périodique des éléments','Dmitri Mendeleïev'],
  ['le World Wide Web','Tim Berners-Lee'],['l\'appertisation (conserves)','Nicolas Appert'],
  ['la radioactivité naturelle','Henri Becquerel'],['le stylo à bille moderne','László Bíró'],
  ['le thermomètre à mercure','Daniel Fahrenheit'],['l\'échelle de température Celsius','Anders Celsius'],
  ['le téléphone (brevet 1876)','Alexander Graham Bell'],['la pénicilline','Alexander Fleming'],
  ['l\'imprimerie à caractères mobiles','Johannes Gutenberg'],['le vaccin contre la rage','Louis Pasteur'],
  ['l\'ampoule à incandescence pratique','Thomas Edison'],['la lunette astronomique perfectionnée','Galilée'],
  ['la boussole moderne européenne','Navigateurs médiévaux'],['l\'héliocentrisme moderne','Nicolas Copernic'],
  ['le télescope à miroir','Isaac Newton'],['le métier à tisser mécanique','Joseph Marie Jacquard']
];

const MYTHOLOGY_DB = [
  ['Zeus','Ciel et foudre'],['Poséidon','Mers et océans'],['Hadès','Monde souterrain (Enfers)'],
  ['Athéna','Sagesse et stratégie'],['Apollon','Soleil, arts et musique'],['Artémis','Chasse et Lune'],
  ['Arès','Guerre brutale'],['Aphrodite','Amour et beauté'],['Hermès','Messagers et voyageurs'],
  ['Héphaïstos','Feu et forge'],['Déméter','Agriculture et moissons'],['Dionysos','Vigne et fête'],
  ['Héra','Mariage et famille'],['Hestia','Foyer sacré'],['Hypnos','Sommeil'],
  ['Thanatos','Mort paisible'],['Éros','Désir amoureux'],['Némésis','Vengeance et justice'],
  ['Perséphone','Reine des Enfers et printemps'],['Iris','Arc-en-ciel'],['Cronos','Temps et moissons'],
  ['Morphée','Rêves'],['Pan','Forêts et bergers'],['Niké','Victoire'],['Hécate','Magie et carrefours']
];

const CURRENCIES_DB = [
  ['Japon','Yen'],['Royaume-Uni','Livre sterling'],['États-Unis','Dollar américain'],
  ['Suisse','Franc suisse'],['Chine','Yuan (renminbi)'],['Inde','Roupie indienne'],
  ['Russie','Rouble russe'],['Brésil','Réal brésilien'],['Mexique','Peso mexicain'],
  ['Maroc','Dirham marocain'],['Tunisie','Dinar tunisien'],['Algérie','Dinar algérien'],
  ['Égypte','Livre égyptienne'],['Turquie','Livre turque'],['Corée du Sud','Won sud-coréen'],
  ['Suède','Couronne suédoise'],['Norvège','Couronne norvégienne'],['Pologne','Zloty'],
  ['Thaïlande','Baht'],['Afrique du Sud','Rand'],['Canada','Dollar canadien'],
  ['Australie','Dollar australien'],['Argentine','Peso argentin'],['Danemark','Couronne danoise'],
  ['Hongrie','Forint']
];

const SPORT_FACTS_DB = [
  ['football','11 joueurs'],['basketball','5 joueurs'],['volleyball','6 joueurs'],
  ['handball','7 joueurs'],['rugby à XV','15 joueurs'],['hockey sur glace','6 joueurs'],
  ['water-polo','7 joueurs'],['futsal','5 joueurs'],['baseball','9 joueurs'],
  ['cricket','11 joueurs'],['polo','4 joueurs'],['curling','4 joueurs']
];

const DEPT_CHEF_DB = [
  ['Rhône (69)','Lyon'],['Bouches-du-Rhône (13)','Marseille'],['Gironde (33)','Bordeaux'],
  ['Nord (59)','Lille'],['Haute-Garonne (31)','Toulouse'],['Loire-Atlantique (44)','Nantes'],
  ['Bas-Rhin (67)','Strasbourg'],['Alpes-Maritimes (06)','Nice'],['Hérault (34)','Montpellier'],
  ['Ille-et-Vilaine (35)','Rennes'],['Isère (38)','Grenoble'],['Puy-de-Dôme (63)','Clermont-Ferrand'],
  ['Finistère (29)','Quimper'],['Côte-d\'Or (21)','Dijon'],['Loiret (45)','Orléans'],
  ['Marne (51)','Châlons-en-Champagne'],['Meurthe-et-Moselle (54)','Nancy'],['Calvados (14)','Caen'],
  ['Seine-Maritime (76)','Rouen'],['Vaucluse (84)','Avignon']
];

const ANIMAL_BABY_DB = [
  ['cheval','poulain'],['vache','veau'],['mouton','agneau'],['cochon','porcelet'],
  ['chèvre','chevreau'],['chat','chaton'],['chien','chiot'],['loup','louveteau'],
  ['lion','lionceau'],['ours','ourson'],['renard','renardeau'],['cerf','faon'],
  ['sanglier','marcassin'],['lapin','lapereau'],['canard','caneton'],['oie','oison'],
  ['poule','poussin'],['aigle','aiglon'],['baleine','baleineau'],['éléphant','éléphanteau']
];

export function buildQuizBank(): QuizQuestionItem[] {
  const bank = [...MANUAL_QUIZ];

  // 100 capitales issues de COUNTRIES_DB
  COUNTRIES_DB.forEach(([, country, cap], idx) => {
    const rng = mulberry32(idx * 179 + 11);
    const wrong = seededShuffle(COUNTRIES_DB.filter((x) => x[2] !== cap), rng).slice(0, 3).map((x) => x[2]);
    const opts = seededShuffle([cap, ...wrong], rng);
    bank.push({
      sec: 'culture',
      cat: 'Géographie',
      q: `Quelle est la capitale de ce pays : ${country} ?`,
      opts,
      a: opts.indexOf(cap),
      expl: `${cap} est la capitale (${country}).`
    });
  });

  // 30 éléments chimiques
  ELEMENTS_DB.forEach(([sym, el], idx) => {
    const rng = mulberry32(idx * 211 + 17);
    const wrong = seededShuffle(ELEMENTS_DB.filter((x) => x[0] !== sym), rng).slice(0, 3).map((x) => x[0]);
    const opts = seededShuffle([sym, ...wrong], rng);
    bank.push({
      sec: 'culture',
      cat: 'Sciences',
      q: `Quel est le symbole chimique de l\'élément « ${el} » ?`,
      opts,
      a: opts.indexOf(sym),
      expl: `Dans le tableau périodique, ${el} a pour symbole ${sym}.`
    });
  });

  // 30 monuments célèbres
  MONUMENTS_DB.forEach(([mon, loc], idx) => {
    const rng = mulberry32(idx * 251 + 23);
    const wrong = seededShuffle(MONUMENTS_DB.filter((x) => x[1] !== loc), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([loc, ...wrong], rng);
    bank.push({
      sec: 'culture',
      cat: 'Monuments',
      q: `Où se situe ce célèbre monument : ${mon} ?`,
      opts,
      a: opts.indexOf(loc),
      expl: `${mon} se trouve à ${loc}.`
    });
  });

  // 30 œuvres littéraires
  BOOKS_DB.forEach(([title, author], idx) => {
    const rng = mulberry32(idx * 283 + 29);
    const wrong = seededShuffle(BOOKS_DB.filter((x) => x[1] !== author), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([author, ...wrong], rng);
    bank.push({
      sec: 'divert',
      cat: 'Littérature',
      q: `Qui est l\'auteur de « ${title} » ?`,
      opts,
      a: opts.indexOf(author),
      expl: `« ${title} » a été écrit par ${author}.`
    });
  });

  // 20 peintures célèbres
  PAINTINGS_DB.forEach(([title, painter], idx) => {
    const rng = mulberry32(idx * 317 + 31);
    const wrong = seededShuffle(PAINTINGS_DB.filter((x) => x[1] !== painter), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([painter, ...wrong], rng);
    bank.push({
      sec: 'divert',
      cat: 'Peinture',
      q: `Qui a peint l\'œuvre célèbre « ${title} » ?`,
      opts,
      a: opts.indexOf(painter),
      expl: `« ${title} » est un chef-d\'œuvre de ${painter}.`
    });
  });

  // 35 mots anglais
  VOCAB_EN_DB.forEach(([en, fr], idx) => {
    const rng = mulberry32(idx * 353 + 37);
    const wrong = seededShuffle(VOCAB_EN_DB.filter((x) => x[1] !== fr), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([fr, ...wrong], rng);
    bank.push({
      sec: 'langues',
      cat: 'Anglais',
      q: `Que signifie le mot anglais « ${en} » ?`,
      opts,
      a: opts.indexOf(fr),
      expl: `En anglais, « ${en} » se traduit par « ${fr} ».`
    });
  });

  // 30 mots espagnols
  VOCAB_ES_DB.forEach(([es, fr], idx) => {
    const rng = mulberry32(idx * 419 + 53);
    const wrong = seededShuffle(VOCAB_ES_DB.filter((x) => x[1] !== fr), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([fr, ...wrong], rng);
    bank.push({
      sec: 'langues',
      cat: 'Espagnol',
      q: `Que signifie le mot espagnol « ${es} » ?`,
      opts,
      a: opts.indexOf(fr),
      expl: `En espagnol, « ${es} » se traduit par « ${fr} ».`
    });
  });

  // 30 grandes inventions & découvertes
  INVENTIONS_DB.forEach(([inv, who], idx) => {
    const rng = mulberry32(idx * 457 + 59);
    const wrong = seededShuffle(INVENTIONS_DB.filter((x) => x[1] !== who), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([who, ...wrong], rng);
    bank.push({
      sec: 'culture',
      cat: 'Inventions',
      q: `À qui attribue-t-on ${inv} ?`,
      opts,
      a: opts.indexOf(who),
      expl: `${inv[0].toUpperCase()}${inv.slice(1)} est associé(e) à ${who}.`
    });
  });

  // 25 divinités grecques
  MYTHOLOGY_DB.forEach(([god, domain], idx) => {
    const rng = mulberry32(idx * 491 + 61);
    const wrong = seededShuffle(MYTHOLOGY_DB.filter((x) => x[1] !== domain), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([domain, ...wrong], rng);
    bank.push({
      sec: 'culture',
      cat: 'Mythologie',
      q: `Dans la mythologie grecque, à quoi est associé(e) ${god} ?`,
      opts,
      a: opts.indexOf(domain),
      expl: `${god} est la divinité associée à : ${domain.toLowerCase()}.`
    });
  });

  // 25 monnaies du monde
  CURRENCIES_DB.forEach(([country, curr], idx) => {
    const rng = mulberry32(idx * 523 + 67);
    const wrong = seededShuffle(CURRENCIES_DB.filter((x) => x[1] !== curr), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([curr, ...wrong], rng);
    bank.push({
      sec: 'motscles',
      cat: 'Monnaies du Monde',
      q: `Quelle est la monnaie officielle de ce pays : ${country} ?`,
      opts,
      a: opts.indexOf(curr),
      expl: `La monnaie officielle (${country}) est le/la ${curr}.`
    });
  });

  // 12 effectifs de sports collectifs
  SPORT_FACTS_DB.forEach(([sport, count], idx) => {
    const rng = mulberry32(idx * 557 + 71);
    const wrong = seededShuffle(SPORT_FACTS_DB.filter((x) => x[1] !== count), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([count, ...wrong], rng);
    bank.push({
      sec: 'vie',
      cat: 'Sports',
      q: `Combien de joueurs par équipe sont sur le terrain en même temps au ${sport} ?`,
      opts,
      a: opts.indexOf(count),
      expl: `Une équipe de ${sport} aligne ${count} sur le terrain.`
    });
  });

  // 20 préfectures de départements français
  DEPT_CHEF_DB.forEach(([dept, city], idx) => {
    const rng = mulberry32(idx * 587 + 73);
    const wrong = seededShuffle(DEPT_CHEF_DB.filter((x) => x[1] !== city), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([city, ...wrong], rng);
    bank.push({
      sec: 'culture',
      cat: 'France',
      q: `Quelle ville est la préfecture du département : ${dept} ?`,
      opts,
      a: opts.indexOf(city),
      expl: `La préfecture du département ${dept} est ${city}.`
    });
  });

  // 20 petits des animaux
  ANIMAL_BABY_DB.forEach(([adult, baby], idx) => {
    const rng = mulberry32(idx * 607 + 79);
    const wrong = seededShuffle(ANIMAL_BABY_DB.filter((x) => x[1] !== baby), rng).slice(0, 3).map((x) => x[1]);
    const opts = seededShuffle([baby, ...wrong], rng);
    bank.push({
      sec: 'nature',
      cat: 'Animaux',
      q: `Comment appelle-t-on le petit de cet animal : ${adult} ?`,
      opts,
      a: opts.indexOf(baby),
      expl: `Le petit (${adult}) s\'appelle un(e) ${baby}.`
    });
  });

  return bank;
}

export const QUIZ_BANK: QuizQuestionItem[] = buildQuizBank(); // > 520 questions uniques garanties !

