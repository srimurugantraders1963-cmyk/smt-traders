const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
const $ = (s) => document.querySelector(s), root = document.documentElement
const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch { } }
$("#yr").textContent = new Date().getFullYear()
let lang = ls("smt-lang") || "en", theme = "light", rgb = "240,179,35"

/* ---------- 3D grain world ---------- */
const cv = $("#gl"), ctx = cv.getContext("2d"), N = 1600, PHI = Math.PI * (1 + Math.sqrt(5))
let W, H, DPR, intro = !reduce, want = "sphere"
const shapes = {
    sphere: (i) => { const p = Math.acos(1 - 2 * (i + .5) / N), t = PHI * i; return [Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)] },
    torus: (i) => { const u = (i % 80) / 80 * 6.2832, v = Math.floor(i / 80) / 20 * 6.2832, R = 1 + .42 * Math.cos(v); return [R * Math.cos(u), .42 * Math.sin(v), R * Math.sin(u)] },
    helix: (i) => { const a = i / N * 38, s = i % 2 ? 1 : -1; return [Math.cos(a) * .7 * s, (i / N - .5) * 2.8, Math.sin(a) * .7 * s] },
    wave: (i) => { const x = (i % 40 / 40 - .5) * 3, z = (Math.floor(i / 40) / 40 - .5) * 3; return [x, Math.sin(x * 3 + z * 2) * .28, z] }
}
const pos = new Float32Array(N * 3), tgt = new Float32Array(N * 3)
const setShape = (n) => { for (let i = 0; i < N; i++) tgt.set(shapes[n](i), i * 3) }
setShape("sphere")
for (let i = 0; i < pos.length; i++) pos[i] = (Math.random() - .5) * 7 // start scattered

function textShape(t) { // sample the letters of the logo into grain positions
    const c = document.createElement("canvas"), w = 400, h = 140; c.width = w; c.height = h
    const x = c.getContext("2d")
    x.font = "900 150px 'Big Shoulders Stencil Display','Arial Narrow',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"
    x.fillText(t, w / 2, h / 2 + 6)
    const d = x.getImageData(0, 0, w, h).data, pts = []
    for (let y = 0; y < h; y += 2) for (let px = 0; px < w; px += 2) if (d[(y * w + px) * 4 + 3] > 128) pts.push([(px - w / 2) / w * 2.6, (y - h / 2) / w * 2.6])
    for (let i = 0; i < N; i++) { const p = pts[Math.floor(Math.random() * pts.length)] || [0, 0]; tgt.set([p[0], p[1], (Math.random() - .5) * .1], i * 3) }
}
function endIntro() {
    if (!intro) return
    intro = false; document.body.classList.remove("intro"); countUp()
    for (let i = 0; i < pos.length; i++) pos[i] += (Math.random() - .5) * 1.6 // burst apart
    setShape(want)
}
if (intro) {
    const go = () => { textShape("SMT"); setTimeout(endIntro, 2000) }
    document.fonts.load("900 150px 'Big Shoulders Stencil Display'").then(go, go)
    setTimeout(endIntro, 4000)
} else { document.body.classList.remove("intro"); countUp() }

function size() { DPR = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR }
addEventListener("resize", size); size()

let mx = 0, my = 0, ry = 0, heroOn = 1, heroNow = reduce ? 1 : 0
addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
function draw() {
    ctx.clearRect(0, 0, W, H)
    heroNow += ((intro ? 0 : heroOn) - heroNow) * .05
    const cx = W * .5, cy = H * .5, S = Math.min(W, H) * (intro ? .3 : .34)
    ry = intro ? 0 : ry + .004 + mx * .01
    const pm = intro ? 0 : my * .8, cr = Math.cos(ry), sr = Math.sin(ry), cp = Math.cos(pm), sp = Math.sin(pm)
    const alpha = (intro ? .95 : .3) * (theme === "light" ? 1.3 : 1)
    for (let i = 0; i < N; i++) {
        const k = i * 3
        pos[k] += (tgt[k] - pos[k]) * .05; pos[k + 1] += (tgt[k + 1] - pos[k + 1]) * .05; pos[k + 2] += (tgt[k + 2] - pos[k + 2]) * .05
        const x = pos[k] * cr - pos[k + 2] * sr, y = pos[k + 1]
        let z = pos[k] * sr + pos[k + 2] * cr
        const y2 = y * cp - z * sp; z = y * sp + z * cp
        const f = 3 / (3 + z), r = 1.7 * f * DPR
        ctx.fillStyle = `rgba(${rgb},${Math.min(1, alpha * f * f)})`
        ctx.fillRect(cx + x * S * f, cy + y2 * S * f, r, r)
    }
    if (!reduce) requestAnimationFrame(draw)
}
requestAnimationFrame(draw)

