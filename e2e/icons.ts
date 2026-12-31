// Renders the PNG app icons from public/icon.svg. Run: bun e2e/icons.ts
import { launch } from './browser'

const svg = await Bun.file('public/icon.svg').text()
const browser = await launch()
const page = await browser.newPage()
const shot = async (file: string, size: number, square: boolean) => {
  await page.setViewportSize({ width: size, height: size })
  // Phones cut their own corners out of square icons.
  const source = square ? svg.replace(' rx="112"', '') : svg
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw}</style>${source}`)
  await page.screenshot({ path: `public/${file}`, omitBackground: true })
}
await shot('icon-192.png', 192, false)
await shot('icon-512.png', 512, false)
await shot('icon-maskable-512.png', 512, true)
await shot('apple-touch-icon.png', 180, true)
await browser.close()
