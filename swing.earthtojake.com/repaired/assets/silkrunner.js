// MakeHuman CC0 rig, bind pose in metres. The host supplies its own Three.js classes.
export async function loadSuit() {
  const response = await fetch(new URL('./suit.bin', import.meta.url));
  if (!response.ok) throw Error('Suit mesh unavailable');
  const data = await response.arrayBuffer();
  const len = new DataView(data).getUint32(0, true);
  const {bones, vertices:n} = JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,len)));
  const offset = len+4;
  return {bones, position:new Float32Array(data,offset,3*n),
    joints:new Uint8Array(data,offset+12*n,4*n), weights:new Float32Array(data,offset+16*n,4*n),
    triangles:new Uint16Array(data,offset+32*n)};
}

// Ink, saffron and ivory. Cut the panels in bind space so the pattern follows the skin.
const panels = `
varying vec3 cut;
float stripe(vec2 p, vec2 a, vec2 b, float w) {
  vec2 d=b-a;
  float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);
  float e=max(.001,fwidth(p.x)+fwidth(p.y))*.48;
  return 1.-smoothstep(w-e,w+e,length(p-a-d*t));
}
vec3 uniformColor(){
  vec3 ink=vec3(.044,.055,.105), orange=vec3(1.,.158,.019), bone=vec3(1.4,1.21,.83);
  vec2 p=vec2(abs(cut.x),cut.y);
  float x=p.x,y=p.y;
  vec3 c=ink;
  if(y>1.16 && y>1.54-x*.79+.04*sin(23.*x)) c=orange;
  if(x>.395 || (y<.35 && y<.19+.62*x)) c=orange;
  if(x>.51 || y<.064) c=ink;
  if((abs(x-.48)<.011 && y>.85) || (abs(y-.137-.31*x)<.01 && y<.35)) c=bone;
  if(y<1.05 && x<.35 && x>.17+.09*(1.-y)) c=vec3(.12,.145,.21);
  {
    p.y-=1.36;
    float mark=stripe(p,vec2(0.,-.065),vec2(0.,.055),.026);
    mark=max(mark,stripe(p,vec2(.01,.055),vec2(.142,.152),.019));
    mark=max(mark,stripe(p,vec2(.01,.024),vec2(.193,.091),.012));
    mark=max(mark,stripe(p,vec2(.01,.004),vec2(.148,-.042),.013));
    mark=max(mark,stripe(p,vec2(.148,-.042),vec2(.114,-.147),.01));
    mark=max(mark,stripe(p,vec2(.012,-.035),vec2(.076,-.097),.013));
    mark=max(mark,stripe(p,vec2(.076,-.097),vec2(.043,-.194),.008));
    c=mix(c,bone,mark*(1.-smoothstep(.204,.226,x)));
  }
  return c;
}`;

function finish(mat, patterned=false){
  mat.onBeforeCompile = shader=>{
    if(patterned){
      shader.vertexShader='varying vec3 cut;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncut=position;');
      shader.fragmentShader=shader.fragmentShader.replace('void main() {',panels+'\nvoid main() {')
        .replace('vec4( diffuse, opacity )','vec4(uniformColor(),opacity)');
    }
    shader.fragmentShader=shader.fragmentShader.replace('vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;',`
      float ndl=dot(normal,normalize(vec3(-.55,.86,.43)));
      float rim=pow(1.-max(0.,dot(normal,viewDir)),3.);
      vec3 outgoingLight=diffuseColor.rgb*(.44+.8*smoothstep(-.14,.68,ndl))
         +rim*mix(vec3(.13,.28,.48),vec3(1.,.48,.14),smoothstep(-.4,.6,ndl))
         +.088*pow(max(0.,dot(normal,normalize(vec3(-.45,.65,.73)))),18.);
    `);
  };
  mat.customProgramCacheKey=()=>patterned?'silk-panels':'silk-mask';
  return mat;
}

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const tau=2*Math.PI;

