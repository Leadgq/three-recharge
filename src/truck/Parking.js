import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// 创建底座
function createBase() {
    const base = new THREE.Mesh(
        new RoundedBoxGeometry(9.8, 0.3, 9.8, 2, 0.06),
        new THREE.MeshStandardMaterial({
            color: 0x132e48,
            roughness: 0.8
        })
    )
    base.position.set(0, -0.45, 5)
    return base
}

// 创建平台、停车处
function createPlatform() {
    const platformGroup = new THREE.Group()
    const platform = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.3, 10),
        new THREE.MeshStandardMaterial({
            color: 0x344454,
            roughness: 0.8
        })
    )
    // 停车处实线

    const geometry = new THREE.BoxGeometry(0.06, 5, 1);
    const material = new THREE.MeshStandardMaterial({
        color: 0x8298aa,
    });

    const line = new THREE.Mesh(geometry, material)
    [-4, 4].forEach(item => {
        line.position.set(0, 0.5, item)
        platformGroup.add(line)
    })

    platform.position.set(0, -0.15, 5)
    platform.name = 'driveSurface'
    platformGroup.add(platform)
    return platformGroup
}


// 创建灯光提示带
function createLightTape() {
    const tape = new THREE.Mesh(
        new THREE.BoxGeometry(10.044, 0.025, 10.04),
        new THREE.MeshBasicMaterial({ color: 0x38ccff })
    )
    tape.position.set(0, -0.28, 5)
    return tape
}

// 创建跑道（外面的道路）
function createTrack() {
    const trackGroup = new THREE.Group()
    const track = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.05, 10),
        new THREE.MeshStandardMaterial({
            color: 0x172a3a,
            roughness: 0.9
        })
    )
    trackGroup.add(new THREE.AxesHelper(20))
    // 跑道创建虚线
    const geometry = new THREE.BoxGeometry(0.06, 0.012, 1);
    const material = new THREE.MeshStandardMaterial({
        color: 0x8298aa,
    });
    // 添加跑道虚线
    for (let z = -4; z <= 4; z += 2) {
        const lineLeft = new THREE.Mesh(geometry, material)
        lineLeft.position.set(2, 0.032, z)
        const lineRight = lineLeft.clone()
        lineRight.position.set(-2, 0.032, z)
        trackGroup.add(lineLeft, lineRight)
    }
    trackGroup.add(track)
    trackGroup.rotation.x = -Math.PI / 30
    trackGroup.position.set(0, -0.5, -5)
    track.name = 'driveSurface'
    return trackGroup
}


export function createGround() {
    const group = new THREE.Group()
    // 创建底座
    const base = createBase()
    // 创建平台
    const platform = createPlatform()
    // 创建灯光提示带
    const lightTips = createLightTape()
    // 创建跑道
    const track = createTrack()
    group.add(base, platform, lightTips, track)
    return group
}