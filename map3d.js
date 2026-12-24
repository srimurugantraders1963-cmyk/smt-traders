// "Where we supply": a low-poly 3D map of western and southern India with trucks driving
// from Terakanambi to each state we deliver to. State outlines come from mapdata.js.
import { STATES } from "./mapdata.js"

let THREE = null   // the 3D library: bundled file first, public CDN as a backup
try { THREE = await import("./three.module.min.js") } catch {
    try { THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js") } catch { }
}

const stage = document.getElementById("mapStage"), cv = document.getElementById("mapCanvas"), labelsEl = document.getElementById("mapLabels")
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
const D2R = Math.PI / 180

// state key in mapdata.js -> [English, Kannada, lon, lat of the delivery point]
const DEST = {
    "KERALA": ["Kerala", "ಕೇರಳ", 76.3, 10.2],
    "TAMIL NADU": ["Tamil Nadu", "ತಮಿಳುನಾಡು", 80.0, 13.0],
    "KARNATAKA": ["Karnataka", "ಕರ್ನಾಟಕ", 75.7, 15.3],
    "ANDHRA PRADESH": ["Andhra Pradesh", "ಆಂಧ್ರ ಪ್ರದೇಶ", 80.2, 15.7],
    "TELANGANA": ["Telangana", "ತೆಲಂಗಾಣ", 78.5, 17.9],
    "GUJARAT": ["Gujarat", "ಗುಜರಾತ್", 72.6, 23.0],
    "MAHARASHTRA": ["Maharashtra", "ಮಹಾರಾಷ್ಟ್ರ", 74.4, 18.9]
}
const HUB = { lon: 76.6, lat: 11.78, name: ["Terakanambi", "ತೇರಕಣಾಂಬಿ"] }
const LON0 = 76.5, LAT0 = 16, KX = Math.cos(LAT0 * D2R)
const X = (lon) => (lon - LON0) * KX, Z = (lat) => -(lat - LAT0)
const HI_H = .38, CTX_H = .14, PERIOD = 8.5, TRAVEL = .68, DWELL_END = .93

if (THREE && stage && cv) start()

function start() {
    let renderer
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch { return }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 300)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x0b3a66, 1.1))
    const sun = new THREE.DirectionalLight(0xfff3d6, 1.5); sun.position.set(-6, 14, 8); scene.add(sun)
    const pivot = new THREE.Group(), world = new THREE.Group()
    pivot.add(world); scene.add(pivot)

    /* states: raised slabs, supplied states glow gold */
    const mats = {}
    for (const [name, rings] of Object.entries(STATES)) {
        const hi = name in DEST, depth = hi ? HI_H : CTX_H
        const mat = new THREE.MeshStandardMaterial({ color: hi ? 0x3aa655 : 0x2a6b3f, emissive: 0x9be564, emissiveIntensity: hi ? .1 : 0, roughness: .75, metalness: .1 })
        mats[name] = mat
        for (const ring of rings) {
            const shape = new THREE.Shape(ring.map(([lo, la]) => new THREE.Vector2(X(lo / 100), la / 100 - LAT0)))
            const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
            geo.rotateX(-Math.PI / 2)
            world.add(new THREE.Mesh(geo, mat))
            const pts = ring.map(([lo, la]) => new THREE.Vector3(X(lo / 100), depth + .004, Z(la / 100)))
            world.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
                new THREE.LineBasicMaterial({ color: hi ? 0xd7f7bd : 0x4a9a63, transparent: true, opacity: hi ? .95 : .7 })))
        }
    }
    const centre = new THREE.Box3().setFromObject(world).getCenter(new THREE.Vector3())
    world.position.set(-centre.x, 0, -centre.z)
    const grid = new THREE.GridHelper(48, 48, 0x6db0ff, 0x3a7fd6)
    grid.position.set(centre.x, -.02, centre.z); grid.material.transparent = true; grid.material.opacity = .3
    world.add(grid)
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a62c4, roughness: .3, metalness: .25 }))
    sea.position.set(centre.x, -.06, centre.z); world.add(sea)

    /* trucks */
    const gold = new THREE.MeshStandardMaterial({ color: 0xe03131, roughness: .45, metalness: .15 })   // trailer: red
    const white = new THREE.MeshStandardMaterial({ color: 0xb02525, roughness: .4, metalness: .15 })   // cab: deeper red
    const dark = new THREE.MeshStandardMaterial({ color: 0x111633, roughness: .8 })
    const wheelGeo = new THREE.CylinderGeometry(.08, .08, .08, 14).rotateX(Math.PI / 2)
    function makeTruck() {
        const g = new THREE.Group()
        const trailer = new THREE.Mesh(new THREE.BoxGeometry(.8, .34, .38), gold); trailer.position.set(-.18, .27, 0)
        const cab = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, .36), white); cab.position.set(.36, .24, 0)
        g.add(trailer, cab)
        for (const x of [-.4, -.1, .34]) for (const z of [-.2, .2]) { const w = new THREE.Mesh(wheelGeo, dark); w.position.set(x, .08, z); g.add(w) }
        return g
    }

    /* hub */
    const hubPos = new THREE.Vector3(X(HUB.lon), 0, Z(HUB.lat))
    const hubDisc = new THREE.Mesh(new THREE.CircleGeometry(.26, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }))
    hubDisc.position.set(hubPos.x, HI_H + .012, hubPos.z); world.add(hubDisc)
    const hubRing = new THREE.Mesh(new THREE.RingGeometry(.3, .38, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf0b323, transparent: true }))
    hubRing.position.set(hubPos.x, HI_H + .014, hubPos.z); world.add(hubRing)

    /* routes: dashed road, pad, pulse ring, truck */
    const labels = []
    const mkLabel = (cls, anchor, names) => {
        const el = document.createElement("div"); el.className = "maplabel " + cls; labelsEl.append(el)
        labels.push({ el, anchor, names }); return el
    }
    mkLabel("hub", new THREE.Vector3(hubPos.x, HI_H + .75, hubPos.z), HUB.name)
    const items = [...document.querySelectorAll("#supplyList li")]
    const routes = Object.entries(DEST).map(([key, d], i) => {
        const B = new THREE.Vector3(X(d[2]), 0, Z(d[3]))
        const dir = B.clone().sub(hubPos), len = dir.length()
        const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(len * .2 * (i % 2 ? 1 : -1))
        const curve = new THREE.QuadraticBezierCurve3(hubPos.clone(), hubPos.clone().add(B).multiplyScalar(.5).add(perp), B)
        const arch = (p, e) => (p.y = .46 + Math.sin(Math.PI * e) * .35, p)
        const pts = curve.getPoints(64).map((p, k, a) => arch(p, k / (a.length - 1)))
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xf0b323, dashSize: .22, gapSize: .16, transparent: true, opacity: .7 }))
        line.computeLineDistances(); world.add(line)
        const pad = new THREE.Mesh(new THREE.CircleGeometry(.2, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf0b323 }))
        pad.position.set(B.x, HI_H + .012, B.z); world.add(pad)
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .7, 8), new THREE.MeshBasicMaterial({ color: 0xf0b323, transparent: true, opacity: .7 }))
        pole.position.set(B.x, HI_H + .36, B.z); world.add(pole)
        const ring = new THREE.Mesh(new THREE.RingGeometry(.22, .28, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf0b323, transparent: true, opacity: 0 }))
        ring.position.set(B.x, HI_H + .014, B.z); world.add(ring)
        const truck = makeTruck(); world.add(truck)
        mkLabel("", new THREE.Vector3(B.x, HI_H + .95, B.z), [d[0], d[1]])
        return { key, curve, arch, truck, ring, mat: mats[key], li: items[i], off: i * (PERIOD / 7) }
    })

    /* language for labels */
    const setNames = () => { const k = document.documentElement.lang === "kn" ? 1 : 0; labels.forEach((l) => (l.el.textContent = l.names[k])) }
    setNames(); new MutationObserver(setNames).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] })

    /* sizing and mouse parallax */
    let W = 0, H = 0, yaw = 0, tilt = 0, tYaw = 0, tTilt = 0, baseYaw = 0, drag = null, visible = true
    function resize() {
        W = stage.clientWidth; H = stage.clientHeight
        if (!W || !H) return
        renderer.setSize(W, H, false)
        camera.aspect = W / H
        const half = 19 * D2R, rad = 11.5
        const dist = Math.max(rad / Math.tan(half), rad / (Math.tan(half) * camera.aspect)) * .9
        camera.position.set(0, dist * .8, dist * .6); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix()
        if (reduce) draw(3000)
    }
    new ResizeObserver(resize).observe(stage)
    if (!reduce) {
        stage.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: baseYaw }; stage.classList.add("grab") })
        stage.addEventListener("pointermove", (e) => { if (drag) baseYaw = drag.y + (e.clientX - drag.x) * .008 })
        const drop = () => { drag = null; stage.classList.remove("grab") }
        addEventListener("pointerup", drop); stage.addEventListener("pointercancel", drop)
        stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); tYaw = ((e.clientX - r.left) / r.width - .5) * .6; tTilt = ((e.clientY - r.top) / r.height - .5) * .18 })
        stage.addEventListener("pointerleave", () => { tYaw = 0; tTilt = 0 })
        new IntersectionObserver((es) => es.forEach((e) => (visible = e.isIntersecting))).observe(stage)
    }

    const v = new THREE.Vector3()
    function draw(ms) {
        const t = ms / 1000
        yaw += (tYaw - yaw) * .05; tilt += (tTilt - tilt) * .05
        pivot.rotation.set(tilt, baseYaw + yaw + Math.sin(t * .15) * .06, 0)
        hubRing.scale.setScalar(1 + ((t % 2) / 2) * 1.8); hubRing.material.opacity = 1 - (t % 2) / 2
        for (const r of routes) {
            const ph = (((t + r.off) % PERIOD) + PERIOD) % PERIOD / PERIOD
            const k = Math.min(1, ph / TRAVEL), e = k * k * (3 - 2 * k)
            r.truck.position.copy(r.arch(r.curve.getPoint(e), e))
            const tg = r.curve.getTangent(Math.min(.999, Math.max(.001, e)))
            r.truck.rotation.y = Math.atan2(-tg.z, tg.x)
            const s = ph < .04 ? ph / .04 : ph > DWELL_END ? (1 - ph) / (1 - DWELL_END) : 1
            r.truck.scale.setScalar(1.3 * Math.max(.001, s))
            const dwell = ph >= TRAVEL && ph <= DWELL_END, pulse = dwell ? (ph - TRAVEL) / (DWELL_END - TRAVEL) : 0
            r.ring.scale.setScalar(1 + pulse * 2.5); r.ring.material.opacity = dwell ? (1 - pulse) * .9 : 0
            r.mat.emissiveIntensity += ((dwell ? .55 : .1) - r.mat.emissiveIntensity) * .1
            if (r.li) r.li.classList.toggle("on", dwell)
        }
        pivot.updateMatrixWorld(true); camera.updateMatrixWorld()
        for (const l of labels) {
            v.copy(l.anchor); world.localToWorld(v); v.project(camera)
            l.el.style.left = (v.x * .5 + .5) * W + "px"; l.el.style.top = (-v.y * .5 + .5) * H + "px"
        }
        renderer.render(scene, camera)
    }
    resize()
    if (reduce) { draw(3000); return }
    const tick = (ms) => { requestAnimationFrame(tick); if (visible) draw(ms) }
    requestAnimationFrame(tick)
}
