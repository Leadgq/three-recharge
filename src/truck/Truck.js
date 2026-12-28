import *  as THREE from "three"

// 底盘
function createChassis() {
    const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.35, 6),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    )
    chassis.position.y = 0.8;
    return chassis
}
// 创建玻璃
function createGrille() {
    const geometry = new THREE.BoxGeometry(1.1, 0.07, 0.05);
    const material = new THREE.MeshStandardMaterial({
        color: 0x263238,
        roughness: 0.5
    });

    const grilles = [];
    let start = -0.2;
    const step = -0.11;
    for (let i = 0; i < 5; i++) {
        const bar = new THREE.Mesh(geometry, material);
        const y = start + i * step;
        bar.position.set(0, y, 1.025);
        grilles.push(bar);
    }
    return grilles
}

// 创建车头
function createCab() {
    let cab = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.8, 2),
        new THREE.MeshStandardMaterial({ color: 0xe0e8ed })
    )
    cab.position.set(0, 1.875, 2)
    // 正面玻璃
    const glass = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.75, 0.04),
        new THREE.MeshStandardMaterial({
            color: 0x142c40,
            roughness: 0.2  // 设置光滑程度
        })
    )
    glass.position.set(0, 0.35, 1.02)

    // 两侧玻璃
    const glassRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.65, 1.2),
        new THREE.MeshStandardMaterial({
            color: 0x142c40,
            roughness: 0.2  // 设置光滑程度
        })
    )
    glassRight.position.set(1.12, 0.35, 0);
    const glassLeft = glassRight.clone();
    glassLeft.position.x = -1.12;

    // 加上大灯
    const headLightRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.22, 0.05),
        new THREE.MeshStandardMaterial({
            color: 0xfff4c8,
            emissive: 0xffdd88,   // 自我发光
            emissiveIntensity: 1.5
        })
    );
    headLightRight.position.set(0.8, -0.55, 1);
    const headLightLeft = headLightRight.clone();
    headLightLeft.position.x = -0.8;

    const grilles = createGrille();

    cab.add(glass, glassRight, glassLeft, headLightRight, headLightLeft, ...grilles)
    return cab
}


// 创建车厢
function createCargo() {
    let cargo = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2, 3.8),
        new THREE.MeshStandardMaterial({ color: 0x416b98 })
    )
    cargo.position.set(0, 1.975, -1)

    // 钢筋
    const geometry = new THREE.BoxGeometry(0.05, 1.85, 0.07)
    const material = new THREE.MeshStandardMaterial({
        color: 0x537fa9
    })

    for (let i = 0; i < 18; i++) {
        const rib = new THREE.Mesh(geometry, material)
        rib.position.set(1.125, 0, -1.7 + i * 0.2);
        const left = rib.clone()
        left.position.x = -1.125
        cargo.add(rib, left)
    }
    return cargo
}

// 创建车轮子
function createWheel(x = 1.15, z = 2) {
    let wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.4, 32),
        new THREE.MeshStandardMaterial({ color: 0x181818 })
    )
    wheel.position.set(x, 0.55, z)
    wheel.rotation.z = Math.PI / 2

    const mark = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
    )
    mark.position.set(0.18, x > 0 ? -0.03 : 0.03, 0)

    // 给车轮子添加轮毂
    let hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.04, 32),
        new THREE.MeshStandardMaterial({ color: 0xb0bec5 })
    )
    hub.position.y = x > 0 ? -0.22 : 0.22

    hub.add(mark)

    wheel.name = 'wheel'
    wheel.add(hub)
    return wheel
}


export function findWheels(truck) {
    const wheels = truck.children.filter(
        child => child.name === 'wheel'
    )
    return wheels
}

function setWheel(truck) {
    for (const z of [2, -1.3, -2.3]) {
        for (const x of [-1.15, 1.15]) {
            truck.add(createWheel(x, z))
        }
    }
}

export function createTruck() {
    const truck = new THREE.Group()
    //地盘
    const chassis = createChassis();
    // 车头
    const cab = createCab();
    // 车厢
    const cargo = createCargo()
    //设置轮字
    setWheel(truck);
    truck.add(chassis, cab, cargo)

    const port = new THREE.Object3D()
    port.name = 'chargePort'
    port.position.set(1.15, 1.4, 0)
    truck.add(port)
    return truck
}