export function runner(data,{Group,Vector3:V,Quaternion:Q,Bone,Skeleton,SkinnedMesh,Geometry,Attribute,Material,Mesh,Sphere}){
  const root=new Group(), pivot=new Group(), skeletonRoot=new Group();
  root.add(pivot);pivot.add(skeletonRoot);
  const geom=new Geometry();
  for(const [name,values,size] of [['position',data.position,3],['skinIndex',data.joints,4],['skinWeight',data.weights,4]])
    geom.setAttribute(name,new Attribute(values,size));
  geom.setIndex(new Attribute(data.triangles,1));
  geom.computeVertexNormals();
  const skin=new SkinnedMesh(geom,finish(new Material(),true));
  const bones={}, rest={};
  for(const [name,[,xyz]] of Object.entries(data.bones)){
    bones[name]=new Bone(); bones[name].name=name;
    rest[name]=new V(...xyz);
  }
  for(const [name,[parent]] of Object.entries(data.bones)){
    (bones[parent]||skin).add(bones[name]);
    bones[name].position.copy(rest[name]);
    if(parent)bones[name].position.sub(rest[parent]);
  }
  skin.updateMatrixWorld(true);
  skin.bind(new Skeleton(Object.values(bones)));
  skin.frustumCulled=false; skin.castShadow=true;
  skeletonRoot.add(skin);
  const hip=rest.Hips;
  skeletonRoot.position.copy(hip).negate();
  const ink=finish(new Material({color:0x343957})), gold=finish(new Material({color:0xff681c})), ivory=finish(new Material({color:0xffefcb}));
  const sphere=new Sphere(1,32,24);
  function mask(mat,x,y,z,w,h,d){
    const mesh=new Mesh(sphere,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
    bones.Head.add(mesh);return mesh;
  }
  mask(ink,0,.102,.034,.103,.137,.124);
  mask(ink,0,.047,.084,.084,.086,.079);
  for(const s of [-1,1]){
    mask(gold,s*.089,.105,.044,.017,.086,.055).rotation.x=-.4;
    mask(ivory,s*.047,.09,.142,.052,.022,.015).rotation.set(0,s*.49,s*.35,'YXZ');
  }
  const feet=[new V,new V], wrists=[new V,new V], eyes=new V();
  const down=new V(0,-1,0), axis=new V(1,0,0);
  // Store the offset from each anatomical segment to a vertical reference pose.
  function straighten(name,end){
    return new Q().setFromUnitVectors(rest[end].clone().sub(rest[name]).normalize(),down);
  }
  const limbs=['Left','Right'].map((prefix,i)=>{
    const b=n=>bones[prefix+n], align=(a,b)=>straighten(prefix+a,prefix+b);
    const arm=align('Arm','ForeArm'), fore=align('ForeArm','Hand');
    const thigh=align('UpLeg','Leg'), shin=align('Leg','Foot');
    // Raised sole and enclosed toe box follow each ankle.
    for(const [mat,y,z,w,h,d] of [[ink,-.049,.078,.064,.037,.158],[gold,-.019,.104,.062,.044,.135],[ink,.018,.02,.056,.083,.076]]){
      const boot=new Mesh(sphere,mat);boot.position.set(0,y,z);boot.scale.set(w,h,d);b('Foot').add(boot);
    }
    return {s:i?-1:1,upper:b('Arm'),elbow:b('ForeArm'),hand:b('Hand'),heel:b('Foot'),
      leg:b('UpLeg'),knee:b('Leg'),arm,fore,thigh,shin,

      fist:b('HandMiddle1').position.clone().multiplyScalar(.82),
      fingers:Object.entries(bones).filter(([key])=>key.startsWith(prefix+'Hand')&&!key.endsWith('Hand')).map(([,bone])=>bone)};
  });
  let phase=0,lastYaw=0,wasHeld=false,casting=0,flight=0,turn=0,spin=0,duration=0,automatic=1,request=0;
  const params={},aim=new V(),q=new Q(),inverse=new Q(),roll=new Q();
  const pose=new Group(),rot=(x,y,z)=>{pose.rotation.set(x,y,z,'YXZ');return pose.quaternion};
  function update(time,dt,speed,reset,a){
    const v=a.velocity, grounded=a.mode==='ground'||a.mode==='land', held=!!a.anchor&&!!a.hand;
    const air=!held&&(a.mode==='air'||a.mode==='jump'), wall=a.mode==='wall'||a.mode==='wallrun';
    if(reset){
      lastYaw=root.rotation.y;wasHeld=false;turn=request=casting=phase=flight=spin=0;automatic=1;
      roll.identity();
    }
    const damp=(k,value,rate=10)=>params[k]=reset||params[k]===undefined?value:mix(params[k],value,1-Math.exp(-dt*rate));
    const yaw=root.rotation.y;
    const yawDelta=Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw));
    lastYaw=yaw;
    const bank=damp('bank',clamp(yawDelta/Math.max(.001,dt)*.15,-.52,.52),6);
    const planar=Math.hypot(v.x,v.z),rise=clamp(v.y/24,-1,1);
    const run=damp('run',grounded?clamp(speed/6):0,15);
    const line=damp('line',held?1:0,13), load=damp('load',held?a.tension:0,9);
    const dive=damp('dive',air?(a.dive?1:clamp((-v.y-10)/50)*.68):0,8);
    const land=damp('loadLegs',grounded?clamp(a.impact/28)*Math.exp(-a.age*6):0,26);
    const drift=damp('air',air?1:0,9);
    const float=damp('float',air?1-clamp(Math.abs(v.y)/20):0,10);
    this.action=a;feet.contact=grounded;this.pace.peak=clamp(planar/36);
    phase+=dt*(7+Math.min(11,speed)*.93);
    const release=wasHeld&&!held;
    if(release)flight=.32;
    if(held)casting=a.hand;
    wasHeld=held;
    if(!air||a.dive||a.clearance<2){turn=0;flight=0}
    if(grounded||wall||a.dive)request=0;
    const room=(v.y+Math.sqrt(v.y*v.y+56*Math.max(0,a.clearance-2)))/28;
    if(air&&!a.dive&&!turn&&room>.72&&(request||flight>0&&v.y>5&&planar>9)){
      turn=request||automatic;automatic=-turn;flight=0;spin=0;
      duration=clamp(.93-planar*.003,.64,Math.min(.92,room-.07));
    }
    if(!held)request=0;
    flight=Math.max(0,flight-dt);
    if(turn)spin=Math.min(1,spin+dt/duration);
    const tuck=turn?Math.sin(Math.PI*spin)**2:0;
    if(turn){
      roll.setFromAxisAngle(axis,turn*tau*(spin-Math.sin(tau*spin)*.102));
      if(spin>=1){roll.identity();turn=0}
    }else roll.slerp(q.identity(),1-Math.exp(-dt*18));
    const curl=damp('curl',tuck,32);
    const pull=damp('pull',held&&a.pull>0?Math.sin(Math.PI*a.pull/.24):0,18);
    const swingPitch=line*(.23-rise*.78-load*.44)-.28*pull;
    const tilt=damp('tilt',swingPitch+1.46*dive+drift*(.16-.36*rise)+.19*run+.32*land+(a.mode==='swim'?1.23:0),8);
    pivot.position.copy(hip);pivot.position.y+=.008*Math.sin(time*2.4)-.035*run*Math.cos(phase*2)-.26*land+.003;
    pivot.quaternion.copy(rot(tilt,0,-bank+line*a.hand*.11)).multiply(roll);
    const twist=damp('twist',held?a.hand*.49:.19*run*Math.sin(phase)+.32*drift*Math.sin(2.6*time),10);
    bones.Spine.rotation.set(.05+.42*curl+.28*land,twist*.38,-bank*.25);
    bones.Spine1.rotation.set(.25*curl+.08*run,twist*.38,0);
    bones.Spine2.rotation.set(.2*curl,twist*.24,0);
    bones.Head.rotation.set(-tilt*.55+.38*curl-.16*line,-twist*.76,bank*.28);
    bones.Spine2.getWorldQuaternion(inverse).invert();
    for(const [i,L] of limbs.entries()){
      const s=L.s, stride=s*Math.sin(phase), lead=s*(a.hand||automatic);
      const reach=held&&s===a.hand;
      const reachBlend=damp('arm'+i,reach?1:0,21);
      const wave=Math.sin(time*3+s);
      const stepping=wall?stride:stride*run;
      const kick=(.49+.36*lead+.14*wave)*line*(1+rise*.5)+drift*(.43+.32*s+.28*wave)+pull*.62;
      const bend=clamp(.12+kick+.5*line*load+.56*dive+1.8*curl+1.25*land+Math.max(0,stepping)*1.48,0,2.37);
      const lift=-.075-.82*stepping-.72*land-kick+.28*dive-1.58*curl-(wall?.73:0);
      L.leg.quaternion.slerp(q.copy(rot(lift,.12*s,s*(.005+.25*drift+.16*line))).multiply(L.thigh),reset?1:.32);
      L.knee.quaternion.copy(L.thigh).invert().multiply(rot(bend,0,0)).multiply(L.shin);
      L.heel.quaternion.copy(L.shin).invert().multiply(rot(.44*drift+.37*line-.24*stepping-.6*land,0,0));
      const spread=.19+line*(.91+rise*.55)+drift*(.85+.48*float)+dive*.26+wave*.077;
      // Stagger the arms through a dive and reach overhead on the upswing.
      const unfurl=drift*float*(1-curl);
      const leadArm=s===(casting||automatic);
      const sweep=drift*(.36+s*.54+wave*.32)+dive*(.24+s*.71)
          +unfurl*(leadArm?-.65:.33);
      q.copy(rot(stepping*.88+line*(.59+.36*wave)+sweep-curl*1.27-(wall?1.98:0),0,s*mix(spread,.29,curl)));
      if(reach){
        L.upper.getWorldPosition(aim);
        aim.subVectors(a.anchor,aim).normalize().applyQuaternion(inverse);
        const align=pose.quaternion.setFromUnitVectors(down,aim);
        q.slerp(align,reachBlend);
      }
      L.upper.quaternion.slerp(q.multiply(L.arm),reset?1:1-Math.exp(-dt*(reach?36:17)));
      const flex=mix(.34+.82*run+.98*curl+.14*line,.12+.25*(1-load)+.77*pull,reachBlend);
      L.elbow.quaternion.copy(L.arm).invert().multiply(rot(-flex,0,0)).multiply(L.fore);
      L.hand.rotation.x=.06+.31*reachBlend-.21*dive;
      for(const finger of L.fingers)finger.rotation.x=-.27-.58*reachBlend-.31*run;
      wrists[i].copy(L.fist); L.hand.localToWorld(wrists[i]);
      L.heel.getWorldPosition(feet[i]);
    }
    bones.Head.localToWorld(eyes.set(0,.09,.12));
  }
  return {root,wrists,feet,eyes,pace:{peak:0},wear(){},update,
    trick(direction){if(!turn)request=direction},
    get stunt(){return turn===1?'front':turn===-1?'back':null}};
}
