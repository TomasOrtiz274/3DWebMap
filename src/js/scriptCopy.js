// --- Variables de Escena Globales ---
// Las variables 'THREE', 'OrbitControls', etc., ahora son globales,
// inyectadas por los scripts <script> en el HTML.

import * as THREE from 'three';
  
  import { OrbitControls } from "three/addons/controls/OrbitControls.js";
  import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let canvas, renderer, scene, camera, orbit; 

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let lastHiddenObject = null; // Para recordar qué ocultamos

function initScene() {
    // Verificar si THREE está definido para diagnosticar el error
    if (typeof THREE === 'undefined') {
        console.error("ERROR CRÍTICO: THREE no está definido. Revise los enlaces CDN en el archivo HTML.");
        const container = document.querySelector('.scene-container');
        if (container) {
             container.innerHTML += '<p class="text-danger mt-3 fw-bold">ERROR CRÍTICO: No se pudo cargar la librería Three.js. Revise los scripts en el archivo HTML.</p>';
        }
        return;
    }

    // Obtener el canvas existente en el DOM por su ID
    canvas = document.getElementById('three-scene');
    
    if (!canvas) {
        console.error("ERROR: No se encontró el elemento <canvas> con id 'three-scene'.");
        return;
    }
    
    // Obtener las dimensiones del contenedor del canvas
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    // 1. Renderizador 
    renderer = new THREE.WebGLRenderer({antialias: true, canvas: canvas,  });
    renderer.shadowMap.enabled = true; // Habilita el mapeo de sombras
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .018;
    renderer.setSize(width, height);
    
    // 2. Escena 
    scene = new THREE.Scene();
    renderer.setClearColor(0xA3A3A3);
    scene.background = new THREE.Color(0xA3A3A3); 

    // 3. Cámara: Usamos las dimensiones del canvas
    camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 1000); 
    camera.position.set(10, 6, 6);
    
    
    // 4. Controles Orbit 
    // El segundo argumento debe ser el elemento DOM del renderer para capturar eventos de ratón.
    orbit = new OrbitControls(camera, renderer.domElement); 
    orbit.target.set(2.59,5.58,-4.73)

    // Restricciones para la navegación
    orbit.minDistance = 10;  
    orbit.maxDistance = 50;
    orbit.minPolarAngle = 0;

    // Evita que la cámara pase por debajo del plano (90 grados - un poco)
    orbit.maxPolarAngle = (Math.PI / 2) - 0.1; 
    
      orbit.addEventListener('change', () => {
        const pos = orbit.target; // posición del objetivo
        // Limitar dentro de un área
        pos.x = Math.max(-10, Math.min(10, pos.x));
        pos.y = Math.max(0, Math.min(5, pos.y)); 
        pos.z = Math.max(-10, Math.min(10, pos.z));
      });
  orbit.update();

    orbit.update();

    // 5. Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); 
    scene.add(ambientLight);
    
    
    
   

    // 6. Carga del Modelo GLTF (Asume que GLTFLoader está definido globalmente)
    const gltfLoader = new GLTFLoader();
    // Se asume que 'sceneF2.gltf' está en la carpeta 'static'
    gltfLoader.load('./static/sceneF2.gltf', function(gltf){
        const model = gltf.scene;
        
        // Habilitar sombras para todos los meshes del modelo
        model.traverse(function(node) {
            if (node.isMesh) {
                node.castShadow = true;
                node.receiveShadow = true;
            }
        });
        scene.add(model);
        console.log("Estructura del modelo:", model);
        console.log("Modelo GLTF 'sceneF2.gltf' cargado con éxito.");
        
    }, undefined,
    function(error) {
        console.error('Error cargando GLTF:', error);
        // Mensaje de error visible en el HTML
        const container = document.querySelector('.scene-container');
        if (container) {
             container.innerHTML += '<p class="text-danger mt-3 fw-bold">ERROR: No se pudo cargar el modelo GLTF. Revise la consola para detalles y verifique la ruta: `./static/sceneF2.gltf`.</p>';
        }
    });
    
    // 7. Eventos de redimensionamiento e inicio del loop

    window.addEventListener('resize', handleResize);
    // Inicia el loop de animación
    renderer.setAnimationLoop(animate);
    

    
}


// --- Puntos predefinidos para las vistas ---
const VIEW_POINTS = {
    'edificio-principal': {
        position: { x: 12.16, y: 10.87, z: 8.73 },
        target: { x: 2.59, y: 5.58, z: -4.73 }
    },
    'posgrado': {
        position: { x: 15.8, y: 1.82, z: 2.98 },
        target: { x: 11.42, y: 2.98, z: 2.52 }
    },
    'cubiculos': {
        position: { x: 5, y: 7.51, z: 5.00 },
        target: { x: -8.58, y: 2.01, z: -4.57 }
    },
    'inicio': {
        position: { x: 12.16, y: 10.87, z: 8.73 },
        target: { x: 2.59, y: 5.58, z: -4.73 }
    }
};

// Variables de animación
let isAnimating = false;
let animationStart = 0;
let animationDuration = 1200;
let startPos = new THREE.Vector3();
let endPos = new THREE.Vector3();
let startTarget = new THREE.Vector3();
let endTarget = new THREE.Vector3();

function moveToView(viewName) {
    const view = VIEW_POINTS[viewName];
    if (!view) return;

    isAnimating = true;
    animationStart = performance.now();

    // Desde
    startPos.copy(camera.position);
    startTarget.copy(orbit.target);

    // Hacia
    endPos.set(view.position.x, view.position.y, view.position.z);
    endTarget.set(view.target.x, view.target.y, view.target.z);
    
}
window.moveToView = moveToView;

function openPopup(imagePath, title) {
    // 1. Referencias a los elementos del HTML
    const modalElement = document.getElementById('infoModal');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('infoModalLabel');

    // 2. Asignar la imagen y el título recibidos
    if (modalImage) modalImage.src = imagePath;
    if (modalTitle) modalTitle.innerText = title;

    // 3. Usar la API de Bootstrap para mostrar el modal
    // (Asumimos que bootstrap está cargado en el HTML globalmente)
    const myModal = new bootstrap.Modal(modalElement);
    myModal.show();
}

// EXPORTAR LA FUNCIÓN AL ÁMBITO GLOBAL (Importante)
window.openPopup = openPopup;

function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function updateCameraAnimation() {
    if (!isAnimating) return;

    const now = performance.now();
    const t = Math.min((now - animationStart) / animationDuration, 1);
    const e = easeInOutQuad(t);

    camera.position.lerpVectors(startPos, endPos, e);
    orbit.target.lerpVectors(startTarget, endTarget, e);

    orbit.update();

    if (t >= 1) {
        isAnimating = false;
    }
}


/**
 * Función para manejar el redimensionamiento de la ventana y la cámara.
 */
function handleResize(renderer) {
    
    if (!camera || !renderer || !canvas) return;
    // Ajustar el tamaño del renderizador al tamaño actual del contenedor (canvas)
      const canvas = renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const needResize = canvas.width !== width || canvas.height !== height;
    if (needResize) {
      renderer.setSize(width, height, false);
    }
    return needResize;
  

}


/**
 * Loop de animación principal.
 */
function animate() {
    
  
  if(orbit) orbit.update();
    if(renderer && scene && camera) {
      renderer.render(scene, camera);
    }
    updateCameraAnimation();
}

// Inicia la escena al cargar la ventana
window.onload = function () {
    // Llama a la función de inicialización global
    initScene(); 
};