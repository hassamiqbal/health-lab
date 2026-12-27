// Optional full UI smoke test. Install Playwright and Chromium before running.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

(async () => {
  const server = spawn('python3', ['-m','http.server','8765','--bind','127.0.0.1'], {stdio:'ignore'});
  let browser;
  try {
    const url='http://127.0.0.1:8765';
    for(let i=0;i<40;i++) {
      try { if((await fetch(url)).ok) break; } catch {}
      if(i===39) throw Error('Local HTTP server not ready.');
      await new Promise(r=>setTimeout(r,250));
    }
    browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
    const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url,{waitUntil:'networkidle'});
    assert.equal(await page.locator('.exercise').count(),15);
    assert.equal(await page.locator('#intake-value').textContent(),'—');
    await page.getByRole('button',{name:'Try sample data'}).click();
    assert.equal(await page.locator('#bmi-value').textContent(),'25.9');
    assert.match(await page.locator('#intake-value').textContent(),/kcal/);
    assert.equal(await page.evaluate(()=>localStorage.getItem('health-lab:v1')),null,'demo does not persist a profile');
    await page.selectOption('#goal','lose');
    await page.fill('#target','78');
    await page.getByRole('button',{name:'Calculate my estimates'}).click();
    assert.match(await page.locator('#intake-value').textContent(),/kcal/);
    await page.getByRole('button',{name:'Estimate',exact:true}).click();
    assert.match(await page.locator('#activity-result').textContent(),/above resting energy/);
    await page.locator('.exercise input').first().check();
    await page.fill('#checkin-weight','82');
    await page.fill('#checkin-waist','81');
    await page.getByRole('button',{name:'Save check-in'}).click();
    assert.match(await page.locator('#measurements').innerText(),/82.0/);
    await page.fill('#lift-load','25');
    await page.fill('#lift-reps','10');
    await page.getByRole('button',{name:'Save strength set'}).click();
    assert.match(await page.locator('#strength-logs').innerText(),/25.00/);
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#export').click();
    const dl=await downloadPromise;
    assert.equal(dl.suggestedFilename(),'health-lab-checkins.csv');
    await page.reload({waitUntil:'networkidle'});
    assert(await page.locator('.exercise input').first().isChecked());
    assert.match(await page.locator('#measurements').innerText(),/82.0/);
    assert.match(await page.locator('#strength-logs').innerText(),/25.00/);
    await page.setViewportSize({width:390,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile horizontal overflow');
    await page.locator('#eligible').uncheck();
    await page.getByRole('button',{name:'Calculate my estimates'}).click();
    assert.equal(await page.locator('#intake-value').textContent(),'—');
    assert.deepEqual(errors,[]);
    page.once('dialog',dialog=>dialog.accept());
    await page.locator('#clear').click();
    await page.waitForLoadState('networkidle');
    assert.equal(await page.evaluate(()=>localStorage.getItem('health-lab:v1')),null);
    console.log('PASS: calculator, safety check, sample mode, activity estimate, workout completion, logs, CSV, reload, mobile layout and clear.');
  } finally {
    if(browser) await browser.close();
    server.kill();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
