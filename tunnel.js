// Gallery tunnel: slabs of product photos and colour fly past as you move through a grid tunnel.
// Ported from the Framer "Gallery Tunnel" component to plain Three.js.
let THREE = null   // the 3D library: bundled file first, public CDN as a backup
try { THREE = await import("./three.module.min.js") } catch {
    try { THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js") } catch { }
}

const TW = 2, TH = 1.8, SD = 1, NS = 15, LR = .003, S2Z = .05, CHASE = .1, FADE_IN = 1, FOG_FAR = NS * SD * .95
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches

function mountTunnel(frame, canvas, o) {
    const c = { images: [], colors: ["#f0b323", "#ffffff", "#1f2c5f"], background: "#070b1c", lineColor: "#b0b0b0", lineOpacity: 50, grid: 4, speed: 100, boost: 100, fade: 100, cursor: null, ...o }
    let renderer
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" }) } catch { return null }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    const scene = new THREE.Scene(), bg = new THREE.Color(c.background)
    scene.background = bg
    scene.fog = new THREE.Fog(bg, Math.min(FOG_FAR * (1 - c.fade / 100), FOG_FAR - .01), FOG_FAR)
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 1000)
    const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(c.lineColor), transparent: true, opacity: c.lineOpacity / 100 })
    const fading = [], loader = new THREE.TextureLoader()
    let imageIndex = 0, colorIndex = 0, populateIndex = 0, scrollPos = 0, raf = 0, last = 0, pressed = false, visible = true

    const hw = TW / 2, hh = TH / 2, cols = c.grid, rows = c.grid, colW = TW / cols, rowH = TH / rows
    const geoFloor = new THREE.PlaneGeometry(colW, SD), geoWall = new THREE.PlaneGeometry(SD, rowH)
    const line = (a, b) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(a, b, -SD * (a === 0 && b === 0 ? 1 : 0))), 1, LR, 8)
    const tubeZ = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -SD)), 1, LR, 8)
    const tubeX = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(TW, 0, 0)), 1, LR, 8)
    const tubeY = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, TH, 0)), 1, LR, 8)

    const colorMats = c.colors.map((hex) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), side: THREE.DoubleSide }))
    const imageMats = c.images.map((url) => {
        const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide })
        loader.load(url, (tex) => {
            tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace
            mat.map = tex; mat.needsUpdate = true; fading.push(mat); kick()
        }, undefined, () => { }) // a missing photo just leaves a blank slab
        return mat
    })

    const tube = (geo, x, y) => { const m = new THREE.Mesh(geo, lineMat); m.position.set(x, y, 0); return m }
    const SLOTS = [], z0 = -SD / 2
    for (let i = 0; i < cols; i++) {
        const x = -hw + i * colW + colW / 2
        SLOTS.push({ geo: geoFloor, pos: new THREE.Vector3(x, -hh, z0), rot: new THREE.Euler(-Math.PI / 2, 0, 0) })
        SLOTS.push({ geo: geoFloor, pos: new THREE.Vector3(x, hh, z0), rot: new THREE.Euler(Math.PI / 2, 0, 0) })
    }
    for (let i = 0; i < rows; i++) {
        const y = -hh + i * rowH + rowH / 2
        SLOTS.push({ geo: geoWall, pos: new THREE.Vector3(-hw, y, z0), rot: new THREE.Euler(0, Math.PI / 2, 0) })
        SLOTS.push({ geo: geoWall, pos: new THREE.Vector3(hw, y, z0), rot: new THREE.Euler(0, -Math.PI / 2, 0) })
    }

    function populate(group) {
        const takes = populateIndex++ % 2 === 0
        for (const slab of group.userData.slabs) {
            if (!takes || Math.random() > .5) { slab.visible = false; continue }
            slab.visible = true
            if (Math.random() > .5 || !imageMats.length) slab.material = colorMats[(5 * colorIndex++) % colorMats.length]
            else slab.material = imageMats[(3 * imageIndex++) % imageMats.length]
        }
    }
    function createSegment(z) {
        const g = new THREE.Group(); g.position.z = z
        for (let i = 0; i <= cols; i++) { const x = -hw + i * colW; g.add(tube(tubeZ, x, -hh)); g.add(tube(tubeZ, x, hh)) }
        for (let i = 1; i < rows; i++) { const y = -hh + i * rowH; g.add(tube(tubeZ, -hw, y)); g.add(tube(tubeZ, hw, y)) }
        g.add(tube(tubeX, -hw, -hh)); g.add(tube(tubeX, -hw, hh)); g.add(tube(tubeY, -hw, -hh)); g.add(tube(tubeY, hw, -hh))
        g.userData.slabs = SLOTS.map((s) => {
            const m = new THREE.Mesh(s.geo, colorMats[0]); m.position.copy(s.pos); m.rotation.copy(s.rot); m.visible = false; g.add(m); return m
        })
        populate(g); return g
    }
    const segments = Array.from({ length: NS }, (_, i) => { const g = createSegment(-i * SD); scene.add(g); return g })

    const resize = () => {
        const w = Math.max(1, frame.clientWidth), h = Math.max(1, frame.clientHeight)
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false)
        kick()
    }
    function animate(now) {
        raf = 0
        const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now
        if (visible && !reduce) scrollPos += pressed ? c.boost / 10 : c.speed / 100
        camera.position.z += CHASE * (-S2Z * scrollPos - camera.position.z)
        const span = NS * SD, z = camera.position.z
        for (const seg of segments) {
            if (seg.position.z > z + SD) {
                seg.position.z = Math.min(...segments.map((s) => s.position.z)) - SD; populate(seg)
            } else if (seg.position.z < z - span - SD) {
                seg.position.z = Math.max(...segments.map((s) => s.position.z)) + SD; populate(seg)
            }
        }
        for (let i = fading.length - 1; i >= 0; i--) {
            const m = fading[i]; m.opacity = Math.min(1, m.opacity + dt / FADE_IN)
            if (m.opacity >= 1) fading.splice(i, 1)
        }
        if (visible) renderer.render(scene, camera)
        if (!reduce || fading.length) kick()
    }
    function kick() { if (!raf) raf = requestAnimationFrame(animate) }
    new ResizeObserver(resize).observe(frame)
    new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; if (visible) kick() })).observe(frame)
    resize()

    /* press to fly faster, plus the cursor label from the original */
    const cur = c.cursor
    frame.addEventListener("pointerdown", () => { pressed = true; if (cur) cur.style.transform = "translate(0%,-100%) scale(.85)" })
    addEventListener("pointerup", () => { pressed = false; if (cur) cur.style.transform = "translate(0%,-100%) scale(1)" })
    if (cur) {
        frame.addEventListener("pointermove", (e) => { const r = frame.getBoundingClientRect(); cur.style.left = e.clientX - r.left + "px"; cur.style.top = e.clientY - r.top + "px" })
        frame.addEventListener("pointerenter", () => (cur.style.opacity = "1"))
        frame.addEventListener("pointerleave", () => { pressed = false; cur.style.opacity = "0" })
    }
    return { setSpeed: (v) => (c.speed = v) }
}

const IMGS = ["turmeric", "sunflower-seeds", "horse-gram", "jowar"].map((f) => `images/${f}.webp`)
const about = document.getElementById("aboutStage"), aboutCv = document.getElementById("tunnelCanvas")
if (THREE && about && aboutCv) mountTunnel(about, aboutCv, { images: IMGS, grid: 4, cursor: document.getElementById("tunnelCursor") })
