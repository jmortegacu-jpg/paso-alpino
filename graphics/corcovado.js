// Corcovado GT: superdeportivo original de OrtegaCorp. Carrocería de una sola piel; vidrios, luces, uniones y tomas
// de aire se dibujan sobre ella en el sombreador, así se ven nítidos de cerca y cuestan una sola llamada de dibujo.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mezcla=(a,b,t)=>a+(b-a)*t;
function curvaZ(P){const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
 for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
 return z=>{let i=0;while(i<n-2&&z>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=clamp((z-P[i][0])/h,0,1),a=t*t,b=a*t;
  return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1]}}
function carroceria(T,D,nz,sub){const f=k=>curvaZ(D.z.map((z,i)=>[z,D[k][i]])),yT=f('techo'),yH=f('hombro'),wS=f('ancho'),wH=f('aHombro'),wT=f('aTecho'),yL=f('bajo');
 const z0=D.z[0],z1=D.z.at(-1),nr=7*sub,n=2*nr+1,P=[],V=[],I=[];
 const secc=z=>{const L=yL(z),H=yH(z),T_=yT(z),W=wS(z),h=wH(z),t=wT(z),al=H-L;
  return[[W-.05,L],[W-.004,L+al*.20],[W,L+al*.52],[mezcla(W,h,.45),L+al*.85],[h,H],[mezcla(h,t,.86),mezcla(H,T_,.80)],[t*.72,T_-.012],[0,T_]]};
 const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 const anillo=(z,esc=1,dz=0)=>{const S=secc(z),q=[];for(let j=0;j<=nr;j++){const s=Math.min(j/sub,6.9999),i=Math.floor(s),t=s-i,g=k=>k<0?S[0]:k>7?[-S[6][0],S[6][1]]:S[k];q.push([cr(g(i-1)[0],g(i)[0],g(i+1)[0],g(i+2)[0],t),cr(g(i-1)[1],g(i)[1],g(i+1)[1],g(i+2)[1],t),j/sub])}
  q[nr][0]=0;const cy=(S[0][1]+S[7][1])/2;for(let j=0;j<n;j++){const m=j<=nr,a=q[m?j:2*nr-j];P.push((m?1:-1)*a[0]*esc,cy+(a[1]-cy)*esc,z+dz);V.push(z+dz,a[2])}};
 const pr=D.punta||.05;for(const[e,k]of[[.02,1],[.55,.96],[.86,.72],[.96,.36]])anillo(z0,e,-pr*k);
 for(let i=0;i<=nz;i++)anillo(mezcla(z0,z1,i/nz));
 for(const[e,k]of[[.965,.36],[.88,.72],[.55,.96],[.02,1]])anillo(z1,e,pr*k);
 const m=P.length/3/n;for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,b,a+n,b,b+n,a+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('guia',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return g}
function pintura(T,D,color,fino,frenoU){const m=new T.MeshPhysicalMaterial({color,metalness:.55,roughness:.28,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.85});
 const v=(...a)=>({value:new T.Vector4(...a)}),u={pb:v(...D.parabrisas,...D.luneta),lat:v(...D.lateral,D.pilar),pu:v(...D.puertas,0),ru:v(D.ejes[0],D.ejes[1],D.radio+.045,D.radio),tr:v(...D.trasera),de:v(...D.delantera),ex:v(D.z[0],D.z.at(-1),D.estilo,D.caja??99),freno:frenoU};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec2 guia;varying vec2 gu;varying vec3 po,pw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngu=guia;po=position;pw=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=`varying vec2 gu;varying vec3 po,pw;uniform vec4 pb,lat,pu,ru,tr,de,ex;uniform float freno;
  float hh(float n){return fract(sin(n*127.1)*43758.5453);}
  float ent(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*smoothstep(b+s,b-s,x);}
  float caj(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  vec3 emi;float gV,gN;\n`+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
  float z=gu.x,k=gu.y,ax=abs(po.x),aa=max(fwidth(po.y)+fwidth(po.z),.002),ak=max(fwidth(k),.01);emi=vec3(0.);gV=0.;gN=0.;
  float eje=abs(z-ru.x)<abs(z-ru.y)?ru.x:ru.y;vec2 dr=vec2(z-eje,max(po.y-ru.w,0.));float rd=length(dr);
  if(ax>.5&&k<3.7&&rd<ru.z)discard;
  gN=max(gN,step(.5,ax)*step(k,4.)*smoothstep(ru.z+.030,ru.z+.022,rd));              // borde del guardabarros
  gN=max(gN,z>ex.x&&z<ex.y?smoothstep(.62+ak,.62-ak,k):smoothstep(aa,-aa,po.y-ru.w*1.08));                                            // estribo negro
  // vidrios
  float cur=.06*po.x*po.x;
  gV=max(gV,ent(z-cur,pb.x,pb.y,aa)*smoothstep(5.02,5.02+ak*2.,k));
  gV=max(gV,ent(z+cur,pb.z,pb.w,aa)*smoothstep(5.05,5.05+ak*2.,k));
  float vl=ent(z,lat.x,lat.y-(k-4.)*.16,aa)*ent(k,4.10,4.93,ak);
  float pil=smoothstep(.028+aa,.028,abs(z-lat.z-(k-4.)*.05));
  gN=max(gN,vl*pil);gN=max(gN,ent(z,lat.x-.05,lat.y+.03-(k-4.)*.16,aa)*ent(k,4.02,5.0,ak)*(1.-vl));gV=max(gV,vl*(1.-pil));
  // uniones de puertas, tapa delantera y paragolpes
  float g=.0045,j=0.;float cos_=ent(k,.75,4.05,ak);
  j=max(j,cos_*smoothstep(g+aa,g,abs(z-pu.x-(k-2.)*.02)));j=max(j,cos_*smoothstep(g+aa,g,abs(z-pu.y+(k-2.)*.03)));if(pu.z<50.)j=max(j,cos_*smoothstep(g+aa,g,abs(z-pu.z+(k-2.)*.03)));
  float tapa=smoothstep(ak*1.5,0.,abs(k-4.75));j=max(j,tapa*ent(z,ex.x+.30,pb.x-.05,aa));if(ex.w>50.)j=max(j,tapa*ent(z,pb.w+.05,ex.y-.10,aa));
  j=max(j,ent(k,.7,4.,ak)*smoothstep(g+aa,g,abs(z-ex.x-.42)));j=max(j,ent(k,.7,4.,ak)*smoothstep(g+aa,g,abs(z-ex.y+.36)));
  float man=max(smoothstep(.0,-.004-aa,caj(vec2(z,k),vec2(pu.y-.17,3.25),vec2(.085,.10),.02)),pu.z<50.?smoothstep(.0,-.004-aa,caj(vec2(z,k),vec2(pu.z-.17,3.25),vec2(.085,.10),.02)):0.);
  diffuseColor.rgb*=1.-.9*j*smoothstep(.05,.0,aa);diffuseColor.rgb*=1.-.35*man;
  if(z>ex.w&&z<ex.y-.05)gN=max(gN,smoothstep(4.35,4.45,k));                                       // caja de carga
  if(ex.z>1.5){float ta=ent(z-(k-2.)*.10,.50,.86,aa)*ent(k,1.25,3.35,ak);gN=max(gN,ta); // toma de aire y tapa del motor
   float rej=ent(z,pb.w+.10,ex.y-.42,aa)*smoothstep(5.7,5.75,k);gN=max(gN,rej*step(.45,fract(z*14.)));}
  // cara trasera
  if(z>ex.y-.24){vec2 p=vec2(ax,po.y);float s1=aa+.002;
   if(ex.z>1.5){float pa=smoothstep(s1,-s1,caj(p,vec2(0.,.665),vec2(.90,.125),.06));gN=max(gN,pa);
    float y0=.765-.03*smoothstep(.45,.95,ax);float bar=smoothstep(s1,-s1,abs(po.y-y0)-.011)*step(ax,.93);
    vec2 c=vec2(ax-.70,po.y-.668);float gan=smoothstep(s1,-s1,abs(caj(c,vec2(0.),vec2(.175,.055),.03))-.008)+.35*smoothstep(s1,-s1,caj(c,vec2(0.),vec2(.145,.026),.012))*step(.35,fract(c.x*18.));
    emi+=vec3(1.,.012,.02)*(bar+gan)*(1.6+4.5*freno);
    diffuseColor.rgb*=1.-.5*pa*step(.5,fract((po.y+ax*.5)*42.))*step(.5,fract((po.y-ax*.5)*42.));
   }else{float d=caj(p,vec2(tr.x,tr.y),tr.zw,.03),la=smoothstep(s1,-s1,d);vec2 q=(p-tr.xy)/tr.zw;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.002,.004),la);float an=smoothstep(s1,-s1,abs(d+.022)-.009);float bl=step(q.y,-.35)*step(q.x,-.1)*la;
    emi+=vec3(1.,.012,.02)*(an*2.4+la*.22);emi+=vec3(.25)*bl*.3;
    gN=max(gN,smoothstep(s1,-s1,caj(p,vec2(0.,ru.w+.02),vec2(.55,.07),.03)));}
  }
  // cara delantera
  if(z<ex.x+.34){vec2 p=vec2(ax,po.y);float s1=aa+.002,d=caj(p-vec2(0.,(ax-de.x)*.22),de.xy,de.zw,.025),la=smoothstep(s1,-s1,d);
   gN=max(gN,la);vec2 q=(p-vec2(0.,(ax-de.x)*.22)-de.xy)/de.zw;emi+=vec3(.86,.94,1.)*(la*smoothstep(.45,.25,length(vec2(abs(q.x)-.45,q.y*.6)))*5.+smoothstep(s1,-s1,abs(d+.012)-.006)*1.6);
   float re=smoothstep(s1,-s1,caj(p,vec2(0.,de.y-.20),vec2(de.x*.92,.085),.04));gN=max(gN,re);}
  gN*=1.-gV;diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.010),gN),vec3(.004,.006,.009),gV);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.5,gN),.05,gV);')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(gN,gV);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-.85*gN;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=emi;')};
 m.customProgramCacheKey=()=>'corcovado-v1';return m;}