document.querySelectorAll("[data-shape]").forEach((s) =>
    new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { want = s.dataset.shape; heroOn = s.classList.contains("hero") ? 1 : 0; if (!intro) setShape(want) }
    }), { rootMargin: "-45% 0px -45% 0px" }).observe(s))

/* ---------- Kannada text (matched against the English text on the page) ---------- */
const KN = {
    "Where we supply": "ನಾವು ಪೂರೈಸುವ ಸ್ಥಳಗಳು", "From Terakanambi to seven states.": "ತೇರಕಣಾಂಬಿಯಿಂದ ಏಳು ರಾಜ್ಯಗಳಿಗೆ.", "Terakanambi, Karnataka": "ತೇರಕಣಾಂಬಿ, ಕರ್ನಾಟಕ",
    "Kerala": "ಕೇರಳ", "Karnataka": "ಕರ್ನಾಟಕ", "Telangana": "ತೆಲಂಗಾಣ", "Gujarat": "ಗುಜರಾತ್", "Maharashtra": "ಮಹಾರಾಷ್ಟ್ರ",
    "Delivery": "ವಿತರಣೆ", "Where we deliver": "ನಾವು ತಲುಪಿಸುವ ಸ್ಥಳಗಳು",
    "From Terakanambi to buyers across India. Routes shown: Tamil Nadu and Andhra Pradesh.": "ತೇರಕಣಾಂಬಿಯಿಂದ ದೇಶಾದ್ಯಂತ ಖರೀದಿದಾರರಿಗೆ. ಈಗ ತೋರಿಸಿರುವ ಮಾರ್ಗಗಳು: ತಮಿಳುನಾಡು ಮತ್ತು ಆಂಧ್ರಪ್ರದೇಶ.",
    "Terakanambi": "ತೇರಕಣಾಂಬಿ", "Tamil Nadu": "ತಮಿಳುನಾಡು", "Andhra Pradesh": "ಆಂಧ್ರಪ್ರದೇಶ", "Drag to turn the map.": "ನಕ್ಷೆಯನ್ನು ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ.",
    "About us": "ನಮ್ಮ ಬಗ್ಗೆ", "Hold to fly faster": "ವೇಗವಾಗಿ ಹಾರಲು ಒತ್ತಿ ಹಿಡಿಯಿರಿ",
    "The quickest way to get a price is a phone call or a WhatsApp message.": "ಬೆಲೆ ತಿಳಿಯಲು ಅತ್ಯಂತ ವೇಗದ ದಾರಿ ಫೋನ್ ಕರೆ ಅಥವಾ ವಾಟ್ಸಾಪ್ ಸಂದೇಶ.",
    "Call": "ಕರೆ", "Email": "ಇಮೇಲ್", "Visit": "ಭೇಟಿ", "Send a message": "ಸಂದೇಶ ಕಳುಹಿಸಿ", "Terakanambi, Gundlupet": "ತೇರಕಣಾಂಬಿ, ಗುಂಡ್ಲುಪೇಟೆ",
    "Flour mills": "ಹಿಟ್ಟಿನ ಗಿರಣಿಗಳು",
    "Sri Murugan Traders welcomes you.": "ಶ್ರೀ ಮುರುಗನ್ ಟ್ರೇಡರ್ಸ್ ನಿಮಗೆ ಸ್ವಾಗತ ಕೋರುತ್ತದೆ.",
    "Sri Murugan Traders is a supplier company founded by Mr. Dharma Raj V E (Sundar Raj) in Terakanambi, Gundlupet Taluk, Karnataka, India. We are professional suppliers of turmeric, sunflower seeds, pulses and grains, with a focus on quality, safety and timely delivery.": "ಶ್ರೀ ಮುರುಗನ್ ಟ್ರೇಡರ್ಸ್ ಅನ್ನು ಕರ್ನಾಟಕದ ಗುಂಡ್ಲುಪೇಟೆ ತಾಲ್ಲೂಕಿನ ತೇರಕಣಾಂಬಿಯಲ್ಲಿ ಶ್ರೀ ಧರ್ಮರಾಜ್ ವಿ ಇ (ಸುಂದರ್ ರಾಜ್) ಅವರು ಸ್ಥಾಪಿಸಿದರು. ನಾವು ಅರಿಶಿನ, ಸೂರ್ಯಕಾಂತಿ ಬೀಜ, ಕಾಳುಗಳು ಮತ್ತು ಧಾನ್ಯಗಳ ವೃತ್ತಿಪರ ಪೂರೈಕೆದಾರರು; ಗುಣಮಟ್ಟ, ಸುರಕ್ಷತೆ ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾದ ವಿತರಣೆಗೆ ಆದ್ಯತೆ ನೀಡುತ್ತೇವೆ.",
    "With over two decades of experience, we understand the business well. We are passionate professionals with a hands-on approach, and we work to keep our promise and deliver satisfaction. We guarantee the best quality in our products because sourcing, packaging and delivery all take place at our company.": "ಎರಡು ದಶಕಗಳಿಗೂ ಹೆಚ್ಚಿನ ಅನುಭವದಿಂದ ವ್ಯಾಪಾರವನ್ನು ನಾವು ಚೆನ್ನಾಗಿ ಅರಿತಿದ್ದೇವೆ. ನಾವು ಉತ್ಸಾಹಭರಿತ, ಕೈಯಾರೆ ಕೆಲಸ ಮಾಡುವ ವೃತ್ತಿಪರರು; ನೀಡಿದ ಮಾತನ್ನು ಉಳಿಸಿಕೊಂಡು ತೃಪ್ತಿ ನೀಡುವುದು ನಮ್ಮ ಗುರಿ. ಖರೀದಿ, ಪ್ಯಾಕಿಂಗ್ ಮತ್ತು ವಿತರಣೆ ಎಲ್ಲವೂ ನಮ್ಮಲ್ಲೇ ನಡೆಯುವುದರಿಂದ ಉತ್ಪನ್ನಗಳ ಅತ್ಯುತ್ತಮ ಗುಣಮಟ್ಟಕ್ಕೆ ಖಾತ್ರಿ ನೀಡುತ್ತೇವೆ.",
    "About": "ನಮ್ಮ ಬಗ್ಗೆ", "Industries": "ಉದ್ಯಮಗಳು", "Trading since": "ವ್ಯಾಪಾರ ಆರಂಭ", "Years in business": "ವ್ಯಾಪಾರದ ವರ್ಷಗಳು", "Crops supplied": "ಪೂರೈಸುವ ಬೆಳೆಗಳು",
    "A family business in Terakanambi": "ತೇರಕಣಾಂಬಿಯ ಕುಟುಂಬ ವ್ಯಾಪಾರ",
    "Sri Murugan Traders was started in 1998 by Mr. Dharma Raj V E (Sundar Raj) in Terakanambi, Gundlupet Taluk. More than twenty-five years on, we still buy direct from the farmers around us.": "ಶ್ರೀ ಮುರುಗನ್ ಟ್ರೇಡರ್ಸ್ ಅನ್ನು 1998ರಲ್ಲಿ ಗುಂಡ್ಲುಪೇಟೆ ತಾಲ್ಲೂಕಿನ ತೇರಕಣಾಂಬಿಯಲ್ಲಿ ಶ್ರೀ ಧರ್ಮರಾಜ್ ವಿ ಇ (ಸುಂದರ್ ರಾಜ್) ಆರಂಭಿಸಿದರು. ಇಪ್ಪತ್ತೈದು ವರ್ಷಗಳಿಗೂ ಹೆಚ್ಚು ಕಾಲದ ನಂತರವೂ ನಾವು ನಮ್ಮ ಸುತ್ತಲಿನ ರೈತರಿಂದ ನೇರವಾಗಿ ಖರೀದಿಸುತ್ತೇವೆ.",
    "Our turmeric, seeds and pulses go into food, flavour, pharmaceutical, oleoresin and edible oil products across India. We keep our word on quality and on time, and we price fairly.": "ನಮ್ಮ ಅರಿಶಿನ, ಬೀಜ ಮತ್ತು ಕಾಳುಗಳು ದೇಶಾದ್ಯಂತ ಆಹಾರ, ಸುವಾಸನೆ, ಔಷಧ, ಓಲಿಯೊರೆಸಿನ್ ಮತ್ತು ಖಾದ್ಯ ತೈಲ ಉತ್ಪನ್ನಗಳಲ್ಲಿ ಬಳಕೆಯಾಗುತ್ತವೆ. ಗುಣಮಟ್ಟ ಮತ್ತು ಸಮಯದ ವಿಷಯದಲ್ಲಿ ಮಾತು ಉಳಿಸಿಕೊಳ್ಳುತ್ತೇವೆ, ನ್ಯಾಯಯುತ ಬೆಲೆ ನೀಡುತ್ತೇವೆ.",
    "Request a sample": "ಮಾದರಿ ಕೇಳಿ", "Who we supply": "ನಾವು ಯಾರಿಗೆ ಪೂರೈಸುತ್ತೇವೆ",
    "Spice millers": "ಮಸಾಲೆ ಗಿರಣಿಗಳು", "Oleoresin and pharma makers": "ಓಲಿಯೊರೆಸಿನ್ ಮತ್ತು ಔಷಧ ತಯಾರಕರು", "Oil mills": "ಎಣ್ಣೆ ಗಿರಣಿಗಳು",
    "Snack, bakery and nutrition-bar makers": "ಸ್ನ್ಯಾಕ್, ಬೇಕರಿ ಮತ್ತು ನ್ಯೂಟ್ರಿಷನ್ ಬಾರ್ ತಯಾರಕರು", "Dal and flour mills": "ದಾಲ್ ಮತ್ತು ಹಿಟ್ಟಿನ ಗಿರಣಿಗಳು", "Wholesalers and food makers": "ಸಗಟು ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಆಹಾರ ತಯಾರಕರು",
    "Turmeric": "ಅರಿಶಿನ", "Sunflower seed": "ಸೂರ್ಯಕಾಂತಿ ಬೀಜ", "Jowar": "ಜೋಳ", "Horse gram": "ಹುರುಳಿ", "Black-eyed pea": "ಅಲಸಂದೆ",
    "Packing options": "ಪ್ಯಾಕಿಂಗ್ ಆಯ್ಕೆಗಳು", "Jute bags": "ಗೋಣಿಚೀಲ", "Polypropylene bags": "ಪಾಲಿಪ್ರೊಪಿಲೀನ್ ಚೀಲ", "Multi-layer paper bags": "ಬಹುಪದರದ ಪೇಪರ್ ಚೀಲ",
    "With an inner liner that keeps spices fresh and dry.": "ಒಳಪದರವಿದ್ದು ಮಸಾಲೆಯನ್ನು ತಾಜಾ ಮತ್ತು ಒಣಗಿರುವಂತೆ ಇಡುತ್ತದೆ.", "Tell us the bag size you want and we pack to it.": "ನಿಮಗೆ ಬೇಕಾದ ಚೀಲದ ಗಾತ್ರ ಹೇಳಿ, ಅದರಂತೆ ಪ್ಯಾಕ್ ಮಾಡುತ್ತೇವೆ.",
    "Your details": "ನಿಮ್ಮ ವಿವರಗಳು", "Notes": "ಟಿಪ್ಪಣಿ", "WhatsApp": "ವಾಟ್ಸಾಪ್",
    "Turmeric, seed and pulses, from the farms around Gundlupet.": "ಗುಂಡ್ಲುಪೇಟೆ ಸುತ್ತಲಿನ ಹೊಲಗಳಿಂದ ಅರಿಶಿನ, ಬೀಜ ಮತ್ತು ಕಾಳುಗಳು.",
    "Products": "ಉತ್ಪನ್ನಗಳು", "Journey": "ಪ್ರಯಾಣ", "Get a price": "ಬೆಲೆ ಕೇಳಿ", "Contact": "ಸಂಪರ್ಕ", "Call now": "ಕರೆ ಮಾಡಿ",
    "Terakanambi, Gundlupet Taluk · since 1998": "ತೇರಕಣಾಂಬಿ, ಗುಂಡ್ಲುಪೇಟೆ ತಾಲ್ಲೂಕು · 1998ರಿಂದ",
    "Sri Murugan": "ಶ್ರೀ ಮುರುಗನ್", "Traders": "ಟ್ರೇಡರ್ಸ್", "Sri Murugan Traders": "ಶ್ರೀ ಮುರುಗನ್ ಟ್ರೇಡರ್ಸ್",
    "Turmeric, seed and pulses bought from the farms around us and shipped to mills and makers across India.": "ನಮ್ಮ ಸುತ್ತಮುತ್ತಲಿನ ರೈತರಿಂದ ಅರಿಶಿನ, ಬೀಜ ಮತ್ತು ಕಾಳುಗಳನ್ನು ಖರೀದಿಸಿ, ದೇಶಾದ್ಯಂತ ಗಿರಣಿಗಳು ಮತ್ತು ತಯಾರಕರಿಗೆ ಕಳುಹಿಸುತ್ತೇವೆ.",
    "Build your enquiry": "ವಿಚಾರಣೆ ರಚಿಸಿ", "See what we supply": "ನಾವು ಪೂರೈಸುವುದನ್ನು ನೋಡಿ", "Scroll": "ಕೆಳಗೆ ಸರಿಸಿ",
    "What we supply": "ನಾವು ಪೂರೈಸುವುದು", "Goes to": "ಯಾರಿಗೆ", "Bought from": "ಖರೀದಿ ಮೂಲ",
    "Farmers around Terakanambi and Gundlupet": "ತೇರಕಣಾಂಬಿ ಮತ್ತು ಗುಂಡ್ಲುಪೇಟೆ ಸುತ್ತಲಿನ ರೈತರು", "Packed in": "ಪ್ಯಾಕಿಂಗ್",
    "Jute, polypropylene or multi-layer paper bags": "ಗೋಣಿಚೀಲ, ಪಾಲಿಪ್ರೊಪಿಲೀನ್ ಅಥವಾ ಬಹುಪದರದ ಪೇಪರ್ ಚೀಲ",
    "Need something else? We trade other pulses and grains through the season.": "ಬೇರೇನಾದರೂ ಬೇಕೇ? ಋತುವಿನಲ್ಲಿ ಇತರ ಕಾಳು ಮತ್ತು ಧಾನ್ಯಗಳನ್ನೂ ವ್ಯಾಪಾರ ಮಾಡುತ್ತೇವೆ.", "Call and ask.": "ಕರೆ ಮಾಡಿ ಕೇಳಿ.",
    "Farm to your door": "ಹೊಲದಿಂದ ನಿಮ್ಮ ಬಾಗಿಲಿಗೆ",
    "We buy from farmers": "ರೈತರಿಂದ ನೇರ ಖರೀದಿ", "Straight from growers around Terakanambi and Gundlupet, so we know where every lot came from.": "ತೇರಕಣಾಂಬಿ ಮತ್ತು ಗುಂಡ್ಲುಪೇಟೆ ಸುತ್ತಲಿನ ರೈತರಿಂದ ನೇರವಾಗಿ, ಹಾಗಾಗಿ ಪ್ರತಿ ಲಾಟ್ ಎಲ್ಲಿಂದ ಬಂತೆಂದು ನಮಗೆ ತಿಳಿದಿರುತ್ತದೆ.",
    "We pack to your order": "ನಿಮ್ಮ ಆರ್ಡರ್‌ಗೆ ತಕ್ಕಂತೆ ಪ್ಯಾಕಿಂಗ್", "Jute, polypropylene, or multi-layer paper bags with an inner liner that keeps spices fresh and dry on long trips.": "ಗೋಣಿಚೀಲ, ಪಾಲಿಪ್ರೊಪಿಲೀನ್ ಅಥವಾ ಒಳಪದರದ ಪೇಪರ್ ಚೀಲ; ದೂರದ ಪ್ರಯಾಣದಲ್ಲಿ ಮಸಾಲೆ ತಾಜಾ ಮತ್ತು ಒಣಗಿರುತ್ತದೆ.",
    "We deliver on time": "ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ತಲುಪಿಸುತ್ತೇವೆ", "Sourcing, packing and dispatch all happen at our place, so nothing waits on a middleman.": "ಖರೀದಿ, ಪ್ಯಾಕಿಂಗ್ ಮತ್ತು ರವಾನೆ ಎಲ್ಲವೂ ನಮ್ಮಲ್ಲೇ ನಡೆಯುತ್ತದೆ; ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲ.",
    "Get a price in one message": "ಒಂದೇ ಸಂದೇಶದಲ್ಲಿ ಬೆಲೆ ಪಡೆಯಿರಿ", "Pick what you need. We write the message and open WhatsApp for you.": "ಬೇಕಾದದ್ದನ್ನು ಆರಿಸಿ. ಸಂದೇಶವನ್ನು ನಾವು ಬರೆದು ವಾಟ್ಸಾಪ್ ತೆರೆಯುತ್ತೇವೆ.",
    "Product": "ಉತ್ಪನ್ನ", "Quantity": "ಪ್ರಮಾಣ", "Packing": "ಪ್ಯಾಕಿಂಗ್", "Deliver to": "ತಲುಪಿಸುವ ಊರು", "Send on WhatsApp": "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ",
    "Talk to us": "ನಮ್ಮೊಂದಿಗೆ ಮಾತನಾಡಿ", "Dharma Raj V E (Sundar Raj), Founder": "ಧರ್ಮರಾಜ್ ವಿ ಇ (ಸುಂದರ್ ರಾಜ್), ಸ್ಥಾಪಕರು", "Kishore Kumar S": "ಕಿಶೋರ್ ಕುಮಾರ್ ಎಸ್", "Open in Google Maps": "ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ"
}
const nodes = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => n.parentElement.closest("script,.stamp") || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
})
while (tw.nextNode()) { tw.currentNode._o = tw.currentNode.nodeValue; nodes.push(tw.currentNode) }

