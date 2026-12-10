import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const lerp = THREE.MathUtils.lerp;

// Each lamination follows the same closed curve. Its rectangular section turns once
// around the curve, so light travels continuously from the outer rim into the fold.
function makeFold(bands, steps) {
  const positions = [], expanded = [], colors = [], indices = [], wirePositions = [];
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
  const silver = new THREE.Color("#dfd9c9");
  const copper = new THREE.Color("#ed7843");
  const graphite = new THREE.Color("#5d5955");
  function point(angle, layer, side, face, open) {
    const twist = angle + .35 * Math.sin(2*angle) - .55;
    const u = layer * (.73 + open * .48) + side * .013;
    const v = face * .195;
    const r = 1.32 + .17 * Math.cos(3*angle + .2) + u*Math.cos(twist) - v*Math.sin(twist);
    return [
      r * Math.cos(angle) * 1.12,
      r * Math.sin(angle) * 1.04 + open * layer * .35,
      .48*Math.sin(2*angle - .4) + u*Math.sin(twist) + v*Math.cos(twist) + open*layer*.57
    ];
  }
  for (let band=0; band<bands; band++) {
    const layer = 2*band/(bands-1)-1;
    const accent = band===0 || band===bands-1 || (band>=bands*.62 && band<bands*.74);
    for(let face=0;face<4;face++) {
      const start = positions.length/3;
      const color = accent ? copper : face===2 ? graphite : silver;
      for(let segment=0;segment<=steps;segment++) {
        const angle = (segment % steps) * 2*Math.PI/steps;
        for(const corner of [corners[face],corners[(face+1)%4]]) {
          positions.push(...point(angle,layer,...corner,0));
          expanded.push(...point(angle,layer,...corner,1));
          colors.push(color.r,color.g,color.b);
        }
        if(segment<steps) {
          const a=start+segment*2;
          indices.push(a,a+2,a+1,a+1,a+2,a+3);
          if(face===0 && band%4===0) {
            wirePositions.push(...point(angle,layer,1,1,0),...point(angle+2*Math.PI/steps,layer,1,1,0));
          }
        }
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.morphAttributes.position=[new THREE.Float32BufferAttribute(expanded,3)];
  const wire=new THREE.BufferGeometry();
  wire.setAttribute("position",new THREE.Float32BufferAttribute(wirePositions,3));
  return {geo,wire};
}

export function mountWorld(canvas, firstVisit) {
  const mobile=matchMedia("(max-width: 600px)").matches;
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:!mobile,powerPreference:"low-power"});
  if(!gl) return null;
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:!mobile});
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(35,1,.1,45);
  const rig=new THREE.Group();
  scene.add(rig);
  const env=new RoomEnvironment();
  const pmrem=new THREE.PMREMGenerator(renderer);
  const reflection=pmrem.fromScene(env,.03);
  scene.environment=reflection.texture;
  env.dispose(); pmrem.dispose();
  const {geo,wire}=makeFold(mobile?28:43,mobile?72:112);
  const material=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.91,roughness:.29,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(geo,material);
  rig.add(mesh);
  const scan={value:firstVisit?0:6};
  // The cage leads the metal along the same radial distance field.
  const origin="vec3(-1.6,-1.35,0.0)";
  function addScan(shader,mask) {
    shader.uniforms.scanRadius=scan;
    shader.vertexShader="varying vec3 foldPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nfoldPoint=position;");
    shader.fragmentShader="varying vec3 foldPoint; uniform float scanRadius;\n"+shader.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\nfloat d=distance(foldPoint,"+origin+"); "+mask);
  }
  if(firstVisit) material.onBeforeCompile=shader=>addScan(shader,"if(d>scanRadius) discard;");
  const wireMat=new THREE.LineBasicMaterial({color:0xffa16f});
  wireMat.onBeforeCompile=shader=>addScan(shader,"if(d>scanRadius+.45 || d<scanRadius-.02) discard;");
  const cage=new THREE.LineSegments(wire,wireMat);
  let cageActive=firstVisit;
  if(cageActive) rig.add(cage);
  const key=new THREE.DirectionalLight(0xffe1bc,3.3);
  const rim=new THREE.DirectionalLight(0xc5ddff,2.3);
  key.position.set(-3,5,3);rim.position.set(4,1,-1);
  scene.add(key,rim);
  const count=mobile?32:94;
  const dustGeo=new THREE.BufferGeometry();
  const stars=new Float32Array(count*3);
  let seed=991;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<count;i++) {
    stars[i*3]=(random()-.5)*12;
    stars[i*3+1]=(random()-.5)*7;
    stars[i*3+2]=-1-random()*5;
  }
  dustGeo.setAttribute("position",new THREE.BufferAttribute(stars,3));
  const dustMat=new THREE.PointsMaterial({color:0xdcc1a3,size:.012,transparent:true,opacity:.43,depthWrite:false});
  const dust=new THREE.Points(dustGeo,dustMat);
  scene.add(dust);
  // Dragging the fold lifts a few motes. Emit by distance and reuse fixed slots.
  const trailPositions=new Float32Array(36*3).fill(100);
  const trailLife=new Float32Array(36);
  const trailGeometry=new THREE.BufferGeometry();
  const trailBuffer=new THREE.BufferAttribute(trailPositions,3).setUsage(THREE.DynamicDrawUsage);
  trailGeometry.setAttribute("position",trailBuffer);
  const trailMaterial=new THREE.PointsMaterial({color:0xffa275,size:.022,transparent:true,opacity:.64,depthWrite:false});
  const trail=new THREE.Points(trailGeometry,trailMaterial);
  trail.frustumCulled=false;trail.visible=false;scene.add(trail);
  const ray=new THREE.Raycaster(),hit=new THREE.Vector3(),screen=new THREE.Vector2();
  const plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
  let slot=0,remainder=0;
  function trace(x1,y1,x2,y2) {
    if(mobile)return;
    const distance=Math.hypot(x2-x1,y2-y1);
    if(!distance)return;
    for(let d=16-remainder;d<=distance;d+=16){
      screen.set(2*lerp(x1,x2,d/distance)/width-1,1-2*lerp(y1,y2,d/distance)/height);
      ray.setFromCamera(screen,camera);
      if(!ray.ray.intersectPlane(plane,hit))continue;
      hit.toArray(trailPositions,slot*3);trailLife[slot]=.58;
      slot=(slot+1)%trailLife.length;
    }
    remainder=(remainder+distance)%16;
  }
  let pixelRatio=Math.min(devicePixelRatio,mobile?1.25:1.6);
  let width=1,height=1,clock=0,scanTime=0,slowTime=0;
  let stageX=0,stageY=0,stageHeight=0;
  const stage=document.querySelector("#stage");
  function resize() {
    width=innerWidth;height=innerHeight;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    const rect=stage.getBoundingClientRect();
    stageX=(rect.left+rect.width/2)/width;
    stageY=(rect.top+scrollY+rect.height/2)/height;
    stageHeight=Math.min(rect.height,rect.width);
  }
  resize();
  const pointer=new THREE.Vector2(), pointerSmooth=new THREE.Vector2();
  let yaw=0;
  function frame(dt,state,playing,rawDelta) {
    if(playing) clock+=dt;
    if(cageActive) {
      scanTime+=dt;
      scan.value=6*(1-Math.pow(1-Math.min(1,scanTime/1.05),2));
      if(scanTime>=1.05){rig.remove(cage);wire.dispose();wireMat.dispose();cageActive=false;}
    }
    pointerSmooth.lerp(pointer,1-Math.exp(-dt*5));
    camera.position.set(state.eye+pointerSmooth.x*.1,state.lift+pointerSmooth.y*.06,state.z);
    camera.lookAt(0,0,0);
    camera.fov=state.fov;
    const distance=camera.position.length();
    const visibleHeight=2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*distance;
    // A lens shift frames the sculpture in its DOM slot without distorting the lens.
    const x=lerp(stageX,state.x,state.travel);
    const y=lerp(stageY,state.y,state.travel);
    camera.setViewOffset(width,height,(.5-x)*width,(.5-y)*height,width,height);
    const fit=stageHeight/height*visibleHeight/4.2;
    rig.scale.setScalar(fit*state.scale);
    rig.rotation.set(state.pitch+.022*Math.sin(clock*.31),state.turn+yaw+.055*Math.sin(clock*.24),state.roll);
    rig.position.y=.023*Math.sin(clock*.55);
    mesh.morphTargetInfluences[0]=state.open;
    material.roughness=state.roughness;
    key.position.x=state.light;
    key.intensity=3.3-state.open*.9;
    dust.rotation.z=state.roll*.17;
    dust.position.x=state.eye*.25;
    dustMat.opacity=.4*(1-state.open*.55);
    let motes=0;
    for(let i=0;i<trailLife.length;i++) {
      if(trailLife[i]<=0)continue;
      trailLife[i]-=dt;trailPositions[i*3+1]+=.16*dt;
      if(trailLife[i]<=0)trailPositions[i*3]=100;
      else motes++;
    }
    trail.visible=motes>0;
    if(trail.visible)trailBuffer.needsUpdate=true;
    scene.environmentRotation.y=state.turn*.45;
    renderer.render(scene,camera);
    slowTime=rawDelta>30 ? slowTime+Math.min(rawDelta,100) : Math.max(0,slowTime-12);
    if(slowTime>1500 && pixelRatio>.8) {
      pixelRatio=Math.max(.8,pixelRatio*.8);
      renderer.setPixelRatio(pixelRatio); slowTime=0;
    }
  }
  return {frame,resize,pointer,trace, rotate(angle){yaw+=angle;},reset(){yaw=0;},dispose(){
    if(cageActive || !firstVisit){wire.dispose();wireMat.dispose();}
    geo.dispose();material.dispose();dustGeo.dispose();dustMat.dispose();trailGeometry.dispose();trailMaterial.dispose();reflection.dispose();renderer.dispose();
  }};
}

