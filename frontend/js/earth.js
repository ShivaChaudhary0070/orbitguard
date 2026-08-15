/* =========================================
   ORBITGUARD - 3D EARTH
========================================= */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";
let scene;
let camera;
let renderer;
let controls;

let earthGroup;
let earth;

let objectMeshes = [];
let orbitLines = [];

let animationStarted = false;


/* =========================================
   INITIALIZE
========================================= */

function initializeEarth(objects) {

    const container =
        document.getElementById("earth-container");

    /* ---------- SCENE ---------- */

    scene = new THREE.Scene();


    /* ---------- CAMERA ---------- */

    camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );

    camera.position.set(
        0,
        1.8,
        5.8
    );


    /* ---------- RENDERER ---------- */

    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.outputColorSpace =
        THREE.SRGBColorSpace;

    container.appendChild(
        renderer.domElement
    );


    /* ---------- CAMERA CONTROLS ---------- */

    controls =
    new OrbitControls(
        camera,
        renderer.domElement
    );

    controls.enableDamping = true;

    controls.dampingFactor = 0.05;

    controls.enablePan = false;

    controls.minDistance = 3.3;

    controls.maxDistance = 8;

    controls.autoRotate = false;


    /* ---------- LIGHTING ---------- */

    const ambientLight =
        new THREE.AmbientLight(
            0xffffff,
            1.4
        );

    scene.add(ambientLight);


    const sunLight =
        new THREE.DirectionalLight(
            0xffffff,
            3
        );

    sunLight.position.set(
        5,
        3,
        5
    );

    scene.add(sunLight);


    /* ---------- EARTH GROUP ---------- */

    earthGroup =
        new THREE.Group();

    scene.add(earthGroup);


    /* ---------- EARTH ---------- */

    createEarth();


    /* ---------- ATMOSPHERE ---------- */

    createAtmosphere();


    /* ---------- STARS ---------- */

    createStars();


    /* ---------- OBJECTS ---------- */

    createObjects(objects);


    /* ---------- RESIZE ---------- */

    window.addEventListener(
        "resize",
        resizeEarth
    );


    /* ---------- START ANIMATION ---------- */

    if (!animationStarted) {

        animationStarted = true;

        animate();

    }

}


/* =========================================
   CREATE EARTH
========================================= */

function createEarth() {

    const geometry =
        new THREE.SphereGeometry(
            2,
            64,
            64
        );


    /*
        Earth texture from Three.js examples.
        This is only for our frontend visualization.
    */

    const textureLoader =
        new THREE.TextureLoader();


    const earthTexture =
        textureLoader.load(
            "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg"
        );


    earthTexture.colorSpace =
        THREE.SRGBColorSpace;


    const material =
        new THREE.MeshPhongMaterial({

            map: earthTexture,

            shininess: 12

        });


    earth =
        new THREE.Mesh(
            geometry,
            material
        );


    earthGroup.add(
        earth
    );

}


/* =========================================
   ATMOSPHERE
========================================= */

function createAtmosphere() {

    const geometry =
        new THREE.SphereGeometry(
            2.08,
            64,
            64
        );


    const material =
        new THREE.MeshBasicMaterial({

            color: 0x4da3ff,

            transparent: true,

            opacity: 0.13,

            side: THREE.BackSide

        });


    const atmosphere =
        new THREE.Mesh(
            geometry,
            material
        );


    earthGroup.add(
        atmosphere
    );

}


/* =========================================
   CREATE STARS
========================================= */

function createStars() {

    const geometry =
        new THREE.BufferGeometry();

    const positions = [];


    for (
        let i = 0;
        i < 1800;
        i++
    ) {

        const radius =
            12 + Math.random() * 18;


        const theta =
            Math.random() *
            Math.PI *
            2;


        const phi =
            Math.acos(
                2 * Math.random() - 1
            );


        positions.push(
            radius *
            Math.sin(phi) *
            Math.cos(theta)
        );


        positions.push(
            radius *
            Math.sin(phi) *
            Math.sin(theta)
        );


        positions.push(
            radius *
            Math.cos(phi)
        );

    }


    geometry.setAttribute(
        "position",

        new THREE.Float32BufferAttribute(
            positions,
            3
        )
    );


    const material =
        new THREE.PointsMaterial({

            color: 0xffffff,

            size: 0.018,

            transparent: true,

            opacity: 0.8

        });


    const stars =
        new THREE.Points(
            geometry,
            material
        );


    scene.add(
        stars
    );

}