/* ---------- Products (English name, Kannada name, description x2, buyers x2, photo) ---------- */
const P = [
    ["Turmeric", "ಅರಿಶಿನ", "Gundlupet and Chamarajanagar are turmeric country, and we buy it straight from the growers here. Colour and strength you can rely on.", "ಗುಂಡ್ಲುಪೇಟೆ ಮತ್ತು ಚಾಮರಾಜನಗರ ಅರಿಶಿನದ ನಾಡು; ಇಲ್ಲಿನ ರೈತರಿಂದ ನೇರವಾಗಿ ಖರೀದಿಸುತ್ತೇವೆ. ನಂಬಬಹುದಾದ ಬಣ್ಣ ಮತ್ತು ಗುಣಮಟ್ಟ.", "Spice millers, oleoresin makers, pharmaceutical makers", "ಮಸಾಲೆ ಗಿರಣಿಗಳು, ಓಲಿಯೊರೆಸಿನ್ ಮತ್ತು ಔಷಧ ತಯಾರಕರು", "turmeric.webp"],
    ["Sunflower seed", "ಸೂರ್ಯಕಾಂತಿ ಬೀಜ", "Clean seed for crushing and for eating.", "ಎಣ್ಣೆ ತೆಗೆಯಲು ಮತ್ತು ತಿನ್ನಲು ಶುದ್ಧ ಬೀಜ.", "Oil mills; snack, bakery and nutrition-bar makers", "ಎಣ್ಣೆ ಗಿರಣಿಗಳು; ಸ್ನ್ಯಾಕ್, ಬೇಕರಿ ಮತ್ತು ನ್ಯೂಟ್ರಿಷನ್ ಬಾರ್ ತಯಾರಕರು", "sunflower-seeds.webp"],
    ["Horse gram", "ಹುರುಳಿ", "A hardy dryland pulse, long used in South Indian cooking and home remedies.", "ಒಣ ಭೂಮಿಯಲ್ಲಿ ಬೆಳೆಯುವ ಗಟ್ಟಿ ಕಾಳು; ದಕ್ಷಿಣ ಭಾರತದ ಅಡುಗೆ ಮತ್ತು ಮನೆಮದ್ದುಗಳಲ್ಲಿ ಬಳಕೆ.", "Wholesalers and food makers", "ಸಗಟು ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಆಹಾರ ತಯಾರಕರು", "horse-gram.webp"],
    ["Black-eyed pea", "ಅಲಸಂದೆ", "Cowpea, or alasande, clean and sorted for wholesale.", "ಸ್ವಚ್ಛ ಮತ್ತು ವಿಂಗಡಿಸಿದ ಅಲಸಂದೆ, ಸಗಟು ಮಾರಾಟಕ್ಕೆ.", "Wholesalers and food makers", "ಸಗಟು ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಆಹಾರ ತಯಾರಕರು", "black-eyed-pea.webp"],
    ["Jowar", "ಜೋಳ", "White sorghum, bought direct and packed to your order.", "ನೇರವಾಗಿ ಖರೀದಿಸಿದ ಬಿಳಿ ಜೋಳ, ನಿಮ್ಮ ಆರ್ಡರ್‌ಗೆ ತಕ್ಕ ಪ್ಯಾಕಿಂಗ್.", "Flour mills and food makers", "ಹಿಟ್ಟಿನ ಗಿರಣಿಗಳು ಮತ್ತು ಆಹಾರ ತಯಾರಕರು", "jowar.webp"]
]
const PACK = [["Jute bags", "ಗೋಣಿಚೀಲ"], ["Polypropylene bags", "ಪಾಲಿಪ್ರೊಪಿಲೀನ್ ಚೀಲ"], ["Multi-layer paper bags", "ಬಹುಪದರದ ಪೇಪರ್ ಚೀಲ"]]
const L = () => (lang === "kn" ? 1 : 0)
const hud = $("#hud"), mc = $("#mc")
let cur = 0, st = { p: "Turmeric", k: "Jute bags" }
const bars = P.map((p) => {
    const b = document.createElement("button")
    b.type = "button"; b.className = "pbar"; b.style.backgroundImage = `url(images/${p[6]})`
    b.innerHTML = '<span class="lab"></span>'; mc.append(b); return b
})
function pick(animate) {
    const p = P[cur], k = L()
    bars.forEach((b, i) => { b.querySelector(".lab").textContent = P[i][k]; b.setAttribute("aria-label", P[i][k]) })
    $("#hn").textContent = `0${cur + 1} / 0${P.length}`
    $("#hname").textContent = p[k]; $("#hdesc").textContent = p[2 + k]; $("#hbuy").textContent = p[4 + k]
    if (animate) { hud.classList.remove("swap"); void hud.offsetWidth; hud.classList.add("swap") }
}

