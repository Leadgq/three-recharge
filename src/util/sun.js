import *  as THREE from 'three'


function createSunMarker() {
    const disk = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 32, 24),
        new THREE.MeshBasicMaterial({ color: 0xfff4ae, toneMapped: false })
    )
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    const glow = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    glow.addColorStop(0, '#fff8bc')
    glow.addColorStop(0.25, '#ffbf38ee')
    glow.addColorStop(0.36, '#ff922b88')
    glow.addColorStop(1, '#ff780000')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 256, 256)

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(canvas),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    }))
    halo.scale.set(6.4, 6.4, 1)
    disk.add(halo)
    return disk
}

export function createSun() {
    const sun = new THREE.DirectionalLight(0xffffff, 3)
    // 允许这个光源产生阴影
    sun.castShadow = true
    // 贴图的分辨率越高，阴影越清晰，但是 也会影响性能
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -15
    sun.shadow.camera.right = 15
    sun.shadow.camera.top = 15
    sun.shadow.camera.bottom = -15
    sun.shadow.camera.far = 70
    // 更新投影矩阵
    sun.shadow.camera.updateProjectionMatrix()
    sun.userData.marker = createSunMarker()
    sun.add(sun.userData.marker)
    return sun
}

// SunCalc 方位角从南向西为正。场景中 +X 向东，+Y 向上，+Z 向南。
const up = new THREE.Vector3(0, 1, 0)
const target = new THREE.Quaternion()
const direction = new THREE.Vector3()

export function trackSun(sun, units, { altitude, azimuth }, delta) {
    const horizontal = Math.cos(altitude)
    direction.set(
        -horizontal * Math.sin(azimuth),
        Math.sin(altitude),
        horizontal * Math.cos(azimuth)
    )
    sun.position.copy(direction).multiplyScalar(30)
    const daylight = altitude > 0
    sun.intensity = daylight ? 3 : 0
    sun.castShadow = daylight
    // 光源保持原距离，太阳模型沿同一方向缩到距阵列中心 13 个单位。
    const marker = sun.userData.marker
    marker.visible = daylight
    marker.position.copy(direction).multiplyScalar(13).sub(sun.position)
    marker.position.y += 1.35

    // 让板面法向量对准太阳，夜间回到水平。切换模式时平滑转动。
    target.setFromUnitVectors(up, daylight ? direction : up)
    for (const unit of units) {
        unit.pivot.quaternion.rotateTowards(target, delta * Math.PI)
    }
}

// 追光比例计算
export function calculateSunRatio(sun, panel) {
    if (sun.position.y <= 0) { return 0 }
    // 光伏板正面的朝向（法向量）
    const normal = new THREE.Vector3(0, 1, 0)
        .applyQuaternion(panel.getWorldQuaternion(new THREE.Quaternion()))

    // 从原点指向太阳的单位向量
    const sunDirection = sun.position.clone().normalize()

    // 计算两个方向的点积
    const ratio = THREE.MathUtils.clamp(
        normal.dot(sunDirection), 0, 1
    )

    return ratio
}


