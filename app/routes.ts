import { get, route } from 'remix/routes'

export const routes = route({
  home: '/',
  en: get('/en'),
  leaderboard: get('/leaderboard'),
  more: get('/more'),
  health: get('/health'),
  ab: get('/ab'),
  fallback: get('/*path'),
})
