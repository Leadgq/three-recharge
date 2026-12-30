import { createScene } from './scene.js'
import { createPlane } from './Plane.js'
import { createRunway } from './Runway.js'
import { createFlightControls } from './flightControls.js'

const app = document.querySelector('#app')
const { scene, camera, start } = createScene(app)

const plane = createPlane()
const runway = createRunway()
const flightControls = createFlightControls(plane, camera)

scene.add(plane, runway)
start((deltaTime) => {
    flightControls.update(deltaTime)
})
