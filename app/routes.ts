import { form, get, route } from 'remix/routes'

// URL contract shared by server actions, links, forms, and tests.
export const routes = route({
  home: get('/'),
  en: get('/en'),
  catalog: get('/catalog'), // Frame region: search/filter/sort results
  sentence: form('/sentence'), // POST one sentence -> redirect to main site generator
  random: get('/random'),
  leaderboard: get('/leaderboard'),
  more: get('/more'),
  health: get('/health'),
  ab: get('/ab'),
  fallback: get('/*path'),
})
