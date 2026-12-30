/* Zikir Durağı: telefon uygulaması köprüsü. Site kodu değişmeden, tarayıcıda olmayan işleri telefona yaptırır. */
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { LocalNotifications as LN } from "@capacitor/local-notifications";
import { Share } from "@capacitor/share";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Geolocation } from "@capacitor/geolocation";
import { TextToSpeech as TTS } from "@capacitor-community/text-to-speech";

if (Capacitor.isNativePlatform()) {
  const android = Capacitor.getPlatform() === "android";

  /* vakit uyarıları: en çok 60 bildirim (iPhone sınırı 64), 12 günlük */
  let sira = Promise.resolve();
  const kur = async (L, sor) => {
    try {
      let p = await LN.checkPermissions();
      if (p.display !== "granted" && sor && L.length) p = await LN.requestPermissions();
      const eski = (await LN.getPending()).notifications.filter(n => n.id >= 5000 && n.id < 5100);
      if (eski.length) await LN.cancel({ notifications: eski.map(n => ({ id: n.id })) });
      if (!L.length) return "yok";
      if (p.display !== "granted") return "izin";
      let tam = true;
      if (android) {
        await LN.createChannel({ id: "vakit", name: "Namaz vakitleri", importance: 5, visibility: 1, vibration: true });
        tam = (await LN.checkExactNotificationSetting()).exact_alarm === "granted";
        if (!tam && sor) { try { tam = (await LN.changeExactNotificationSetting()).exact_alarm === "granted"; } catch (e) {} }
      }
      const N = L.slice(0, 60);
      await LN.schedule({ notifications: N.map((x, i) => ({
        id: 5000 + i, title: "Zikir Durağı", channelId: "vakit", isExactNotification: tam,
        body: x.b + (i === N.length - 1 ? ". Uyarıların sürmesi için uygulamayı aç." : ""),
        schedule: { at: new Date(x.t), allowWhileIdle: true } })) });
      return "tamam";
    } catch (e) { console.error("vakit", e); return "hata"; }
  };
  window.zdYerel = { android, vakit: (L, sor) => (sira = sira.then(() => kur(L, sor))) };

  /* üst çubuğun altı her sayfada koyu kalsın, saat okunsun */
  const st = document.createElement("style"); st.textContent = 'html::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top);background:#0f4c5c;z-index:60}'; document.head.appendChild(st);

  /* paylaşma ve dosya kaydetme */
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(b); });
  const iptal = e => { if (/cancel/i.test(e && e.message || "")) throw new DOMException("iptal", "AbortError"); throw e; };
  const dosya = async (b, ad) => (await Filesystem.writeFile({ path: ad.replace(/[^\w.\-]+/g, "_"), data: await b64(b), directory: Directory.Cache })).uri;
  const def = (o, k, value) => Object.defineProperty(o, k, { value, configurable: true, writable: true });
  def(navigator, "canShare", () => true);
  def(navigator, "share", async d => {
    try {
      const files = []; for (const f of d.files || []) files.push(await dosya(f, f.name));
      await Share.share({ title: d.title, text: d.text, url: d.url, ...(files.length ? { files } : {}) });
    } catch (e) { iptal(e); }
  });
  const tik = HTMLAnchorElement.prototype.click;
  const indir = a => fetch(a.href).then(r => r.blob()).then(b => dosya(b, a.download || "dosya")).then(u => Share.share({ files: [u] })).catch(() => {});
  HTMLAnchorElement.prototype.click = function () { if (this.download && this.href.startsWith("blob:")) indir(this); else tik.call(this); };
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[download]"); if (a && a.href.startsWith("blob:")) { e.preventDefault(); indir(a); } }, true);

  /* konum: telefon izni bir kez sorar */
  def(navigator, "geolocation", { getCurrentPosition: (ok, no, o) => Geolocation.getCurrentPosition(o || {}).then(ok, e => no && no({ code: /denied|izin|permission/i.test(e.message || "") ? 1 : 2, message: e.message })), watchPosition: () => 0, clearWatch: () => {} });
  const pq = navigator.permissions && navigator.permissions.query ? navigator.permissions.query.bind(navigator.permissions) : null;
  def(navigator, "permissions", { query: async q => {
    if (q.name === "geolocation") { const p = await Geolocation.checkPermissions(); const v = p.coarseLocation === "granted" || p.location === "granted"; return { state: v ? "granted" : p.location === "denied" ? "denied" : "prompt" }; }
    if (pq) return pq(q); throw new TypeError("yok"); } });

  /* Android'de sayfa içi konuşma motoru yok: telefonun kendi sesi kullanılır */
  if (android) {
    let V = [], Q = [], cur = null, durdu = false; const D = new EventTarget();
    const ol = (u, k) => { const e = new Event(k); if (u["on" + k]) u["on" + k](e); };
    class Utt { constructor(t) { this.text = t || ""; this.rate = 1; this.volume = 1; this.pitch = 1; this.lang = ""; this.voice = null; } }
    const sonraki = async () => {
      if (cur || durdu || !Q.length) return; const u = cur = Q.shift();
      if (!u.volume || !u.text.trim()) { cur = null; setTimeout(() => { ol(u, "end"); sonraki(); }, 0); return; }
      const o = { text: u.text, lang: u.voice ? u.voice.lang : u.lang || "tr-TR", rate: u.rate, pitch: u.pitch, volume: u.volume, category: "playback" };
      if (u.voice) o.voice = u.voice._i; ol(u, "start");
      try { await TTS.speak(o); if (cur === u) { cur = null; ol(u, "end"); } } catch (e) { if (cur === u) { cur = null; ol(u, "error"); } }
      sonraki();
    };
    const S = { get speaking() { return !!cur; }, get pending() { return Q.length > 0; }, get paused() { return durdu; },
      getVoices: () => V, speak: u => { Q.push(u); sonraki(); },
      cancel: () => { const u = cur; Q = []; cur = null; durdu = false; if (u) { TTS.stop().catch(() => {}); setTimeout(() => ol(u, "error"), 0); } },
      pause: () => { durdu = true; if (cur) { Q.unshift(cur); cur = null; TTS.stop().catch(() => {}); } }, resume: () => { durdu = false; sonraki(); },
      addEventListener: (k, f, o) => D.addEventListener(k, f, o), removeEventListener: (k, f) => D.removeEventListener(k, f) };
    def(window, "speechSynthesis", S); def(window, "SpeechSynthesisUtterance", Utt);
    const sesler = n => TTS.getSupportedVoices().then(r => { V = r.voices.map((v, i) => ({ name: v.name, lang: String(v.lang).replace("_", "-"), voiceURI: v.voiceURI, localService: v.localService, _i: i })); D.dispatchEvent(new Event("voiceschanged")); }).catch(() => { if (n) setTimeout(() => sesler(n - 1), 800); });
    sesler(10);
    App.addListener("backButton", e => { if (e.canGoBack) history.back(); else App.minimizeApp(); });
  }
}
