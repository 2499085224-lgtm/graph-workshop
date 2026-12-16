import pw from 'file:///C:/Users/abc/AppData/Local/npm-cache/_npx/d6c95a2c1e52845a/node_modules/playwright/index.js'
const { chromium } = pw
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
page.setDefaultTimeout(20000)
await page.goto('https://tulun-gongfang.streamlit.app/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(12000)
const info = await page.evaluate(() => {
  const els = document.elementsFromPoint(350, 810).map((el) => ({
    tag: el.tagName,
    testid: el.getAttribute('data-testid'),
    cls: String(el.className).slice(0, 80),
    rect: el.getBoundingClientRect().toJSON(),
    bg: getComputedStyle(el).backgroundColor,
    pe: getComputedStyle(el).pointerEvents,
    z: getComputedStyle(el).zIndex,
    text: (el.innerText || '').slice(0, 40),
  }))
  return els
})
console.log(JSON.stringify(info, null, 1).slice(0, 3000))
await browser.close()
