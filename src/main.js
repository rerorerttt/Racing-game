import {
  Engine, Scene, SceneLoader, Vector3, Color3, Color4, HemisphericLight,
  DirectionalLight, PointLight, SpotLight, MeshBuilder, StandardMaterial, DynamicTexture, UniversalCamera, KeyboardEventTypes,
  TransformNode, Mesh, VertexData, VertexBuffer, Texture, HDRCubeTexture, ShadowGenerator
} from "@babylonjs/core";
import "@babylonjs/loaders";
import { SkyMaterial } from "@babylonjs/materials/sky";
import "./style.css";

const smokeMode=new URLSearchParams(window.location.search).has("smoke");
const canvas=document.createElement("canvas");
canvas.id="renderCanvas";
canvas.tabIndex=0;
canvas.addEventListener("pointerdown",()=>canvas.focus());
document.querySelector("#game").appendChild(canvas);
const engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,antialias:true},true);
engine.setHardwareScalingLevel(smokeMode?2.5:Math.min(1.35,1/Math.min(window.devicePixelRatio||1,1.5)));
const scene=new Scene(engine);
scene.maxSimultaneousLights=8;
scene.clearColor=new Color4(0.52,0.68,0.79,1);
scene.fogMode=Scene.FOGMODE_EXP2;
scene.fogDensity=0.0015;
// HDR environment supplies a real photographic urban horizon and reflections.
const urbanHDR=new HDRCubeTexture(import.meta.env.BASE_URL+"assets/sky/urban_street_01_2k.hdr",scene,256,false,true,false,false);
scene.environmentTexture=urbanHDR;
scene.environmentIntensity=0.42;
const skyDome=MeshBuilder.CreateSphere("day-sky-dome",{diameter:4800,segments:32},scene);
skyDome.isPickable=false;skyDome.infiniteDistance=true;skyDome.applyFog=false;
const skyMat=new SkyMaterial("day-sky-material",scene);
skyMat.backFaceCulling=false;
skyMat.inclination=0.49;skyMat.azimuth=0.25;skyMat.luminance=1;
skyMat.turbidity=8;skyMat.rayleigh=2;skyMat.mieCoefficient=0.005;skyMat.mieDirectionalG=0.8;
skyMat.useSunPosition=true;skyMat.sunPosition=new Vector3(-225,325,140);
skyMat.cloudiness=0.28;
skyDome.material=skyMat;

const hemi=new HemisphericLight("sky-fill",new Vector3(0,1,0),scene);
hemi.intensity=0.78;
hemi.groundColor=new Color3(0.22,0.24,0.22);
const sun=new DirectionalLight("sun",new Vector3(-0.45,-1,0.28),scene);
sun.position.set(80,130,-60);
sun.intensity=1.3;
sun.shadowMinZ=1;sun.shadowMaxZ=420;
const shadowGenerator=new ShadowGenerator(1024,sun);
shadowGenerator.useBlurExponentialShadowMap=true;
shadowGenerator.blurScale=2;shadowGenerator.blurKernel=8;shadowGenerator.bias=0.0005;

function mat(name,color,rough=0.8,emissive=null){
  const m=new StandardMaterial(name,scene);
  m.diffuseColor=Color3.FromHexString(color);
  m.specularColor=new Color3(0.18,0.18,0.18);
  m.specularPower=10+110*(1-rough);
  if(emissive)m.emissiveColor=Color3.FromHexString(emissive);
  return m;
}
const asphalt=mat("aged asphalt","#292d30",0.96);
const textureBase=import.meta.env.BASE_URL+"assets/textures/";
asphalt.diffuseTexture=new Texture(textureBase+"asphalt_02_diff_2k.jpg",scene,false,false,Texture.TRILINEAR_SAMPLINGMODE);
asphalt.bumpTexture=new Texture(textureBase+"asphalt_02_nor_gl_2k.jpg",scene,false,false,Texture.TRILINEAR_SAMPLINGMODE);
asphalt.diffuseTexture.uScale=2;asphalt.diffuseTexture.vScale=28;
asphalt.bumpTexture.uScale=2;asphalt.bumpTexture.vScale=28;
asphalt.diffuseColor=Color3.White();asphalt.backFaceCulling=false;asphalt.twoSidedLighting=true;
asphalt.specularColor=new Color3(0.055,0.055,0.055);asphalt.specularPower=10;
const shoulder=mat("road shoulder","#777a76");
const lane=mat("road markings","#e7e2d5",0.65);
const grass=mat("terrain grass","#4c6546");
grass.diffuseTexture=new Texture(textureBase+"grass_ground_diff_2k.jpg",scene,false,false,Texture.TRILINEAR_SAMPLINGMODE);
grass.bumpTexture=new Texture(textureBase+"grass_ground_nor_gl_2k.jpg",scene,false,false,Texture.TRILINEAR_SAMPLINGMODE);
grass.diffuseTexture.uScale=60;grass.diffuseTexture.vScale=60;
grass.bumpTexture.uScale=60;grass.bumpTexture.vScale=60;
grass.specularColor=new Color3(0.035,0.035,0.035);grass.specularPower=8;
const concrete=mat("concrete","#686d6e");
const buildingMats=["#59646b","#77736c","#817c70","#535e62","#918879"].map((c,i)=>mat("district facade "+i,c));
const facadeTextures=buildingMats.map((_,index)=>{
 const tex=new DynamicTexture("architectural-facade-"+index,{width:512,height:512},scene,false),ctx=tex.getContext();
 const bases=["#303e49","#5a5a55","#716b60","#35464c","#777064"];ctx.fillStyle=bases[index];ctx.fillRect(0,0,512,512);
 for(let floor=0;floor<12;floor++){const y=18+floor*41;ctx.fillStyle="rgba(8,13,18,.48)";ctx.fillRect(0,y+29,512,5);
  for(let col=0;col<8;col++){const x=12+col*63,lit=((floor*17+col*11+index*7)%9)<3;ctx.fillStyle=lit?"#d6bd8b":"#172b39";ctx.fillRect(x,y,42,25);ctx.fillStyle=lit?"rgba(255,230,174,.34)":"rgba(150,190,205,.24)";ctx.fillRect(x+3,y+3,4,19);ctx.fillStyle="rgba(5,10,14,.8)";ctx.fillRect(x,y+24,42,3);}}
 for(let x=0;x<512;x+=64){ctx.fillStyle="rgba(210,205,190,.16)";ctx.fillRect(x,0,3,512);}tex.update(false);return tex;
});
const glassMats=["#17252c","#1e3038","#263940"].map((c,i)=>mat("building glass "+i, c,0.25));
const facadeMaterials=facadeTextures.map((texture,index)=>{const material=new StandardMaterial("shared-building-facade-"+index,scene);material.diffuseTexture=texture;material.specularColor=new Color3(0.22,0.24,0.26);material.specularPower=38;return material;});
const treeMat=mat("tree foliage","#344c35");
const lampMat=mat("street lamp","#343a3d");
const lampGlow=mat("street lamp glow","#fff0c4",0.2,"#f4d59a");

