import *  as THREE from "three"

// 创建柜体
function createCabinet() {

    const geometry = new THREE.BoxGeometry(0.8, 2, 0.6);
    const material = new THREE.MeshStandardMaterial({
        color: 0xe0eaf0,
        roughness: 0.5
    });

    const cabinet = new THREE.Mesh(geometry, material);

    cabinet.position.y = 1 + 0.15;

    // 添加一个显示屏幕
    const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.65, 0.03),
        new THREE.MeshStandardMaterial({
            color: 0x10253d,
        })
    )

    screen.position.set(0, 0.5, 0.315);


    const screenRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.65, 0.55),
        new THREE.MeshStandardMaterial({
            color: 0x10253d,
        })
    );

    const dist = 0.03 / 2 + 0.8 / 2;
    screenRight.position.set(dist, 0.5, 0);

    cabinet.add(screen, screenRight);
    return cabinet
}

// 创建底座
function createBase() {
    const y = 0.15;
    const geometry = new THREE.BoxGeometry(1, y, 0.8);
    const material = new THREE.MeshStandardMaterial({
        color: 0x37474f,
        roughness: 0.5
    });

    const base = new THREE.Mesh(geometry, material);

    base.position.y = y / 2

    return base;
}


export function createCable(start, end) {

    // return new THREE.Mesh(
    //     new THREE.TubeGeometry(
    //         path,
    //         32,   //弯曲越平滑
    //         0.045, // 管道的半径
    //         8,   // 越大越接近圆形。
    //         false //路径不闭合，起点和终点不自动连接成环
    //     ),
    //     new THREE.MeshStandardMaterial({ color: 0x222222 })
    // )

    const p1 = start.clone().lerp(end, 0.2)
    const p2 = start.clone().lerp(end, 0.8)
    p1.y = p2.y = 0.55

    const path = new THREE.CatmullRomCurve3([
        start, p1, p2, end
    ])

    return new THREE.Mesh(
        new THREE.TubeGeometry(path, 32, 0.045, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    )
}




export function createCharger() {
    const charger = new THREE.Group()

    const cabinet = createCabinet();

    const base = createBase();


    charger.add(cabinet, base);

    const port = new THREE.Object3D()
    port.name = 'chargePort'
    port.position.set(-0.4, 1.3, 0)
    charger.add(port)

    charger.position.set(3, 0, 6);
    return charger
}