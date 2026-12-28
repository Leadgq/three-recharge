import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const app = document.querySelector('#app')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x112233)
scene.add(new THREE.AxesHelper(5))
scene.add(new THREE.GridHelper(30, 30))

const camera = new THREE.PerspectiveCamera(75, app.clientWidth / app.clientHeight, 0.1, 1000)
camera.position.set(10, 7, 12)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(app.clientWidth, app.clientHeight)
app.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 3, 0)
controls.enableDamping = true
controls.update()

scene.add(new THREE.AmbientLight(0xffffff, 0.8))
const sun = new THREE.DirectionalLight(0xffffff, 2)
sun.position.set(5, 10, 8)
scene.add(sun)

// Add wind turbine model here.

window.addEventListener('resize', () => {
    camera.aspect = app.clientWidth / app.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(app.clientWidth, app.clientHeight)
})

renderer.setAnimationLoop(() => {
    controls.update()
    renderer.render(scene, camera)
})