const TERRAIN_LENGTH=1200,TERRAIN_COUNT=4;
const terrainTiles=[];
const distantHillMat=mat("distant terrain","#53634f");for(let i=0;i<34;i++){const hill=MeshBuilder.CreateCylinder("distant-hill",{height:24+(i%7)*8,diameterTop:0,diameterBottom:150+(i%5)*35,tessellation:7},scene);hill.position.set((i%2?1:-1)*(190+(i%6)*75),-8,100+(i*173)%1900);hill.material=distantHillMat;hill.isPickable=false;}
for(let i=0;i<TERRAIN_COUNT;i++){
  const tile=MeshBuilder.CreateGround("terrain-tile-"+i,{width:1800,height:TERRAIN_LENGTH},scene);
  tile.position.set(0,-0.2,i*TERRAIN_LENGTH);
  tile.material=grass;tile.receiveShadows=true;
  terrainTiles.push(tile);
}

// A deterministic, continuous road centerline. All streamed segments sample this same curve.
const ROAD_W=15.5, SEGMENT=100, SEGMENT_COUNT=14, ROWS=40, COLS=8;
const curveX=z=>Math.sin(z*0.00135)*95+Math.sin(z*0.0037+1.2)*38+Math.sin(z*0.0004)*70;
const curveSlope=z=>(curveX(z+0.5)-curveX(z-0.5));
const curveYaw=z=>Math.atan(curveSlope(z));
const roadSegments=[];
function makeRoadSegment(index,startZ){
  const mesh=new Mesh("road-segment-"+index,scene);
  const positions=[],indices=[],uvs=[];
  for(let r=0;r<=ROWS;r++){
    const localZ=SEGMENT*r/ROWS;
    for(let c=0;c<=COLS;c++){
      const side=-ROAD_W/2+ROAD_W*c/COLS;
      positions.push(0,0.02,localZ);
      uvs.push(c/COLS,r/ROWS);
    }
  }
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const a=r*(COLS+1)+c,b=a+COLS+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  const normals=[];
  VertexData.ComputeNormals(positions,indices,normals);
  mesh.setVerticesData(VertexBuffer.PositionKind,positions,true);
  mesh.setVerticesData(VertexBuffer.NormalKind,normals,true);
  mesh.setVerticesData(VertexBuffer.UVKind,uvs,true);
  mesh.setIndices(indices);
  mesh.material=asphalt;
  mesh.isPickable=false;
  mesh.receiveShadows=true;
  const markings=new TransformNode("road-markings-"+index,scene);
  const edgeL=MeshBuilder.CreateBox("edge-left",{width:0.16,height:0.035,depth:SEGMENT},scene);
  const edgeR=edgeL.clone("edge-right");
  edgeL.parent=markings;edgeR.parent=markings;
  edgeL.position.x=-ROAD_W/2+0.38;edgeR.position.x=ROAD_W/2-0.38;
  edgeL.position.y=edgeR.position.y=0.055;
  edgeL.material=edgeR.material=lane;
  const dashes=[];
  for(let z=6;z<SEGMENT;z+=13){
    const dash=MeshBuilder.CreateBox("center-dash",{width:0.13,height:0.025,depth:5.2},scene);
    dash.parent=markings;dash.position.set(0,0.058,z);dash.material=lane;dashes.push(dash);
  }
  const s={mesh,markings,startZ};
  updateRoadSegment(s,startZ);
  return s;
}
function updateRoadSegment(s,startZ){
  s.startZ=startZ;
  const mid=startZ+SEGMENT/2, baseX=curveX(mid);
  const p=s.mesh.getVerticesData(VertexBuffer.PositionKind);
  let k=0;
  for(let r=0;r<=ROWS;r++){
    const z=startZ+SEGMENT*r/ROWS, localZ=SEGMENT*r/ROWS, center=curveX(z)-baseX;
    for(let c=0;c<=COLS;c++){
      const side=-ROAD_W/2+ROAD_W*c/COLS;
      p[k++]=center+side;p[k++]=0.02;p[k++]=localZ;
    }
  }
  const n=[];
  VertexData.ComputeNormals(p,s.mesh.getIndices(),n);
  s.mesh.updateVerticesData(VertexBuffer.PositionKind,p);
  s.mesh.updateVerticesData(VertexBuffer.NormalKind,n);
  s.mesh.refreshBoundingInfo();
  s.mesh.position.set(baseX,0,startZ);
  s.markings.position.set(baseX,0,startZ);
  s.markings.rotation.y=curveYaw(mid);
}
for(let i=0;i<SEGMENT_COUNT;i++)roadSegments.push(makeRoadSegment(i,i*SEGMENT));

