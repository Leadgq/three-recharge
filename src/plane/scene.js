import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export function createScene(app) {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x182638)
    scene.add(new THREE.GridHelper(100, 20), new THREE.AxesHelper(8))
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2))

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1000)
    camera.position.set(18, 12, 22)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    app.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.update()

    function resize() {
        const width = Math.max(1, app.clientWidth)
        const height = Math.max(1, app.clientHeight)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height)
    }

    resize()
    window.addEventListener('resize', resize)

    function start(update) {
        let previousTime

        renderer.setAnimationLoop((time) => {
            const deltaTime = previousTime === undefined ? 0 : (time - previousTime) / 1000
            previousTime = time

            update(deltaTime)
            controls.update(deltaTime)
            renderer.render(scene, camera)
        })
    }

    return { scene, camera, start }
}
