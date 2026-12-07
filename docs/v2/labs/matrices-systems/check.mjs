import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const url=process.env.LAB_URL??"http://127.0.0.1:4317/math-tutor-app/docs/v2/labs/matrices-systems/demo.html";
const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined});
try{
  for(const width of [320,375,390,768,1280]){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(url);
    const matrix=page.getByRole("region",{name:"Macierze i wyznaczniki"});
    const systems=page.getByRole("region",{name:"Układy równań"});
    const reading=(lab,name)=>lab.locator("dl > div").filter({has:lab.page().locator("dt",{hasText:new RegExp("^"+name+"$")})}).locator("dd");
    await matrix.waitFor();
    assert.equal(await reading(matrix,"det A").innerText(),"4");
    const swap=matrix.getByRole("button",{name:"Zamień kolumny"});
    await swap.focus();await page.keyboard.press("Enter");
    assert.equal(await reading(matrix,"det A").innerText(),"-4");
    assert.equal(await reading(matrix,"Pole").innerText(),"4");
    await matrix.getByRole("button",{name:"Wektory zależne"}).click();
    assert.equal(await reading(matrix,"det A").innerText(),"0");
    assert.equal(await matrix.locator(".mt-lab-area").count(),0);
    const slider=matrix.getByRole("slider").first();
    await slider.focus();await page.keyboard.press("Home");
    assert.equal(await slider.inputValue(),"-3");
    await page.keyboard.press("ArrowRight");assert.equal(await slider.inputValue(),"-2");
    assert.equal(await reading(systems,"Zbiór rozwiązań").innerText(),"(1; 2)");
    await systems.getByRole("button",{name:"Brak rozwiązań"}).click();
    assert.equal(await reading(systems,"Zbiór rozwiązań").innerText(),"∅");
    assert.equal(await systems.locator(".mt-linear-intersection").count(),0);
    await systems.getByRole("button",{name:"Nieskończenie wiele"}).click();
    assert.match(await reading(systems,"Typ układu").innerText(),/Nieoznaczony/);
    assert.equal(await systems.locator(".mt-linear-coincident").count(),1);
    await systems.locator("summary").focus();await page.keyboard.press("Enter");
    assert.equal(await systems.locator("details").getAttribute("open"),"");
    const noOverflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
    assert.ok(await noOverflow(),"PL overflow "+width);
    await page.getByRole("button",{name:"English"}).click();
    const enMatrix=page.getByRole("region",{name:"Matrices and determinants"});
    const enSystems=page.getByRole("region",{name:"Systems of equations"});
    assert.equal(await enMatrix.getByRole("slider").first().inputValue(),"-2");
    assert.match(await reading(enSystems,"System type").innerText(),/infinitely many/);
    assert.equal(await enSystems.locator("details").getAttribute("open"),"");
    assert.ok(await noOverflow(),"EN overflow "+width);
    assert.deepEqual(errors,[]);await page.close();
    console.log("PASS "+width);
  }
}finally{await browser.close();}