// Optional side roads: each fork peels away from the main road and merges back.
const BRANCH_LENGTH=330,BRANCH_INTERVAL=1450,BRANCH_WIDTH=8.6,BRANCH_ROWS=56;
function branchOffsetAt(branch,z){
  const t=Math.max(0,Math.min(1,(z-branch.startZ)/BRANCH_LENGTH));
  return branch.side*24*Math.sin(Math.PI*t);
}
function updateBranchMesh(branch,startZ,side){
  branch.startZ=startZ;branch.side=side;
  const positions=branch.mesh.getVerticesData(VertexBuffer.PositionKind);
  let k=0;
  for(let r=0;r<=BRANCH_ROWS;r++){
    const t=r/BRANCH_ROWS,z=startZ+BRANCH_LENGTH*t;
    const offset=side*24*Math.sin(Math.PI*t);
    const slope=curveSlope(z)+side*24*Math.PI/BRANCH_LENGTH*Math.cos(Math.PI*t);
    const yaw=Math.atan(slope),rightX=Math.cos(yaw),rightZ=-Math.sin(yaw);
    for(const across of [-BRANCH_WIDTH/2,BRANCH_WIDTH/2]){
      positions[k++]=curveX(z)+offset+rightX*across;
      positions[k++]=0.028;
      positions[k++]=z+rightZ*across;
    }
  }
  const normals=[];
  VertexData.ComputeNormals(positions,branch.mesh.getIndices(),normals);
  branch.mesh.updateVerticesData(VertexBuffer.PositionKind,positions);
  branch.mesh.updateVerticesData(VertexBuffer.NormalKind,normals);
  branch.mesh.refreshBoundingInfo();
  const edgePoints=[[],[]];
  for(let r=0;r<=BRANCH_ROWS;r++){
    const t=r/BRANCH_ROWS,z=startZ+BRANCH_LENGTH*t;
    const offset=side*24*Math.sin(Math.PI*t);
    const slope=curveSlope(z)+side*24*Math.PI/BRANCH_LENGTH*Math.cos(Math.PI*t);
    const yaw=Math.atan(slope),rx=Math.cos(yaw),rz=-Math.sin(yaw),center=curveX(z)+offset;
    edgePoints[0].push(new Vector3(center-rx*BRANCH_WIDTH/2,0.075,z+rz*BRANCH_WIDTH/2));
    edgePoints[1].push(new Vector3(center+rx*BRANCH_WIDTH/2,0.075,z-rz*BRANCH_WIDTH/2));
  }
  MeshBuilder.CreateLines(null,{points:edgePoints[0],instance:branch.edgeLeft});
  MeshBuilder.CreateLines(null,{points:edgePoints[1],instance:branch.edgeRight});
  for(const item of branch.dashes){
    const z=startZ+item.z,t=item.z/BRANCH_LENGTH,offset=side*24*Math.sin(Math.PI*t);
    const yaw=Math.atan(curveSlope(z)+side*24*Math.PI/BRANCH_LENGTH*Math.cos(Math.PI*t));
    const dx=Math.sin(yaw)*2.5,dz=Math.cos(yaw)*2.5,x=curveX(z)+offset;
    MeshBuilder.CreateLines(null,{points:[new Vector3(x-dx,0.078,z-dz),new Vector3(x+dx,0.078,z+dz)],instance:item.mesh});
  }
}
const branchSegments=[];
function makeBranch(index,startZ,side){
  const mesh=new Mesh("optional-road-"+index,scene);
  const positions=new Array((BRANCH_ROWS+1)*2*3).fill(0),indices=[],uvs=[];
  for(let r=0;r<=BRANCH_ROWS;r++){
    uvs.push(0,r/BRANCH_ROWS,1,r/BRANCH_ROWS);
    if(r<BRANCH_ROWS){
      const a=r*2,b=a+2;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const normals=[];
  VertexData.ComputeNormals(positions,indices,normals);
  mesh.setVerticesData(VertexBuffer.PositionKind,positions,true);
  mesh.setVerticesData(VertexBuffer.NormalKind,normals,true);
  mesh.setVerticesData(VertexBuffer.UVKind,uvs,true);
  mesh.setIndices(indices);
  mesh.material=asphalt;mesh.receiveShadows=true;mesh.isPickable=false;
  const edgeLeft=MeshBuilder.CreateLines("branch-edge-left-"+index,{points:[Vector3.Zero(),Vector3.Zero()],updatable:true},scene);
  const edgeRight=MeshBuilder.CreateLines("branch-edge-right-"+index,{points:[Vector3.Zero(),Vector3.Zero()],updatable:true},scene);
  edgeLeft.color=edgeRight.color=new Color3(0.88,0.87,0.82);
  const dashes=[];
  for(let z=18;z<BRANCH_LENGTH-8;z+=18){
    const dash=MeshBuilder.CreateLines("branch-center-dash-"+index,{points:[Vector3.Zero(),Vector3.Zero()] ,updatable:true},scene);
    dash.color=new Color3(0.92,0.9,0.82);dashes.push({mesh:dash,z});
  }
  const branch={mesh,startZ,side,edgeLeft,edgeRight,dashes};
  updateBranchMesh(branch,startZ,side);
  return branch;
}
for(let i=0;i<4;i++)branchSegments.push(makeBranch(i,520+i*BRANCH_INTERVAL,i%2===0?1:-1));

// District props are pooled and moved forward as the road streams.
const world=new TransformNode("world-props",scene);
const props=[];
function addBuilding(xSide,z,seed){
  const root=new TransformNode("building-block",scene);root.parent=world;
  const w=14+(seed%4)*3.5,d=18+(seed%3)*5,h=22+(seed*13%11)*6;
  const body=MeshBuilder.CreateBox("building",{width:w,height:h,depth:d},scene);
  body.parent=root;body.position.y=h/2;body.material=facadeMaterials[seed%facadeMaterials.length];
  if(!smokeMode)shadowGenerator.addShadowCaster(body);
  const roof=MeshBuilder.CreateBox("roof-cap",{width:w*0.75,height:0.6,depth:d*0.75},scene);
  roof.parent=root;roof.position.y=h+0.3;roof.material=concrete;
  if(!smokeMode)shadowGenerator.addShadowCaster(roof);
  for(let row=0;row<Math.min(4,Math.floor(h/7));row++){
    const strip=MeshBuilder.CreateBox("window-band",{width:w*0.78,height:0.65,depth:0.04},scene);
    strip.parent=root;strip.position.set(0,4+row*6,d/2+0.025);strip.material=glassMats[(seed+row)%glassMats.length];
  }
  root.position.set(curveX(z)+xSide*(ROAD_W/2+32+(seed%4)*8),0,z);
  root.rotation.y=curveYaw(z);
  props.push({root,side:xSide,seed,kind:"building",collisionWidth:w,collisionDepth:d});
}
function addTree(side,z,seed){
 const root=new TransformNode("roadside-tree-impostor",scene);root.parent=world;
 root.position.set(curveX(z)+side*(ROAD_W/2+11+(seed%5)*4),0,z);
 root.rotation.y=(seed%8)*Math.PI/4;
 props.push({root,side,seed,kind:"tree"});
}
function addStreetLamp(side,z){
  const root=new TransformNode("streetlamp",scene);root.parent=world;
  const pole=MeshBuilder.CreateCylinder("lamp-pole",{height:7,diameter:0.12,tessellation:8},scene);
  pole.parent=root;pole.position.y=3.5;pole.material=lampMat;
  if(!smokeMode)shadowGenerator.addShadowCaster(pole);
  const arm=MeshBuilder.CreateBox("lamp-arm",{width:2.4,height:0.1,depth:0.12},scene);
  arm.parent=root;arm.position.set(-side*1.1,6.8,0);arm.material=lampMat;
  if(!smokeMode)shadowGenerator.addShadowCaster(arm);
  const bulb=MeshBuilder.CreateSphere("lamp-bulb",{diameter:0.35,segments:8},scene);
  bulb.parent=root;bulb.position.set(-side*2.15,6.7,0);bulb.material=lampGlow;
  const hasLampLights=props.filter(p=>p.kind==="lamp"&&p.light).length;
  const light=!smokeMode&&hasLampLights<4?new PointLight("streetlamp-light",new Vector3(-side*2.15,6.55,0),scene):null;
  if(light){light.parent=root;light.diffuse=new Color3(1,0.78,0.48);light.specular=new Color3(1,0.82,0.58);light.range=34;light.intensity=0;}
  root.position.set(curveX(z)+side*(ROAD_W/2+5),0,z);root.rotation.y=curveYaw(z);
  props.push({root,side,kind:"lamp",light});
}
const DISTRICT_LENGTH=9000;
function districtAt(z){return ((z%DISTRICT_LENGTH)+DISTRICT_LENGTH)%DISTRICT_LENGTH;}
function isUrbanDistrict(z){const d=districtAt(z);return d<3000||d>=7800;}
function isGreenDistrict(z){const d=districtAt(z);return d>=3000&&d<7800;}
let seed=1;
for(let z=30;z<SEGMENT*SEGMENT_COUNT;z+=40){
  for(const side of [-1,1]){
    addBuilding(side,z,seed++);
    props[props.length-1].root.setEnabled(true);
    addTree(side,z+17,seed++);
    props[props.length-1].root.setEnabled(isGreenDistrict(z+17)||(isUrbanDistrict(z+17)&&districtAt(z+17)%80<40));
    if(z<1400&&Math.round(z)%112<28)addStreetLamp(side,z+4);
  }

}

// Replace nearby blockout props with genuine textured CC0 GLB assets.
// Keep only a rolling near-field pool instantiated to protect frame time and memory.
let buildingTemplates=[],treeMaterials=[];
function applyTreeSprite(prop){
  if(prop.spriteApplied||!treeMaterials.length)return;
  const height=13+(prop.seed%4)*1.5,width=height*0.68;
  const material=treeMaterials[Math.abs(prop.seed)%treeMaterials.length];
  const front=MeshBuilder.CreatePlane("tree-alpha-front-"+prop.seed,{width,height,sideOrientation:Mesh.DOUBLESIDE},scene);
  front.parent=prop.root;front.position.y=height/2;front.material=material;front.isPickable=false;
  const cross=MeshBuilder.CreatePlane("tree-alpha-cross-"+prop.seed,{width,height,sideOrientation:Mesh.DOUBLESIDE},scene);
  cross.parent=prop.root;cross.position.y=height/2;cross.rotation.y=Math.PI/2;cross.material=material;cross.isPickable=false;
  prop.spriteMeshes=[front,cross];prop.spriteApplied=true;
}
function applyEnvironmentAsset(prop){
  if(prop.kind!=="building"||prop.assetApplied||Math.abs(prop.root.position.z-car.position.z)>360)return;
  const pool=buildingTemplates;
  if(!pool.length)return;
  const template=pool[Math.abs(prop.seed||0)%pool.length];
  const targetHeight=prop.kind==="building"?34+(prop.seed%3)*7:13+(prop.seed%4)*1.5;
  const scale=targetHeight/template.height;
  prop.placeholderMeshes=prop.root.getChildMeshes().filter(mesh=>!mesh.parent||mesh.parent===prop.root);
  for(const mesh of prop.root.getChildMeshes())mesh.isVisible=false;
  const copy=template.group.clone("world-"+template.file+"-"+prop.seed,prop.root,false);
  if(!copy){for(const mesh of prop.placeholderMeshes)mesh.isVisible=true;return;}
  copy.setEnabled(true);copy.scaling.setAll(scale);copy.position.y=-template.minY*scale;if(prop.kind==="tree")copy.rotation.y=(prop.seed%8)*Math.PI/4;
  for(const mesh of copy.getChildMeshes()){mesh.isPickable=false;mesh.receiveShadows=true;}
  prop.assetClone=copy;prop.assetApplied=true;
}
async function loadTreeSprites(){
  const files=Array.from({length:12},(_,i)=>"tree-sprite-"+i+".png");
  const textures=await Promise.all(files.map(file=>new Promise((resolve,reject)=>{
    let texture;
    texture=new Texture(import.meta.env.BASE_URL+"assets/environment/trees/"+file,scene,false,false,Texture.TRILINEAR_SAMPLINGMODE,()=>resolve(texture),(message)=>reject(new Error("Tree sprite "+file+": "+message)));
  })));
  treeMaterials=textures.map((texture,index)=>{
    texture.hasAlpha=true;texture.wrapU=Texture.CLAMP_ADDRESSMODE;texture.wrapV=Texture.CLAMP_ADDRESSMODE;
    const material=new StandardMaterial("tree-alpha-material-"+index,scene);
    material.diffuseTexture=texture;material.useAlphaFromDiffuseTexture=true;
    material.transparencyMode=StandardMaterial.MATERIAL_ALPHATEST;material.alphaCutOff=0.42;
    material.backFaceCulling=false;material.disableLighting=true;
    material.emissiveColor=new Color3(1,1,1);material.specularColor=Color3.Black();
    return material;
  });
  for(const prop of props)if(prop.kind==="tree")applyTreeSprite(prop);
}
async function loadEnvironmentTemplates(){
  const files=["realistic-city-building.glb","glass-office-building.glb","modern-office-building.glb","art-deco-apartment-building.glb","small-apartment-building.glb"];
  const templates=await Promise.all(files.map(async file=>{
    const result=await SceneLoader.ImportMeshAsync("",import.meta.env.BASE_URL+"assets/environment/",file,scene);
    const group=new TransformNode("asset-template-"+file,scene);
    for(const mesh of result.meshes)if(!mesh.parent)mesh.parent=group;
    group.computeWorldMatrix(true);
    const bounds=group.getHierarchyBoundingVectors(true);
    const height=Math.max(0.01,bounds.max.y-bounds.min.y);
    group.setEnabled(false);
    return {file,group,height,minY:bounds.min.y,width:bounds.max.x-bounds.min.x,depth:bounds.max.z-bounds.min.z};
  }));
  buildingTemplates=templates;
  await loadTreeSprites();
  for(const prop of props){if(prop.kind==="building")applyEnvironmentAsset(prop);else if(prop.kind==="tree")applyTreeSprite(prop);}
  console.info("Real city buildings and 2D alpha tree sprites loaded:",templates.length,treeMaterials.length);
}
loadEnvironmentTemplates().catch(error=>console.warn("Environment asset fallback:",error));

// Player controller root: physics uses lateral offset from the curved road centerline.
const car=new TransformNode("player-car",scene);
const headlightLeft=smokeMode?null:new SpotLight("headlight-left",new Vector3(-0.62,0.82,1.7),new Vector3(-0.04,-0.12,1),1.08,18,scene);
const headlightRight=smokeMode?null:new SpotLight("headlight-right",new Vector3(0.62,0.82,1.7),new Vector3(0.04,-0.12,1),1.08,18,scene);
for(const light of [headlightLeft,headlightRight].filter(Boolean)){light.parent=car;light.diffuse=new Color3(0.78,0.86,1);light.specular=new Color3(0.8,0.88,1);light.intensity=0;light.range=105;}

const fallback=new TransformNode("temporary-visual-fallback",scene);fallback.parent=car;
const fallbackBody=MeshBuilder.CreateBox("fallback-body",{width:2,height:0.62,depth:4.2},scene);
fallbackBody.parent=fallback;fallbackBody.position.y=0.68;fallbackBody.material=mat("fallback paint","#285c9a",0.25);
if(!smokeMode)shadowGenerator.addShadowCaster(fallbackBody);
const fallbackCabin=MeshBuilder.CreateBox("fallback-cabin",{width:1.55,height:0.68,depth:2.1},scene);
fallbackCabin.parent=fallback;fallbackCabin.position.set(0,1.22,-0.22);fallbackCabin.material=mat("fallback glass","#172b38",0.2);
if(!smokeMode)shadowGenerator.addShadowCaster(fallbackCabin);
const fallbackWheels=[];
for(const x of [-1.03,1.03])for(const z of [-1.35,1.35]){
  const wheel=MeshBuilder.CreateCylinder("fallback-wheel",{diameter:0.68,height:0.27,tessellation:20},scene);
  wheel.parent=fallback;wheel.rotation.z=Math.PI/2;wheel.position.set(x,0.36,z);wheel.material=mat("fallback rubber","#101214");
  fallbackWheels.push(wheel);if(!smokeMode)shadowGenerator.addShadowCaster(wheel);
}
car.position.set(curveX(8),0,8);
let playerModel=null;
let playerWheels=[];
let frontWheels=[];
let steeringWheel=null;
const traffic=[];
async function loadPlayerCar(){
  try{
    const base=import.meta.env.BASE_URL+"assets/cars/";
    const imported=await SceneLoader.ImportMeshAsync("",base,"mid-engine-supercar.glb",scene);
    playerModel=new TransformNode("player-car-model",scene);playerModel.parent=car;
    for(const node of [...imported.transformNodes,...imported.meshes]){
      if(!node.parent)node.parent=playerModel;
    }
    playerModel.scaling.setAll(1.0);
    playerModel.computeWorldMatrix(true);
    const bounds=playerModel.getHierarchyBoundingVectors(true);
    playerModel.position.y-=bounds.min.y;
    const nodes=[...imported.transformNodes,...imported.meshes];
    const findNode=name=>nodes.find(n=>n.name===name);
    for(const mesh of imported.meshes)if(mesh.getTotalVertices()>0)if(!smokeMode)shadowGenerator.addShadowCaster(mesh);
    playerWheels=["Wheel_FL","Wheel_FR","Wheel_RL","Wheel_RR"].map(findNode).filter(Boolean);
    frontWheels=["Wheel_FL","Wheel_FR"].map(findNode).filter(Boolean);
    steeringWheel=findNode("Steering_Wheel");
    if(playerWheels.length!==4)throw new Error("The downloaded car does not expose all four wheel nodes.");
    fallback.setEnabled(false);
    const trafficSpecs=[
      {file:"flagship-luxury-saloon.glb",offset:-3.7,speed:22,z:190},
      {file:"electric-luxury-fastback.glb",offset:3.7,speed:26,z:310}
    ];
    for(const spec of trafficSpecs){
      try{
        const trafficImport=await SceneLoader.ImportMeshAsync("",base,spec.file,scene);
        const root=new TransformNode("traffic-"+spec.file,scene);
        const parts=[...trafficImport.transformNodes,...trafficImport.meshes];
        for(const mesh of trafficImport.meshes)if(mesh.getTotalVertices()>0)if(!smokeMode)shadowGenerator.addShadowCaster(mesh);
        for(const node of parts)if(!node.parent)node.parent=root;
        const wheels=parts.filter(n=>/^Wheel_(FL|FR|RL|RR)$/.test(n.name));
        root.position.set(curveX(car.position.z+spec.z)+spec.offset,0,car.position.z+spec.z);
        root.rotation.y=curveYaw(root.position.z);
        traffic.push({root,offset:spec.offset,targetOffset:spec.offset,laneTimer:5+Math.random()*8,speed:spec.speed,wheels});
        console.info("Traffic model loaded:",spec.file);
      }catch(error){console.warn("Traffic model skipped:",spec.file,error);}
    }
    // A separate V12 rival is deliberately distinct from ordinary traffic.
    try{
      const rivalImport=await SceneLoader.ImportMeshAsync("",base,"v12-grand-tourer.glb",scene);
      const root=new TransformNode("rival-v12-grand-tourer",scene);
      const parts=[...rivalImport.transformNodes,...rivalImport.meshes];
      for(const mesh of rivalImport.meshes)if(mesh.getTotalVertices()>0)if(!smokeMode)shadowGenerator.addShadowCaster(mesh);
      for(const node of parts)if(!node.parent)node.parent=root;
      const wheels=parts.filter(n=>/^Wheel_(FL|FR|RL|RR)$/.test(n.name));
      const z=car.position.z+58,offset=3.7;
      root.position.set(curveX(z)+offset,0,z);root.rotation.y=curveYaw(z);
      traffic.push({root,offset,targetOffset:offset,laneTimer:5,speed:34,wheels,isRival:true});
      console.info("Dedicated V12 rival loaded.");
    }catch(error){console.warn("V12 rival model skipped:",error);}
    console.info("Detailed game-ready supercar and traffic fleet loaded.");
  }catch(e){console.warn("GLB load failed; temporary primitive fallback remains.",e);}
}
loadPlayerCar();

// Deterministic chase camera: no spring camera, no keyboard camera inputs, no zoom drift.
const camera=new UniversalCamera("follow-camera",new Vector3(0,5,-13),scene);
camera.minZ=0.08;camera.fov=0.82;camera.inertia=0;
camera.setTarget(car.position.add(new Vector3(0,1.1,8)));
scene.activeCamera=camera;

const keys=new Set();
if(smokeMode)Object.defineProperty(window,"__racerDebug",{value:{get speed(){return speed},get keys(){return Array.from(keys)},get frames(){return frameCount},get paused(){return paused}}});
let speed=0,lateralSpeed=0,steer=0,cameraMode=0,elapsed=0,paused=false,routeBranch=null,cameraDistance=13,cameraHeight=4.4,frameCount=0;
let audioContext=null,audioMaster=null,engineSamples=null,engineSampleGains=[],audioLoadPromise=null;
let currentGear=1;
function startAudio(){
  if(!audioContext){
    try{
      audioContext=new (window.AudioContext||window.webkitAudioContext)();
      audioMaster=audioContext.createGain();
      audioMaster.gain.value=0.92;
      audioMaster.connect(audioContext.destination);
      audioLoadPromise=loadEngineSamples();
    }catch(e){console.warn("Audio is unavailable in this browser.",e);}
  }
  if(audioContext?.state==="suspended")audioContext.resume();
}
async function loadEngineSamples(){
  const files=["loop_0.wav","loop_1_0.wav","loop_2_0.wav","loop_3_0.wav","loop_4_0.wav","loop_5_0.wav"];
  try{
    const buffers=await Promise.all(files.map(async file=>{
      const response=await fetch(import.meta.env.BASE_URL+"assets/audio/engine/"+file);
      if(!response.ok)throw new Error("Engine sample "+file+" returned HTTP "+response.status);
      return audioContext.decodeAudioData(await response.arrayBuffer());
    }));
    engineSamples=buffers.map((buffer,index)=>{
      const source=audioContext.createBufferSource();
      source.buffer=buffer;source.loop=true;source.playbackRate.value=0.96;
      const gain=audioContext.createGain();gain.gain.value=index===0?0.5:0;
      source.connect(gain);gain.connect(audioMaster);source.start();
      engineSampleGains.push(gain);
      return source;
    });
    console.info("Six CC0 sample-based engine RPM layers loaded.");
  }catch(e){console.warn("Engine samples could not be loaded.",e);}
}
window.addEventListener("pointerdown",startAudio,{once:true});
window.addEventListener("keydown",startAudio,{once:true});
const speedEl=document.querySelector("#speed");
const raceInfo=document.createElement("div");
raceInfo.className="race-info";
raceInfo.style.cssText="position:fixed;left:30px;top:58px;color:#f3e5d2;font-size:10px;font-weight:800;letter-spacing:2px;text-shadow:0 2px 8px #000;pointer-events:none;";
raceInfo.textContent="RIVAL · ЗАГРУЗКА";
document.querySelector("#hud").appendChild(raceInfo);
const pauseButton=document.querySelector("#pause");
const cameraButton=document.querySelector("#camera");
const creditsButton=document.querySelector("#credits");
const creditsPanel=document.querySelector("#credits-panel");
creditsButton.addEventListener("click",()=>{creditsPanel.hidden=false;});
document.querySelector("#close-credits").addEventListener("click",()=>{creditsPanel.hidden=true;});
creditsPanel.addEventListener("click",e=>{if(e.target===creditsPanel)creditsPanel.hidden=true;});
function smooth(a,b,t){return a+(b-a)*Math.min(1,t);}
function setPaused(value){paused=value;pauseButton.textContent=paused?"ПРОДОЛЖИТЬ":"ПАУЗА";}
pauseButton.addEventListener("click",()=>setPaused(!paused));
cameraButton.addEventListener("click",()=>{
  cameraMode=(cameraMode+1)%3;
  cameraDistance=[13,7,19][cameraMode];cameraHeight=[4.4,2.4,7][cameraMode];
});
window.addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)){
    keys.add(k);
    e.preventDefault();
  }
  if(k==="c"&&!e.repeat){cameraButton.click();}
  if(e.key==="Escape"&&!e.repeat)setPaused(!paused);
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>keys.clear());
function bindHold(id,key){
  const el=document.getElementById(id);
  const down=e=>{e.preventDefault();keys.add(key);};
  const up=e=>{e.preventDefault();keys.delete(key);};
  el.addEventListener("pointerdown",down);
  ["pointerup","pointercancel","pointerleave"].forEach(n=>el.addEventListener(n,up));
}
bindHold("touch-left","arrowleft");bindHold("touch-right","arrowright");
bindHold("touch-gas","arrowup");bindHold("touch-brake","arrowdown");

