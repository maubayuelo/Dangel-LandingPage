import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildBookingUrl, openBookingPortal } from './booking'

afterEach(() => vi.unstubAllGlobals())

describe('buildBookingUrl', () => {
  it.each([['en', 'english'], ['fr', 'french'], ['es', 'spanish'], ['xx', 'english']])('%s → language=%s', (lang, expected) => {
    const url = new URL(buildBookingUrl(undefined, lang))
    expect(url.host).toBe('dangeltherapeuteholistique.datedechoix.com')
    expect(url.searchParams.get('language')).toBe(expected)
  })

  it('uses the WordPress URL when provided', () => {
    expect(buildBookingUrl('https://example.com/book', 'fr')).toBe('https://example.com/book?mode=mobile&language=french')
  })
})

describe('openBookingPortal', () => {
  // Defaults: a 1400x900 browser window at (100, 50) on a 1920x1080 screen.
  function stubWindow({ desktop, blocked = false, ...overrides }) {
    const portal = { opener: {} }
    const open = vi.fn(() => (blocked ? null : portal))
    const assign = vi.fn()
    const matchMedia = vi.fn(() => ({ matches: desktop }))
    vi.stubGlobal('window', {
      open,
      matchMedia,
      location: { assign },
      screenX: 100,
      screenY: 50,
      outerWidth: 1400,
      outerHeight: 900,
      screen: { availWidth: 1920, availHeight: 1080, availLeft: 0, availTop: 0 },
      ...overrides,
    })
    return { portal, open, assign, matchMedia }
  }

  it('desktop: opens a popup centered over the browser window and severs opener', () => {
    const { portal, open, assign, matchMedia } = stubWindow({ desktop: true })
    openBookingPortal(undefined, 'fr')
    expect(matchMedia).toHaveBeenCalledWith('(min-width: 1024px)')
    expect(open).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledWith(
      expect.stringContaining('language=french'),
      '_blank',
      'popup,width=1000,height=800,left=300,top=100',
    )
    expect(portal.opener).toBeNull()
    expect(assign).not.toHaveBeenCalled()
  })

  it('desktop: never exceeds the available screen', () => {
    const { open } = stubWindow({
      desktop: true,
      screenX: 0,
      screenY: 25,
      outerWidth: 980,
      outerHeight: 700,
      screen: { availWidth: 980, availHeight: 700, availLeft: 0, availTop: 25 },
    })
    openBookingPortal(undefined, 'fr')
    expect(open.mock.calls[0][2]).toBe('popup,width=980,height=700,left=0,top=25')
  })

  it('desktop: stays on the screen when the browser window hangs off its edge', () => {
    const { open } = stubWindow({ desktop: true, screenX: 1500, screenY: 600 })
    openBookingPortal(undefined, 'fr')
    expect(open.mock.calls[0][2]).toBe('popup,width=1000,height=800,left=920,top=280')
  })

  it('desktop: centers on a secondary monitor', () => {
    const { open } = stubWindow({
      desktop: true,
      screenX: -1800,
      screen: { availWidth: 1920, availHeight: 1080, availLeft: -1920, availTop: 0 },
    })
    openBookingPortal(undefined, 'fr')
    expect(open.mock.calls[0][2]).toBe('popup,width=1000,height=800,left=-1600,top=100')
  })

  it('mobile: opens a plain new tab and severs opener', () => {
    const { portal, open, assign } = stubWindow({ desktop: false })
    openBookingPortal(undefined, 'fr')
    expect(open).toHaveBeenCalledTimes(1)
    // Exact args: no features string, otherwise browsers may open a popup.
    expect(open.mock.calls[0]).toEqual([expect.stringContaining('language=french'), '_blank'])
    expect(portal.opener).toBeNull()
    expect(assign).not.toHaveBeenCalled()
  })

  it.each([['desktop', true], ['mobile', false]])('%s: navigates the current tab when blocked', (_name, desktop) => {
    const { assign } = stubWindow({ desktop, blocked: true })
    openBookingPortal(undefined, 'es')
    expect(assign).toHaveBeenCalledTimes(1)
    expect(assign).toHaveBeenCalledWith(expect.stringContaining('language=spanish'))
  })
})