/* ---------- Magnetic carousel: bars grow near the cursor, click opens one ---------- */
let open = -1, raf = 0, lay, ctgt = P.map(() => 0), cnow = P.map(() => 0)
function layout() {
    const W = mc.clientWidth, n = P.length, gap = W < 600 ? 8 : 16
    const cw = Math.min(100, (W - gap * (n - 1)) / (n + 1.5)), ch = W < 600 ? 220 : 340, ow = W < 600 ? 24 : cw
    const op = Math.min(500, W - (n - 1) * (ow + gap))
    lay = { n, gap, cw, hw: cw * 1.8, ch, hh: ch * 1.18, ow, op }
    mc.style.height = Math.max(lay.hh, op) + "px"; mc.style.gap = gap + "px"
    paint()
}
function paint() {
    bars.forEach((b, i) => {
        let w, h
        if (open >= 0) { w = i === open ? lay.op : lay.ow; h = i === open ? lay.op : lay.ch }
        else { const f = cnow[i]; w = lay.cw + (lay.hw - lay.cw) * f; h = lay.ch + (lay.hh - lay.ch) * f }
        b.style.width = w + "px"; b.style.height = h + "px"
        b.classList.toggle("blur", open >= 0 && i !== open); b.classList.toggle("open", i === open)
    })
}
function loop() {
    let moving = false
    cnow = cnow.map((v, i) => { const d = ctgt[i] - v; if (Math.abs(d) > .001) { moving = true; return v + d * .2 } return ctgt[i] })
    paint(); raf = moving ? requestAnimationFrame(loop) : 0
}
const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }
mc.addEventListener("pointermove", (e) => {
    if (open >= 0 || e.pointerType === "touch") return
    const r = mc.getBoundingClientRect(), x = e.clientX - r.left
    const start = (r.width - (lay.n * lay.cw + (lay.n - 1) * lay.gap)) / 2
    let best = 0, top = -1
    ctgt = P.map((_, i) => {
        const f = Math.max(0, 1 - Math.abs(x - (start + i * (lay.cw + lay.gap) + lay.cw / 2)) / 200), s = f * f * (3 - 2 * f)
        if (s > top) { top = s; best = i }
        return s
    })
    if (best !== cur && top > .3) { cur = best; pick(true) }
    kick()
})
mc.addEventListener("pointerleave", () => { if (open < 0) { ctgt = P.map(() => 0); kick() } })
function closeBar() {
    if (open < 0) return
    open = -1; ctgt = P.map(() => 0); cnow = P.map(() => 0)
    mc.classList.remove("is-open"); mc.classList.add("closing"); setTimeout(() => mc.classList.remove("closing"), 350); paint()
}
bars.forEach((b, i) => b.addEventListener("click", (e) => {
    e.stopPropagation()
    if (open === i) return closeBar()
    open = i; cur = i; ctgt = P.map(() => 0); cnow = P.map(() => 0)
    mc.classList.add("is-open"); pick(true); paint()
}))
document.addEventListener("click", (e) => { if (open >= 0 && !e.target.closest(".pbar,#hud")) closeBar() })
addEventListener("keydown", (e) => { if (e.key === "Escape") closeBar() })
addEventListener("resize", layout)
layout()