const D={z:[-2.28,-1.95,-1.34,-.86,-.12,.25,.72,1.34,1.85,2.24],techo:[.50,.62,.735,.83,1.135,1.165,1.125,1.015,.945,.93],hombro:[.47,.615,.785,.775,.79,.81,.865,.945,.935,.885],ancho:[.78,.925,.995,.945,.925,.94,.985,1.035,1.02,.965],aHombro:[.70,.83,.915,.865,.815,.815,.855,.93,.90,.87],aTecho:[.45,.56,.62,.66,.555,.545,.52,.50,.56,.66],bajo:[.20,.16,.15,.15,.15,.15,.16,.18,.27,.40],
  parabrisas:[-.84,-.17],luneta:[.60,1.22],lateral:[-.78,.88],pilar:9,puertas:[-.76,.44,99],ejes:[-1.34,1.36],radio:.355,trasera:[0,0,0,0],delantera:[.62,.60,.19,.035],estilo:2,punta:.07};
const cache=new Map();
function piezas(T,high){const key=high?'H':'L';if(cache.has(key))return cache.get(key);
  const cv=document.createElement('canvas');cv.width=256;cv.height=72;const g=cv.getContext('2d');g.fillStyle='#d5dbe2';g.fillRect(0,0,256,72);g.fillStyle='#16233c';g.font='800 50px "Saira Condensed",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('OC 506',128,38);
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
  const o={piel:carroceria(T,D,high?120:56,high?7:3),negro:new T.MeshStandardMaterial({color:0x07090c,roughness:.45,metalness:.4}),
    cromo:new T.MeshStandardMaterial({color:0xb9c2cc,metalness:1,roughness:.22}),placa:new T.MeshStandardMaterial({map:tx,roughness:.5})};
  cache.set(key,o);return o;}
