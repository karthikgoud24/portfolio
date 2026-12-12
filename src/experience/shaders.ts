export const surfaceVertex = `
varying vec2 vUv;
varying vec3 N,V;
void main(){
  vUv=uv;
  N=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  V=-p.xyz;
  gl_Position=projectionMatrix*p;
}`;

export const planetFragment = `
varying vec2 vUv;
varying vec3 N,V;
uniform sampler2D terrain,earth;
uniform vec3 tint;
uniform float time,kind,focus,detail,hasMap,fade;
void main(){
  vec3 n=normalize(N), v=normalize(V);
  vec3 sun=normalize(vec3(-.76,.56,.15));
  float day=dot(n,sun);
  float light=smoothstep(-.24,.84,day);
  float edge=pow(1.-max(0.,dot(n,v)),3.);
  vec2 uv=vUv;
  vec3 f=texture2D(terrain,uv*vec2(2.,1.)).rgb;
  vec3 c=tint*(.22+f.r*.9);
  vec3 emission=vec3(0.);
  float rough=f.g;
  if(kind==0.||kind==2.){
    vec3 map=texture2D(earth,uv).rgb;
    float land=smoothstep(-.13,.03,map.g-map.b);
    if(hasMap<.5)land=smoothstep(.52,.54,f.r);
    vec3 sea=mix(vec3(.007,.05,.14),vec3(.015,.25,.39),f.r);
    vec3 green=mix(vec3(.01,.14,.08),vec3(.26,.65,.22),f.g);
    c=mix(sea,green,land);
    if(kind==0.&&hasMap>.5)c=mix(c,map,.68);
    vec2 wind=uv*vec2(3.,2.)+vec2(time*.002,.02*f.r);
    float cloud=texture2D(terrain,wind).r;
    float mist=smoothstep(.48,.73,cloud+.04*f.g);
    c=mix(c,vec3(.86,.91,1.),mist);
    float seaGlint=pow(max(dot(reflect(-sun,n),v),0.),22.)*(1.-land);
    c+=vec3(.43,.61,.92)*seaGlint;
    float cities=smoothstep(.66,.84,f.b)*land*smoothstep(.41,.65,f.r);
    emission=vec3(1.,.49,.14)*cities*(1.-light)*.96;
  }else if(kind==1.||kind==4.){
    vec2 cell=uv*vec2(72.,48.);
    vec2 border=abs(fract(cell)-.5);
    float line=smoothstep(.465,.499,max(border.x,border.y));
    float panel=texture2D(terrain,floor(cell)/64.).g;
    c*=.27+.92*panel-line*.45;
    if(kind==4.)c*=.09;
    float circuit=smoothstep(.43,.5,max(border.x,border.y))*step(.54,panel);
    emission=tint*(circuit*.95+step(.91,panel)*.9)*(.73+.23*sin(uv.y*14.+time*2.));
  }else if(kind==3.){
    float veins=pow(1.-abs(f.r-.51),68.);
    c=tint*(floor(f.g*6.)*.19+f.r*.6);
    emission=vec3(.32,.24,1.)*veins*(.7+.3*sin(time*2.+vUv.y*20.));
  }else if(kind==5.){
    c=vec3(.35,.17,.15)*f.g;
    emission=vec3(1.,.19,.012)*pow(1.-abs(f.r-.62),63.)*1.9;
  }else if(kind==8.||kind==6.){
    c*=.7+.38*sin(uv.y*94.+f.r*6.)+.16*sin(uv.y*300.+f.g*2.);
  }else if(kind==9.){
    float stone=texture2D(terrain,uv*vec2(5.,3.)+f.r*.48).r;
    float seam=f.r+stone*.26;
    c=mix(vec3(.024,.035,.06),tint*(.63+stone*.6),smoothstep(.55,.65,seam));
    emission=vec3(.96,.52,.13)*exp(-abs(seam-.59)*110.)*.7;
  }else if(kind==10.){
    vec2 cells=uv*vec2(36.,22.);
    float tile=texture2D(terrain,(floor(cells)+.5)/32.).r;
    vec2 border=abs(fract(cells)-.5);
    float face=1.-smoothstep(.405,.495,max(border.x,border.y));
    c=mix(vec3(.08,.02,.18),tint,smoothstep(.27,.78,tile))*face;
    emission=tint*face*smoothstep(.6,.76,tile)*(.54+.38*sin(time+tile*10.+uv.y*9.));
  }
  float bevel=(rough-.5)*.16*detail;
  c*=.025+light*(1.09+bevel);
  c+=emission+tint*edge*(.19+.76*light+focus*.55);
  c+=tint*pow(edge,4.)*.64;
  gl_FragColor=vec4(c,fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const planeVertex = `
varying vec2 coord;
void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const lensFragment = `
varying vec2 coord;
uniform sampler2D sky,terrain;
uniform float aspect,time,approach,opacity,rich;
void main(){
  vec2 p=(coord-.5)*vec2(aspect,1.);
  p*=mat2(.986,.166,-.166,.986);
  p/=approach;
  float r=max(.001,length(p));
  float bend=1.+.028/(r*r+.002);
  vec3 stars=texture2D(sky,p*bend*vec2(.44,.8)+.5).rgb;
  float angle=atan(p.y,p.x);
  float core=.143;
  float halo=abs(r-core);
  float lens=smoothstep(.0,.21,abs(p.y))*exp(-halo*20.);
  float arc=exp(-abs(r-.176)*43.)*(.24+.76*smoothstep(-.2,.24,p.y));
  float plane=p.y-.013*exp(-p.x*p.x*21.);
  float disk=length(vec2(p.x,plane*6.));
  float ring=smoothstep(.125,.157,disk)*exp(-max(0.,disk-.17)*4.8);
  float band=exp(-abs(plane)*115.)*exp(-abs(p.x)*2.2);
  float path=mix(disk,r,smoothstep(.01,.16,abs(plane)));
  vec2 polar=vec2(angle/6.283-time*.033+path*.41,path*4.-time*.02);
  float gas=texture2D(terrain,polar).g;
  float rays=.56+.44*sin(path*517.+gas*17.-time*1.7);
  float energy=(arc+lens*.39+ring*.67+band*1.46)*(.23+gas*1.23+rays*.62);
  energy*=smoothstep(.135,.147,r)+.42*band;
  energy+=.79*exp(-halo*270.)+.22*exp(-halo*16.)*rich;
  energy*=1.-.36*sin(angle+1.1);
  vec3 gold=vec3(1.,.48,.16)*energy+vec3(1.,.82,.55)*energy*energy*.64;
  vec3 color=stars*smoothstep(.141,.163,r)+gold;
  color*=smoothstep(.119,.146,r)+.56*band;
  gl_FragColor=vec4(color,opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const dustVertex = `
uniform float time,boost,pull;
attribute float seed;
varying float shine;
void main(){
  vec3 p=position;
  p.z+=mod(time*(.04+seed*.05),6.);
  vec4 h=projectionMatrix*modelViewMatrix*vec4(p,1.);
  h.xy*=1.-pull*.48;
  h.xy+=normalize(h.xy+.0001)*pull*.5;
  shine=(.27+.32*seed+.14*sin(time+seed*224.))*smoothstep(.15,2.,h.w);
  gl_Position=h;
  gl_PointSize=1.+seed*seed*2.+boost*1.8;
}`;
export const dustFragment = `
varying float shine;
void main(){
  float a=1.-smoothstep(0.,.5,distance(gl_PointCoord,vec2(.5)));
  gl_FragColor=vec4(.7,.85,1.,shine*a);
}`;
