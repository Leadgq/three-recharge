import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createCharger, createCable } from "../truck/Charging"
import { createGround } from "../truck/Parking"
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'


const app = document.querySelector('#app')

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x112233)


const camera = new THREE.PerspectiveCamera(75, app.clientWidth / app.clientHeight, 0.1, 1000)
camera.position.set(9, 6, 10)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(app.clientWidth, app.clientHeight)
app.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 1, 0)
controls.enableDamping = true
// controls.update()

scene.add(new THREE.AmbientLight(0xffffff, 0.8))
const sun = new THREE.DirectionalLight(0xffffff, 2)
sun.position.set(5, 10, 8)
scene.add(sun)

// 创建停车场
const ground = createGround()
scene.add(ground)

const car = new THREE.Group()
const wheels = []
scene.add(car)

const charger = createCharger();
scene.add(charger)

// 创建一个小球
const flow = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x00e5c0 })
)
flow.visible = false;
scene.add(flow)

car.position.z = -6
let previous
let cable
let progress = 0

function handlerSurface() {
    const surfaces = [];
    ground.traverse(obj => {
        if (obj.name === 'driveSurface') {
            surfaces.push(obj)
        }
    })
    ground.updateMatrixWorld(true)
    // 检测
    const raycaster = new THREE.Raycaster()
    // 在当前位置用射线检测，往下
    function getGroundY(z) {
        raycaster.set(
            new THREE.Vector3(0, 10, z),   // 最开始的位置
            new THREE.Vector3(0, -1, 0)   // 光的方向
        )
        const hits = raycaster.intersectObjects(surfaces, false)
        return hits[0]?.point.y ?? 0
    }

    return getGroundY
}

function setAnimationLoop() {
    renderer.setAnimationLoop((time) => {
        const delta = previous === undefined
            ? 0
            : (time - previous) / 1000
        previous = time
        handlerCar(delta);
        // controls.update()
        renderer.render(scene, camera)
    })
}

function handlerCar(delta) {

    if (car.children.length > 0) {
        const before = car.position.z
        car.position.z = Math.min(before + 2 * delta, 6);
        const distance = car.position.z - before

        for (const wheel of wheels) {
            wheel.rotateX(distance / 0.315);
        }
        // 设置卡车爬坡
        const getGroundY = handlerSurface()
        // 当前车的位置
        const z = car.position.z;
        // 2是前轮的初始位置
        const frontY = getGroundY(z + 1.254)
        // 2.3是后轮的初始位置
        const backY = getGroundY(z - 1.037)
        // 4.3 是前轮距离后轮的距离，算出
        car.position.y = THREE.MathUtils.lerp(backY, frontY, 1.037 / 2.291)
        car.rotation.x = -Math.atan2(frontY - backY, 2.291)

        if (!cable && car.position.z >= 6 && car.getObjectByName('chargePort')) {
            flow.visible = true
            const start = charger.getObjectByName('chargePort')
                .getWorldPosition(new THREE.Vector3())

            const end = car.getObjectByName('chargePort')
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
    }
}

function setWheels(gltf) {
    wheels.push(
        gltf.scene.getObjectByName('FrontWheels'),
        gltf.scene.getObjectByName('BackWheels')
    )
}

function setResize() {
    window.addEventListener('resize', () => {
        camera.aspect = app.clientWidth / app.clientHeight
        camera.updateProjectionMatrix()
        renderer.setSize(app.clientWidth, app.clientHeight)
    })
}

function loadModel() {
    const loader = new GLTFLoader()
    return new Promise((res) => {
        loader.load(new URL('../model/car.glb', import.meta.url).href, gltf => {
            const model = gltf.scene
            model.position.y = 0.025
            const port = new THREE.Object3D()
            port.name = 'chargePort'
            port.position.set(0.89, 0.65, 0)
            car.add(port)
            car.add(model)
            res(gltf)
        })
    })
}

async function bootstrap() {
    setResize()
    camera.position.copy(
        car.localToWorld(new THREE.Vector3(0, 3, -6))
    )
    camera.lookAt(
        car.localToWorld(new THREE.Vector3(0, 1, 6))
    )
    const model = await loadModel();
    setWheels(model);
    setAnimationLoop()
}
bootstrap()