/* =========================================
   CREATE SATELLITES + DEBRIS
========================================= */

function createObjects(objects) {

    objectMeshes.forEach(
        mesh => earthGroup.remove(mesh)
    );

    orbitLines.forEach(
        line => earthGroup.remove(line)
    );


    objectMeshes = [];

    orbitLines = [];


    objects.forEach(
        (object, index) => {

            /*
                Different orbit radius for
                different objects.
            */

            const orbitRadius =
                2.55 +
                (index % 4) * 0.28;


            const startAngle =
                (index / objects.length) *
                Math.PI *
                2;


            /* ---------- ORBIT ---------- */

            createOrbitPath(
                orbitRadius,
                index,
                object.type
            );


            /* ---------- OBJECT ---------- */

            const geometry =
                new THREE.SphereGeometry(
                    object.type === "debris"
                        ? 0.055
                        : 0.075,

                    16,
                    16
                );


            const material =
                new THREE.MeshBasicMaterial({

                    color:
                        object.type === "debris"
                            ? 0xff3f52
                            : 0x35a7ff

                });


            const mesh =
                new THREE.Mesh(
                    geometry,
                    material
                );


            mesh.position.x =
                Math.cos(startAngle)
                * orbitRadius;


            mesh.position.z =
                Math.sin(startAngle)
                * orbitRadius;


            mesh.position.y =
                Math.sin(
                    startAngle * 2
                ) * 0.35;


            mesh.userData = {

                object: object,

                orbitRadius: orbitRadius,

                angle: startAngle,

                speed:
                    object.type === "debris"
                        ? 0.0025
                        : 0.0018

            };


            earthGroup.add(
                mesh
            );


            objectMeshes.push(
                mesh
            );

        }
    );

}


/* =========================================
   CREATE ORBIT PATH
========================================= */

function createOrbitPath(
    radius,
    index,
    type
) {

    const points = [];


    for (
        let i = 0;
        i <= 160;
        i++
    ) {

        const angle =
            (i / 160) *
            Math.PI *
            2;


        const x =
            Math.cos(angle)
            * radius;


        const z =
            Math.sin(angle)
            * radius;


        /*
            Slightly tilt each orbit
            to make them look different.
        */

        const tilt =
            0.15 +
            (index % 4) * 0.12;


        const y =
            Math.sin(angle)
            * Math.sin(tilt)
            * radius;


        points.push(
            new THREE.Vector3(
                x,
                y,
                z
            )
        );

    }


    const geometry =
        new THREE.BufferGeometry()
            .setFromPoints(
                points
            );


    const material =
        new THREE.LineBasicMaterial({

            color:
                type === "debris"
                    ? 0xff4d5a
                    : 0x399cff,

            transparent: true,

            opacity:
                type === "debris"
                    ? 0.28
                    : 0.22

        });


    const line =
        new THREE.Line(
            geometry,
            material
        );


    earthGroup.add(
        line
    );


    orbitLines.push(
        line
    );

}


/* =========================================
   ANIMATE
========================================= */

function animate() {

    requestAnimationFrame(
        animate
    );


    /* ---------- EARTH ROTATION ---------- */

    if (earth) {

        earth.rotation.y += 0.0008;

    }


    /* ---------- OBJECT MOVEMENT ---------- */

    objectMeshes.forEach(
        mesh => {

            const data =
                mesh.userData;


            data.angle +=
                data.speed;


            const angle =
                data.angle;


            const radius =
                data.orbitRadius;


            mesh.position.x =
                Math.cos(angle)
                * radius;


            mesh.position.z =
                Math.sin(angle)
                * radius;


            mesh.position.y =
                Math.sin(
                    angle * 2
                ) *
                0.35;

        }
    );


    if (controls) {

        controls.update();

    }


    renderer.render(
        scene,
        camera
    );

}


/* =========================================
   RESIZE
========================================= */

function resizeEarth() {

    const container =
        document.getElementById(
            "earth-container"
        );


    if (!camera || !renderer) {
        return;
    }


    camera.aspect =
        container.clientWidth /
        container.clientHeight;


    camera.updateProjectionMatrix();


    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

}


/* =========================================
   FOCUS OBJECT
========================================= */

function focusObject(object) {

    console.log(
        "Selected object:",
        object.name
    );

}


/* =========================================
   EXPORT FUNCTIONS
========================================= */

window.initializeEarth =
    initializeEarth;


window.focusObject =
    focusObject;