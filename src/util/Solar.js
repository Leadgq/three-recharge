import * as THREE from 'three'
// 这叫做纹理
function createPanelTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 360

    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#b0bec5'
    ctx.fillRect(0, 0, 600, 360)

    // 绘制 10 列、6 行电池片
    ctx.fillStyle = '#164a80'
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 10; col++) {
            ctx.fillRect(col * 60 + 2, row * 60 + 2, 56, 56)
        }
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
}
// 创建光伏板
function createPanel() {
    // 此材质是一个标准材质，支持光照和纹理
    const cellMaterial = new THREE.MeshStandardMaterial({
        map: createPanelTexture()
    })
    const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0xb0bec5,
        metalness: 0.3,
        roughness: 0.4
    })
    const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.08, 1.2),
        [
            frameMaterial, // +X
            frameMaterial, // -X
            cellMaterial,  // +Y 正面
            frameMaterial, // -Y 背面
            frameMaterial, // +Z
            frameMaterial  // -Z
        ]
    )
    return panel
}
// 创建支架
function createBracket() {
    const bracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.14, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xaaaaaa })
    )
    bracket.position.y = 0.07
    return bracket
}

// 创建转轴
function createPivot(panel) {
    const pivot = new THREE.Group()
    pivot.position.y = 1.2
    pivot.add(createBracket(), panel)
    return pivot
}
// 创建支撑柱
function createStand() {
    const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.2, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xaaaaaa })
    )
    stand.position.y = 0.6
    return stand
}


function createBase() {
    const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.15, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x9ca3a8 })
    )
    base.position.y = 0.075
    return base
}

// 创建光伏组件
function createSolarUnit() {
    // 创建支撑柱
    const stand = createStand()
    // 创建光伏板
    const panel = createPanel()
    panel.position.set(0, 0.15, 0)
    // 创建转轴
    const pivot = createPivot(panel)
    // 创建底座
    const base = createBase()
    // 组装 Group
    const solarUnit = new THREE.Group();
    solarUnit.add(stand, pivot, base)
    return { solarUnit, pivot, panel }
}

export function createSolarUnits() {
    const units = []

    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            const unit = createSolarUnit()
            unit.solarUnit.position.set((col - 2) * 3, 0, (row - 2) * 3)
            units.push(unit)
        }

    }

    return units
}