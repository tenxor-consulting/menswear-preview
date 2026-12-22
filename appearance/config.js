// Keep the editor on this origin and leave the host defaults untouched until edited.
(() => {
  const root = document.documentElement
  const roles = {
    bg: "--field", surface: "--paper", text: "--ink", muted: "--ink-2",
    accent: "--red", onAccent: "--red-ink", line: "--line"
  }
  window.APPEARANCE_CONFIG = {
    storageKey: "gq-appearance",
    roles,
    modes: { light: {}, dark: {} },
    tokens: [...Object.values(roles), "--ink-3", "--chalk", "--tape", "--mat", "--studio", "--good", "--font", "--r-paper"],
    map: { "--tw-radius": ["--r-paper"], "--tw-ease": ["--ease"] },
    groups: ["colours", "mode", "fonts", "type", "radius", "spacing", "shadow", "motion", "language"],
    fonts: [{ id: "prompt", label: "Prompt", stack: '"Prompt", sans-serif' }],
    languages: [{code: "en", label: "English"}, {code: "th", label: "ไทย"}]
  }

  // The lazy button is created before the editor starts tracking locale changes.
  new MutationObserver(() => {
    const launcher = document.querySelector(".twb-launcher")
    launcher?.setAttribute("aria-label", root.lang === "th" ? "ปรับหน้าตา" : "Customize appearance")
  }).observe(root, { attributes: true, attributeFilter: ["lang"] })

  // On a phone the symbol is away while the page moves, and comes back where no line and no control is under it.
  const phone = matchMedia("(max-width: 720px)")
  let rest = 0
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  function aside() {
    const button = document.querySelector("button.twb-launcher"), host = document.querySelector("#root")
    if (!button || !host) return
    if (!phone.matches || button.hidden) { button.style.translate = button.style.opacity = ""; return }
    button.style.translate = ""
    const at = button.getBoundingClientRect(), zone = { left: at.left, right: at.right, top: at.top - 260, bottom: at.bottom }, taken = []
    const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), range = document.createRange()
    for (let node; (node = walk.nextNode());) {
      if (!node.data.trim() || !hit(node.parentElement.getBoundingClientRect(), zone)) continue
      range.selectNodeContents(node)
      for (const line of range.getClientRects()) if (hit(line, zone)) taken.push([line, 12])
    }
    for (const el of host.querySelectorAll("a,button,input,select,textarea,summary,.tape,[role=slider],[role=radio]")) { const box = el.getBoundingClientRect(); if (hit(box, zone)) taken.push([box, 0]) }
    // text needs only the glyph to be clear, a control the whole button
    const free = (up) => taken.every(([box, inset]) => !hit({ left: at.left + inset, right: at.right - inset, top: at.top + inset - up, bottom: at.bottom - inset - up }, box))
    let up = 0
    while (up <= 240 && !free(up)) up += 6
    button.style.translate = up && up <= 240 ? `0 ${-up}px` : ""
    button.style.opacity = up <= 240 ? "" : "0"
  }
  const soon = (ms) => { clearTimeout(rest); rest = setTimeout(aside, ms) }
  addEventListener("scroll", () => { const b = phone.matches && document.querySelector("button.twb-launcher"); if (b) b.style.opacity = "0"; soon(260) }, { capture: true, passive: true })
  addEventListener("resize", () => soon(200))
  addEventListener("load", () => {
    const host = document.querySelector("#root")
    if (host) new MutationObserver(() => soon(320)).observe(host, { childList: true, subtree: true, characterData: true })
    soon(400)
  })

  // React owns the theme switches. Use them to keep the mirror lighting in sync too.
  const originalTheme = root.dataset.theme
  let mode
  const device = matchMedia("(prefers-color-scheme: dark)")
  function applyTheme(next) {
    const theme = next === "auto" ? (device.matches ? "dark" : "light") : next || originalTheme
    if (theme === root.dataset.theme) return
    document.querySelector('#root :is(button.theme,button.light,button.tool:not([aria-haspopup]))')?.click()
    root.dataset.theme = theme
    try { localStorage.setItem("gq-theme", theme) } catch {}
  }
  device.addEventListener("change", () => { if (mode === "auto") applyTheme(mode) })
  document.addEventListener("appearance:change", ({detail}) => {
    const next = detail.options["mode.scheme"]
    if (next === mode) return
    mode = next
    applyTheme(mode)
  })

  // Keep the current fitting or conversation intact when a language control is available.
  // The shop's custom list reads its initial value on mount.
  document.addEventListener("appearance:language", ({detail: {code}}) => {
    if (!code) return
    const url = new URL(location.href)
    try { localStorage.setItem("gq-lang", code) } catch { url.searchParams.set("lang", code) }
    if (url.searchParams.has("lang")) url.searchParams.set("lang", code)
    const control = document.querySelector('#root [aria-label="Language"]')
    const choice = [...control?.querySelectorAll("button,[role=radio],[data-slot=segmented-control-item]") || []]
      .find(el => el.textContent.trim() === (code === "th" ? "ไทย" : "EN"))
    if (control instanceof HTMLSelectElement) {
      control.value = code
      control.dispatchEvent(new Event("change", { bubbles: true }))
    } else if (choice) choice.click()
    else return location.replace(url)
    if (url.href !== location.href) history.replaceState(history.state, "", url)
    window.AppearanceBar.instance.setLocale(code)
  })
})()
