import { form, get, route } from 'remix/routes'

// URL contract shared by server actions, links, forms, and tests.
// Nested branches own a prefix, their controllers, and their loaders:
// routes.games.* -> app/actions/games/, routes.leaderboard.* ->
// app/actions/leaderboard/. Typed href() helpers are the only way
// app code builds these URLs, so renaming a param breaks the build
// at every call site instead of breaking a link in production.
export const routes = route({
  home: get('/'),
  en: get('/en'),
  games: route('/games', {
    index: get('/'), // all games; also the catalog Frame region
    featured: get('/featured'), // streamed Frame region on the home page
    category: get('/category/:cat'),
  }),
  catalog: get('/catalog'), // legacy Frame URL, same loader as games.index
  sentence: form('/sentence'), // GET page + POST action at one URL
  random: get('/random'),
  leaderboard: route('/leaderboard', {
    index: get('/'),
    board: get('/:board'),
  }),
  more: get('/more'),
  health: get('/health'),
  ab: get('/ab'),
  fallback: get('/*path'),
})
