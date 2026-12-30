/* Sanal telefonda uygulamayı açar, birkaç işi dener, ekran görüntüsü alır. */
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const R = "/tmp/rapor/", P = "io.github.usamekoc.zikirduragi.deneme", out = [];
const sh = (c, o = {}) => { try { return execSync(c, { encoding: "utf8", maxBuffer: 5e7, timeout: 120000, ...o }); } catch (e) { return "HATA " + (e.stderr || e.message); } };
const bek = ms => new Promise(r => setTimeout(r, ms));
const yaz = (k, v) => { out.push(k + ": " + (typeof v === "string" ? v : JSON.stringify(v))); console.log(out.at(-1)); writeFileSync(R + "sonuc.txt", out.join("\n")); };
const foto = async n => { await bek(700); sh(`adb exec-out screencap -p > ${R}${n}.png`, { shell: "/bin/bash" }); };
yaz("kur", sh("adb install -r mobil/android/app/build/outputs/apk/debug/app-debug.apk").trim());
for (const p of ["ACCESS_COARSE_LOCATION", "ACCESS_FINE_LOCATION", "POST_NOTIFICATIONS"]) sh(`adb shell pm grant ${P} android.permission.${p}`);
sh(`adb shell appops set ${P} SCHEDULE_EXACT_ALARM allow`);
sh("adb emu geo fix 32.4846 37.8746"); sh("adb logcat -c");
sh(`adb shell am start -W -n ${P}/io.github.usamekoc.zikirduragi.MainActivity`); await bek(12000); await foto("1-acilis");
let ws, id = 0; const W = new Map();
const bagla = async () => {
  const pid = sh(`adb shell pidof ${P}`).trim(); sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
  const L = await (await fetch("http://127.0.0.1:9222/json")).json(); ws = new WebSocket(L.find(x => x.type === "page").webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = m => { const j = JSON.parse(m.data); if (W.has(j.id)) { W.get(j.id)(j); W.delete(j.id); } else if (j.method === "Runtime.exceptionThrown") yaz("SAYFA HATASI", j.params.exceptionDetails.exception?.description || j.params.exceptionDetails.text); else if (j.method === "Runtime.consoleAPICalled" && j.params.type === "error") yaz("konsol", j.params.args.map(a => a.value || a.description)); };
  await cdp("Runtime.enable");
};
const cdp = (method, params = {}) => new Promise((ok, no) => { const i = ++id; W.set(i, ok); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => no(new Error("zaman " + method)), 60000); });
const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true, userGesture: true }); return r.result.exceptionDetails ? "HATA " + r.result.exceptionDetails.exception?.description : r.result.result.value; };
const adim = async (k, e) => { try { yaz(k, await js(e)); } catch (x) { yaz(k, "HATA " + x.message); } };
try {
  await bagla();
  await adim("ortam", `return {ua:navigator.userAgent,adres:location.href,yerel:!!window.zdYerel,ses:speechSynthesis.getVoices().filter(v=>/^tr/.test(v.lang)).map(v=>v.name),konum:await navigator.permissions.query({name:"geolocation"}).then(p=>p.state),sw:(await navigator.serviceWorker?.getRegistrations?.()||[]).length,ust:getComputedStyle(document.querySelector(".hero")).paddingTop,h:innerHeight,w:innerWidth}`);
  await adim("konum", `return await new Promise(r=>navigator.geolocation.getCurrentPosition(p=>r([p.coords.latitude,p.coords.longitude]),e=>r(e),{timeout:15000}))`);
  await adim("sekmeler", `return [...document.querySelectorAll(".tabs button,.tabs a")].map(b=>b.textContent.trim())`);
  await js(`const k="kaza-takip-v1",s=JSON.parse(localStorage.getItem(k)||"{}");s.loc={il:"552",ilAd:"Konya",ilce:"9676",ilceAd:"Konya"};localStorage.setItem(k,JSON.stringify(s));setTimeout(()=>location.reload(),200)`); await bek(9000);
  const say = await js(`return document.querySelectorAll(".tabs a").length`);
  for (let i = 0; i < say; i++) { await js(`scrollTo(0,0);document.querySelectorAll(".tabs a")[${i}].click()`); await bek(2000); await foto("2-sekme" + i); }
  await adim("vakit konumu", `return document.getElementById("vkLoc").textContent`);
  await adim("uyari ac", `const c=document.getElementById("uaOn");if(!c.checked)c.click();await new Promise(r=>setTimeout(r,5000));return document.getElementById("uaMsg").textContent`);
  await adim("kurulu", `const p=(await Capacitor.Plugins.LocalNotifications.getPending()).notifications;return [p.length,p.slice(0,2),p.at(-1)]`);
  yaz("alarm", sh(`adb shell dumpsys alarm`).split("\n").filter(x => x.includes(P)).slice(0, 4));
  await adim("ses sayisi", `return speechSynthesis.getVoices().length`);
  await adim("bildirim", `await Capacitor.Plugins.LocalNotifications.schedule({notifications:[{id:1,title:"Zikir Durağı",body:"Akşam vaktine 15 dakika kaldı (17:42)",channelId:"vakit",schedule:{at:new Date(Date.now()+20000),allowWhileIdle:true}}]});return 1`);
  sh("adb shell input keyevent HOME"); await bek(26000); sh("adb shell cmd statusbar expand-notifications"); await bek(1500); await foto("3-bildirim"); sh("adb shell cmd statusbar collapse");
  yaz("bildirim geldi", sh("adb shell dumpsys notification --noredact").includes("Akşam vaktine 15"));
  sh(`adb shell am start -n ${P}/io.github.usamekoc.zikirduragi.MainActivity`); await bek(2500);
  await adim("nebe", `window.LG=[];const p0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){LG.push(this.src.slice(0,5)+this.src.slice(-14));return p0.call(this).catch(e=>{LG.push(String(e));throw e})};location.hash="#kuran";const m=document.getElementById("qMode");m.value="both";m.dispatchEvent(new Event("change"));await new Promise(r=>setTimeout(r,1500));document.querySelector('[data-go-s="78"]').click();await new Promise(r=>setTimeout(r,2500));document.getElementById("qAll").click();return 1`);
  await bek(3000); await foto("4-nebe"); await bek(33000);
  await adim("nebe sesleri", `const t=document.getElementById("plT").textContent;document.getElementById("plStop").click();return [LG,t]`);
  await adim("telefon sesi", `return await new Promise(r=>{const u=new SpeechSynthesisUtterance("Bismillah");u.lang="tr-TR";const t=Date.now();u.onend=()=>r("bitti "+(Date.now()-t));u.onerror=()=>r("hata "+(Date.now()-t));speechSynthesis.speak(u);setTimeout(()=>r("cevap yok"),15000)})`);
  await adim("dosya paylas", `navigator.share({files:[new File(["deneme"],"zikir yedek.json",{type:"application/json"})]}).catch(e=>console.error("paylas",String(e)));return 1`); await bek(3500); await foto("5-paylas");
  sh("adb shell input keyevent BACK"); await bek(1500);
  sh("adb shell svc wifi disable; adb shell svc data disable"); sh(`adb shell am force-stop ${P}`); await bek(1500);
  sh(`adb shell am start -W -n ${P}/io.github.usamekoc.zikirduragi.MainActivity`); await bek(8000); await bagla();
  await adim("internetsiz", `location.hash="#kuran";await new Promise(r=>setTimeout(r,1500));document.querySelector('[data-go-s="112"]').click();await new Promise(r=>setTimeout(r,2000));const A=new Audio("o/112001.mp3");await A.play();await new Promise(r=>setTimeout(r,800));return [document.querySelectorAll("#qBody .ay").length,A.currentTime,speechSynthesis.getVoices().length]`); await foto("6-internetsiz");
} catch (e) { yaz("DURDU", String(e && e.stack || e)); }
writeFileSync(R + "logcat.txt", sh("adb logcat -d").split("\n").filter(x => /zikir|Capacitor|chromium|AndroidRuntime|FATAL/i.test(x)).slice(-400).join("\n"));
process.exit(0);

