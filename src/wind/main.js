import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createWindTurbineGroup } from './WindTurbine.js'

const app = document.querySelector('#app')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x112233)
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

const units = [];
for (let i = 0; i < 3; i++) {
    const unit = createWindTurbineGroup()
    unit.position.x = (i - 1) * 8;
    scene.add(unit)
    units.push(unit)
}
// 风的方向
const windDirection = new THREE.Vector3(0, 0, 1)
const target = new THREE.Quaternion()

// 轴的方向
const up = new THREE.Vector3(0, 1, 0)

window.addEventListener('resize', () => {
    camera.aspect = app.clientWidth / app.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(app.clientWidth, app.clientHeight)
})

let previous;
// 风速
let windSpeed = 6
renderer.setAnimationLoop((time) => {
    const delta = previous === undefined
        ? 0
        : (time - previous) / 1000
    previous = time
    // 计算风轮的旋转角度
    const angle = Math.atan2(windDirection.x, windDirection.z)
    // 四元数的平滑旋转 告诉目标旋转姿态
    target.setFromAxisAngle(up, angle)
    for (const unit of units) {
        // 这个是旋转轴也就是风轮的轴
        const rotor = unit.getObjectByName('rotor')
        // 这个是风轮的头部
        const head = unit.getObjectByName('head')
        rotor.rotation.z += windSpeed * 0.3 * delta
        head.quaternion.rotateTowards(target, delta * Math.PI / 6)
    }
    controls.update()
    renderer.render(scene, camera)
})


setTimeout(() => {
    windDirection.set(1, 0, 0)
}, 2000)