/* ---------- Journey line ---------- */
const track = $(".track"), fill = $("#fill"), steps = [...track.querySelectorAll("li")]
function prog() {
    const r = track.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / r.height))
    fill.style.height = p * 100 + "%"
    steps.forEach((s) => s.classList.toggle("on", s.getBoundingClientRect().top < innerHeight * .65))
}
addEventListener("scroll", prog, { passive: true }); prog()

/* ---------- Quote builder -> WhatsApp (message is always in English for the trader) ---------- */
function chips(id, list, key) {
    const box = $(id); box.textContent = ""
    list.forEach(([en, kn]) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = L() ? kn : en
        b.setAttribute("aria-pressed", st[key] === en)
        b.onclick = () => { st[key] = en;[...box.children].forEach((c) => c.setAttribute("aria-pressed", c === b)); msg() }
        box.append(b)
    })
}
function msg() {
    const city = $("#qc").value.trim(), nm = $("#qm").value.trim(), co = $("#qo").value.trim(), nt = $("#qt").value.trim()
    const who = nm ? ` I am ${nm}${co ? " from " + co : ""}.` : ""
    const t = `Hello Sri Murugan Traders,${who} I would like a price for ${st.p}, ${$("#qn").value || "?"} ${$("#qu").value}, packed in ${st.k.toLowerCase()}${city ? ", delivered to " + city : ""}.${nt ? " Note: " + nt : ""}`
    $("#pv").textContent = t
    $("#send").href = "https://wa.me/917619355182?text=" + encodeURIComponent(t)
}
;["#qn", "#qu", "#qc", "#qm", "#qo", "#qt"].forEach((s) => $(s).addEventListener("input", msg))

