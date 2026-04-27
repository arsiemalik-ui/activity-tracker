const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const iconDir = path.join(__dirname, '../public/icons')
if (!fs.existsSync(iconDir)) fs.mkdirSync(iconDir, { recursive: true })

// Clock icon as SVG
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#1d4ed8"/>
  <circle cx="256" cy="256" r="148" fill="none" stroke="white" stroke-width="22"/>
  <line x1="256" y1="256" x2="256" y2="148" stroke="white" stroke-width="20" stroke-linecap="round"/>
  <line x1="256" y1="256" x2="326" y2="296" stroke="white" stroke-width="16" stroke-linecap="round"/>
  <circle cx="256" cy="256" r="12" fill="white"/>
</svg>`)

async function main() {
  await sharp(svg).resize(192, 192).png().toFile(path.join(iconDir, 'icon-192.png'))
  await sharp(svg).resize(512, 512).png().toFile(path.join(iconDir, 'icon-512.png'))
  await sharp(svg).resize(180, 180).png().toFile(path.join(iconDir, 'apple-touch-icon.png'))
  console.log('Icons written to public/icons/')
}

main().catch(err => { console.error(err); process.exit(1) })
