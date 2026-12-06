const boxing = ['boxing', 'Boxing', '🥊'];

export const optionalSports = [
  ['snooker', 'Snooker', '🎱'], ['darts', 'Darts', '🎯'],
  ['cricket', 'Cricket', '🏏'], ['bowling', 'Bowling', '🎳'],
  ['volleyball', 'Volleyball', '🏐'], ['golf', 'Golf', '⛳'],
  ['cycling', 'Cycling', '🚴'], boxing
];

const optionalSportIds = new Set(optionalSports.map(([id]) => id));

export const sports = [
  ['soccer', 'Soccer', '⚽'], ['football', 'American Football', '🏈'],
  ['basketball', 'Basketball', '🏀'], ['hockey', 'Hockey', '🏒'],
  ['baseball', 'Baseball', '⚾'], ['mma', 'Combat Sports', '🥊'], boxing,
  ['tennis', 'Tennis', '🎾'], ['motorsport', 'Motorsport', '🏎️'],
  ['rugby', 'Rugby', '🏉'], ...optionalSports.filter(row => row !== boxing), ['other', 'Other Sports', '🏅'],
  ['winter', 'Winter Sports', '⛷️'], ['extreme', 'Extreme Sports', '🛹']
];

const extraSports = {
  winter: 'Skiing, snowboarding, curling, and other winter events',
  extreme: 'Skateboarding, BMX, and other action sports'
};

const leaguesBySport = {
  soccer: [
    ['premier_league', 'Premier League'], ['la_liga', 'La Liga'], ['serie_a', 'Serie A'],
    ['bundesliga', 'Bundesliga'], ['ligue_1', 'Ligue 1'], ['champions_league', 'UEFA Champions League'], ['liga_mx', 'Liga MX']
  ],
  football: [['nfl', 'NFL'], ['ncaa_football', 'NCAA Football']],
  basketball: [['nba', 'NBA'], ['wnba', 'WNBA'], ['ncaa_basketball', 'NCAA Basketball']],
  hockey: [['nhl', 'NHL'], ['pwhl', 'PWHL']],
  baseball: [
    ['mlb', 'MLB'], ['lmp', 'Liga Mexicana del Pacífico', [10, 1]],
    ['lmb', 'Liga Mexicana de Béisbol', [4, 9]], ['serie_del_caribe', 'Serie del Caribe', [1, 2]]
  ],
  mma: [['ufc', 'UFC'], ['pfl', 'PFL']],
  tennis: [['atp', 'ATP Tour'], ['wta', 'WTA Tour'], ['grand_slams', 'Grand Slam Tennis']],
  motorsport: [['f1', 'Formula 1'], ['motogp', 'MotoGP'], ['nascar', 'NASCAR']],
  rugby: [['six_nations', 'Six Nations'], ['autumn_nations', 'Autumn Nations'], ['urc', 'United Rugby Championship']],
  extreme: [['x_games', 'X Games']]
};

export const catalogs = [
  { id: 'live_now', name: '🔴 Live Now', extra: [{ name: 'genre', isRequired: false }] },
  { id: 'upcoming_today', name: 'Upcoming Today', extra: [] },
  ...sports.flatMap(([sport, name, icon]) => [
    { id: `sport_${sport}`, name: `${icon} ${name}`, extra: [], sport, optional: optionalSportIds.has(sport), extraSport: extraSports[sport] },
    ...(leaguesBySport[sport] || []).map(([id, league, season]) => ({
      id: `league_${id}`, name: `${icon} ${league}`, extra: [], sport, league, ...(season && { season })
    }))
  ]),
  {
    id: 'sport_soccer_lower', name: '⚽ Lower Soccer Leagues', extra: [], sport: 'soccer',
    group: 'lower_soccer', extraSport: 'EFL Championship, League One, League Two, and other second or lower divisions'
  }
];

export const standardCatalogs = catalogs.filter(catalog => !catalog.league && !catalog.optional);

export function currentCatalogId(id) {
  return id === 'league_fis_world_cup' ? 'sport_winter' : id;
}

// Seasonal rows list [first month, last month] in Mexico City time; a range can wrap past December.
export function inSeason(catalog, now = Date.now()) {
  if (!catalog?.season) return true;
  const month = Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', month: 'numeric' }).format(now));
  const [first, last] = catalog.season;
  return first <= last ? month >= first && month <= last : month >= first || month <= last;
}

export function enabledCatalogs(value = '') {
  const selected = new Set(String(value).split(',').map(id => currentCatalogId(id.trim())));
  const matches = catalogs.filter(catalog => selected.has(catalog.id));
  return matches.length ? matches : standardCatalogs;
}
