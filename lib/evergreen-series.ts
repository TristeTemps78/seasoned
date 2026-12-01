/**
 * Curated evergreen TMDB TV series IDs pinned in `app/sitemap.ts`.
 *
 * Includes the decision pilot series (`95480` Slow Horses, `42009` Black Mirror,
 * `84773` The Rings of Power) plus ~100 high-search-intent prestige dramas,
 * comedies, sci-fi, thrillers, and anime so the sitemap never drops evergreen
 * classics when TMDB trending rotates.
 */
export const EVERGREEN_SERIES_IDS: readonly string[] = [
  // Decision pilots
  '95480', // Slow Horses
  '42009', // Black Mirror
  '84773', // The Lord of the Rings: The Rings of Power

  // Prestige dramas & thrillers
  '1396', // Breaking Bad
  '60059', // Better Call Saul
  '1438', // The Wire
  '1398', // The Sopranos
  '1399', // Game of Thrones
  '94997', // House of the Dragon
  '87108', // Chernobyl
  '4613', // Band of Brothers
  '76331', // Succession
  '95396', // Severance
  '70523', // Dark
  '46648', // True Detective
  '60622', // Fargo
  '67744', // Mindhunter
  '60574', // Peaky Blinders
  '62560', // Mr. Robot
  '126308', // Shogun
  '106379', // Fallout
  '100088', // The Last of Us
  '94605', // Arcane
  '83867', // Andor
  '125988', // Silo
  '136315', // The Bear
  '111803', // The White Lotus
  '67070', // Fleabag
  '97546', // Ted Lasso
  '1104', // Mad Men
  '1408', // House
  '1405', // Dexter
  '4607', // Lost
  '19885', // Sherlock
  '1402', // The Walking Dead
  '1425', // House of Cards
  '63247', // Westworld
  '63351', // Narcos
  '65494', // The Crown
  '66732', // Stranger Things
  '76479', // The Boys
  '82856', // The Mandalorian
  '93405', // Squid Game
  '71446', // Money Heist
  '119051', // Wednesday
  '85552', // Euphoria
  '73586', // Yellowstone
  '79744', // The Rookie
  '71712', // The Good Doctor
  '63174', // Lucifer
  '60735', // The Flash
  '1412', // Arrow
  '69050', // Riverdale
  '1403', // Agents of S.H.I.E.L.D.
  '61889', // Daredevil
  '84958', // Loki
  '85271', // WandaVision
  '92749', // Moon Knight
  '71912', // The Witcher
  '75006', // The Umbrella Academy
  '69740', // Ozark
  '77169', // Cobra Kai
  '87739', // The Queen's Gambit
  '78191', // You
  '91239', // Bridgerton
  '81356', // Sex Education
  '96677', // Lupin
  '76669', // Elite
  '108978', // Reacher
  '37680', // Suits
  '2288', // Prison Break
  '44217', // Vikings
  '1920', // Twin Peaks
  '4087', // The X-Files
  '1622', // Supernatural
  '1416', // Grey's Anatomy
  '2734', // Law & Order: SVU
  '4614', // NCIS
  '1911', // Bones

  // Comedies
  '1418', // The Big Bang Theory
  '71728', // Young Sheldon
  '1668', // Friends
  '2316', // The Office
  '1100', // How I Met Your Mother
  '1421', // Modern Family
  '48891', // Brooklyn Nine-Nine
  '8592', // Parks and Recreation
  '18347', // Community
  '1400', // Seinfeld

  // Animation & anime
  '456', // The Simpsons
  '1434', // Family Guy
  '2190', // South Park
  '60625', // Rick and Morty
  '61222', // BoJack Horseman
  '1429', // Attack on Titan
  '13916', // Death Note
  '37854', // One Piece
  '46260', // Naruto
  '31910', // Naruto Shippuden
  '85937', // Demon Slayer
  '95479', // Jujutsu Kaisen
  '30984', // Bleach
  '31911', // Fullmetal Alchemist: Brotherhood
  '46298', // Hunter x Hunter
  '114410', // Chainsaw Man
];
