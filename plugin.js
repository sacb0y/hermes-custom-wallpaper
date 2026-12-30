import { jsx } from 'react/jsx-runtime'
import { useState } from 'react'
import { host } from '@hermes/plugin-sdk'

const ID = 'custom-wallpaper-glass'
const STYLE_ID = 'hermes-custom-wallpaper-style'
const WALLPAPER_ID = 'hermes-custom-wallpaper-image'
const MARKER_ID = 'hermes-custom-wallpaper-active'
const ROOT_ATTR = 'data-hermes-wallpaper'
const DEFAULT_IMAGE_PATH = ''
const SETTINGS_KEY = 'settings.v1'
const DEFAULTS = {
  enabled: true,
  imagePath: DEFAULT_IMAGE_PATH,
  fit: 'cover',
  position: 'center center',
  imageOpacity: 100,
  imageBlur: 0,
  dim: 40,
  chatTint: 72,
  sidebarTint: 78,
  sidebarBlur: 12,
  messageTint: 88,
  messageBlur: 8,
  botsTint: 78,
  jobsTint: 78,
  settingsTint: 86,
  sideTint: 78
}

const clamp = value => Math.max(0, Math.min(100, Number(value) || 0))
const settingsCss = s => `
  --wallpaper-fit: ${s.fit};
  --wallpaper-position: ${s.position};
  --wallpaper-opacity: ${clamp(s.imageOpacity) / 100};
  --wallpaper-dim: ${clamp(s.dim) / 100};
  --wallpaper-blur: ${Math.max(0, Number(s.imageBlur) || 0)}px;
  --wallpaper-chat-tint: ${clamp(s.chatTint)}%;
  --wallpaper-sidebar-tint: ${clamp(s.sidebarTint)}%;
  --wallpaper-sidebar-blur: ${Math.max(0, Number(s.sidebarBlur) || 0)}px;
  --wallpaper-message-tint: ${clamp(s.messageTint)}%;
  --wallpaper-message-blur: ${Math.max(0, Number(s.messageBlur) || 0)}px;
  --wallpaper-bots-tint: ${clamp(s.botsTint)}%;
  --wallpaper-jobs-tint: ${clamp(s.jobsTint)}%;
  --wallpaper-settings-tint: ${clamp(s.settingsTint)}%;
  --wallpaper-side-tint: ${clamp(s.sideTint)}%;
`

