import * as THREE from 'three';
  
  import { OrbitControls } from "three/addons/controls/OrbitControls.js";
  import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


  const renderer = new THREE.WebGLRenderer({antialias: true});
  renderer.shadowMap.enabled = true;
  renderer.setSize( window.innerWidth, window.innerHeight );
  document.body.appendChild( renderer.domElement );

 

  
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45,window.innerWidth / window.innerHeight,0.1,1000);

  renderer.setClearColor(0xA3A3A3);

  const orbit = new OrbitControls(camera, renderer.domElement);
  camera.position.set(6,6,6);

  orbit.minDistance = 5;  // distancia mínima al objetivo
  orbit.maxDistance = 50;

  orbit.minPolarAngle = 0;
  orbit.maxPolarAngle = (Math.PI / 2) -.1;


  orbit.addEventListener('change', () => {
  const pos = orbit.target; // posición del objetivo
  // Limitar dentro de un área
  pos.x = Math.max(-10, Math.min(10, pos.x));
  pos.y = Math.max(0, Math.min(5, pos.y));   // opcional altura
  pos.z = Math.max(-10, Math.min(10, pos.z));
});
  orbit.update();

  //creación del
  /*const planeGeometry = new THREE.PlaneGeometry(30, 30,32,32);
  const planeMaterial = new THREE.MeshStandardMaterial({color: "#12791b"});
  const plane = new THREE.Mesh(planeGeometry, planeMaterial);
  plane.receiveShadow = true;
  plane.rotation.x = -Math.PI / 2;
  scene.add(plane);*/

  const gltfLoader = new GLTFLoader();
  //const rgbLoader = new RGBELoader();

  //renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;
  ;

  gltfLoader.load('./static/sceneF2.gltf', function(gltf){
    const model = gltf.scene;
    model.receiveShadow = true;
    scene.add(model);
      
  }, undefined,
  function(error) {
    console.error('Error cargando GLTF:', error);
  }) ;


  function animate(time) {
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', function(){
    camera.aspect = window.innerWidth/ window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize( window.innerWidth, window.innerHeight);
  })

  renderer.setAnimationLoop(animate);





  

  
  



  