/* ---------- Language + theme toggles ---------- */
function apply() {
    const k = L()
    root.lang = lang; root.dataset.theme = theme
    rgb = theme === "light" ? "154,101,0" : "240,179,35"
    nodes.forEach((n) => { const key = n._o.trim(); n.nodeValue = k && KN[key] ? n._o.replace(key, KN[key]) : n._o })
    $("#qc").placeholder = k ? "ನಿಮ್ಮ ಊರು" : "Your city"
    $("#qm").placeholder = k ? "ನಿಮ್ಮ ಹೆಸರು" : "Your name"; $("#qo").placeholder = k ? "ಕಂಪನಿ" : "Company"; $("#qt").placeholder = k ? "ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)" : "Notes (optional)"
    $("#lang").textContent = k ? "English" : "ಕನ್ನಡ"
    $("#theme").textContent = theme === "light" ? (k ? "ಕತ್ತಲೆ" : "Dark") : (k ? "ಬೆಳಕು" : "Light")
    pick(false); chips("#cp", P.map((p) => [p[0], p[1]]), "p"); chips("#ck", PACK, "k"); msg()
}
$("#hreq").onclick = () => { st.p = P[cur][0]; chips("#cp", P.map((p) => [p[0], p[1]]), "p"); msg() }
$("#lang").onclick = () => { lang = lang === "kn" ? "en" : "kn"; ls("smt-lang", lang); apply() }
$("#theme").onclick = () => { theme = theme === "light" ? "dark" : "light"; apply() }
apply()

