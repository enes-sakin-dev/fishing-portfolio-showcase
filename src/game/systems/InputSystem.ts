const held = new Set<string>()
const justPressedSet = new Set<string>()

function onKeyDown(e: KeyboardEvent) {
  const PREVENT = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'])
  if (PREVENT.has(e.code)) e.preventDefault()
  if (!held.has(e.code)) justPressedSet.add(e.code)
  held.add(e.code)
}
function onKeyUp(e: KeyboardEvent) { held.delete(e.code) }

export const InputSystem = {
  init()    { window.addEventListener('keydown', onKeyDown, { capture: true }); window.addEventListener('keyup', onKeyUp, { capture: true }) },
  destroy() { window.removeEventListener('keydown', onKeyDown, { capture: true }); window.removeEventListener('keyup', onKeyUp, { capture: true }) },
  update()  { justPressedSet.clear() },
  isDown(code: string) { return held.has(code) },
  justPressed(code: string) { return justPressedSet.has(code) },
}
