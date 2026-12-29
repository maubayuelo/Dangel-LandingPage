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
  it('opens a new tab and severs opener', () => {
    const tab = { opener: {} }
    const open = vi.fn(() => tab)
    const assign = vi.fn()
    vi.stubGlobal('window', { open, location: { assign } })
    openBookingPortal(undefined, 'fr')
    expect(open).toHaveBeenCalledWith(expect.stringContaining('language=french'), '_blank')
    expect(tab.opener).toBeNull()
    expect(assign).not.toHaveBeenCalled()
  })

  it('navigates the current tab when the popup is blocked', () => {
    const assign = vi.fn()
    vi.stubGlobal('window', { open: () => null, location: { assign } })
    openBookingPortal(undefined, 'es')
    expect(assign).toHaveBeenCalledWith(expect.stringContaining('language=spanish'))
  })
})
