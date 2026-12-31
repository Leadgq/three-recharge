import { Group } from 'three'
import * as THREE from 'three'
import { createHelp } from "../help"


function createHorizontalTail() {
    const tailGroup = new THREE.Group()
    const shape = new THREE.Shape();
    shape.moveTo(0.35, -0.4);
    shape.lineTo(1.35, 0.25)
    shape.lineTo(1.35, 0.52)
    shape.lineTo(0.35, 0.45)
    shape.closePath()
    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.08,
        bevelEnabled: false
    })
    const material = new THREE.MeshStandardMaterial({
        color: 0xe7edf3,
        metalness: 0.15,
        roughness: 0.35
    })
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotateX(-Math.PI / 2)
    mesh.position.set(0, 1.35, -2.35)
    // 镜像翻转
    const tailLeft = mesh.clone()
    tailLeft.scale.x = -1
    tailGroup.add(mesh, tailLeft)
    return tailGroup
}



// 垂直尾翼
function createVerticalTali() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.75, 0);
    shape.lineTo(0.65, 0)
    shape.lineTo(0.3, 1.25)
    shape.lineTo(-0.65, 1.25)
    shape.closePath()

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.12,
        bevelEnabled: false
    })
    const material = new THREE.MeshStandardMaterial({
        color: 0xe7edf3,
        metalness: 0.15,
        roughness: 0.35
    })

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotateY(-Math.PI / 2)
    // mesh.position.set(0, 2.1, -(5.5 / 2 - 1.4 / 2))
    mesh.position.set(0.06, 1.82, -2.4)
    return mesh

}

function createWing() {
    const wingGroup = new THREE.Group()
    const shape = new THREE.Shape()
    shape.moveTo(0.45, -0.75)
    shape.lineTo(3.2, 0.65)
    shape.lineTo(3.2, 1.12)
    shape.lineTo(0.45, 0.9)
    shape.closePath()
    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.12,
        bevelEnabled: false
    })
    const material = new THREE.MeshStandardMaterial({
        color: 0xe7edf3,
        metalness: 0.15,
        roughness: 0.35
    })
    // 右翼
    const wingRight = new THREE.Mesh(geometry, material)
    wingRight.rotateX(-Math.PI / 2)
    wingRight.position.set(0, 1.1, 0)
    // 左翼：把右翼沿 X 轴镜像过去
    const wingLeft = wingRight.clone()
    wingLeft.scale.x = -1
    wingGroup.add(wingRight, wingLeft)
    return wingGroup
}

// 创建机身
function createFuselage() {
    const fuselage = new THREE.Mesh(
        // 参数的含义：半径、高度、段数、切分数
        // 半径：机身的半径
        // 高度：机身的高度
        // 段数：机身的段数
        // 切分数：机身的切分数
        new THREE.CapsuleGeometry(0.65, 5.5, 10, 32),
        new THREE.MeshStandardMaterial({
            color: 0xe7edf3,
            metalness: 0.15,
            roughness: 0.35
        }),
    )
    fuselage.rotateX(Math.PI / 2)
    fuselage.position.set(0, 1.4, 0)
    return fuselage
}

export function createPlane() {
    const planeGroup = new Group()
    const fuselage = createFuselage()
    const wing = createWing()
    const verticalTali = createVerticalTali();
    const horizontalTail = createHorizontalTail();
    planeGroup.add(wing, verticalTali, horizontalTail, fuselage)
    return planeGroup
}
