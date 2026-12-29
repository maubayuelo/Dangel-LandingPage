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

// New tab; falls back to the current tab if the browser blocks the popup.
// Must be called synchronously from a click handler.
export function openBookingPortal(base, lang) {
  const url = buildBookingUrl(base, lang)
  const tab = window.open(url, '_blank')
  if (tab) tab.opener = null
  else window.location.assign(url)
}
