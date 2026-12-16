// Genera los iconos PNG de la PWA renderizando el SVG de la marca con Chromium.
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const out = path.join(__dirname, '..', 'public')

const svg = (rounded) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bg" cx="30%" cy="18%" r="95%">
      <stop offset="0" stop-color="#3b3f9a"/>
      <stop offset=".45" stop-color="#171a3d"/>
      <stop offset="1" stop-color="#07080e"/>
    </radialGradient>
    <radialGradient id="glowA" cx="78%" cy="85%" r="55%">
      <stop offset="0" stop-color="#ff7aa0" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ff7aa0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="15%" cy="70%" r="50%">
      <stop offset="0" stop-color="#36d6c3" stop-opacity=".45"/>
      <stop offset="1" stop-color="#36d6c3" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="arc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b6f0ff"/>
      <stop offset=".5" stop-color="#8b97ff"/>
      <stop offset="1" stop-color="#ffa8c2"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".28"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".06"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".12"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".9"/>
      <stop offset=".4" stop-color="#fff" stop-opacity=".1"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".45"/>
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>
  <rect width="1024" height="1024" ${rounded ? 'rx="230"' : ''} fill="url(#bg)"/>
  <rect width="1024" height="1024" ${rounded ? 'rx="230"' : ''} fill="url(#glowA)"/>
  <rect width="1024" height="1024" ${rounded ? 'rx="230"' : ''} fill="url(#glowB)"/>
  <circle cx="512" cy="512" r="300" fill="url(#glass)"/>
  <circle cx="512" cy="512" r="299" fill="none" stroke="url(#rim)" stroke-width="4"/>
  <circle cx="512" cy="512" r="212" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="64"/>
  <circle cx="512" cy="512" r="212" fill="none" stroke="url(#arc)" stroke-width="64" stroke-linecap="round"
    stroke-dasharray="1000 2000" transform="rotate(-90 512 512)" filter="url(#blur)" opacity=".7"/>
  <circle cx="512" cy="512" r="212" fill="none" stroke="url(#arc)" stroke-width="64" stroke-linecap="round"
    stroke-dasharray="1000 2000" transform="rotate(-90 512 512)"/>
  <circle cx="512" cy="300" r="36" fill="#fff"/>
</svg>`

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const shots = [
    ['icon-192.png', 192, false],
    ['icon-512.png', 512, false],
    ['icon-maskable-512.png', 512, false],
    ['apple-touch-icon.png', 180, false],
  ]
  for (const [name, size, rounded] of shots) {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg(rounded).replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`)
    await page.screenshot({ path: path.join(out, name), omitBackground: true })
  }
  fs.writeFileSync(path.join(out, 'favicon.svg'), svg(true).trim())
  fs.writeFileSync(path.join(out, 'icon.svg'), svg(true).trim())
  await browser.close()
  console.log('Iconos generados')
})()
