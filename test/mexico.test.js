import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { manifest } from '../src/index.js';
import { inSeason, catalogs } from '../docs/catalogs.js';

const row = id => catalogs.find(catalog => catalog.id === id);
const at = iso => Date.parse(iso);

test('Mexican baseball rows follow their seasons in Mexico City time', () => {
  assert.equal(inSeason(row('league_lmp'), at('2026-12-06T12:00Z')), true);
  assert.equal(inSeason(row('league_lmp'), at('2027-01-20T12:00Z')), true);
  assert.equal(inSeason(row('league_lmp'), at('2027-06-01T12:00Z')), false);
  assert.equal(inSeason(row('league_serie_del_caribe'), at('2027-02-03T12:00Z')), true);
  assert.equal(inSeason(row('league_serie_del_caribe'), at('2026-12-06T12:00Z')), false);
  assert.equal(inSeason(row('league_lmb'), at('2027-07-01T12:00Z')), true);
  assert.equal(inSeason(row('league_lmb'), at('2026-12-06T12:00Z')), false);
  assert.equal(inSeason(row('league_liga_mx')), true);
  // 1 Oct 03:00 UTC is still 30 Sep in Mexico City.
  assert.equal(inSeason(row('league_lmp'), at('2026-10-01T03:00Z')), false);
});

test('out-of-season rows leave the manifest and return no placeholder', async t => {
  t.mock.method(Date, 'now', () => at('2026-12-06T18:00Z'));
  t.mock.method(globalThis, 'fetch', async () => Response.json({ events: [] }));
  const env = { SPORTHUB_CATALOGS: 'league_liga_mx,league_lmp,league_lmb,league_serie_del_caribe' };
  assert.deepEqual(manifest(env).catalogs.map(catalog => catalog.id), ['league_liga_mx', 'league_lmp']);
  const metas = async id => (await (await worker.fetch(new Request(`https://x/catalog/tv/${id}.json`), env)).json()).metas;
  assert.deepEqual(await metas('league_lmb'), []);
  assert.deepEqual((await metas('league_lmp')).map(card => card.name), ['No games today']);
});

test('Liga MX comes from the ESPN scoreboard and LMP from the MLB Stats API', async t => {
  t.mock.method(Date, 'now', () => at('2026-12-06T18:00Z'));
  const requested = [];
  t.mock.method(globalThis, 'fetch', async input => {
    const url = new URL(input);
    requested.push(url.href);
    if (url.hostname === 'site.api.espn.com' && url.pathname.includes('/soccer/mex.1/')) {
      const team = (homeAway, displayName) => ({ homeAway, team: { displayName } });
      return Response.json({ events: [{
        id: '1', date: '2026-12-07T01:00Z', status: { type: { state: 'pre' } },
        competitions: [{ competitors: [team('home', 'América'), team('away', 'Cruz Azul')] }]
      }] });
    }
    if (url.hostname === 'statsapi.mlb.com' && url.searchParams.get('leagueId') === '132'
        && url.searchParams.get('date') === '2026-12-06') {
      const side = name => ({ team: { name } });
      return Response.json({ dates: [{ games: [
        { gamePk: 1, gameDate: '2026-12-07T02:00:00Z', status: { abstractGameState: 'Preview', detailedState: 'Scheduled' },
          teams: { home: side('Naranjeros de Hermosillo'), away: side('Tomateros de Culiacán') } },
        { gamePk: 2, gameDate: '2026-12-07T03:00:00Z', status: { abstractGameState: 'Preview', detailedState: 'Postponed' },
          teams: { home: side('Charros de Jalisco'), away: side('Venados de Mazatlán') } }
      ] }] });
    }
    return Response.json({ events: [] });
  });
  const env = { SPORTHUB_CATALOGS: 'league_liga_mx,league_lmp' };
  const metas = async id => (await (await worker.fetch(new Request(`https://x/catalog/tv/${id}.json`), env)).json()).metas;
  const ligaMx = await metas('league_liga_mx');
  assert.deepEqual(ligaMx.map(card => card.name), ['América vs Cruz Azul']);
  assert.match(ligaMx[0].releaseInfo, /7:00/);
  assert.deepEqual((await metas('league_lmp')).map(card => card.name), ['Naranjeros de Hermosillo vs Tomateros de Culiacán']);
  assert.ok(!requested.some(href => href.includes('s=Baseball')));
  assert.ok(!requested.some(href => href.includes('leagueId=125')), 'LMB is out of season');
});

test('Mexican baseball schedules are not requested without a Mexican baseball row', async t => {
  t.mock.method(Date, 'now', () => at('2026-12-06T18:00Z'));
  const requested = [];
  t.mock.method(globalThis, 'fetch', async input => { requested.push(String(input)); return Response.json({ events: [] }); });
  await worker.fetch(new Request('https://x/catalog/tv/league_mlb.json'), { SPORTHUB_CATALOGS: 'league_mlb' });
  assert.ok(!requested.some(href => href.includes('s=Baseball')));
  assert.ok(!requested.some(href => href.includes('statsapi.mlb.com')));
});
