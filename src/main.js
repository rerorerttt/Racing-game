import { Engine, Scene, SceneLoader, Vector3, Color3, Color4, HemisphericLight, DirectionalLight, MeshBuilder, StandardMaterial, FollowCamera, KeyboardEventTypes, TransformNode } from "@babylonjs/core";
import "@babylonjs/loaders";
import "./style.css";

const canvas = document.createElement("canvas");
canvas.id = "renderCanvas";
document.querySelector("#game").appendChild(canvas);
const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: true, antialias: true }, true);
const scene = new Scene(engine);
scene.clearColor = new Color4(0.52, 0.68, 0.79, 1);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.0018;
scene.fogColor = new Color3(0.52,0.64,0.70);

const hemi = new HemisphericLight("skyFill", new Vector3(0,1,0), scene);
hemi.intensity = 0.78;
hemi.groundColor = new Color3(0.23,0.25,0.22);
const sun = new DirectionalLight("sun", new Vector3(-0.45,-1,0.28), scene);
sun.position = new Vector3(80,130,-60);
sun.intensity = 1.35;

function material(name, color, roughness=0.85){
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = Color3.FromHexString(color);
  m.specularColor = new Color3(0.12,0.12,0.12);
  m.specularPower = Math.max(8, 128*(1-roughness));
  return m;
}
const asphalt = material("asphalt","#252a2d");
const concrete = material("concrete","#777b78");
const lane = material("lane paint","#d9d4c6");
const grass = material("grass","#526b49");
const glass = material("glass","#152b38",0.28);
const bodyPaint = material("car paint","#a82e25",0.24);
const rubber = material("rubber","#111315");
const buildingMats = ["#747a7c","#8a8176","#59666c","#a09684","#626b67"].map((c,i)=>material("building "+i,c));

const ground = MeshBuilder.CreateGround("ground",{width:1200,height:1200},scene);
ground.position.y=-0.16; ground.material=grass;

const roadRoot = new TransformNode("roadRoot",scene);
const roadSegments=[];
const SEGMENT=90, COUNT=14, ROAD_W=15;
function buildRoadSegment(i){
  const root=new TransformNode("road-segment-"+i,scene);
  const road=MeshBuilder.CreateGround("road",{width:ROAD_W,height:SEGMENT},scene);
  road.parent=root; road.position.y=0.015; road.material=asphalt;
  for(const x of [-ROAD_W/2+0.45,ROAD_W/2-0.45]){
    const edge=MeshBuilder.CreateBox("edge",{width:0.16,height:0.035,depth:SEGMENT},scene);
    edge.parent=root; edge.position.set(x,0.05,0); edge.material=lane;
  }
  for(let z=-SEGMENT/2+5;z<SEGMENT/2;z+=12){
    const dash=MeshBuilder.CreateBox("dash",{width:0.16,height:0.025,depth:5},scene);
    dash.parent=root; dash.position.set(0,0.052,z); dash.material=lane;
  }
  root.metadata={index:i,curve:0};
  return root;
}
for(let i=0;i<COUNT;i++){const s=buildRoadSegment(i);s.position.z=i*SEGMENT;roadSegments.push(s);}

const cityRoot=new TransformNode("city",scene);
const buildings=[];
function makeBuilding(x,z,w,d,h,seed){
  const b=MeshBuilder.CreateBox("building",{width:w,height:h,depth:d},scene);
  b.position.set(x,h/2,z); b.material=buildingMats[seed%buildingMats.length]; b.parent=cityRoot;
  const roof=MeshBuilder.CreateBox("roof detail",{width:w*0.35,height:0.7,depth:d*0.35},scene);
  roof.position.set(x,h+0.35,z); roof.material=concrete; roof.parent=cityRoot;
  buildings.push(b,roof);
}
for(let block=0;block<24;block++){
  const z=block*48-20;
  for(const side of [-1,1]){
    const x=side*(20+(block%3)*3);
    makeBuilding(x,z,12+(block%3)*3,24,12+(block*17%6)*5,block);
    makeBuilding(x+side*15,z+19,10,14,18+(block*11%7)*4,block+2);
  }
}

const car=new TransformNode("player-car",scene);
const visualFallback=new TransformNode("placeholder-car",scene);
visualFallback.parent=car;
const chassis=MeshBuilder.CreateBox("car body",{width:2.05,height:0.62,depth:4.45},scene);
chassis.parent=visualFallback; chassis.position.y=0.72; chassis.material=bodyPaint;
const cabin=MeshBuilder.CreateBox("cabin",{width:1.62,height:0.68,depth:2.15},scene);
cabin.parent=visualFallback; cabin.position.set(0,1.32,-0.28); cabin.material=glass;
const hood=MeshBuilder.CreateBox("hood",{width:1.9,height:0.12,depth:1.1},scene);
hood.parent=visualFallback; hood.position.set(0,1.02,1.35); hood.material=bodyPaint;
const wheels=[];
for(const x of [-1.04,1.04]) for(const z of [-1.42,1.42]){
  const wheel=MeshBuilder.CreateCylinder("wheel",{diameter:0.72,height:0.28,tessellation:24},scene);
  wheel.parent=visualFallback; wheel.rotation.z=Math.PI/2; wheel.position.set(x,0.42,z); wheel.material=rubber; wheels.push(wheel);
}
car.position.set(0,0,8);

