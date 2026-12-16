import pw from 'file:///C:/Users/abc/AppData/Local/npm-cache/_npx/d6c95a2c1e52845a/node_modules/playwright/index.js'
const { chromium } = pw
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
page.setDefaultTimeout(20000)
await page.goto('https://tulun-gongfang.streamlit.app/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(15000)
for (const f of page.frames()) {
  let meta = { url: f.url(), parent: f.parentFrame()?.url() ?? 'none' }
  try {
    const data = await f.evaluate(() => ({
      innerH: window.innerHeight,
      iframeCount: document.querySelectorAll('iframe').length,
      iframes: [...document.querySelectorAll('iframe')].map((el) => ({ title: el.title, style: el.getAttribute('style'), box: el.getBoundingClientRect().toJSON() })),
    }))
    meta = { ...meta, ...data }
  } catch (e) {
    meta = { ...meta, err: String(e).slice(0, 120) }
  }
  console.log(JSON.stringify(meta).slice(0, 600))
}
await browser.close()
