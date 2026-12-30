import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createWindTurbineGroup } from './WindTurbine.js'
// 添加环境
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"



const app = document.querySelector('#app')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x112233)
// scene.add(new THREE.GridHelper(30, 30))

const camera = new THREE.PerspectiveCamera(75, app.clientWidth / app.clientHeight, 0.1, 1000)
camera.position.set(10, 7, 12)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.shadowMap.enabled = true   // 阴影总开关，关掉则所有阴影失效
renderer.setSize(app.clientWidth, app.clientHeight)
app.appendChild(renderer.domElement)

const pmremGenerator = new THREE.PMREMGenerator(renderer)
const roomEnvironment = new RoomEnvironment()
const envMap = pmremGenerator.fromScene(roomEnvironment);

scene.environment = envMap.texture;
scene.environmentIntensity = 1;

roomEnvironment.dispose()
pmremGenerator.dispose()



const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 3, 0)
controls.enableDamping = true
controls.update()


const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 30),
    new THREE.MeshStandardMaterial({ color: 0x405d50 })
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true         // 地面接收阴影，才会出现暗部
ground.position.set(0, -0.01, 0)
scene.add(ground)


// 环境光：均匀照亮全场，不产生阴影
scene.add(new THREE.AmbientLight(0xffffff, 0.8))

// 平行光：模拟太阳，场景里唯一投射阴影的光源
const sun = new THREE.DirectionalLight(0xffffff, 2)
sun.position.set(5, 10, 8)
sun.castShadow = true               // 让这盏光参与阴影计算
sun.shadow.mapSize.set(2048, 2048)  // 阴影贴图分辨率，越大越清晰也越耗性能
// 平行光的阴影相机是个正方体盒子，只有落在盒内的物体才会投影，需覆盖整个场景
sun.shadow.camera.left = -20
sun.shadow.camera.right = 20
sun.shadow.camera.top = 20
sun.shadow.camera.bottom = -20
sun.shadow.camera.far = 50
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