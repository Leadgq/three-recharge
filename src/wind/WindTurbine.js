import * as THREE from 'three'
import { createHelp } from "../help/index"
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// 叶片
function createBlade() {
    const bladeGroup = new THREE.Group()

    const shape = new THREE.Shape()
    shape.moveTo(-0.12, 0.15)
    shape.lineTo(0.12, 0.15)
    shape.lineTo(0.04, 2.55)
    shape.lineTo(-0.04, 2.55)
    shape.closePath()

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 3
    })

    const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
            color: 0xaebac6,
            metalness: 0.95,
            roughness: 0.18
        })
    )
    mesh.name = 'blade'
    bladeGroup.add(mesh)
    return bladeGroup
}


//叶轮
function createRotor() {
    const rotorGroup = new THREE.Group()
    // createHelp(rotorGroup)
    const ball = new THREE.Mesh(
        new THREE.SphereGeometry
            (0.25,            // 球体半径
                24,      // 球体分段数（经度），越大越横向平滑
                16     // 球体分段数（纬度），越大越纵向过渡越平滑
            ),
        new THREE.MeshStandardMaterial({
            color: 0xaebac6,
            metalness: 0.95,
            roughness: 0.18
        })
    )
    rotorGroup.add(ball)
    rotorGroup.position.set(0, 0.275, 0.75)
    // 创建3个叶片
    for (let i = 0; i < 3; i++) {
        const bladeGroup = createBlade()
        bladeGroup.rotation.z = THREE.MathUtils.degToRad(120 * i);
        rotorGroup.add(bladeGroup)
    }

    rotorGroup.name = 'rotor'
    return rotorGroup
}

function createHeader() {
    const headerGroup = new THREE.Group()
    const rotorGroup = createRotor()
    const meshWidth = 0.7, meshHeight = 0.55, meshDepth = 1.2
    const mesh = new THREE.Mesh(
        new RoundedBoxGeometry(meshWidth, meshHeight, meshDepth, 4, 0.06),
        new THREE.MeshStandardMaterial({
            color: 0xaebac6,
            metalness: 0.95,  // 金属度: 越大越像金属
            roughness: 0.18 // 粗糙度: 越大越粗糙
        })
    )
    mesh.position.set(0, meshHeight / 2, 0)
    headerGroup.add(mesh, rotorGroup)
    headerGroup.position.set(0, 6.2, 0)
    headerGroup.name = 'head'
    return headerGroup
}

// 底部塔架
function createWindTurbine() {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.24,       // 圆柱体半径1：圆柱体顶部的半径
            0.45,       // 圆柱体半径2：圆柱体底部的半径
            6,          // 圆柱体高度：圆柱体的高度
            32),        // 圆柱体分段数：圆柱体的分段数
        new THREE.MeshStandardMaterial({
            color: 0xaebac6,
            metalness: 0.95,
            roughness: 0.18
        })
    )
    mesh.name = 'windTurbine'
    mesh.position.set(0, 3.2, 0)
    return mesh
}

// 底座
function createPedestal() {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.85, 0.2, 32),
        new THREE.MeshStandardMaterial({
            color: 0xaebac6,
            metalness: 0.95,
            roughness: 0.18
        })
    )
    mesh.name = 'pedestal'
    mesh.position.set(0, 0.1, 0)
    return mesh
}

export function createWindTurbineGroup() {
    const windTurbineGroup = new THREE.Group()
    const headerGroup = createHeader()
    const windTurbine = createWindTurbine()
    const pedestal = createPedestal()
    windTurbineGroup.add(windTurbine, headerGroup, pedestal)
    // 统一给所有部件开启投影，避免逐个 mesh 手动设置遗漏
    windTurbineGroup.traverse((obj) => {
        if (obj.isMesh) obj.castShadow = true
    })
    return windTurbineGroup
}

// 记住公式: 物体中心坐标y = 物体高度 /2 + 底部所在高度