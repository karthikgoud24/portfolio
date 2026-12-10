import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const phone=matchMedia("(max-width: 600px)");
const canvas=/** @type {HTMLCanvasElement} */ (document.querySelector("#world"));
const knob=/** @type {HTMLButtonElement} */ (document.querySelector("#model-toggle"));
const orbit=/** @type {HTMLElement} */ (document.querySelector(".orbit-input"));
const loader=/** @type {HTMLElement} */ (document.querySelector("#load-progress"));
const root=document.documentElement;

// Endpoints follow semantic landmarks, so opening a case study or changing
// a filter changes the travel distance while preserving each composition.
/** @type {Array<[string, Record<string,number>]>} */
const chapters=[
  ["hero",         {eye:0,lift:0,z:7,fov:35,x:.74,y:.49,travel:0,pitch:.27,turn:-.38,roll:-.34,scale:1,open:0,roughness:.29,light:-3}],
  ["about",        {eye:.2,lift:.4,z:7.8,fov:38,x:.77,y:.50,travel:1,pitch:.65,turn:.6,roll:.44,scale:.78,open:.8,roughness:.35,light:-4}],
  ["projects",     {eye:1.2,lift:.5,z:6.4,fov:32,x:.97,y:.3,travel:1,pitch:.86,turn:.42,roll:-.6,scale:1.18,open:.65,roughness:.34,light:1}],
  ["skills",       {eye:-.8,lift:1,z:7,fov:39,x:.81,y:.23,travel:1,pitch:1.1,turn:1.18,roll:-.15,scale:.85,open:1,roughness:.39,light:-1}],
  ["education",    {eye:.2,lift:.4,z:7.8,fov:38,x:.23,y:.74,travel:1,pitch:.65,turn:.6,roll:.44,scale:.56,open:.8,roughness:.35,light:-4}],
  ["achievements", {eye:.9,lift:-.4,z:7,fov:35,x:.93,y:.33,travel:1,pitch:.62,turn:-.4,roll:.7,scale:.78,open:.4,roughness:.32,light:2}],
  ["roles",        {eye:.3,lift:.8,z:7,fov:33,x:.48,y:.73,travel:1,pitch:.33,turn:-.61,roll:.62,scale:.72,open:.23,roughness:.31,light:-1}],
  ["contact",      {eye:0,lift:.1,z:7,fov:36,x:.79,y:.57,travel:1,pitch:.17,turn:-.15,roll:.35,scale:.72,open:0,roughness:.28,light:-3}]
];
let cleanup=()=>{};
function seenIntro() {try{return sessionStorage.getItem("fold-intro")==="1";}catch{return false;}}
function rememberIntro(){try{sessionStorage.setItem("fold-intro","1");}catch{/* Storage is optional. */}}
function start(){
  cleanup();
  if(reduced.matches)return;
  const abort=new AbortController();
  const options={signal:abort.signal};
  let live=true,world=null,playing=true,lastFrame=0,delta=0;
  let still=null, slowFrames=0, userQuality=false;
  let stageX=0,stageY=0,stageSize=0;
  let version=0;
  const first=!seenIntro() && !location.hash && scrollY<20;
  const lenis=new Lenis({autoRaf:false,lerp:.115,smoothWheel:true,anchors:false});
  lenis.on("scroll",ScrollTrigger.update);
  const state={...chapters[0][1]};
  const path=gsap.timeline({paused:true,defaults:{ease:"sine.inOut"}});
  const phoneFraming={
    about:{x:.65,y:.82,scale:.60},projects:{x:.97,y:.24,scale:.58},
    education:{x:.8,y:.77,scale:.44},roles:{x:.94,y:.82,scale:.40},
    contact:{x:.5,y:.75,scale:.68}
  };
  let narrowLayout;
  function framePath(){
    if(narrowLayout===phone.matches)return;
    narrowLayout=phone.matches;
    path.pause(0).clear();
    Object.assign(state,chapters[0][1]);
    for(const [id,pose] of chapters.slice(1)){
      path.to(state,{...pose,...(narrowLayout?phoneFraming[id]:{}),duration:1});
    }
  }
  let anchors=[];
  function measure(){
    framePath();
    const max=document.documentElement.scrollHeight-innerHeight;
    anchors=chapters.map(([id],i)=>i===0?0:Math.min(max,Math.max(0,document.getElementById(String(id)).getBoundingClientRect().top+scrollY-innerHeight*.18)));
    world?.resize();
    const stage=document.querySelector("#stage").getBoundingClientRect();
    stageX=(stage.left+stage.width/2)/innerWidth;
    stageY=(stage.top+scrollY+stage.height/2)/innerHeight;
    stageSize=Math.min(stage.width,stage.height);
    lastFrame=-1;
  }
  function update(){
    let i=0;
    while(i<anchors.length-2 && scrollY>=anchors[i+1])i++;
    const t=gsap.utils.clamp(0,1,(scrollY-anchors[i])/Math.max(1,anchors[i+1]-anchors[i]));
    path.time(i+t);
  }
  measure();
  const trigger=ScrollTrigger.create({start:0,end:"max",onUpdate:update,onRefresh(){measure();update();}});
  const ctx=gsap.context(()=>{
    for(const el of document.querySelectorAll(".section-head h2,.journey h2,.contact-inner h2,.project-art,.milestones>div")){
      gsap.fromTo(el,{clipPath:"inset(0% 0% 7% 0%)",y:14},{clipPath:"inset(0% 0% 0% 0%)",y:0,ease:"none",scrollTrigger:{trigger:el,start:"top 97%",end:"top 70%",scrub:true}});
    }
    if(first)gsap.fromTo("h1>span",{clipPath:"inset(0 0 35% 0)",y:12},{clipPath:"inset(-12% -15% -12% -15%)",y:0,duration:.7,stagger:.08,ease:"power3.out",clearProps:"transform,clipPath"});
  });
  const observer=new ResizeObserver(()=>{ScrollTrigger.refresh();});
  observer.observe(document.body);
  document.fonts.ready.then(()=>{if(live)ScrollTrigger.refresh();});
  function tick(time,ms){
    if(document.hidden)return;
    lenis.raf(time*1000);
    delta+=Math.min(ms,50)/1000;
    // A paused sculpture still responds to scroll, inspection, and resizing.
    if(world && (playing || lastFrame!==scrollY)){
      world.frame(Math.min(delta,.05),state,playing,ms);
      // Repeated frames above 80ms make a continuous GPU render unhelpful.
      // Preserve scroll choreography with the photographed fold on these devices.
      slowFrames=ms>80 ? slowFrames+1 : Math.max(0,slowFrames-2);
      if(slowFrames>=14 && !userQuality)useStill();
      delta=0;lastFrame=scrollY;
    }
    if(still && lastFrame!==scrollY){placeStill();lastFrame=scrollY;}
  }
  function placeStill(){
    const x=gsap.utils.interpolate(stageX,state.x,state.travel)*innerWidth;
    const y=gsap.utils.interpolate(stageY,state.y,state.travel)*innerHeight;
    const scale=state.scale*(1+state.open*.08);
    still.style.width=stageSize*1.206+"px";
    still.style.transform="translate("+x+"px,"+y+"px) translate(-50%,-50%) rotate("+(state.roll+.34)*.65+"rad) scale("+scale+")";
  }
  function useStill(){
    fallback();
    still=new Image();still.alt="";still.className="adaptive-fold";
    still.src=/** @type {HTMLImageElement} */(document.querySelector(".fold-poster")).currentSrc;
    canvas.after(still);root.classList.add("world-still");
    knob.hidden=false;knob.textContent="▷";knob.setAttribute("aria-label","Enable live sculpture");
    placeStill();
  }
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);
  document.addEventListener("visibilitychange",()=>{delta=0;},options);
  let drag=null;
  orbit.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};orbit.setPointerCapture(e.pointerId);},options);
  orbit.addEventListener("pointermove",e=>{
    if(!world)return;
    if(drag!==null){
      if(playing && e.pointerType==="mouse")world.trace(drag.x,drag.y,e.clientX,e.clientY);
      world.rotate((e.clientX-drag.x)*.008);drag={x:e.clientX,y:e.clientY};lastFrame=-1;
    }
    else if(e.pointerType==="mouse")world.pointer.set(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight);
  },options);
  orbit.addEventListener("lostpointercapture",()=>{drag=null;},options);
  orbit.addEventListener("pointerleave",()=>world?.pointer.set(0,0),options);
  orbit.addEventListener("keydown",e=>{
    if(!world || !["ArrowLeft","ArrowRight","Home"].includes(e.key))return;
    e.preventDefault();
    if(e.key==="Home")world.reset();else world.rotate(e.key==="ArrowLeft"?-.15:.15);
    lastFrame=-1;
  },options);
  const primary=/** @type {HTMLElement} */(document.querySelector(".hero-actions .primary"));
  if(matchMedia("(pointer:fine)").matches){
    primary.addEventListener("pointermove",e=>{
      const r=primary.getBoundingClientRect();
      primary.style.translate=(e.clientX-r.left-r.width/2)*.055+"px "+(e.clientY-r.top-r.height/2)*.08+"px";
    },options);
    primary.addEventListener("pointerleave",()=>{primary.style.translate="";},options);
  }
  function fallback(){
    root.classList.remove("world-live","world-still");knob.hidden=orbit.hidden=loader.hidden=true;
    still?.remove();still=null;
    world?.dispose();world=null;
  }
  async function load(){
    const ticket=++version;
    let done=0;
    loader.hidden=!first;
    function progress(){if(ticket===version && live)loader.textContent="Assembling fold · "+Math.round(++done/3*100)+"%";}
    try{
      const [module]=await Promise.all([
        import("./fold-world.js").then(m=>{progress();return m;}),
        document.fonts.ready.then(progress)
      ]);
      if(!live || ticket!==version)return;
      world=module.mountWorld(canvas,first && !seenIntro());
      if(!world){fallback();return;}
      measure();update();
      world.frame(.016,state,true,16);
      progress();
      root.classList.add("world-live");knob.hidden=orbit.hidden=false;
      knob.textContent="Ⅱ";knob.setAttribute("aria-label","Pause sculpture motion");
      rememberIntro();
    }catch{if(live && ticket===version)fallback();}
    finally{if(live && ticket===version)loader.hidden=true;}
  }
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();version++;fallback();},options);
  canvas.addEventListener("webglcontextrestored",load,options);
  knob.addEventListener("click",()=>{
    if(!world){userQuality=true;slowFrames=0;playing=true;fallback();load();return;}
    playing=!playing;knob.textContent=playing?"Ⅱ":"▷";
    knob.setAttribute("aria-label",playing?"Pause sculpture motion":"Play sculpture motion");
  },options);
  const connection=/** @type {Navigator & {connection?: {saveData?:boolean}}} */ (navigator).connection;
  if(connection?.saveData){knob.hidden=false;knob.textContent="▷";knob.setAttribute("aria-label","Play sculpture motion");}
  else load();
  cleanup=()=>{
    live=false;version++;abort.abort();observer.disconnect();gsap.ticker.remove(tick);
    trigger.kill();ctx.revert();path.kill();lenis.destroy();fallback();
    primary.style.translate="";knob.textContent="Ⅱ";knob.setAttribute("aria-label","Pause sculpture motion");
  };
}
start();
reduced.addEventListener("change",start);
window.addEventListener("pagehide",()=>cleanup());
window.addEventListener("pageshow",e=>{if(e.persisted)start();});

