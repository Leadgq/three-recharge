import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createTruck, findWheels } from "./Truck"
import { createCharger, createCable } from "./Charging"

const app = document.querySelector('#app')

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x112233)
scene.add(new THREE.AxesHelper(5))
scene.add(new THREE.GridHelper(20, 20))

const camera = new THREE.PerspectiveCamera(75, app.clientWidth / app.clientHeight, 0.1, 1000)
camera.position.set(9, 6, 10)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(app.clientWidth, app.clientHeight)
app.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 1, 0)
controls.enableDamping = true
controls.update()

scene.add(new THREE.AmbientLight(0xffffff, 0.8))
const sun = new THREE.DirectionalLight(0xffffff, 2)
sun.position.set(5, 10, 8)
scene.add(sun)

// 创建卡车
const truck = createTruck();
// 卡车的轮子
const wheels = findWheels(truck);
scene.add(truck)

const charger = createCharger();
scene.add(charger)

// 创建一个小球
const flow = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x00e5c0 })
)
flow.visible = false;
scene.add(flow)

truck.position.z = -6
let previous
let cable
let progress = 0






window.addEventListener('resize', () => {
    camera.aspect = app.clientWidth / app.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(app.clientWidth, app.clientHeight)
})

renderer.setAnimationLoop((time) => {
    const delta = previous === undefined
        ? 0
        : (time - previous) / 1000
    previous = time

    const before = truck.position.z
    truck.position.z = Math.min(before + 2 * delta, 6);
    const distance = truck.position.z - before

    for (const wheel of wheels) {
        wheel.rotateY(-distance / 0.55);
    }


    if (!cable && truck.position.z >= 6) {
        flow.visible = true
        const start = charger.getObjectByName('chargePort')
            .getWorldPosition(new THREE.Vector3())

        const end = truck.getObjectByName('chargePort')
            .getWorldPosition(new THREE.Vector3())

        cable = createCable(start, end)
        scene.add(cable)
    }

    if (cable) {
        // 如果等于1 就回来
        progress = (progress + delta * 0.5) % 1
        // 把线的路径拿出来
        const path = cable.geometry.parameters.path
        // path.getPointAt(progress, flow.position)
        const point = path.getPointAt(progress);
        flow.position.copy(point);
    }

    controls.update()
    renderer.render(scene, camera)
})