/* ---------- Cursor ring and magnetic buttons (mouse only) ---------- */
if (matchMedia("(pointer:fine)").matches && !reduce) {
    const c = $(".cur")
    addEventListener("pointermove", (e) => { c.classList.add("on"); c.style.transform = `translate(${e.clientX}px,${e.clientY}px)` })
    addEventListener("pointerover", (e) => c.classList.toggle("big", !!e.target.closest("a,button,select,input")))
    document.querySelectorAll(".mag").forEach((el) => {
        el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)` })
        el.addEventListener("pointerleave", () => (el.style.transform = ""))
    })
}

/* stats count up once the intro is done */
function countUp() {
    const yrs = new Date().getFullYear() - 1998
    document.querySelectorAll("[data-to]").forEach((el) => {
        const to = el.dataset.to === "years" ? yrs : +el.dataset.to, t0 = performance.now()
        const step = (t) => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step) }
        if (reduce) el.textContent = to; else requestAnimationFrame(step)
    })
}

/* ---------- Navigation: mobile menu + highlight the section you are in ---------- */
const bar = $(".bar"), menuBtn = $("#menuBtn")
const setMenu = (o) => { bar.classList.toggle("open", o); menuBtn.setAttribute("aria-expanded", String(o)) }
menuBtn.addEventListener("click", () => setMenu(!bar.classList.contains("open")))
document.querySelectorAll("#mainNav a").forEach((a) => a.addEventListener("click", () => setMenu(false)))
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false) })
const navLinks = [...document.querySelectorAll("#mainNav a[href^='#']")]
navLinks.forEach((a) => {
    const sec = document.getElementById(a.getAttribute("href").slice(1))
    if (sec) new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) navLinks.forEach((l) => l.classList.toggle("active", l === a))
    }), { rootMargin: "-40% 0px -55% 0px" }).observe(sec)
})
new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) navLinks.forEach((l) => l.classList.remove("active")) }), { rootMargin: "-40% 0px -55% 0px" }).observe(document.querySelector(".hero"))

/* the floating WhatsApp button steps aside in the Talk to us section, which has its own WhatsApp row */
const waFloat = $(".wa-float"), contactSec = $("#contact")
if (waFloat && contactSec) new IntersectionObserver((es) => es.forEach((e) => waFloat.classList.toggle("away", e.isIntersecting)), { threshold: .12 }).observe(contactSec)
