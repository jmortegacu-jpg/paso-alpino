// Vegetación y cerros propios de Paso Alpino (OrtegaCorp). Todo se genera por código: sin descargas ni recursos de terceros.
let hojas=null;
const azar=n=>{const v=Math.sin(n*127.1+7.3)*43758.5453;return v-Math.floor(v);};
// Cuatro ramilletes de hojas en una sola textura; en tonos claros para que cada árbol le ponga su color.
function texturaHojas(THREE){
  if(hojas)return hojas;
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let n=0;
  for(let q=0;q<4;q++){const X=(q%2)*256+128,Y=(q>>1)*256+128;
    for(let i=0;i<150;i++){const r=Math.sqrt(azar(++n))*100,a=azar(++n)*6.283,l=20+azar(++n)*16,k=i/150;
      g.save();g.translate(X+Math.cos(a)*r,Y+Math.sin(a)*r);g.rotate(a+(azar(++n)-.5)*1.6);
      g.fillStyle=`hsl(${74+azar(++n)*34},${26+azar(++n)*22}%,${30+k*46+azar(++n)*10}%)`;
      g.beginPath();g.moveTo(-l*.5,0);g.quadraticCurveTo(0,-l*.36,l*.5,0);g.quadraticCurveTo(0,l*.36,-l*.5,0);g.fill();
      g.strokeStyle='rgba(20,40,10,.35)';g.lineWidth=1;g.beginPath();g.moveTo(-l*.45,0);g.lineTo(l*.45,0);g.stroke();g.restore();}}
  hojas=new THREE.CanvasTexture(c);hojas.colorSpace=THREE.SRGBColorSpace;hojas.anisotropy=4;return hojas;}
export function hojasMat(THREE,color=0xffffff){
  const m=new THREE.MeshStandardMaterial({map:texturaHojas(THREE),color,vertexColors:true,alphaTest:.38,side:THREE.DoubleSide,roughness:.92,metalness:0,envMapIntensity:.4});
  // las hojas reciben la luz como parte de la copa, no como láminas sueltas
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');};
  m.customProgramCacheKey=()=>'hojas-v1';return m;}
// Copa de radio 1: ramilletes repartidos en varios lóbulos, más oscuros abajo y adentro.
export function copaGeo(THREE,tarjetas=56,plana=0){
  const P=[],Nn=[],U=[],C=[],I=[],d=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),t=new THREE.Vector3();
  for(let i=0;i<tarjetas;i++){
    const y=1-2*(i+.5)/tarjetas,f=i*2.39996,r=Math.sqrt(1-y*y);d.set(Math.cos(f)*r,y,Math.sin(f)*r);
    const lob=.72+.20*Math.sin(f*2.0+y*3)*r+.10*(azar(i+3)-.5);const cx=d.x*lob,cy=d.y*lob*(plana?.8:1),cz=d.z*lob;
    t.set(azar(i*3+1)-.5,azar(i*3+2)-.5,azar(i*3+3)-.5).addScaledVector(d,.55).normalize();
    a.set(0,1,0).cross(t);if(a.lengthSq()<.01)a.set(1,0,0);a.normalize();b.copy(t).cross(a);
    const s=.44+.16*azar(i+50),q=i%4,u0=(q%2)*.5,v0=(q>>1)*.5,k=P.length/3,luz=.48+.52*Math.min(1,Math.max(0,(cy+.75)/1.35));
    for(const[e,g]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      const x=cx+(a.x*e+b.x*g)*s,yy=cy+(a.y*e+b.y*g)*s,z=cz+(a.z*e+b.z*g)*s;P.push(x,yy,z);
      const l=Math.hypot(x,yy+.35,z)||1;Nn.push(x/l,(yy+.35)/l,z/l);U.push(u0+(e+1)*.25,v0+(g+1)*.25);C.push(luz,luz,luz);}
    I.push(k,k+1,k+2,k,k+2,k+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;}
// Cerro de radio 1 y altura 1, con filas y quebradas, para reemplazar conos y esferas del horizonte.
export function cerroGeo(THREE,anillos=14,lados=40){
  const P=[],C=[],U=[],I=[];
  for(let i=0;i<=anillos;i++)for(let j=0;j<=lados;j++){const r=i/anillos,a=j/lados*Math.PI*2;
    const borde=1+.13*Math.sin(2*a+.6)+.07*Math.sin(5*a+1.9),fila=Math.sin(3*a+1.1+r*1.6)*.5+Math.sin(7*a+r*4)*.28+Math.sin(12*a-r*6)*.13;
    const x=Math.cos(a)*r*borde,z=Math.sin(a)*r*borde,y=Math.pow(Math.max(0,Math.cos(r*Math.PI/2)),1.25)*(1+fila*.34*r)+.05*Math.sin(x*9)*Math.cos(z*8)*(1-r)-.4*r*r;
    P.push(x,y,z);U.push(x*3,z*3);const k=.80+.24*fila*r+.12*y;C.push(k,k,k*.96);}
  for(let i=0;i<anillos;i++)for(let j=0;j<lados;j++){const a=i*(lados+1)+j,b=a+lados+1;I.push(a,a+1,b,a+1,b+1,b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
