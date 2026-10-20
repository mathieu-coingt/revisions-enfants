/**
 * Génération des favicons du site.
 *
 *   node scripts/generate-favicons.mjs
 *
 * Produit (dans `public/`) :
 *   - favicon.svg          icône vectorielle (référence)
 *   - favicon-16/32/48.png icônes PNG (coins arrondis, fond transparent)
 *   - favicon.ico          icône multi-tailles (16/32/48, PNG embarqué)
 *   - apple-touch-icon.png 180×180 opaque (iOS n'accepte pas la transparence)
 *   - icon-192.png / icon-512.png  icônes PWA pleine page (maskable)
 *   - site.webmanifest      manifeste PWA
 *
 * Le SVG est rasterisé par Chromium (Playwright) : pas de dépendance native
 * (sharp / imagemagick) à installer.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'public')

/** Palette du site (Tailwind indigo). */
const INDIGO_400 = '#818cf8'
const INDIGO_600 = '#4338ca'

/**
 * SVG de l'icône : carré arrondi indigo (dégradé) + signe « ÷ » blanc.
 * `radius` = 0 pour les icônes qui doivent être pleines page (iOS, PWA).
 */
const buildSvg = ({ radius = 14 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${INDIGO_400}"/>
      <stop offset="1" stop-color="${INDIGO_600}"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="${radius}" fill="url(#bg)"/>
  <g fill="#ffffff">
    <circle cx="32" cy="14" r="6"/>
    <rect x="11" y="27.5" width="42" height="8" rx="4"/>
    <circle cx="32" cy="50" r="6"/>
  </g>
</svg>
`

/** Rend le SVG en PNG aux dimensions demandées. */
const renderPng = async (page, svg, size) => {
    const data = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(
        `<html><body style="margin:0;background:transparent">
           <img src="${data}" style="display:block;width:${size}px;height:${size}px">
         </body></html>`,
    )
    return page.screenshot({ omitBackground: true })
}

/** Assemble un .ico (format ICO, images PNG embarquées). */
const buildIco = (entries) => {
    const header = Buffer.alloc(6)
    header.writeUInt16LE(0, 0) // reserved
    header.writeUInt16LE(1, 2) // type = icône
    header.writeUInt16LE(entries.length, 4)

    const dir = Buffer.alloc(16 * entries.length)
    let offset = header.length + dir.length
    entries.forEach((entry, i) => {
        const o = i * 16
        dir.writeUInt8(entry.size >= 256 ? 0 : entry.size, o) // largeur
        dir.writeUInt8(entry.size >= 256 ? 0 : entry.size, o + 1) // hauteur
        dir.writeUInt8(0, o + 2) // palette
        dir.writeUInt8(0, o + 3) // reserved
        dir.writeUInt16LE(1, o + 4) // color planes
        dir.writeUInt16LE(32, o + 6) // bpp
        dir.writeUInt32LE(entry.buffer.length, o + 8)
        dir.writeUInt32LE(offset, o + 12)
        offset += entry.buffer.length
    })

    return Buffer.concat([header, dir, ...entries.map((e) => e.buffer)])
}

const main = async () => {
    await mkdir(outDir, { recursive: true })
    const browser = await chromium.launch()
    const page = await browser.newPage({ deviceScaleFactor: 1 })

    const rounded = buildSvg({ radius: 14 })
    const square = buildSvg({ radius: 0 })

    // Icône vectorielle de référence
    await writeFile(resolve(outDir, 'favicon.svg'), rounded)

    // PNG pour les navigateurs (coins arrondis)
    const sizes = [16, 32, 48]
    const icoEntries = []
    for (const size of sizes) {
        const png = await renderPng(page, rounded, size)
        await writeFile(resolve(outDir, `favicon-${size}.png`), png)
        icoEntries.push({ size, buffer: png })
    }
    await writeFile(resolve(outDir, 'favicon.ico'), buildIco(icoEntries))

    // Icône iOS (180×180, opaque, sans coins arrondis : iOS applique le sien)
    await writeFile(resolve(outDir, 'apple-touch-icon.png'), await renderPng(page, square, 180))

    // Icônes PWA (pleines pages, utilisables en maskable)
    await writeFile(resolve(outDir, 'icon-192.png'), await renderPng(page, square, 192))
    await writeFile(resolve(outDir, 'icon-512.png'), await renderPng(page, square, 512))

    // Manifeste PWA
    const manifest = {
        name: 'Révisions CM1 - CM2',
        short_name: 'Révisions',
        description: 'Exercices de maths pour réviser en CM1 et CM2.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#eef2ff',
        theme_color: '#6366f1',
        icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
    }
    await writeFile(resolve(outDir, 'site.webmanifest'), `${JSON.stringify(manifest, null, 4)}\n`)

    await browser.close()
    console.log('Favicons générés dans public/ :', [
        'favicon.svg', 'favicon.ico', 'favicon-16.png', 'favicon-32.png', 'favicon-48.png',
        'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest',
    ].join(', '))
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