function WallpaperSettingsPage({ ctx, initial, applySettings, loadImage }) {
  const [settings, setSettings] = useState(initial)
  const [status, setStatus] = useState('Ready')
  const update = patch => {
    const next = { ...settings, ...patch }
    setSettings(next)
    ctx.storage.set(SETTINGS_KEY, next)
    applySettings(next)
  }
  const slider = (label, key, max = 100, suffix = '%') => jsx('label', { className: 'grid gap-1', children: [
    jsx('span', { className: 'flex justify-between text-xs', children: [label, `${settings[key]}${suffix}`] }),
    jsx('input', { type: 'range', min: 0, max, value: settings[key], onChange: event => update({ [key]: Number(event.target.value) }) })
  ] })
  return jsx('div', { style: { display: 'grid', gap: '20px', maxWidth: '760px', color: 'var(--ui-text-primary)' }, children: [
    jsx('div', { children: [jsx('h1', { children: 'Wallpaper' }), jsx('p', { children: 'Keeps your current theme. Background dim darkens the picture itself, so light text stays readable on a bright image. Panel tints only control how much of that picture shows through. Changes preview immediately and save automatically.' })] }),
    jsx('section', { style: { padding: '20px', border: '1px solid var(--ui-stroke-secondary)', borderRadius: '12px', background: 'var(--ui-editor-surface-background)' }, children: [
      jsx('h2', { children: 'Background image' }),
      jsx('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' }, children: [
        jsx('button', {
          style: { height: '36px', padding: '0 16px', borderRadius: '8px', border: '1px solid var(--ui-stroke-secondary)', background: 'var(--ui-accent)', color: 'var(--dt-primary-foreground)', cursor: 'pointer' },
          onClick: async () => {
            const paths = await window.hermesDesktop?.selectPaths({
              title: 'Choose wallpaper image',
              multiple: false,
              defaultPath: settings.imagePath,
              filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] }]
            })
            const imagePath = paths?.[0]
            if (!imagePath) return
            setSettings({ ...settings, imagePath })
            setStatus('Reading image…')
            try { await loadImage(imagePath); setStatus('Image applied') }
            catch (error) { setStatus(error instanceof Error ? error.message : String(error)) }
          },
          children: 'Choose image'
        }),
        jsx('span', { style: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--ui-text-secondary)', fontSize: '12px' }, title: settings.imagePath, children: settings.imagePath.split(/[/\\]/).pop() || 'No image selected' })
      ] }),
      jsx('p', { children: status }), slider('Background dim', 'dim'), slider('Image opacity', 'imageOpacity'), slider('Image blur', 'imageBlur', 30, 'px'),
      jsx('label', { children: ['Fit ', jsx('select', { value: settings.fit, onChange: event => update({ fit: event.target.value }), children: [jsx('option', { value: 'cover', children: 'Cover' }), jsx('option', { value: 'contain', children: 'Contain' }), jsx('option', { value: 'fill', children: 'Stretch' })] })] }),
      jsx('label', { children: ['Position ', jsx('select', { value: settings.position, onChange: event => update({ position: event.target.value }), children: [jsx('option', { value: 'center center', children: 'Center' }), jsx('option', { value: 'center top', children: 'Top' }), jsx('option', { value: 'center bottom', children: 'Bottom' }), jsx('option', { value: 'left center', children: 'Left' }), jsx('option', { value: 'right center', children: 'Right' })] })] })
    ] }),
    jsx('section', { style: { padding: '20px', border: '1px solid var(--ui-stroke-secondary)', borderRadius: '12px', background: 'var(--ui-editor-surface-background)', display: 'grid', gap: '14px' }, children: [jsx('h2', { children: 'Readability' }), slider('Chat tint', 'chatTint'), slider('Sidebar tint', 'sidebarTint'), slider('Agents tint', 'botsTint'), slider('Scheduled jobs tint', 'jobsTint'), slider('Files and terminal tint', 'sideTint'), slider('Settings window tint', 'settingsTint'), slider('Message tint', 'messageTint'), slider('Sidebar blur', 'sidebarBlur', 30, 'px'), slider('Message blur', 'messageBlur', 30, 'px')] })
  ] })
}


