import * as THREE from "three"

export function createHelp(instance, size = 20) {
    instance.add(new THREE.AxesHelper(size))
}