// lib/booking.js — opens the third-party booking portal (datedechoix.com).
//
// It must run as a top-level page, NOT inside an <iframe>: its session cookie
// (CUSTOMERPORTAL_ID) has no SameSite=None; Secure, so browsers drop it in a
// cross-site iframe and account creation fails with "vérifiez que les cookies
// sont activés".

const BOOKING_BASE = 'https://dangeltherapeuteholistique.datedechoix.com/main.php'
const LANG_MAP = { en: 'english', fr: 'french', es: 'spanish' }

export function buildBookingUrl(base, lang) {
  const url = new URL(base || BOOKING_BASE)
  url.searchParams.set('mode', 'mobile')
  url.searchParams.set('language', LANG_MAP[lang] || 'english')
  return url.toString()
}

const DESKTOP_QUERY = '(min-width: 1024px)'
const POPUP_MAX_WIDTH = 1000
const POPUP_MAX_HEIGHT = 800

// Centers `size` over the browser window on one axis, kept within the screen.
function centerWithin(winStart, winSize, size, screenStart, screenSize) {
  const centered = winStart + (winSize - size) / 2
  const max = screenStart + screenSize - size
  return Math.round(Math.min(Math.max(centered, screenStart), max))
}

function popupFeatures() {
  // availLeft/availTop are non-zero on secondary monitors (and below the macOS menu bar).
  const { availWidth, availHeight, availLeft = 0, availTop = 0 } = window.screen
  const width = Math.min(POPUP_MAX_WIDTH, availWidth)
  const height = Math.min(POPUP_MAX_HEIGHT, availHeight)
  const left = centerWithin(window.screenX, window.outerWidth, width, availLeft, availWidth)
  const top = centerWithin(window.screenY, window.outerHeight, height, availTop, availHeight)
  return `popup,width=${width},height=${height},left=${left},top=${top}`
}

// Desktop: centered popup window. Below 1024px: new tab. Either way, falls back
// to the current tab if the browser blocks it.
// Must be called synchronously from a click handler.
export function openBookingPortal(base, lang) {
  const url = buildBookingUrl(base, lang)
  const portal = window.matchMedia(DESKTOP_QUERY).matches
    ? window.open(url, '_blank', popupFeatures())
    : window.open(url, '_blank')
  if (portal) portal.opener = null
  else window.location.assign(url)
}
