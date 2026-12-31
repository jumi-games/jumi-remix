import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from '../router.ts'
import { routes } from '../routes.ts'

describe('remix twin site', () => {
  it('GET / renders the cloned home with cards', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('x-jumi-variant'), 'B-remix')
    let html = await response.text()
    assert.match(html, /一句話/)
    assert.match(html, /utm_source=remix-ab/)
  })

  it('search filters server-side', async () => {
    let response = await router.fetch(new URL('/?q=貓城', 'http://localhost'))
    assert.equal(response.status, 200)
    assert.match(await response.text(), /貓城/)
  })

  it('health and ab endpoints answer', async () => {
    let health = await router.fetch(new URL(routes.health.href(), 'http://localhost'))
    assert.equal((await health.json()).variant, 'B-remix')
  })

  it('deep links hand off to the main site', async () => {
    let response = await router.fetch(new URL('/games/zero-cat/', 'http://localhost'))
    assert.equal(response.status, 302)
    assert.match(response.headers.get('location') ?? '', /jumi-games\.pages\.dev\/games\/zero-cat\//)
  })
})
