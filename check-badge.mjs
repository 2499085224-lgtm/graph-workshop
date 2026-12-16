import pw from 'file:///C:/Users/abc/AppData/Local/npm-cache/_npx/d6c95a2c1e52845a/node_modules/playwright/index.js'
const { chromium } = pw
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
page.setDefaultTimeout(20000)
await page.goto('https://tulun-gongfang.streamlit.app/', { waitUntil: 'domcontentloaded', timeout: 60000 })

let frame = null
for (let i = 0; i < 24 && !frame; i += 1) {
  await page.waitForTimeout(4000)
  frame = page.frames().find((f) => f.url() === 'about:srcdoc')
  if (frame) {
    const buttons = await frame.getByRole('button', { name: '考试' }).count()
    if (buttons) break
    frame = null
  }
}
if (!frame) { console.log('NO FRAME'); await browser.close(); process.exit(0) }

await frame.getByRole('button', { name: '考试' }).click()
await page.waitForTimeout(600)
const geometry = await frame.evaluate(() => {
  const tabs = [...document.querySelectorAll('nav.fixed button')].map((b) => b.getBoundingClientRect().toJSON())
  return { tabs, badgeFree: tabs.every((t) => t.right <= 324.3), innerH: window.innerHeight }
})
console.log(JSON.stringify(geometry))
await page.screenshot({ path: 'tmp-streamlit-nav.png', fullPage: false })
await browser.close()