export default {
  id: ID,
  name: 'Custom Wallpaper Glass',
  description: 'Full-window wallpaper that keeps the active theme. Glass tints use theme surfaces instead of a custom palette.',
  register(ctx) {
    let disposed = false
    let settings = { ...DEFAULTS, ...ctx.storage.get(SETTINGS_KEY, {}) }
    const root = document.documentElement
    const previousAttr = root.getAttribute(ROOT_ATTR)

    document.getElementById(STYLE_ID)?.remove()
    document.getElementById(WALLPAPER_ID)?.remove()
    document.getElementById(MARKER_ID)?.remove()

    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
      :root[${ROOT_ATTR}],
      :root[${ROOT_ATTR}] body,
      :root[${ROOT_ATTR}] #root,
      :root[${ROOT_ATTR}] [data-contrib-shell],
      :root[${ROOT_ATTR}] [data-slot='sidebar-wrapper'] {
        background-color: transparent !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] body {
        position: relative;
      }

      :root[${ROOT_ATTR}] #${WALLPAPER_ID} {
        position: fixed;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        user-select: none;
        background: #000;
      }

      :root[${ROOT_ATTR}] #${WALLPAPER_ID} img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: var(--wallpaper-fit, cover);
        object-position: var(--wallpaper-position, center center);
        opacity: var(--wallpaper-opacity, 1);
        filter: blur(var(--wallpaper-blur, 0px));
      }

      :root[${ROOT_ATTR}] #${WALLPAPER_ID} [data-wallpaper-dim] {
        position: absolute;
        inset: 0;
        background: #000;
        opacity: var(--wallpaper-dim, 0.4);
      }

      :root[${ROOT_ATTR}] #root {
        position: relative;
        z-index: 1;
      }

      /* Glass only. Accent, text, and selection stay on the active skin. */
      :root[${ROOT_ATTR}] {
        --ui-chat-surface-background: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-chat-tint, 72%), transparent);
        --ui-editor-surface-background: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-chat-tint, 72%), transparent);
        --ui-sidebar-surface-background: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-sidebar-tint, 78%), transparent);
        --ui-widget-surface-background: color-mix(in srgb, var(--ui-bg-editor) var(--wallpaper-message-tint, 88%), transparent);
      }

      :root[${ROOT_ATTR}] [data-chat-surface] {
        background-color: var(--ui-chat-surface-background) !important;
        background-image: none !important;
      }

      /* Built-in chat statue (Settings → Chat Backdrop) sits in the transcript. */
      :root[${ROOT_ATTR}] [data-chat-surface] img[src*='filler-bg'],
      :root[${ROOT_ATTR}] [data-chat-surface] img[src*='ds-assets'],
      :root[${ROOT_ATTR}] [data-chat-surface] > div[aria-hidden].mix-blend-difference,
      :root[${ROOT_ATTR}] [data-chat-surface] > div[aria-hidden]:has(img[src*='filler-bg']),
      :root[${ROOT_ATTR}] [data-chat-surface] > div[aria-hidden]:has(img[src*='ds-assets']) {
        display: none !important;
      }

      :root[${ROOT_ATTR}] [data-slot='sidebar'],
      :root[${ROOT_ATTR}] [data-slot='statusbar'] {
        background-color: var(--ui-sidebar-surface-background) !important;
        -webkit-backdrop-filter: blur(var(--wallpaper-sidebar-blur, 12px));
        backdrop-filter: blur(var(--wallpaper-sidebar-blur, 12px));
      }

      :root[${ROOT_ATTR}] [data-slot='sidebar-content'],
      :root[${ROOT_ATTR}] [data-slot='sidebar-inner'] {
        background: transparent !important;
      }

      :root[${ROOT_ATTR}] [data-slot='aui_assistant-message-content'],
      :root[${ROOT_ATTR}] [data-slot='composer-surface'],
      :root[${ROOT_ATTR}] [data-slot='code-card'],
      :root[${ROOT_ATTR}] [data-slot='tool-block'],
      :root[${ROOT_ATTR}] [data-slot='aui_thinking-disclosure'] {
        background-color: color-mix(in srgb, var(--ui-bg-editor) var(--wallpaper-message-tint, 88%), transparent);
        -webkit-backdrop-filter: blur(var(--wallpaper-message-blur, 8px));
        backdrop-filter: blur(var(--wallpaper-message-blur, 8px));
      }

      /* Bots tab: the sessions zone stays solid until that pane is the visible one. */
      :root[${ROOT_ATTR}] [data-tree-group]:has([data-pane-host='hermes-bots:pane']:not([inert])),
      :root[${ROOT_ATTR}] [data-tree-group]:has([data-pane-host='hermes-bots:pane']:not([inert])) [data-panel-header],
      :root[${ROOT_ATTR}] [data-tree-tab='hermes-bots:pane'],
      :root[${ROOT_ATTR}] [data-panel-header]:has([data-tree-tab='hermes-bots:pane']),
      :root[${ROOT_ATTR}] [role='tablist']:has([data-tree-tab='hermes-bots:pane']) {
        background-color: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent) !important;
        --tab-bg: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent);
      }

      /* The roster is an inline pane, not a keep-alive host, so the zone fill is what you see. */
      :root[${ROOT_ATTR}] [data-tree-group]:has([data-tree-tab='hermes-bots:pane'][aria-selected='true']),
      :root[${ROOT_ATTR}] [data-slot='sidebar']:has([data-tree-tab='hermes-bots:pane'][aria-selected='true']) {
        background-color: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent) !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] [data-slot='bots-roster'] {
        background-color: transparent !important;
        background-image: none !important;
      }

      /* Scheduled jobs: the bot routines pane, its tab, and the cron overlay. */
      :root[${ROOT_ATTR}] [data-tree-group]:has([data-pane-host='hermes-bots:routines']:not([inert])),
      :root[${ROOT_ATTR}] [data-tree-group]:has([data-pane-host='hermes-bots:routines']:not([inert])) [data-panel-header],
      :root[${ROOT_ATTR}] [data-tree-tab='hermes-bots:routines'],
      :root[${ROOT_ATTR}] [data-panel-header]:has([data-tree-tab='hermes-bots:routines']),
      :root[${ROOT_ATTR}] [role='tablist']:has([data-tree-tab='hermes-bots:routines']) {
        background-color: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-jobs-tint, 78%), transparent) !important;
        --tab-bg: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-jobs-tint, 78%), transparent);
      }

      :root[${ROOT_ATTR}] [data-pane-host='hermes-bots:pane'] {
        background-color: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent) !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] [data-pane-host='hermes-bots:routines'],
      :root[${ROOT_ATTR}] [data-floating-pane='hermes-bots:routines'] {
        background-color: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-jobs-tint, 78%), transparent) !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] [data-pane-host='files'],
      :root[${ROOT_ATTR}] [data-pane-host='terminal'] {
        background-color: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-side-tint, 78%), transparent) !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] [data-overlay-surface] {
        background-color: transparent !important;
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }

      :root[${ROOT_ATTR}] [data-overlay-surface][data-wallpaper-overlay='settings'] [data-glass-raised],
      :root[${ROOT_ATTR}][data-wallpaper-route='/settings'] [data-overlay-surface] [data-glass-raised] {
        --ui-chat-surface-background: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-editor-surface-background: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-sidebar-surface-background: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-bg-primary: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-bg-editor: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-bg-tertiary: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-bg-quaternary: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --ui-bg-elevated: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        background-color: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent) !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}][data-wallpaper-route='/settings'] [data-overlay-surface] [data-tour='overlay-nav'] {
        background-color: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-settings-tint, 86%), transparent) !important;
      }

      :root[${ROOT_ATTR}] [data-overlay-surface][data-wallpaper-overlay='jobs'] [data-glass-raised],
      :root[${ROOT_ATTR}][data-wallpaper-route='/cron'] [data-overlay-surface] [data-glass-raised] {
        background-color: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-jobs-tint, 78%), transparent) !important;
      }

      :root[${ROOT_ATTR}][data-wallpaper-route='/agents'] [data-overlay-surface] [data-glass-raised] {
        background-color: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent) !important;
      }

      /* Redesign: the shell paints its own artwork on the canvas and nearly
         opaque veils on every panel. Stand the artwork down (the same painters
         Window Glass clears) and replace each veil with a theme mix. Menus,
         dialogs, and the terminal canvas stay solid. */
      :root[data-shell='portal'][${ROOT_ATTR}] {
        --artwork-paint: linear-gradient(transparent, transparent);
        --artwork-stage-noise: linear-gradient(transparent, transparent);
        --artwork-panel-noise: linear-gradient(transparent, transparent);
        --portal-surface-canvas: transparent;
        --artwork-veil: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-chat-tint, 72%), transparent);
        --portal-surface-stage-veil: var(--artwork-veil);
        --portal-surface-stage-veil-conversation: var(--artwork-veil);
        --portal-surface-stage: var(--artwork-veil);
        --portal-sidebar-panel-background: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-sidebar-tint, 78%), transparent);
        --portal-sidebar-background: var(--portal-sidebar-panel-background);
        --portal-page-background: var(--artwork-veil);
      }

      :root[data-shell='portal'][${ROOT_ATTR}][data-wallpaper-route='/settings'] {
        --artwork-veil: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-settings-tint, 86%), transparent);
        --portal-surface-stage-veil: var(--artwork-veil);
        --portal-surface-stage-veil-conversation: var(--artwork-veil);
        --portal-page-background: var(--artwork-veil);
        --portal-sidebar-panel-background: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-settings-tint, 86%), transparent);
        --portal-sidebar-background: var(--portal-sidebar-panel-background);
      }

      :root[data-shell='portal'][${ROOT_ATTR}][data-wallpaper-route='/cron'] {
        --artwork-veil: color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-jobs-tint, 78%), transparent);
        --portal-surface-stage-veil: var(--artwork-veil);
        --portal-surface-stage-veil-conversation: var(--artwork-veil);
        --portal-page-background: var(--artwork-veil);
      }

      :root[data-shell='portal'][${ROOT_ATTR}][data-wallpaper-route='/agents'] {
        --artwork-veil: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent);
        --portal-surface-stage-veil: var(--artwork-veil);
        --portal-surface-stage-veil-conversation: var(--artwork-veil);
        --portal-page-background: var(--artwork-veil);
        --portal-sidebar-panel-background: color-mix(in srgb, var(--ui-bg-sidebar) var(--wallpaper-bots-tint, 78%), transparent);
        --portal-sidebar-background: var(--portal-sidebar-panel-background);
      }

      :root[data-shell='portal'][${ROOT_ATTR}] :is(
        [data-contrib-shell],
        [data-overlay-surface][data-page-surface],
        [data-slot='page-toolbar']
      ) {
        background: transparent !important;
        background-image: none !important;
      }

      :root[data-shell='portal'][${ROOT_ATTR}] [data-tree-group]:not(
        [data-pane-host],
        [data-composer-owner],
        [data-zone-pane='sessions'],
        [data-zone-pane='files'],
        [data-zone-pane='review'],
        [data-zone-pane^='preview-tile']
      ) {
        background: linear-gradient(var(--artwork-veil)) !important;
      }

      :root[data-shell='portal'][${ROOT_ATTR}] .portal-sidebar,
      :root[data-shell='portal'][${ROOT_ATTR}] [data-page-surface] .page-sidebar-panel,
      :root[data-shell='portal'][${ROOT_ATTR}] [data-page-surface] [data-tour='overlay-nav'] {
        background: linear-gradient(var(--portal-sidebar-panel-background)) !important;
        -webkit-backdrop-filter: blur(var(--wallpaper-sidebar-blur, 12px));
        backdrop-filter: blur(var(--wallpaper-sidebar-blur, 12px));
      }

      :root[data-shell='portal'][${ROOT_ATTR}] [data-tree-group]:is(
        [data-zone-pane='files'],
        [data-zone-pane='review'],
        [data-zone-pane^='preview-tile']
      ),
      :root[data-shell='portal'][${ROOT_ATTR}] [data-pane-host='terminal'] {
        background: linear-gradient(color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-side-tint, 78%), transparent)) !important;
      }

      /* Overview is a pane host, so the chat veil skips it. Untinted, its light
         file names sit on the bare picture. */
      :root[data-shell='portal'][${ROOT_ATTR}] :is(
        [data-pane-host='portal-overview'],
        [data-tree-group][data-zone-pane='portal-overview']
      ) {
        background: linear-gradient(color-mix(in srgb, var(--ui-bg-chrome) var(--wallpaper-side-tint, 78%), transparent)) !important;
      }

      :root[data-shell='portal'][${ROOT_ATTR}] [data-overlay-surface][data-page-surface] [data-glass-raised],
      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='composer-dock']::before,
      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='aui_sticky-prompt-edge'] {
        background: linear-gradient(var(--artwork-veil)) !important;
      }

      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='aui_thread-viewport'] {
        background: transparent !important;
      }

      /* Window Glass repaints the artwork on a pseudo-element. Drop that layer. */
      :root[data-shell='portal'][${ROOT_ATTR}][data-hermes-glass] :is(
        [data-tree-group],
        [data-overlay-surface][data-page-surface]
      )::after {
        background: none !important;
        content: none !important;
      }
    `
    document.head.appendChild(style)

    const applySettings = next => {
      settings = { ...settings, ...next }
      root.style.cssText += settingsCss(settings)
      root.toggleAttribute(ROOT_ATTR, Boolean(settings.enabled && settings.imagePath))
    }
    applySettings(settings)

    const syncRoute = () => {
      const path = (location.hash || '').replace(/^#/, '').split('?')[0]
      const route = path === '/settings' || path.startsWith('/settings/')
        ? '/settings'
        : path === '/cron' || path.startsWith('/cron/')
          ? '/cron'
          : path === '/agents' || path.startsWith('/agents/')
            ? '/agents'
            : ''
      if (route) root.dataset.wallpaperRoute = route
      else delete root.dataset.wallpaperRoute
    }
    const pushState = history.pushState
    const replaceState = history.replaceState
    history.pushState = function (...args) {
      const result = pushState.apply(this, args)
      syncRoute()
      return result
    }
    history.replaceState = function (...args) {
      const result = replaceState.apply(this, args)
      syncRoute()
      return result
    }
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    syncRoute()

    const layer = document.createElement('div')
    layer.id = WALLPAPER_ID
    layer.setAttribute('aria-hidden', 'true')
    const wallpaper = document.createElement('img')
    wallpaper.alt = ''
    wallpaper.draggable = false
    const scrim = document.createElement('div')
    scrim.dataset.wallpaperDim = ''
    layer.append(wallpaper, scrim)
    document.body.prepend(layer)

    const loadImage = async imagePath => {
      const dataUrl = await window.hermesDesktop?.readFileDataUrl(imagePath)
      if (!dataUrl) throw new Error('This desktop build cannot read that image')
      wallpaper.src = dataUrl
      try { await wallpaper.decode() } catch {}
      if (!wallpaper.naturalWidth || !wallpaper.naturalHeight) throw new Error('Image format could not be decoded')
      settings = { ...settings, imagePath }
      ctx.storage.set(SETTINGS_KEY, settings)
      root.toggleAttribute(ROOT_ATTR, Boolean(settings.enabled && settings.imagePath))
      return wallpaper
    }

    ctx.registerSettingsPage({
      id: 'wallpaper',
      title: 'Wallpaper',
      icon: 'symbol-color',
      order: 40,
      render: () => jsx(WallpaperSettingsPage, { ctx, initial: settings, applySettings, loadImage })
    })

    if (settings.imagePath) {
      void loadImage(settings.imagePath)
        .then(async () => {
        root.setAttribute(ROOT_ATTR, 'true')

        const marker = document.createElement('span')
        marker.id = MARKER_ID
        marker.setAttribute('role', 'status')
        marker.setAttribute(
          'aria-label',
          `Wallpaper rendered: ${wallpaper.naturalWidth}x${wallpaper.naturalHeight}`
        )
        marker.dataset.imageLoaded = 'true'
        marker.style.cssText =
          'position:fixed;left:0;bottom:0;width:1px;height:1px;overflow:hidden;opacity:0.001;pointer-events:none;'
        document.body.appendChild(marker)

        requestAnimationFrame(() => {
          const chat = document.querySelector('[data-chat-surface]')
          const sidebar = document.querySelector('[data-slot="sidebar"]')
          const assistant = document.querySelector('[data-slot="aui_assistant-message-content"]')
          const chatStyle = chat ? getComputedStyle(chat) : null
          const sidebarStyle = sidebar ? getComputedStyle(sidebar) : null
          const assistantStyle = assistant ? getComputedStyle(assistant) : null

          marker.dataset.readabilityApplied = String(
            chatStyle?.backgroundColor.includes('0.1') &&
              sidebarStyle?.backgroundColor.includes('0.72') &&
              assistantStyle?.backgroundColor.includes('0.7')
          )
        })
      })
      .catch(error => {
        if (!disposed) {
          host.notify({
            kind: 'error',
            message: `Wallpaper failed to load: ${error instanceof Error ? error.message : String(error)}`
          })
        }
      })
    }

    ctx.onDispose(() => {
      disposed = true
      history.pushState = pushState
      history.replaceState = replaceState
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
      delete root.dataset.wallpaperRoute
      style.remove()
      layer.remove()
      document.getElementById(MARKER_ID)?.remove()

      if (previousAttr === null) root.removeAttribute(ROOT_ATTR)
      else root.setAttribute(ROOT_ATTR, previousAttr)
    })
  }
}
