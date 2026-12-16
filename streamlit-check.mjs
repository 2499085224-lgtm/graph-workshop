import pw from 'file:///C:/Users/abc/AppData/Local/npm-cache/_npx/d6c95a2c1e52845a/node_modules/playwright/index.js'
const { chromium } = pw
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
page.setDefaultTimeout(20000)
await page.goto('https://tulun-gongfang.streamlit.app/', { waitUntil: 'domcontentloaded', timeout: 60000 })
let frame = null
for (let i = 0; i < 20 && !frame; i += 1) {
  await page.waitForTimeout(3000)
  frame = page.frames().find((f) => f.url() === 'about:srcdoc')
}
if (!frame) {
  console.log('no app frame')
} else {
  const inner = await frame.evaluate(() => {
    const nav = [...document.querySelectorAll('nav')].map((el) => el.getBoundingClientRect().toJSON())
    const fixed = [...document.querySelectorAll('div')].filter((el) => getComputedStyle(el).position === 'fixed').map((el) => ({ cls: String(el.className).slice(0, 60), box: el.getBoundingClientRect().toJSON() }))
    return { innerH: window.innerHeight, clientH: document.documentElement.clientHeight, scrollH: document.documentElement.scrollHeight, nav, fixed: fixed.slice(0, 4) }
  })
  console.log('INNER', JSON.stringify(inner, null, 1))
}
const outer = await page.evaluate(() => ({
  innerH: window.innerHeight,
  scrollH: document.documentElement.scrollHeight,
  iframes: [...document.querySelectorAll('iframe')].map((el) => ({ title: el.title, box: el.getBoundingClientRect().toJSON() })),
}))
console.log('OUTER', JSON.stringify(outer, null, 1))
await page.screenshot({ path: 'streamlit-mobile.png' })
await browser.close()