// The real GLB is downloaded by the repository's asset workflow.
// Keep the primitive car as a safe fallback if the download or import fails.
async function loadPlayerCar(){
  const assetUrl=import.meta.env.BASE_URL+"assets/cars/blue-sports-car.glb";
  const slash=assetUrl.lastIndexOf("/");
  const rootUrl=assetUrl.slice(0,slash+1);
  const fileName=assetUrl.slice(slash+1);
  try{
    const imported=await SceneLoader.ImportMeshAsync("",rootUrl,fileName,scene);
    const modelRoot=new TransformNode("player-car-glb",scene);
    modelRoot.parent=car;
    for(const node of [...imported.transformNodes,...imported.meshes]){
      if(!node.parent) node.parent=modelRoot;
    }
    modelRoot.scaling.setAll(1.7);
    modelRoot.computeWorldMatrix(true);
    const bounds=modelRoot.getHierarchyBoundingVectors(true);
    modelRoot.position.y-=bounds.min.y;
    visualFallback.setEnabled(false);
    console.info("Loaded CC0 player car GLB",fileName);
  }catch(error){
    console.warn("Player car GLB unavailable; using temporary placeholder.",error);
  }
}
loadPlayerCar();

const camera=new FollowCamera("follow-camera",new Vector3(0,5,-12),scene);
camera.lockedTarget=car; camera.radius=12; camera.heightOffset=4.2; camera.rotationOffset=180;
camera.cameraAcceleration=0.045; camera.maxCameraSpeed=30; camera.attachControl(canvas,true);
const keys=new Set();
scene.onKeyboardObservable.add(info=>{
  const e=info.event;
  if(info.type===KeyboardEventTypes.KEYDOWN) keys.add(e.key.toLowerCase());
  if(info.type===KeyboardEventTypes.KEYUP) keys.delete(e.key.toLowerCase());
});
let speed=0, steering=0, cameraMode=0, lastZ=0, elapsed=0;
window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="c"){cameraMode=(cameraMode+1)%2;camera.radius=cameraMode?7:12;camera.heightOffset=cameraMode?2.5:4.2;}});
function smooth(a,b,t){return a+(b-a)*t;}
function updateWorld(){
  const center=car.position.z;
  for(const s of roadSegments){
    if(s.position.z+SEGMENT<center-SEGMENT){
      s.position.z+=COUNT*SEGMENT;
    }
  }
  // Recycle modular city blocks ahead of the player to keep the world unbounded.
  for(const b of buildings){
    if(b.position.z<center-100)b.position.z+=24*48;
  }
}
scene.onBeforeRenderObservable.add(()=>{
  const dt=Math.min(engine.getDeltaTime()/1000,0.04);
  elapsed+=dt;
  const throttle=keys.has("w")||keys.has("arrowup");
  const brake=keys.has(" ")||keys.has("s")||keys.has("arrowdown");
  const left=keys.has("a")||keys.has("arrowleft");
  const right=keys.has("d")||keys.has("arrowright");
  const target=throttle?52:0;
  speed=smooth(speed,brake?0:target,dt*(brake?3.8:0.42));
  steering=smooth(steering,(left?-1:0)+(right?1:0),dt*4.5);
  car.rotation.y=smooth(car.rotation.y,-steering*0.34,dt*2.8);
  car.position.x+=steering*speed*dt*0.027;
  car.position.x=Math.max(-5.4,Math.min(5.4,car.position.x));
  car.position.z+=speed*dt;
  wheels.forEach(w=>w.rotation.x+=speed*dt*0.55);
  const curve=Math.sin(car.position.z*0.0015)*0.0008;
  roadSegments.forEach(s=>{s.position.x=-Math.sin(s.position.z*0.0015)*18;});
  cityRoot.position.x=0;
  sun.direction=new Vector3(-0.45,-Math.max(0.22,Math.sin(elapsed*0.025)),0.28);
  const day=0.55+0.45*Math.sin(elapsed*0.025);
  sun.intensity=0.35+day*1.25;
  hemi.intensity=0.35+day*0.5;
  scene.fogColor=Color3.Lerp(new Color3(0.025,0.035,0.065),new Color3(0.52,0.64,0.70),day);
  scene.clearColor=new Color4(scene.fogColor.r,scene.fogColor.g,scene.fogColor.b,1);
  scene.fogDensity=0.0015+day*0.0005;
  document.querySelector("#speed").textContent=String(Math.round(speed*3.6)).padStart(3,"0");
  updateWorld();
});
engine.runRenderLoop(()=>scene.render());
window.addEventListener("resize",()=>engine.resize());
scene.executeWhenReady(()=>document.querySelector("#loading").classList.add("hidden"));
