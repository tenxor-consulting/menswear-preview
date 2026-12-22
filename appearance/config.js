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
