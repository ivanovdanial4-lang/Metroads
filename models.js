import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import {createVehicle} from './vehicle-geometry.js?v=132';

function light(scene) {
    scene.add(new THREE.HemisphereLight(0xfff9ef, 0x7d90a6, 2.4));
    const sun = new THREE.DirectionalLight(0xfff4e3, 2.65);
    sun.position.set(6, 9, -4);
    scene.add(sun);
}

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera();
const thumbnails = new Map();
let renderer;

function thumbnail(model, color, overhead) {
    const key = [model,color,overhead].join(':');
    if (thumbnails.has(key)) {
        const image = thumbnails.get(key);
        thumbnails.delete(key);
        thumbnails.set(key,image);
        return image;
    }
    if (!renderer) {
        renderer = new THREE.WebGLRenderer({alpha:true,antialias:true});
        renderer.setPixelRatio(1);
        light(scene);
    }
    const width = overhead ? 104 : 384, height = overhead ? 104 : 160;
    const length = window.metroCatalog[model].length;
    const mesh = createVehicle(model,color,{detail:!overhead});
    const halfHeight = overhead ? length*.56 : Math.max(2.9,length*.235);
    camera.left = overhead ? -Math.min(halfHeight,Math.max(5,length*.14)) : -halfHeight * width / height;
    camera.right = -camera.left;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.near = .1;
    camera.far = Math.max(100,length*3);
    if (overhead) {
        camera.position.set(length*.14,length+8,-length*.46);
        camera.up.set(1,0,0);
        camera.lookAt(0,0,0);
    } else {
        const aim = 1.65;
        camera.up.set(0,1,0);
        camera.position.set(length*.62,aim+length*.43,length*.9);
        camera.lookAt(0,aim,0);
    }
    camera.updateProjectionMatrix();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    try {
        scene.add(mesh);
        renderer.setSize(width,height,false);
        renderer.render(scene,camera);
        canvas.getContext('2d').drawImage(renderer.domElement,0,0);
    } finally {
        scene.remove(mesh);
        mesh.geometry.dispose();
    }
    if (thumbnails.size >= 120) thumbnails.delete(thumbnails.keys().next().value);
    thumbnails.set(key,canvas);
    return canvas;
}

function preparePreviews() {
    const shop = document.getElementById('shopCards');
    const fleet = document.getElementById('fleetList');
    const observer = new IntersectionObserver(entries => {
        for (const {target,isIntersecting} of entries) {
            if (!isIntersecting) continue;
            observer.unobserve(target);
            drawPreview(target);
        }
    },{rootMargin:'80px'});

    function drawPreview(card) {
        const target = card.querySelector('.vehiclePreview');
        if (!target) return;
        const color = card.querySelector('.vehiclePaint')?.value || card.dataset.color;
        const image = thumbnail(+card.dataset.model,color,false);
        const canvas = image.cloneNode();
        canvas.getContext('2d').drawImage(image,0,0);
        target.replaceChildren(canvas);
    }
    function watchCards(list) {
        new MutationObserver(records => {
            for (const {addedNodes,removedNodes} of records) {
                for (const card of removedNodes) if (card.nodeType===1) observer.unobserve(card);
                for (const card of addedNodes) if (card.nodeType===1) observer.observe(card);
            }
        }).observe(list,{childList:true});
        for (const card of list.children) observer.observe(card);
    }
    watchCards(shop);
    watchCards(fleet);
    shop.addEventListener('change',e => {
        if (e.target.matches('.vehiclePaint')) drawPreview(e.target.closest('.vehicleCard'));
    });
}