function updateStreaming(){
  const z=car.position.z;
  for(const tile of terrainTiles){
    if(tile.position.z+TERRAIN_LENGTH/2<z-100)tile.position.z+=TERRAIN_LENGTH*TERRAIN_COUNT;
  }
  for(const s of roadSegments)if(s.startZ+SEGMENT<z-SEGMENT)updateRoadSegment(s,s.startZ+SEGMENT*SEGMENT_COUNT);
  for(const branch of branchSegments){
    if(branch.startZ+BRANCH_LENGTH<z-80){
      updateBranchMesh(branch,branch.startZ+BRANCH_INTERVAL*branchSegments.length,branch.side);
    }
  }
  for(const p of props){
    if(p.root.position.z<z-95){
      const nextZ=p.root.position.z+SEGMENT*SEGMENT_COUNT;
      p.root.position.z=nextZ;
      p.root.position.x=curveX(nextZ)+p.side*(ROAD_W/2+(p.kind==="building"?13+(p.seed%3)*7:p.kind==="lamp"?5:8+(p.seed%5)*3));
      p.root.rotation.y=curveYaw(nextZ);
      const district=districtAt(nextZ);
      p.root.setEnabled(p.kind==="building"?isUrbanDistrict(nextZ):p.kind==="lamp"?(district<2600||district>=7800):p.kind==="tree"?(isGreenDistrict(nextZ)||(isUrbanDistrict(nextZ)&&district%80<40)):false);
      if(p.assetClone){p.assetClone.dispose(false,false);p.assetClone=null;p.assetApplied=false;for(const mesh of p.placeholderMeshes||[])mesh.isVisible=true;}
    }
    if(p.kind==="building")applyEnvironmentAsset(p);else if(p.kind==="tree")applyTreeSprite(p);
  }
}
function updateLighting(dt){
  elapsed+=dt;
  const phase=((elapsed/720)+0.5)%1;
  const sunHeight=Math.sin(phase*Math.PI*2-Math.PI/2);
  const daylight=Math.max(0,Math.min(1,(sunHeight+0.12)/0.55));
  sun.direction=new Vector3(-0.45,-Math.max(0.08,sunHeight),0.28);
  sun.intensity=0.08+daylight*1.35;
  hemi.intensity=0.12+daylight*0.58;
  const headlightPower=Math.max(0,(0.48-daylight)*3.2);if(headlightLeft)headlightLeft.intensity=headlightPower;if(headlightRight)headlightRight.intensity=headlightPower;
  const night=1-daylight;for(const p of props)if(p.kind==="lamp"&&p.light)p.light.intensity=night*1.9;

  const sky=Color3.Lerp(new Color3(0.018,0.026,0.052),new Color3(0.48,0.65,0.78),daylight);
  scene.fogColor=sky;
  scene.clearColor=new Color4(sky.r,sky.g,sky.b,1);
  scene.fogDensity=0.00135+daylight*0.00025;
}
scene.onBeforeRenderObservable.add(()=>{
  frameCount++;
  if(paused)return;
  const dt=Math.min(engine.getDeltaTime()/1000,0.033);
  const throttle=keys.has("w")||keys.has("arrowup");
  const brake=keys.has(" ")||keys.has("s")||keys.has("arrowdown");
  const left=keys.has("a")||keys.has("arrowleft");
  const right=keys.has("d")||keys.has("arrowright");
  const steerInput=(right?1:0)-(left?1:0);
  steer=smooth(steer,steerInput,dt*9.5);
  const oldSpeed=speed;
  const accel=throttle?29:0;
  const braking=brake?38:0;
  speed+= (accel-braking-(0.10*speed+0.0032*speed*speed))*dt;
  speed=Math.max(0,Math.min(92,speed));
  const longitudinalAccel=(speed-oldSpeed)/Math.max(dt,0.001);
  const suspensionPitch=Math.max(-0.025,Math.min(0.035,-longitudinalAccel*0.0011));
  car.rotation.x=smooth(car.rotation.x,suspensionPitch,dt*5);
  const grip=Math.max(0.72,1-speed/180);
  const desiredLateral=steer*speed*0.48*grip;
  lateralSpeed=smooth(lateralSpeed,desiredLateral,dt*10.5);
  const currentZ=car.position.z;
  let roadOffset=car.position.x-curveX(currentZ)-(routeBranch?branchOffsetAt(routeBranch,currentZ):0);
  roadOffset+=lateralSpeed*dt;
  if(!routeBranch&&Math.abs(steer)>0.45){
    const chosen=branchSegments.find(b=>currentZ>=b.startZ-3&&currentZ<=b.startZ+32&&Math.sign(steer)===b.side);
    if(chosen){routeBranch=chosen;roadOffset=0;lateralSpeed=0;}
  }
  let edge=ROAD_W/2-1.15;
  let routeAngle=curveYaw(currentZ);
  let routeCenterOffset=0;
  if(routeBranch){
    const t=Math.max(0,Math.min(1,(currentZ-routeBranch.startZ)/BRANCH_LENGTH));
    routeCenterOffset=branchOffsetAt(routeBranch,currentZ);
    const branchSlope=curveSlope(currentZ)+routeBranch.side*24*Math.PI/BRANCH_LENGTH*Math.cos(Math.PI*t);
    routeAngle=Math.atan(branchSlope);
    edge=BRANCH_WIDTH/2-1.05;
  }
  if(Math.abs(roadOffset)>edge){
    roadOffset=Math.sign(roadOffset)*edge;
    lateralSpeed*=-0.22;
    speed=Math.max(0,speed-10*dt);
  }
  car.position.z+=speed*dt;
  if(routeBranch&&car.position.z>=routeBranch.startZ+BRANCH_LENGTH){routeBranch=null;roadOffset=0;}
  const nextCenterOffset=routeBranch?branchOffsetAt(routeBranch,car.position.z):0;
  car.position.x=curveX(car.position.z)+nextCenterOffset+roadOffset;
  // Solid roadside building collision: stop the car rather than allowing it through a facade.
  for(const obstacle of props){
    if(obstacle.kind!=="building"||!obstacle.root.isEnabled())continue;
    const dx=car.position.x-obstacle.root.position.x,dz=car.position.z-obstacle.root.position.z;
    if(Math.abs(dz)<obstacle.collisionDepth*0.5+2.1&&Math.abs(dx)<obstacle.collisionWidth*0.5+1.25){
      const push=Math.sign(dx||-obstacle.side);
      car.position.x=obstacle.root.position.x+push*(obstacle.collisionWidth*0.5+1.35);
      speed=Math.min(speed,Math.max(0,18-Math.abs(dz)*1.5));
      lateralSpeed=push*Math.max(0,Math.abs(lateralSpeed)*0.35);
    }
  }
  const slipYaw=Math.atan2(lateralSpeed,Math.max(8,speed))*0.72;
  car.rotation.y=routeAngle+slipYaw;
  // Sports-car body roll is subtle; lateral load is not a motorcycle lean.
  const lateralG=(lateralSpeed-(car._previousLateralSpeed||0))/Math.max(dt,0.001);
  car._previousLateralSpeed=lateralSpeed;
  const bodyRoll=Math.max(-0.024,Math.min(0.024,-lateralG*0.0010));
  car.rotation.z=smooth(car.rotation.z,bodyRoll,dt*5);
  fallbackWheels.forEach(w=>w.rotation.x+=speed*dt*0.8);
  playerWheels.forEach(w=>w.rotation.x+=speed*dt/0.39);
  frontWheels.forEach(w=>w.rotation.y=steer*0.34);
  if(steeringWheel)steeringWheel.rotation.z=steer*0.48;
  if(playerModel)playerModel.rotation.y=0;
  let rivalGap=null;
  for(const t of traffic){
    if(t.isRival){
      rivalGap=t.root.position.z-car.position.z;
      const rivalPace=Math.max(32,Math.min(72,speed*0.94+10));
      t.speed=smooth(t.speed,rivalPace,dt*0.18);
      if(rivalGap>0&&rivalGap<95){
        const evasiveLane=roadOffset>0?-3.7:3.7;
        if(t.targetOffset!==evasiveLane){t.targetOffset=evasiveLane;t.laneTimer=2.2;}
      }
    }
    t.root.position.z+=t.speed*dt;
    if(!t.isRival&&t.root.position.z<car.position.z-35){
      t.root.position.z=car.position.z+190+Math.random()*180;
      t.offset=Math.random()<0.5?-3.7:3.7;
      t.targetOffset=t.offset;t.laneTimer=7+Math.random()*10;
      t.speed=18+Math.random()*12;
    }
    t.laneTimer-=dt;
    if(t.laneTimer<=0){
      const candidate=t.targetOffset<0?3.7:-3.7;
      const blocked=traffic.some(other=>other!==t&&Math.abs(other.root.position.z-t.root.position.z)<28&&Math.abs(other.offset-candidate)<2.4);
      if(!blocked)t.targetOffset=candidate;
      t.laneTimer=9+Math.random()*12;
    }
    const previousOffset=t.offset;
    t.offset=smooth(t.offset,t.targetOffset,dt*0.3);
    const laneVelocity=(t.offset-previousOffset)/Math.max(dt,0.001);
    t.root.position.x=curveX(t.root.position.z)+t.offset;
    t.root.rotation.y=curveYaw(t.root.position.z)+Math.atan2(laneVelocity,Math.max(5,t.speed))*0.35;
    t.wheels.forEach(w=>w.rotation.x+=t.speed*dt/0.39);
    const dz=t.root.position.z-car.position.z;
    const dx=t.root.position.x-car.position.x;
    if(Math.abs(dz)<4.4&&Math.abs(dx)<2.05){
      speed=Math.max(0,speed-42*dt);
      lateralSpeed+=Math.sign(car.position.x-t.root.position.x)*11*dt;
      t.root.position.z+=Math.sign(t.root.position.z-car.position.z)*2.5*dt;
    }
  }
  const forward=new Vector3(Math.sin(car.rotation.y),0,Math.cos(car.rotation.y));
  const desiredCamera=car.position.subtract(forward.scale(cameraDistance)).add(new Vector3(0,cameraHeight,0));
  const lookTarget=car.position.add(forward.scale(8)).add(new Vector3(0,1.15,0));
  const cameraBlend=1-Math.exp(-dt*7.5);
  camera.position=Vector3.Lerp(camera.position,desiredCamera,cameraBlend);
  camera.setTarget(Vector3.Lerp(camera.getTarget(),lookTarget,cameraBlend));
  updateStreaming();
  updateLighting(dt);
  speedEl.textContent=String(Math.round(speed*3.6)).padStart(3,"0");
  if(rivalGap!==null){
    const distance=Math.round(Math.abs(rivalGap));
    raceInfo.textContent=rivalGap>=0?`СОПЕРНИК ВПЕРЕДИ · ${distance} М`:`СОПЕРНИК ПОЗАДИ · ${distance} М`;
  }
  const rpm=850+speed*58+(throttle?1100:0);
  const gear=Math.max(1,Math.min(7,Math.floor(speed/13)+1));
  const upcomingBranch=branchSegments.find(b=>b.startZ>car.position.z&&b.startZ-car.position.z<125);
  const routeHint=document.querySelector("#route-hint");
  routeHint.textContent=routeBranch?(routeBranch.side>0?"БОКОВОЙ МАРШРУТ":"БОКОВОЙ МАРШРУТ"):upcomingBranch?(upcomingBranch.side>0?"РАЗВИЛКА СПРАВА · D":"РАЗВИЛКА СЛЕВА · A"):"";
  routeHint.classList.toggle("visible",Boolean(routeBranch||upcomingBranch));
  if(gear!==currentGear)currentGear=gear;
  document.querySelector("#gear").textContent=String(currentGear);
  document.querySelector("#rpm-fill").style.width=Math.min(100,(rpm/7200)*100)+"%";
  if(audioContext){
    if(audioContext.state==="suspended")audioContext.resume();
    if(engineSamples?.length===6){
      const speedLoad=Math.min(1,speed/92),throttleLoad=throttle?1:0;
      const rpmProxy=Math.min(1,0.025+speedLoad*0.81+throttleLoad*0.165);
      const layerPosition=rpmProxy*(engineSamples.length-1);
      const lower=Math.floor(layerPosition),upper=Math.min(engineSamples.length-1,lower+1);
      const blend=layerPosition-lower,now=audioContext.currentTime;
      const totalGain=0.48+throttleLoad*0.30+speedLoad*0.10;
      for(let i=0;i<engineSampleGains.length;i++){
        const layerGain=i===lower?(1-blend)*totalGain:i===upper?blend*totalGain:0;
        engineSampleGains[i].gain.setTargetAtTime(layerGain,now,0.075);
      }
      const playbackRate=0.96+throttleLoad*0.075+speedLoad*0.035;
      engineSamples.forEach(source=>source.playbackRate.setTargetAtTime(playbackRate,now,0.09));
    }
  }
});

engine.runRenderLoop(()=>scene.render());
window.addEventListener("resize",()=>engine.resize());
// Avoid an endless overlay if a non-critical shader compilation stalls.
let loadingDismissed=false;
const dismissLoading=()=>{if(loadingDismissed)return;loadingDismissed=true;document.querySelector("#loading").classList.add("hidden");};
scene.executeWhenReady(dismissLoading);
window.setTimeout(dismissLoading,9000);
