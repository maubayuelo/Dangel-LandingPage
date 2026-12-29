// Temporary shim (added 2026-12-29, removable after 2027-01-31).
// Browsers that cached the previous index.html still request this old bundle.
// Reload once so they revalidate and receive the current HTML.
try {
  if (!sessionStorage.getItem('dangel_stale_reload')) {
    sessionStorage.setItem('dangel_stale_reload', '1')
    location.reload()
  }
} catch {
  // sessionStorage unavailable: do nothing rather than risk a reload loop
}