export function vestirCorcovado(THREE,P,M,{high=true,player=false,paint=null}={}){
  const T=THREE,K=piezas(T,high),body=P.body,group=new T.Group(),freno={value:0};group.name='Corcovado GT';
  // el modelo mira hacia -Z y el juego hacia +Z
  group.rotation.y=Math.PI;
  const pintado=pintura(T,D,paint?.color||new T.Color(M.paint),high,freno);
  const add=(geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=high;group.add(m);return m;};
  add(K.piel,pintado).receiveShadow=high;
  add(new T.BoxGeometry(1.07,.335,3.77),K.negro,0,.377,-.02);
  for(const s of[-1,1]){const e=add(new T.SphereGeometry(1,12,9),K.negro,s*.955,.885,-.6);e.scale.set(.10,.062,.055);
    for(const d of[.115,.255])add(new T.TorusGeometry(.056,.011,8,high?24:12),K.cromo,s*d,.475,2.325);}
  for(const[x,k]of[[-.44,1],[-.22,1],[0,1],[.22,1],[.44,1]])add(new T.BoxGeometry(.02,.15*k,.40),K.negro,x,.335,2.12);
  add(new T.PlaneGeometry(.34,.095),K.placa,0,.665,2.318);
  // tablero para la cámara de cabina
  if(player){add(new T.BoxGeometry(1.35,.16,.42),K.negro,0,.735,-.62);}
  const quedan=new Set([P.wheelSt,...(P.flames||[])].filter(Boolean));for(const viejo of[...body.children])if(!quedan.has(viejo))viejo.visible=false;
  if(P.wheelSt)P.wheelSt.position.set(-.33,.80,.42);
  body.add(group);
  P.tailMat={set emissiveIntensity(v){freno.value=clamp((v-1.2)/2.8,0,1);},get emissiveIntensity(){return 1.2+2.8*freno.value;}};
  P.futureChassis={group,material:{paint:pintado},theme:{title:'CORCOVADO GT'},player,cockpitDisplay:null,cockpitLayout:{eyeY:1.0}};
  return P.futureChassis;}
