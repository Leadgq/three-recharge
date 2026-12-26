import { createSunClock } from './util/sunClock.js'
import *  as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
    trackSun,
    calculateSunRatio,
    createSun
} from "./util/sun.js"
import { createSolarUnits } from "./util/Solar.js"

function getApp() {
    const app = document.querySelector('#app')
    if (!app) {
        throw new Error('没有找到 #app 元素')
    }
    return app
}

function createScene() {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x112233)
    return scene
}

function createCamera(app) {
    // 第一个参数是视野角度，第二个参数是宽高比，第三个参数是近裁剪面，第四个参数是远裁剪面
    const camera = new THREE.PerspectiveCamera(75, app.clientWidth / app.clientHeight, 0.1, 1000)
    // 你的眼睛在哪里?
    camera.position.set(16, 14, 20)
    // 你的眼睛看向哪里?
    camera.lookAt(0, 0, 0)
    return camera
}

function createRenderer(app) {
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setSize(app.clientWidth, app.clientHeight)
    return renderer
}

// 创建草地纹理
function createGrassTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#456b3c'
    ctx.fillRect(0, 0, 256, 256)

    const colors = ['#537b47', '#365c32', '#60804a']
    // 画一些随机的草叶
    for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = colors[i % colors.length]
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 3)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    //  重复纹理的次数
    texture.repeat.set(8, 8)
    return texture
}

function createGround() {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 18),
        new THREE.MeshStandardMaterial({
            map: createGrassTexture(),
            roughness: 1
        })
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    return ground
}

function createAxesHelper(scene) {
    const axesHelper = new THREE.AxesHelper(5)
    scene.add(axesHelper)
}

function createControls(camera, renderer) {
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0, 0)
    controls.enableDamping = true
    controls.update()
    return controls
}

function setUpdate(renderer, scene, camera, sun, units, controls, updateInfo) {
    const readSun = createSunClock()
    let previous
    renderer.setAnimationLoop((time) => {
        const delta = previous === undefined ? 1 : (time - previous) / 1000
        previous = time
        trackSun(sun, units, readSun(time), delta)
        updateInfo()
        controls.update()
        renderer.render(scene, camera)
    })
}

function setRaycasterCheck({
    renderer,
    camera,
    units,
    sun,
}) {
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    let selected = -1
    const info = document.createElement('div')

    info.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px;
        background: #10253d;
        color: white;
        border-radius: 8px;
        pointer-events: none;

    `
    info.textContent = '请选择光伏设备'
    document.body.appendChild(info)

    renderer.domElement.addEventListener('click', event => {
        const rect = renderer.domElement.getBoundingClientRect()

        pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1
        pointer.y = -((event.clientY - rect.top) / rect.height * 2 - 1)

        // 通过鼠标点击位置和相机来更新射线
        raycaster.setFromCamera(pointer, camera)

        // 计算物体和射线的焦点
        const hits = raycaster.intersectObjects(
            units.map(unit => unit.panel)
        )

        if (hits.length > 0) {
            selected = units.findIndex(unit => unit.panel === hits[0].object)
        }
    })

    return function updateInfo() {
        const unit = units[selected] ?? units[0]
        const ratio = calculateSunRatio(sun, unit.panel)
        const title = '光照接收：' + (ratio * 100).toFixed(1) + '%'
        if (document.title !== title) { document.title = title }
        if (selected < 0) { return }
        const label = '光伏设备 ' + (selected + 1) + '｜' + title
        if (info.textContent !== label) { info.textContent = label }
    }
}

function init() {
    const app = getApp()
    // 创建场景
    const scene = createScene()
    // 创建坐标轴辅助器
    createAxesHelper(scene)
    // 创建相机
    const camera = createCamera(app)
    // 创建渲染器
    const renderer = createRenderer(app)
    // 创建太阳光
    const sun = createSun()
    // 得到光伏板组件
    const units = createSolarUnits()
    // 创建地面
    const ground = createGround()
    app.replaceChildren(renderer.domElement)
    scene.add(ground)
    scene.add(sun)
    scene.add(new THREE.AmbientLight(0xffffff, 0.5))
    units.forEach(unit => {
        scene.add(unit.solarUnit)
        unit.solarUnit.traverse(obj => {
            if (obj.isMesh) {
                obj.castShadow = true
            }
        })
    })

    // 创建轨道控制器
    const controls = createControls(camera, renderer)
    const updateInfo = setRaycasterCheck({ renderer, camera, units, sun })
    setUpdate(renderer, scene, camera, sun, units, controls, updateInfo)
}

function bootstrap() {
    init()
}
bootstrap()
