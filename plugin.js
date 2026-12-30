import { jsx } from 'react/jsx-runtime'
import { useState } from 'react'
import { host } from '@hermes/plugin-sdk'

const ID = 'custom-wallpaper-glass'
const STYLE_ID = 'hermes-custom-wallpaper-style'
const WALLPAPER_ID = 'hermes-custom-wallpaper-image'
const ROOT_ATTR = 'data-hermes-wallpaper'
const SETTINGS_KEY = 'settings.v1'
const DEFAULTS = {
  enabled: true,
  imagePath: '',
  fit: 'cover',
  position: 'center center',
  imageOpacity: 100,
  imageBlur: 12,
  dim: 40
}

const clamp = value => Math.max(0, Math.min(100, Number(value) || 0))
const settingsCss = s => `
  --wallpaper-fit: ${s.fit};
  --wallpaper-position: ${s.position};
  --wallpaper-opacity: ${clamp(s.imageOpacity) / 100};
  --wallpaper-dim: ${clamp(s.dim) / 100};
  --wallpaper-blur: ${Math.max(0, Number(s.imageBlur) || 0)}px;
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
  const slider = (label, key, max = 100, suffix = '%') => jsx('div', { style: { display: 'grid', gap: '8px' }, children: [
    jsx('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px', fontSize: '13px' }, children: [
      jsx('span', { children: label }),
      jsx('span', { style: { fontVariantNumeric: 'tabular-nums', color: 'var(--ui-text-secondary)' }, children: `${settings[key]}${suffix}` })
    ] }),
    jsx('input', { type: 'range', min: 0, max, value: settings[key], style: { width: '100%', margin: 0 }, onChange: event => update({ [key]: Number(event.target.value) }) })
  ] })
  const field = { display: 'grid', gap: '6px', fontSize: '13px' }
  const control = { height: '36px', width: '100%', padding: '0 10px', borderRadius: '8px', border: '1px solid var(--ui-stroke-secondary)', background: 'var(--ui-bg-elevated, transparent)', color: 'var(--ui-text-primary)' }
  return jsx('div', { style: { display: 'grid', gap: '24px', maxWidth: '640px', color: 'var(--ui-text-primary)' }, children: [
    jsx('div', { style: { display: 'grid', gap: '8px' }, children: [
      jsx('h1', { style: { margin: 0, fontSize: '22px', fontWeight: 600 }, children: 'Wallpaper' }),
      jsx('p', { style: { margin: 0, lineHeight: 1.5, color: 'var(--ui-text-secondary)' }, children: 'The picture sits behind the window, through the same surfaces Window Glass clears. Image blur frosts the picture itself. Raised cards and the terminal stay solid.' })
    ] }),
    jsx('section', { style: { padding: '20px', border: '1px solid var(--ui-stroke-secondary)', borderRadius: '12px', display: 'grid', gap: '18px' }, children: [
      jsx('h2', { style: { margin: 0, fontSize: '15px' }, children: 'Background image' }),
      jsx('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' }, children: [
        jsx('button', {
          style: { height: '36px', padding: '0 16px', borderRadius: '8px', border: '1px solid var(--ui-stroke-secondary)', background: 'var(--ui-accent)', color: 'var(--dt-primary-foreground)', cursor: 'pointer', flex: 'none' },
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
      jsx('p', { style: { margin: 0, fontSize: '13px', color: 'var(--ui-text-secondary)' }, children: status }),
      slider('Background dim', 'dim'),
      slider('Image opacity', 'imageOpacity'),
      slider('Image blur', 'imageBlur', 40, 'px'),
      jsx('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }, children: [
        jsx('label', { style: field, children: ['Fit', jsx('select', { value: settings.fit, style: control, onChange: event => update({ fit: event.target.value }), children: [jsx('option', { value: 'cover', children: 'Cover' }), jsx('option', { value: 'contain', children: 'Contain' }), jsx('option', { value: 'fill', children: 'Stretch' })] })] }),
        jsx('label', { style: field, children: ['Position', jsx('select', { value: settings.position, style: control, onChange: event => update({ position: event.target.value }), children: [jsx('option', { value: 'center center', children: 'Center' }), jsx('option', { value: 'center top', children: 'Top' }), jsx('option', { value: 'center bottom', children: 'Bottom' }), jsx('option', { value: 'left center', children: 'Left' }), jsx('option', { value: 'right center', children: 'Right' })] })] })
      ] })
    ] })
  ] })
}

export default {
  id: ID,
  name: 'Custom Wallpaper Glass',
  description: 'A picture behind the window. Uses the same transparent surfaces as Window Glass, and blurs the picture itself.',
  register(ctx) {
    let disposed = false
    let settings = { ...DEFAULTS, ...ctx.storage.get(SETTINGS_KEY, {}) }
    const root = document.documentElement
    const previousAttr = root.getAttribute(ROOT_ATTR)

    document.getElementById(STYLE_ID)?.remove()
    document.getElementById(WALLPAPER_ID)?.remove()

    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
      :root[${ROOT_ATTR}],
      :root[${ROOT_ATTR}] body {
        background: transparent !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] {
        --ui-chat-surface-background: transparent;
        --ui-sidebar-surface-background: transparent;
        --ui-editor-surface-background: transparent;
        --ui-terminal-surface-background: var(--ui-bg-chrome);
      }

      :root[${ROOT_ATTR}] [data-contrib-shell],
      :root[${ROOT_ATTR}] [data-slot='sidebar-wrapper'] {
        background: transparent !important;
        background-image: none !important;
      }

      :root[${ROOT_ATTR}] [data-glass-opaque] {
        --ui-chat-surface-background: var(--ui-bg-chrome);
        --ui-editor-surface-background: var(--ui-bg-chrome);
        --ui-sidebar-surface-background: var(--ui-bg-sidebar);
      }

      :root[${ROOT_ATTR}] [data-glass-raised] {
        --ui-chat-surface-background: color-mix(in srgb, var(--ui-bg-chrome) 94%, transparent);
        --ui-sidebar-surface-background: color-mix(in srgb, var(--ui-bg-sidebar) 94%, transparent);
        --ui-editor-surface-background: var(--ui-bg-chrome);
      }

      /* Redesign paints its own artwork and veils on top of those surfaces.
         Full-window Glass already clears these. Do the same under the wallpaper. */
      :root[data-shell='portal'][${ROOT_ATTR}] :is(
        [data-contrib-shell],
        [data-overlay-surface][data-page-surface],
        [data-slot='page-toolbar'],
        [data-tree-group],
        .portal-sidebar
      ) {
        background: none !important;
      }

      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='composer-dock']::before,
      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='aui_sticky-prompt-edge'] {
        background: none !important;
      }

      /* The frame's corner masks fill the outside of the 15px radius with the
         solid canvas colour. That is the black wedge. Let the picture show. */
      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='layout-tree']::before,
      :root[data-shell='portal'][${ROOT_ATTR}] [data-slot='layout-tree']::after {
        background: none !important;
      }

      :root[data-shell='portal'][${ROOT_ATTR}][data-hermes-glass] :is(
        [data-tree-group],
        [data-overlay-surface][data-page-surface]
      )::after {
        content: none !important;
        background: none !important;
      }

      #${WALLPAPER_ID} {
        position: fixed;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        overflow: hidden;
        background: #000;
      }

      #${WALLPAPER_ID} [data-wallpaper-frame] {
        position: absolute;
        left: calc(var(--wallpaper-blur, 0px) * -4);
        top: calc(var(--wallpaper-blur, 0px) * -4);
        width: calc(100% + var(--wallpaper-blur, 0px) * 8);
        height: calc(100% + var(--wallpaper-blur, 0px) * 8);
        filter: blur(var(--wallpaper-blur, 0px));
      }

      #${WALLPAPER_ID} img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: var(--wallpaper-fit, cover);
        object-position: var(--wallpaper-position, center center);
        opacity: var(--wallpaper-opacity, 1);
      }

      #${WALLPAPER_ID} [data-wallpaper-dim] {
        position: absolute;
        inset: 0;
        background: #000;
        opacity: var(--wallpaper-dim, 0.4);
      }
    `
    document.head.appendChild(style)

    const applySettings = next => {
      settings = { ...settings, ...next }
      root.style.cssText += settingsCss(settings)
      root.toggleAttribute(ROOT_ATTR, Boolean(settings.enabled && settings.imagePath))
    }
    applySettings(settings)

    const layer = document.createElement('div')
    layer.id = WALLPAPER_ID
    layer.setAttribute('aria-hidden', 'true')
    const frame = document.createElement('div')
    frame.dataset.wallpaperFrame = ''
    const wallpaper = document.createElement('img')
    wallpaper.alt = ''
    wallpaper.draggable = false
    frame.append(wallpaper)
    const scrim = document.createElement('div')
    scrim.dataset.wallpaperDim = ''
    layer.append(frame, scrim)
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
      void loadImage(settings.imagePath).catch(error => {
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
      style.remove()
      layer.remove()
      if (previousAttr === null) root.removeAttribute(ROOT_ATTR)
      else root.setAttribute(ROOT_ATTR, previousAttr)
    })
  }
}
