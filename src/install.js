let pendingPrompt
let installed = false

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  pendingPrompt = event
})

window.addEventListener('appinstalled', () => {
  pendingPrompt = undefined
  installed = true
})

export function isInstalled() {
  return installed || navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches
}

export async function requestInstallation() {
  const event = pendingPrompt
  pendingPrompt = undefined
  if (!event) return false

  try {
    const result = await event.prompt()
    const choice = result ?? await event.userChoice
    if (choice?.outcome === 'accepted') installed = true
    return true
  } catch {
    return false
  }
}