function installMapModels(map) {
    const vehicles = new Map();
    const mapScene = new THREE.Scene();
    const mapCamera = new THREE.Camera();
    const mapMatrix = new THREE.Matrix4();
    const transform = new THREE.Matrix4().makeRotationX(Math.PI / 2);
    const originMatrix = new THREE.Matrix4();
    let mapRenderer;
    let use3D = false;
    light(mapScene);

    function showMarker(entry) {
        const {element,model,color} = entry;
        element.classList.remove('vehicleMeshVisible');
        if (entry.sprite) return;
        const source = thumbnail(model,color,true);
        const canvas = source.cloneNode();
        canvas.className = 'vehicleMapSprite';
        canvas.getContext('2d').drawImage(source,0,0);
        const size = Math.max(23,Math.min(49,16+window.metroCatalog[model].length*.52));
        element.style.width = size+'px';
        element.replaceChildren(canvas);
        entry.sprite = true;
    }

    function remove(id) {
        const entry = vehicles.get(id);
        if (!entry) return;
        if (entry.mesh) {
            mapScene.remove(entry.mesh);
            entry.mesh.geometry.dispose();
        }
        entry.element.classList.remove('vehicleMeshVisible');
        vehicles.delete(id);
        if (mapRenderer) map.triggerRepaint();
    }

    const layer = {
        id:'vehicle-models',
        type:'custom',
        renderingMode:'3d',
        onAdd(_map,gl) {
            mapRenderer = new THREE.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});
            mapRenderer.autoClear = false;
        },
        onRemove() {
            mapRenderer?.dispose();
            mapRenderer = undefined;
            for (const entry of vehicles.values()) showMarker(entry);
        },
        render(_gl,matrix) {
            use3D = map.getPitch() >= 15 && map.getZoom() >= 16;
            if (!vehicles.size) return;
            if (!use3D) {
                for (const entry of vehicles.values()) showMarker(entry);
                return;
            }
            const origin = maplibregl.MercatorCoordinate.fromLngLat(map.getCenter());
            const units = origin.meterInMercatorCoordinateUnits();
            const metersPerPixel = 1 / (units * 512 * 2 ** map.getZoom());
            originMatrix.makeScale(units,-units,units);
            originMatrix.setPosition(origin.x,origin.y,0);
            mapCamera.projectionMatrix.copy(mapMatrix.fromArray(matrix)).multiply(originMatrix).multiply(transform);
            let visible = false;
            const size = map.getCanvas();
            for (const entry of vehicles.values()) {
                const {point,angle,element,model,color} = entry;
                const pixel = map.project(point);
                const onScreen = pixel.x >= -75 && pixel.y >= -75 && pixel.x <= size.clientWidth+75 && pixel.y <= size.clientHeight+75;
                if (entry.mesh) entry.mesh.visible = onScreen;
                element.classList.toggle('vehicleMeshVisible',onScreen);
                if (!onScreen) continue;
                if (!entry.mesh) {
                    entry.mesh = createVehicle(model,color);
                    mapScene.add(entry.mesh);
                }
                const vehicle = maplibregl.MercatorCoordinate.fromLngLat(point);
                const scale = Math.max(1, Math.min(3.2, 26*metersPerPixel/window.metroCatalog[model].length));
                entry.mesh.position.set((vehicle.x-origin.x)/units,.12,(vehicle.y-origin.y)/units);
                entry.mesh.rotation.y = (90-angle) * Math.PI / 180;
                entry.mesh.scale.setScalar(scale);
                visible = true;
            }
            if (visible) {
                mapRenderer.resetState();
                mapRenderer.render(mapScene,mapCamera);
                mapRenderer.resetState();
            }
        }
    };
    function addLayer() {
        try {
            map.addLayer(layer);
        } catch (error) {
            console.warn('Vehicle map models unavailable',error);
        }
    }
    if (map.isStyleLoaded()) addLayer();
    else map.once('load',addLayer);
    window.metroVehicleMap = {
        set(id,point,angle,model,color,element) {
            let entry = vehicles.get(id);
            if (entry?.element !== element) {
                remove(id);
                entry = {model,color,element};
                vehicles.set(id,entry);
                showMarker(entry);
            }
            const moved = entry.point?.[0] !== point[0] || entry.point?.[1] !== point[1] || entry.angle !== angle;
            entry.point = point;
            entry.angle = angle;
            if (moved && mapRenderer && use3D) map.triggerRepaint();
        },
        remove
    };
}

try {
    // Probe once so the existing vehicle illustrations stay usable without WebGL.
    thumbnail(0,window.metroCatalog[0].color,true);
    preparePreviews();
    if (map) installMapModels(map);
} catch (error) {
    console.warn('Vehicle models unavailable',error);
}
