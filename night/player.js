"use strict";(()=>{var lu=n=>/\p{L}/u.test(n.replace(/\{[^{}]*\}/g,"")),du=n=>typeof n=="string"&&/\p{L}\S*\s+\S*\p{L}/u.test(n);function fu(n){let e=2166136261;for(let t of n)e=Math.imul(e^t.codePointAt(0),16777619)>>>0;return e.toString(36)}function Se(n,e){let t;return n.forEach((r,s)=>{let o=e(r,s);o!==r&&(t??=[...n],t[s]=o)}),t??n}function te(n,e){return Object.keys(e).every(t=>e[t]===n[t])?n:{...n,...e}}function hu(n,e){let t=(c,l)=>l?.text&&l.text.length<=c.most?l.text:c.text,r=c=>lu(c.text)?t(c,e(c)):c.text,s=(c,l)=>Se(c,u=>{if(u.type==="say"){let{id:d,text:f,who:p,voice:g}=u;if(d===void 0)return u;let h={key:d,text:f,where:l,most:2e3,...p===void 0?{}:{who:p},...g===void 0?{}:{voice:g}},m=e(h);return te(u,{text:t(h,m),...m?.voice===void 0?{}:{voice:m.voice}})}return u.type==="choose"?te(u,{choices:Se(u.choices,d=>te(d,{...d.id===void 0?{}:{text:r({key:d.id,text:d.text,where:l,most:200})},...d.steps?{steps:s(d.steps,l)}:{}}))}):u.type==="if"?te(u,{then:s(u.then,l),...u.else?{else:s(u.else,l)}:{}}):u}),o=(c,l,u)=>{let{Text2D:d,Script:f}=c.components,p={};if(d?.text!==void 0&&(p.Text2D=te(d,{text:r({key:l,text:d.text,where:u,most:2e3})})),f?.props){let g=(m,b)=>du(m)?r({key:`${l}/${b}`,text:m,where:u,most:128}):m,h=Object.fromEntries(Object.entries(f.props).map(([m,b])=>[m,Array.isArray(b)?Se(b,(w,y)=>g(w,`${m}/${y}`)):g(b,m)]));p.Script=te(f,{props:te(f.props,h)})}return te(c,{components:te(c.components,p)})},i={};typeof n.name=="string"&&(i.name=r({key:"@game",text:n.name,where:"the game",most:128}));let a=n.publish?.about;if(a!==void 0&&(i.publish=te(n.publish,{about:r({key:"@game/about",text:a,where:"the game",most:300})})),n.story){let c=n.story,l={};c.characters&&(l.characters=Se(c.characters,u=>te(u,{name:r({key:`@character/${u.id}`,text:u.name,where:"the characters",most:64})}))),c.dialogues&&(l.dialogues=Se(c.dialogues,u=>te(u,{passages:Se(u.passages,d=>te(d,{steps:s(d.steps,`dialogue "${u.id}"`)}))}))),i.story=te(c,l)}if(n.texts){let c=n.texts;i.texts=te(c,Object.fromEntries(Object.entries(c).map(([l,u])=>[l,r({key:`@text/${l}`,text:u,where:"the texts of the scripts",most:2e3})])))}return n.scenes&&(i.scenes=Se(n.scenes,c=>{let l=`the scene "${c.name}"`;return te(c,{name:r({key:`@scene/${c.id}`,text:c.name,where:l,most:128}),entities:Se(c.entities,u=>o(u,`@scene/${c.id}/${u.id}`,l))})})),n.prefabs&&(i.prefabs=Se(n.prefabs,c=>o(c,`@prefab/${c.id}`,`the prefab "${c.id}"`))),n.cinematics&&(i.cinematics=Se(n.cinematics,c=>te(c,{tracks:Se(c.tracks,l=>l.type==="text"?te(l,{items:Se(l.items,u=>te(u,{text:r({key:u.id??`@cinematic/${c.id}/${fu(u.text)}`,text:u.text,where:`the cinematic "${c.name??c.id}"`,most:2e3,...u.who===void 0?{}:{who:u.who}})}))}):l)}))),te(n,i)}var zs=(n,e)=>hu(n,t=>Object.hasOwn(e,t.key)?e[t.key]:void 0);var ge={Sprites2D:1,Tilemap2D:2,Lights2D:3,Finish:4,Scene3D:16,UiOverlay:32,Debug:48},Xs={1:"PASS_2D_SPRITES",2:"PASS_2D_TILEMAP",3:"PASS_2D_LIGHTS",4:"PASS_FINISH",16:"PASS_3D_SCENE",32:"PASS_UI_OVERLAY",48:"PASS_DEBUG"},Je={ClearColor:1,ClearDepth:2,Window:4,Smooth:8},mu=15,qs={PixelSnap:1},pu=1,be={FlipX:1,FlipY:2,BlendShift:4,BlendMask:240,BlendAlpha:0,BlendAdditive:1},gu=243,Ue={Fog:1,Lighting:2,PixelLight:4,Antialias:8,SoftShadow:16},bu=31,ie={Unlit:1,DoubleSided:2,Bent:4,OtherSide:8,Window:16,Clear:32,Glass:64,Light:128,Edged:192,RepeatShift:8};function Et(n){let e=n&ie.Edged;return e===ie.Edged?"edged":e===ie.Glass?"glass":e===ie.Light?"light":"solid"}var js=n=>n&ie.Bent?0:(n>>>ie.RepeatShift)/65536,An=n=>n&ie.Bent?n>>>ie.RepeatShift:void 0,pr={Begins:1,Additive:2},yu=3,Vs={Brightness:1,Nearest:2},Hs=4096*2160,wu=4,vu={maxPacketBytes:8*1024*1024,maxPasses:16,maxSpritesPerPass:65536,maxDrawsPerPass:4096,maxBillboardsPerPass:16384,maxBonesPerPass:16384,maxTargetDimension:4096,maxTargetPixels:Hs,maxTargetPixelsPerPacket:wu*Hs},mr=class extends Error{};function S(n){throw new mr(n)}function le(n,e){Number.isFinite(n)||S(`${e} is not finite`)}var xu=new Set(Object.values(ge));function Ks(n,e={}){let t=n instanceof Uint8Array?n:new Uint8Array(n);try{return{ok:!0,packet:Su(t,e)}}catch(r){if(r instanceof mr)return{ok:!1,error:r.message};throw r}}function Su(n,e){let t={...vu,...e.limits},r={opts:e,limits:t,targetPixels:0},s=n.byteLength;s>t.maxPacketBytes&&S(`packet of ${s} bytes exceeds the ${t.maxPacketBytes}-byte budget`),s<32&&S(`packet too short: ${s} bytes`),s%4!==0&&S(`packet length ${s} is not a multiple of 4`),n.byteOffset%4!==0&&S("packet buffer is not 4-byte aligned");let o=new DataView(n.buffer,n.byteOffset,s);o.getUint32(0,!0)!==1177695058&&S("bad magic");let i=o.getUint16(4,!0),a=o.getUint16(6,!0);i!==5&&S(`unsupported major version ${i}`);let c=o.getUint32(8,!0),l=o.getUint32(12,!0);l!==0&&S(`unknown packet flags 0x${l.toString(16)}`);let u=o.getUint32(16,!0),d=o.getUint32(20,!0),f=o.getUint32(24,!0);f!==s&&S(`total_length ${f} != buffer length ${s}`),o.getUint16(28,!0)!==32&&S("unexpected header_size"),o.getUint16(30,!0)!==32&&S("unexpected pass_desc_size"),u>64&&S(`pass_count ${u} exceeds 64`),u>t.maxPasses&&S(`pass_count ${u} exceeds the budget of ${t.maxPasses}`);let p=32+u*32;p>s&&S("pass table exceeds packet");let g=[],h=p;for(let m=0;m<u;m++){let b=32+m*32,w=o.getUint16(b,!0);xu.has(w)||S(`pass ${m}: unknown kind ${w}`);let y=o.getUint16(b+2,!0);y&~mu&&S(`pass ${m}: unknown flags`);let v=o.getUint32(b+4,!0);v!==0&&S(`pass ${m}: target ${v} is reserved`);let x=[o.getUint16(b+8,!0),o.getUint16(b+10,!0),o.getUint16(b+12,!0),o.getUint16(b+14,!0)];x.some(L=>L!==0)&&S(`pass ${m}: viewport must be zero (full output)`);let E=o.getUint32(b+16,!0);o.getUint32(b+20,!0)!==0&&S(`pass ${m}: reserved field is not zero`);let A=o.getUint32(b+24,!0),R=o.getUint32(b+28,!0);(A%4!==0||R%4!==0)&&S(`pass ${m}: payload is not 4-byte aligned`),A<h&&S(`pass ${m}: payload overlaps the table or a previous payload`),A>h&&S(`pass ${m}: gap of ${A-h} bytes before the payload`),R>s-A&&S(`pass ${m}: payload exceeds packet`),h=A+R;let P={index:m,kind:w,flags:y,target:v,viewport:x,clearRgba:E,offset:A,length:R};w===ge.Sprites2D?Eu(o,P,r):w===ge.Scene3D?Au(o,P,r):w===ge.Lights2D?ku(o,P,r):w===ge.Finish&&Pu(o,P),g.push(P)}return h!==s&&S("trailing bytes after the last payload"),{bytes:n,view:o,versionMajor:i,versionMinor:a,frame:c,flags:l,resourceGeneration:d,passes:g}}function kn(n,e,t,r){(e===0||t===0||e>4096||t>4096)&&S(`${r} ${e}x${t} out of range`),(e>n.limits.maxTargetDimension||t>n.limits.maxTargetDimension)&&S(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetDimension}`),e*t>n.limits.maxTargetPixels&&S(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetPixels} pixels`),n.targetPixels+=e*t,n.targetPixels>n.limits.maxTargetPixelsPerPacket&&S(`${r}: pass targets exceed the budget of ${n.limits.maxTargetPixelsPerPacket} pixels per packet`)}function Pn(n,e,t){n===0!=(e===0)&&S(`${t} display aspect ${n}:${e} is invalid`)}function Eu(n,e,t){let r=t.opts,s=e.offset,o=`pass ${e.index} (sprites)`;e.length<32&&S(`${o}: payload too short`),kn(t,n.getUint16(s,!0),n.getUint16(s+2,!0),`${o}: virtual resolution`),Pn(n.getUint16(s+4,!0),n.getUint16(s+6,!0),o);for(let a=8;a<24;a+=4)le(n.getFloat32(s+a,!0),`${o}: camera`);n.getFloat32(s+16,!0)>0||S(`${o}: zoom must be > 0`);let i=n.getUint32(s+24,!0);n.getUint32(s+28,!0)&~pu&&S(`${o}: unknown flags`),e.length!==32+i*56&&S(`${o}: length does not match sprite_count ${i}`),i>t.limits.maxSpritesPerPass&&S(`${o}: ${i} sprites exceed the budget of ${t.limits.maxSpritesPerPass}`);for(let a=0;a<i;a++){let c=s+32+a*56;Ys(n,c,r,`${o}: sprite ${a}`);for(let d=12;d<40;d+=4)le(n.getFloat32(c+d,!0),`${o}: sprite ${a} field @${d}`);let l=n.getUint32(c+48,!0);l&~gu&&S(`${o}: sprite ${a} unknown flags`);let u=(l&be.BlendMask)>>>be.BlendShift;u>be.BlendAdditive&&S(`${o}: sprite ${a} unknown blend mode ${u}`),n.getUint16(c+52,!0)!==0&&S(`${o}: sprite ${a} effect ids are reserved`),n.getUint16(c+54,!0)!==0&&S(`${o}: sprite ${a} reserved field is not zero`)}}function Au(n,e,t){let r=t.opts,s=e.offset,o=`pass ${e.index} (scene3d)`;e.length<232&&S(`${o}: payload too short`);for(let y=0;y<128;y+=4)le(n.getFloat32(s+y,!0),`${o}: matrix`);kn(t,n.getUint16(s+128,!0),n.getUint16(s+130,!0),`${o}: internal resolution`),Pn(n.getUint16(s+132,!0),n.getUint16(s+134,!0),o);for(let y of[140,144,152,156,160,168,172,180])le(n.getFloat32(s+y,!0),`${o}: field @${y}`);n.getFloat32(s+168,!0)<0&&S(`${o}: snap precision must be >= 0`);let i=n.getFloat32(s+172,!0);(i<0||i>1)&&S(`${o}: affine must be within [0, 1]`),n.getUint8(s+176)>8&&S(`${o}: color_bits > 8`),n.getUint8(s+177)>1&&S(`${o}: unknown dither mode`),le(n.getFloat32(s+216,!0),`${o}: wet ground`),n.getUint16(s+178,!0)!==0&&S(`${o}: reserved field is not zero`),n.getFloat32(s+228,!0)>=0&&n.getFloat32(s+228,!0)<=1||S(`${o}: haze must be within [0, 1]`);let a=n.getUint32(s+184,!0);n.getUint32(s+188,!0)&~bu&&S(`${o}: unknown flags`);let c=n.getUint32(s+192,!0),l=n.getUint32(s+196,!0),u=n.getFloat32(s+200,!0),d=n.getFloat32(s+204,!0);le(u,`${o}: shadow strength`),le(d,`${o}: shadow distance`),(u<0||u>1)&&S(`${o}: shadow strength must be within [0, 1]`);let f=n.getUint16(s+208,!0);f>4096&&S(`${o}: shadow size ${f} exceeds 4096`),f>0&&!(d>0)&&S(`${o}: shadow distance must be > 0`);let p=n.getUint32(s+212,!0),g=n.getUint16(s+210,!0);c>16&&S(`${o}: ${c} lights exceed 16`);let h=s+232+a*92,m=h+c*48,b=m+l*48,w=b+p*48;e.length!==w-s+g*40&&S(`${o}: length does not match draw_count ${a}, light_count ${c}, billboard_count ${l}, bone_count ${p}, trail_count ${g}`),p>t.limits.maxBonesPerPass&&S(`${o}: ${p} bones exceed the budget of ${t.limits.maxBonesPerPass}`),l>t.limits.maxBillboardsPerPass&&S(`${o}: ${l} billboards exceed the budget of ${t.limits.maxBillboardsPerPass}`),a>t.limits.maxDrawsPerPass&&S(`${o}: ${a} draws exceed the budget of ${t.limits.maxDrawsPerPass}`);for(let y=0;y<a;y++){let v=s+232+y*92,x=n.getUint32(v,!0),E=n.getUint32(v+4,!0);x===0&&S(`${o}: draw ${y} has mesh id 0`),r.hasResource&&!r.hasResource("mesh",x)&&S(`${o}: draw ${y} references missing mesh ${x}`),E!==0&&r.hasResource&&!r.hasResource("texture",E)&&S(`${o}: draw ${y} references missing texture ${E}`);for(let U=8;U<72;U+=4)le(n.getFloat32(v+U,!0),`${o}: draw ${y} model matrix`);let A=n.getUint32(v+76,!0),R=n.getUint32(v+80,!0);R!==0&&r.hasResource&&!r.hasResource("texture",R)&&S(`${o}: draw ${y} references missing texture ${R}`),n.getFloat32(v+84,!0)>=0||S(`${o}: draw ${y} glow must be >= 0`),le(n.getFloat32(v+84,!0),`${o}: draw ${y} glow`);let P=An(A);if(P===void 0)continue;let L=r.meshBones?.(x)??1;L===0&&S(`${o}: draw ${y} bends mesh ${x}, which has no bones`),P+L>p&&S(`${o}: draw ${y} needs bones ${P} to ${P+L-1} of ${p}`)}for(let y=b;y<b+p*48;y+=4)le(n.getFloat32(y,!0),`${o}: bone`);for(let y=0;y<g;y++){let v=w+y*40;for(let E=0;E<24;E+=4)le(n.getFloat32(v+E,!0),`${o}: trail edge ${y}`);let x=n.getUint32(v+32,!0);x&~yu&&S(`${o}: trail edge ${y} unknown flags`),y===0&&!(x&pr.Begins)&&S(`${o}: the first trail edge does not begin a ribbon`),n.getUint32(v+36,!0)!==0&&S(`${o}: trail edge ${y} reserved field is not zero`)}for(let y=0;y<c;y++){let v=h+y*48;for(let x of[0,4,8,12,16,20,24,28,36])le(n.getFloat32(v+x,!0),`${o}: light ${y} field @${x}`);n.getFloat32(v+12,!0)>0||S(`${o}: light ${y} range must be > 0`),Math.abs(n.getFloat32(v+28,!0))>1&&S(`${o}: light ${y} cone must be within [-1, 1]`),n.getFloat32(v+36,!0)<0&&S(`${o}: light ${y} intensity must be >= 0`),(n.getUint32(v+40,!0)||n.getUint32(v+44,!0))&&S(`${o}: light ${y} reserved field is not zero`)}for(let y=0;y<l;y++){let v=m+y*48;Ys(n,v,r,`${o}: billboard ${y}`);for(let E=12;E<36;E+=4)le(n.getFloat32(v+E,!0),`${o}: billboard ${y} field @${E}`);let x=n.getUint32(v+40,!0);x&~be.BlendMask&&S(`${o}: billboard ${y} unknown flags`),x>>>be.BlendShift>be.BlendAdditive&&S(`${o}: billboard ${y} unknown blend mode`),n.getUint32(v+44,!0)!==0&&S(`${o}: billboard ${y} reserved field is not zero`)}}function Ys(n,e,t,r){let s=n.getUint32(e,!0);t.hasResource&&!t.hasResource("atlas",s)&&S(`${r} references missing atlas ${s}`);let o=t.atlasSize?.(s);if(!o)return;let i=n.getUint16(e+4,!0)+n.getUint16(e+8,!0),a=n.getUint16(e+6,!0)+n.getUint16(e+10,!0);(i>o.width||a>o.height)&&S(`${r} source rect exceeds atlas ${s} (${o.width}x${o.height})`)}function ku(n,e,t){let r=e.offset,s=`pass ${e.index} (lights2d)`;e.length<32&&S(`${s}: payload too short`),kn(t,n.getUint16(r,!0),n.getUint16(r+2,!0),`${s}: virtual resolution`),Pn(n.getUint16(r+4,!0),n.getUint16(r+6,!0),s);for(let i=8;i<24;i+=4)le(n.getFloat32(r+i,!0),`${s}: camera`);n.getFloat32(r+16,!0)>0||S(`${s}: zoom must be > 0`);let o=n.getUint32(r+28,!0);o>256&&S(`${s}: ${o} lights exceed 256`),e.length!==32+o*24&&S(`${s}: length does not match light_count ${o}`);for(let i=0;i<o;i++){let a=r+32+i*24;for(let c of[0,4,8,16])le(n.getFloat32(a+c,!0),`${s}: light ${i} field @${c}`);n.getFloat32(a+8,!0)>0||S(`${s}: light ${i} radius must be > 0`),n.getFloat32(a+16,!0)<0&&S(`${s}: light ${i} intensity must be >= 0`),n.getUint32(a+20,!0)!==0&&S(`${s}: light ${i} reserved field is not zero`)}}function Pu(n,e){let t=e.offset,r=`pass ${e.index} (finish)`;e.length<48&&S(`${r}: payload too short`),e.flags!==0&&S(`${r}: unknown flags`);let s=(a,c,l)=>{let u=n.getFloat32(t+a,!0);le(u,`${r}: ${l}`),(u<0||u>c)&&S(`${r}: ${l} must be within [0, ${c}]`)};s(0,4,"glow"),s(4,1,"glow threshold"),s(8,.25,"glow size"),s(12,1,"grain"),s(16,1,"vignette"),s(20,1,"fade"),s(32,4,"palette dither");let o=n.getUint8(t+36);o!==Vs.Brightness&&o!==Vs.Nearest&&S(`${r}: unknown palette mode ${o}`);let i=n.getUint8(t+37);(i===1||i>32)&&S(`${r}: a palette of ${i} colours`),s(40,1,"bars"),(n.getUint16(t+38,!0)||n.getUint32(t+44,!0))&&S(`${r}: reserved field is not zero`),e.length!==48+i*4&&S(`${r}: length does not match ${i} colours`)}function Zs(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),count:t.getUint32(r+24,!0),flags:t.getUint32(r+28,!0)}}function Js(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,scaleX:1,scaleY:1,rotation:0,pivotX:0,pivotY:0,tint:4294967295,layer:0,order:0,flags:0}}function Qs(n,e,t){let r=e.offset+32+t*56;return n.view.getUint16(r+44,!0)*65536+n.view.getUint16(r+46,!0)}function eo(n,e,t,r){let s=n.view,o=e.offset+32+t*56;return r.atlasId=s.getUint32(o,!0),r.srcX=s.getUint16(o+4,!0),r.srcY=s.getUint16(o+6,!0),r.srcW=s.getUint16(o+8,!0),r.srcH=s.getUint16(o+10,!0),r.x=s.getFloat32(o+12,!0),r.y=s.getFloat32(o+16,!0),r.scaleX=s.getFloat32(o+20,!0),r.scaleY=s.getFloat32(o+24,!0),r.rotation=s.getFloat32(o+28,!0),r.pivotX=s.getFloat32(o+32,!0),r.pivotY=s.getFloat32(o+36,!0),r.tint=s.getUint32(o+40,!0),r.layer=s.getUint16(o+44,!0),r.order=s.getUint16(o+46,!0),r.flags=s.getUint32(o+48,!0),r}function En(n,e,t){for(let r=0;r<16;r++)t[r]=n.getFloat32(e+r*4,!0);return t}function to(n,e){let t=n.view,r=e.offset;return{view:En(t,r,new Float32Array(16)),projection:En(t,r+64,new Float32Array(16)),internalWidth:t.getUint16(r+128,!0),internalHeight:t.getUint16(r+130,!0),displayAspect:[t.getUint16(r+132,!0),t.getUint16(r+134,!0)],fogColor:t.getUint32(r+136,!0),fogNear:t.getFloat32(r+140,!0),fogFar:t.getFloat32(r+144,!0),ambient:t.getUint32(r+148,!0),lightDir:[t.getFloat32(r+152,!0),t.getFloat32(r+156,!0),t.getFloat32(r+160,!0)],lightColor:t.getUint32(r+164,!0),snapPrecision:t.getFloat32(r+168,!0),affine:t.getFloat32(r+172,!0),colorBits:t.getUint8(r+176),dither:t.getUint8(r+177),ditherStrength:t.getFloat32(r+180,!0),count:t.getUint32(r+184,!0),flags:t.getUint32(r+188,!0),lightCount:t.getUint32(r+192,!0),billboardCount:t.getUint32(r+196,!0),shadowStrength:t.getFloat32(r+200,!0),shadowDistance:t.getFloat32(r+204,!0),shadowSize:t.getUint16(r+208,!0),boneCount:t.getUint32(r+212,!0),trailCount:t.getUint16(r+210,!0),wet:{height:t.getFloat32(r+216,!0),strength:t.getUint8(r+220)/255,puddles:t.getUint8(r+221)/255,streaks:t.getUint8(r+222)/255,ripples:t.getUint8(r+223)/255},ground:t.getUint32(r+224,!0),haze:t.getFloat32(r+228,!0)}}function ro(){return{meshId:0,textureId:0,model:new Float32Array(16),tint:4294967295,flags:0,glowId:0,glow:0,skin:0}}function no(n,e,t,r){let s=n.view,o=e.offset+232+t*92;return r.meshId=s.getUint32(o,!0),r.textureId=s.getUint32(o+4,!0),En(s,o+8,r.model),r.tint=s.getUint32(o+72,!0),r.flags=s.getUint32(o+76,!0),r.glowId=s.getUint32(o+80,!0),r.glow=s.getFloat32(o+84,!0),r.skin=s.getUint32(o+88,!0),r}function so(n,e,t){let r=n.view,s=e.offset+232+r.getUint32(e.offset+184,!0)*92+t*48,o=i=>r.getFloat32(s+i,!0);return{position:[o(0),o(4),o(8)],range:o(12),direction:[o(16),o(20),o(24)],cone:o(28),color:r.getUint32(s+32,!0),intensity:o(36)}}function oo(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,z:0,width:1,height:1,rotation:0,tint:4294967295,flags:0}}function io(n,e,t,r){let s=n.view,o=e.offset,a=o+232+s.getUint32(o+184,!0)*92+s.getUint32(o+192,!0)*48+t*48;return r.atlasId=s.getUint32(a,!0),r.srcX=s.getUint16(a+4,!0),r.srcY=s.getUint16(a+6,!0),r.srcW=s.getUint16(a+8,!0),r.srcH=s.getUint16(a+10,!0),r.x=s.getFloat32(a+12,!0),r.y=s.getFloat32(a+16,!0),r.z=s.getFloat32(a+20,!0),r.width=s.getFloat32(a+24,!0),r.height=s.getFloat32(a+28,!0),r.rotation=s.getFloat32(a+32,!0),r.tint=s.getUint32(a+36,!0),r.flags=s.getUint32(a+40,!0),r}function ao(n,e){let t=n.view.getUint32(e.offset+212,!0),r=n.view.getUint16(e.offset+210,!0)*40,s=e.offset+e.length-r-t*48;return new Float32Array(n.bytes.buffer,n.bytes.byteOffset+s,t*(48/4))}function co(n,e,t){let r=n.view,s=e.offset+e.length-(r.getUint16(e.offset+210,!0)-t)*40,o=i=>r.getFloat32(s+i,!0);return{from:[o(0),o(4),o(8)],to:[o(12),o(16),o(20)],colorFrom:r.getUint32(s+24,!0),colorTo:r.getUint32(s+28,!0),flags:r.getUint32(s+32,!0)}}function uo(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),ambient:t.getUint32(r+24,!0),count:t.getUint32(r+28,!0)}}function lo(n,e,t){let r=n.view,s=e.offset+32+t*24;return{x:r.getFloat32(s,!0),y:r.getFloat32(s+4,!0),radius:r.getFloat32(s+8,!0),color:r.getUint32(s+12,!0),intensity:r.getFloat32(s+16,!0)}}function fo(n,e){let t=n.view,r=e.offset;return{glow:t.getFloat32(r,!0),glowThreshold:t.getFloat32(r+4,!0),glowSize:t.getFloat32(r+8,!0),grain:t.getFloat32(r+12,!0),vignette:t.getFloat32(r+16,!0),fade:t.getFloat32(r+20,!0),fadeColor:t.getUint32(r+24,!0),seed:t.getUint32(r+28,!0),paletteDither:t.getFloat32(r+32,!0),paletteMode:t.getUint8(r+36),bars:t.getFloat32(r+40,!0),palette:Array.from({length:t.getUint8(r+37)},(s,o)=>t.getUint32(r+48+o*4,!0))}}function Ee(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}var Re=20,Tu=Re/4,at=8,gr=class{vertexBuf=new ArrayBuffer(0);vertices=new Float32Array(0);vertexWords=new Uint32Array(0);indices=new Uint32Array(0);keys=new Float64Array(0);orderIdx=new Uint32Array(0);sprite=Js();batches=[];rects=new Uint16Array(0);ensure(e){if(this.orderIdx.length>=e)return;let t=Math.max(64,1<<Math.ceil(Math.log2(e)));this.vertexBuf=new ArrayBuffer(t*4*Re),this.vertices=new Float32Array(this.vertexBuf),this.vertexWords=new Uint32Array(this.vertexBuf),this.indices=new Uint32Array(t*6),this.keys=new Float64Array(t),this.orderIdx=new Uint32Array(t)}build(e,t,r,s=!1){let o=Zs(e,t),i=o.count;this.ensure(i),s&&this.rects.length<i*16&&(this.rects=new Uint16Array(Math.max(64,i)*16));let a=s?this.rects:void 0,c=this.keys,l=this.orderIdx,u=this.sprite,d=!0,f=0;for(let U=0;U<i;U++){let I=Qs(e,t,U);I<f&&(d=!1),f=I,c[U]=I*4294967296+U,l[U]=U}d||l.subarray(0,i).sort((U,I)=>c[U]-c[I]);let p=o.virtualWidth,g=o.virtualHeight,h=Math.cos(-o.rotation),m=Math.sin(-o.rotation),b=o.zoom,w=(o.flags&qs.PixelSnap)!==0,y=this.vertices,v=this.vertexWords,x=this.indices,E=this.batches;E.length=0;let A=0,R=0,P=0,L;for(let U=0;U<i;U++){eo(e,t,l[U],u);let I=r(u.atlasId);if(!I||u.srcW===0||u.srcH===0||u.scaleX===0||u.scaleY===0){P++;continue}let O=(u.x-o.cameraX)*b,Q=(u.y-o.cameraY)*b,X=O*h-Q*m+p/2,W=O*m+Q*h+g/2;w&&(X=Math.round(X),W=Math.round(W));let _=u.rotation-o.rotation,C=_===0?1:Math.cos(_),$=_===0?0:Math.sin(_),T=u.scaleX*b*(u.flags&be.FlipX?-1:1),G=u.scaleY*b*(u.flags&be.FlipY?-1:1),pe=-u.pivotX,Ye=-u.pivotY,st=u.srcW-u.pivotX,vt=u.srcH-u.pivotY,Ze=u.srcX/I.width,xt=(u.srcX+u.srcW)/I.width,ar=u.srcY/I.height,$e=(u.srcY+u.srcH)/I.height,St=Math.max(Math.abs(pe),Math.abs(st))*Math.abs(T),Sn=Math.max(Math.abs(Ye),Math.abs(vt))*Math.abs(G),cr=Math.sqrt(St*St+Sn*Sn);if(X+cr<0||W+cr<0||X-cr>p||W-cr>g){P++;continue}let ot=A,ur=pe*T,lr=st*T,dr=Ye*G,fr=vt*G,hr=u.tint>>>0,ee=A*Tu;if(y[ee]=X+ur*C-dr*$,y[ee+1]=W+ur*$+dr*C,y[ee+2]=Ze,y[ee+3]=ar,v[ee+4]=hr,y[ee+5]=X+lr*C-dr*$,y[ee+6]=W+lr*$+dr*C,y[ee+7]=xt,y[ee+8]=ar,v[ee+9]=hr,y[ee+10]=X+lr*C-fr*$,y[ee+11]=W+lr*$+fr*C,y[ee+12]=xt,y[ee+13]=$e,v[ee+14]=hr,y[ee+15]=X+ur*C-fr*$,y[ee+16]=W+ur*$+fr*C,y[ee+17]=Ze,y[ee+18]=$e,v[ee+19]=hr,a)for(let it=A*4;it<(A+4)*4;it+=4)a[it]=u.srcX,a[it+1]=u.srcY,a[it+2]=u.srcX+u.srcW,a[it+3]=u.srcY+u.srcH;A+=4,x[R++]=ot,x[R++]=ot+1,x[R++]=ot+2,x[R++]=ot,x[R++]=ot+2,x[R++]=ot+3;let Ws=(u.flags&be.BlendMask)>>>be.BlendShift;L&&L.atlasId===u.atlasId&&L.blend===Ws?L.indexCount+=6:(L={atlasId:u.atlasId,blend:Ws,firstIndex:R-6,indexCount:6},E.push(L))}return{header:o,vertices:y,vertexWords:v,vertexCount:A,indices:x,indexCount:R,batches:E,culled:P,rects:a}}};var Fe=24,At=Fe/4,ho=[0,1,2,0,2,3],br=class{vertices=new Float32Array(0);words=new Uint32Array(0);one=oo();build(e,t,r,s,o){let i=r.billboardCount,a=i+r.trailCount;if(a===0)return;if(this.vertices.length<a*6*At){let v=new ArrayBuffer(Math.max(64,a)*6*Fe);this.vertices=new Float32Array(v),this.words=new Uint32Array(v)}let c=this.vertices,l=r.view,u=l[0],d=l[4],f=l[8],p=l[1],g=l[5],h=l[9],m=[],b=0,w=(v,x)=>{let E=m.at(-1);E&&E.atlasId===v&&E.blend===x?E.indexCount+=6:m.push({atlasId:v,blend:x,firstIndex:b/At-6,indexCount:6})};for(let v=0;v<i;v++){let x=io(e,t,v,this.one),E=s(x.atlasId);if(!E||x.srcW===0||x.srcH===0||x.width===0||x.height===0)continue;let A=Math.cos(x.rotation),R=Math.sin(x.rotation),P=o?.5:0,L=(x.srcX+P)/E.width,U=(x.srcX+x.srcW-P)/E.width,I=(x.srcY+P)/E.height,O=(x.srcY+x.srcH-P)/E.height;for(let Q of ho){let X=Q===1||Q===2,W=Q>=2,_=(X?.5:-.5)*x.width,C=(W?-.5:.5)*x.height,$=_*A-C*R,T=_*R+C*A;c[b]=x.x+u*$+p*T,c[b+1]=x.y+d*$+g*T,c[b+2]=x.z+f*$+h*T,c[b+3]=X?U:L,c[b+4]=W?O:I,this.words[b+5]=x.tint>>>0,b+=At}w(x.atlasId,x.flags>>>be.BlendShift)}let y;for(let v=0;v<r.trailCount;v++){let x=co(e,t,v);if(y&&!(x.flags&pr.Begins)){let E=[[y.from,y.colorFrom],[y.to,y.colorTo],[x.to,x.colorTo],[x.from,x.colorFrom]];for(let A of ho){let[R,P]=E[A];c.set(R,b),c[b+3]=.5,c[b+4]=.5,this.words[b+5]=P>>>0,b+=At}w(0,x.flags&pr.Additive?be.BlendAdditive:0)}y=x}return m.length>0?{vertices:c,vertexCount:b/At,batches:m}:void 0}};function mo(n,e,t=0){let r=n[0],s=n[1],o=n[2],i=n[4],a=n[5],c=n[6],l=n[8],u=n[9],d=n[10],f=d*a-c*u,p=-d*i+c*l,g=u*i-a*l,h=r*f+s*p+o*g;h=h===0?0:1/h;let m=f*h,b=(-d*s+o*u)*h,w=(c*s-o*a)*h,y=p*h,v=(d*r-o*l)*h,x=(-c*r+o*i)*h,E=g*h,A=(-u*r+s*l)*h,R=(a*r-s*i)*h,P=t;e[P+0]=m,e[P+1]=y,e[P+2]=E,e[P+3]=0,e[P+4]=b,e[P+5]=v,e[P+6]=A,e[P+7]=0,e[P+8]=w,e[P+9]=x,e[P+10]=R,e[P+11]=0,e[P+12]=0,e[P+13]=0,e[P+14]=0,e[P+15]=1}var We=1168,ze=256,kt=192;function po(n,e,t=n.internalWidth,r=n.internalHeight,s=[],o=16){e.fill(0),e.set(n.view,0),e.set(n.projection,16);let i=Ee(n.fogColor);e.set([i[0],i[1],i[2],n.flags&Ue.Fog?1:0],32),e.set([n.fogNear,Math.max(n.fogFar,n.fogNear+.001),n.shadowDistance,o>0&&n.haze>0?1:0],36);let a=Ee(n.ambient);e.set([a[0],a[1],a[2],n.flags&Ue.Lighting?1:0],40);let[c,l,u]=n.lightDir,d=Math.hypot(c,l,u)||1;e.set([-c/d,-l/d,-u/d,0],44);let f=Ee(n.lightColor);if(e.set([f[0],f[1],f[2],Math.max(1,o)],48),e.set([n.snapPrecision*r/n.internalHeight,n.affine,n.colorBits,n.dither],52),e.set([n.ditherStrength,t,r,n.flags&Ue.PixelLight?1:0],56),_n(n)){let h=(n.flags&Ue.SoftShadow)!==0,m=Ru(n,e,wr);e.set([1,n.shadowStrength,h?1:0,m*(h?3:1.5)],60),e.set([.02/(Tn+2*bo*n.shadowDistance),1/n.shadowSize],64)}s.slice(0,16).forEach((h,m)=>{let b=84+m*12,w=Math.hypot(...h.direction)||1,y=Ee(h.color);e.set([...h.position,h.range,h.direction[0]/w,h.direction[1]/w,h.direction[2]/w,h.cone],b),e.set([y[0]*h.intensity,y[1]*h.intensity,y[2]*h.intensity,0],b+8)}),e[66]=Math.min(s.length,16),e[67]=n.haze;let{wet:p,view:g}=n;e.set([p.height,p.strength,p.puddles,p.streaks,p.ripples],ct),e.set([0,1,2].map(h=>-(g[h*4]*g[12]+g[h*4+1]*g[13]+g[h*4+2]*g[14])),ct+8),e.set(Ee(n.ground).slice(0,3),ct+12)}var ct=276,wr=68;function go(n,e,t){n[ct+6]=e,n[ct+7]=t?1:0}function Rn(n,e,t,r,s){e.set(n),Mn(n,t,e),e[52]=0,e[54]=0,e.set([r.width,r.height],57),s&&(e[60]=0),e[ct+5]=1}function Mn(n,e,t=new Float32Array(16)){if(t!==n)for(let r=0;r<16;r++)t[r]=n[r];for(let r=0;r<4;r++){let s=n[4+r];t[12+r]=n[12+r]+2*e*s,t[4+r]=-s}return t}var _n=n=>n.shadowSize>0&&n.shadowStrength>0&&(n.flags&Ue.Lighting)!==0,bo=.6,Tn=100;function Ru(n,e,t){let r=n.view,s=bo*n.shadowDistance,o=[0,1,2].map(L=>{let U=L*4;return-(r[U]*r[12]+r[U+1]*r[13]+r[U+2]*r[14])-r[U+2]*n.shadowDistance*.5}),i=Math.hypot(...n.lightDir)||1,[a,c,l]=n.lightDir.map(L=>L/i),[u,d,f]=Math.abs(c)>.9?[0,0,1]:[0,1,0],p=c*f-l*d,g=l*u-a*f,h=a*d-c*u,m=Math.hypot(p,g,h);p/=m,g/=m,h/=m;let b=g*l-h*c,w=h*a-p*l,y=p*c-g*a,v=2*s/n.shadowSize,x=L=>Math.round(L/v)*v,E=x(p*o[0]+g*o[1]+h*o[2]),A=x(b*o[0]+w*o[1]+y*o[2]),R=a*o[0]+c*o[1]+l*o[2],P=Tn+2*s;return e.set([p/s,b/s,a/P,0,g/s,w/s,c/P,0,h/s,y/s,l/P,0,-E/s,-A/s,(Tn+s-R)/P,1],t),v}function yo(n,e){let t=[0,0,0],r=Math.min(e.length,16);for(let s=0;s<r;s++){let{position:o,range:i}=e[s];if(n&&(o[0]-n[0])**2+(o[1]-n[1])**2+(o[2]-n[2])**2>=(i+n[3])**2)continue;let a=t[0]<8?1:2;t[a]=(t[a]|s<<t[0]%8*4)>>>0,t[0]++}return t}function wo(n,e,t=0,r=0,s=[0,0,0]){e.set(n.model,t),mo(n.model,e,t+16);let o=Ee(n.tint);e.set(o,t+32);let i=Et(n.flags),a=(n.flags&ie.Unlit?1:0)+(n.flags&ie.Window?2:0)+(n.flags&ie.Clear?4:0)+(i==="solid"?0:8)+(i==="light"?16:0);e.set([a,js(n.flags),r,n.glowId?n.glow:0],t+36),e.set(Ee(n.skin),t+40),new Uint32Array(e.buffer,e.byteOffset+(t+44)*4,4).set(s)}var De=12;function vo(n,e,t,r,s){for(let o=0;o<t.length/16;o++)for(let i=0;i<3;i++){let a=(e+o)*De+i*4,[c,l,u,d]=[n[a],n[a+1],n[a+2],n[a+3]];for(let f=0;f<4;f++){let p=o*16+f*4;r[s+o*De+i*4+f]=c*t[p]+l*t[p+1]+u*t[p+2]+(f===3?d:0)}}}var xo=`uniform sampler2D uTex;
in vec2 vUv;
in vec4 vColor;
in float vFog;
in float vHigh;
out vec4 outColor;
void main() {
  vec4 t = texture(uTex, vUv) * vColor;
  if (t.a <= 0.0 || vHigh < 0.0) discard;
  // What is far away in the fog is not seen, whichever way it is laid on.
  outColor = vec4(t.rgb, t.a * (1.0 - clamp(vFog, 0.0, 1.0)));
}
`;var So=`// Pictures in a 3D scene that look at the camera: their corners are worked out beforehand, in the world.
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec2 aUv;
layout(location = 2) in vec4 aColor;
out vec2 vUv;
out vec4 vColor;
out float vFog;
out float vHigh;
void main() {
  vec4 viewPos = view * vec4(aPos, 1.0);
  vec4 clip = proj * viewPos;
  vUv = aUv;
  vColor = aColor;
  vHigh = wet2.y > 0.5 ? aPos.y - wet.x : 1.0;
  vFog = fogColor.w > 0.5 ? (-viewPos.z - fogParams.x) / (fogParams.y - fogParams.x) : 0.0;
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
}
`;var Un=`#version 300 es
precision highp float;
// Two steps of the glow. BRIGHT makes a small picture of what is bright; without it a picture is blurred in one direction.
uniform sampler2D uSrc;
uniform vec4 uStep;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec3 sum = vec3(0.0);
#ifdef BRIGHT
  // uStep: the size of a pixel of the small picture, and how bright it must be.
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    vec3 c = texture(uSrc, vUv + (vec2(float(x), float(y)) - 1.5) * 0.25 * uStep.xy).rgb;
    float b = max(c.r, max(c.g, c.b));
    sum += c * clamp((b - uStep.z) / (1.0 - uStep.z + 1e-3), 0.0, 1.0);
  }
  outColor = vec4(sum / 16.0, 1.0);
#else
  // uStep: from one place that is looked at to the next. The outermost is three times the usual deviation away.
  float all = 0.0;
  for (int i = -8; i <= 8; i++) {
    float x = float(i) * 0.375;
    float w = exp(-0.5 * x * x);
    sum += texture(uSrc, vUv + uStep.xy * float(i)).rgb * w;
    all += w;
  }
  outColor = vec4(sum / all, 1.0);
#endif
}
`;var Eo=`#version 300 es
precision highp float;
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = texture(uSrc, vUv);
}
`;var Ao=`#version 300 es
// Upscales a low-resolution pass target onto the output with nearest sampling.
uniform vec4 uRect; // x0, y0, x1, y1 in NDC
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(mix(uRect.xy, uRect.zw, corner), 0.0, 1.0);
  // GL render targets store the top of the image at v = 1.
  vUv = corner;
}
`;var ko=`#version 300 es
precision highp float;
precision highp int;
layout(std140) uniform Finish {
  vec4 amounts;  // glow, vignette, grain, fade
  vec4 colors;   // palette: how many, how they are found, dither; seed
  vec4 fadeTo;
  vec4 size;     // width, height, pixels in a grain, bars
  vec4 palette[32];
};
uniform sampler2D uSrc;
uniform sampler2D uGlow;
in vec2 vUv;
out vec4 outColor;

float bayer4(ivec2 p) {
  int i = (p.y & 3) * 4 + (p.x & 3);
  float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[i] + 0.5) / 16.0;
}

float noise(uvec3 p) {
  uint h = p.x * 374761393u + p.y * 668265263u + p.z * 2246822519u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = (h ^ (h >> 16u)) * 2654435769u;
  return float(h >> 16u) / 65535.0;
}

void main() {
  vec3 c = texture(uSrc, vUv).rgb;
  // Counted from the top left corner, as WebGPU does.
  ivec2 cell = ivec2(int(gl_FragCoord.x), int(size.y) - 1 - int(gl_FragCoord.y)) / int(size.z);
  if (amounts.x > 0.0) c = 1.0 - (1.0 - c) * (1.0 - clamp(texture(uGlow, vUv).rgb * amounts.x, 0.0, 1.0));
  if (amounts.y > 0.0) c *= 1.0 - amounts.y * smoothstep(0.35, 1.0, length(vUv * 2.0 - 1.0) * 0.7071);
  if (size.w > 0.0 && abs(vUv.y - 0.5) > 0.5 - 0.5 * size.w) c = vec3(0.0);
  if (amounts.z > 0.0) c += (noise(uvec3(uvec2(cell), uint(colors.w))) - 0.5) * amounts.z * 0.4;
  c = clamp(mix(clamp(c, 0.0, 1.0), fadeTo.rgb, amounts.w), 0.0, 1.0);
  int count = int(colors.x);
  if (count > 0) {
    float d = (bayer4(cell) - 0.5) * colors.z;
    float steps = float(count - 1);
    if (colors.y < 1.5) {
      float light = dot(c, vec3(0.299, 0.587, 0.114));
      c = palette[int(clamp(floor(light * steps + 0.5 + d), 0.0, steps))].rgb;
    } else {
      vec3 want = c + d / steps;
      vec3 best = palette[0].rgb;
      float least = 1e9;
      for (int i = 0; i < count; i++) {
        vec3 off = (palette[i].rgb - want) * vec3(0.55, 0.77, 0.34);
        float far = dot(off, off);
        if (far < least - 1e-6) {
          least = far;
          best = palette[i].rgb;
        }
      }
      c = best;
    }
  }
  outColor = vec4(c, 1.0);
}
`;var vr=`#version 300 es
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
  vUv = corner;
}
`;var Po=`// The numbers of a 3D pass and of one draw (\`renderer-3d/uniforms.ts\`), and how a texture in true size is laid on. Put in front of the 3D shaders.
layout(std140) uniform Frame {
  mat4 view;
  mat4 proj;
  vec4 fogColor;
  vec4 fogParams;
  vec4 ambient;
  vec4 lightDir;
  vec4 lightColor;
  vec4 style;
  vec4 style2;
  vec4 shadow;
  vec4 shadow2;
  mat4 shadowMat;
  vec4 lamps[48];
  vec4 wet;
  vec4 wet2;
  vec4 eye;
  vec4 ground;
};

// The light in the shade: the colour of the sky for what looks up, that of the ground for what looks down.
vec3 shade(vec3 n) {
  return mix(ground.rgb, ambient.rgb, n.y * 0.5 + 0.5);
}

// What light from \`l\` leaves on the surface when it is smooth.
vec3 spark(vec3 n, vec3 v, vec3 l, float dull, vec3 own) {
  vec3 h = normalize(v + l);
  float nl = max(dot(n, l), 0.0);
  float nh = max(dot(n, h), 0.0);
  float a = dull * dull;
  float d = nh * nh * (a * a - 1.0) + 1.0;
  float k = dull * 0.5 + 0.1;
  vec3 f = own + (1.0 - own) * pow(1.0 - max(dot(v, h), 0.0), 5.0);
  return f * min(a * a / (d * d) * nl / (4.0 * mix(max(dot(n, v), 0.0), 1.0, k) * mix(nl, 1.0, k)), 4.0);
}

// The lamps that reach a surface: what it scatters, (reach) x (cone) x (how much a side is turned to them), and in \`shiny\` what a smooth one throws back.
// \`list\` says how many they are and which: four bits for each one.
vec3 lampsOn(vec3 at, vec3 n, vec3 v, float dull, vec3 back, bool smooth_, uvec3 list, out vec3 shiny) {
  vec3 soft = vec3(0.0);
  shiny = vec3(0.0);
  int count = int(list.x);
  for (int k = 0; k < count; k++) {
    int i = int(((k < 8 ? list.y : list.z) >> (uint(k & 7) * 4u)) & 15u) * 3;
    vec4 place = lamps[i];
    vec3 to = place.xyz - at;
    float far = dot(to, to);
    float reach = place.w * place.w;
    vec3 l = to * inversesqrt(max(far, 1e-8));
    float turned = dot(n, l);
    if (far >= reach || turned <= 0.0) continue;
    float much = 1.0 - far / reach;
    much *= much;
    vec4 cone = lamps[i + 1];
    if (cone.w > -1.0) much *= smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
    vec3 light = lamps[i + 2].rgb * much;
    soft += light * turned;
    if (smooth_ && much > 0.0) shiny += light * spark(n, v, l, dull, back);
  }
  return soft;
}
`;var To=`#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vColor;
out vec4 outColor;
void main() {
  float near = clamp(1.0 - dot(vAt, vAt), 0.0, 1.0);
  outColor = vec4(vColor * near * near, 0.0);
}
`;var Ro=`#version 300 es
// Lights of a 2D picture, in virtual pixels (y down).
uniform vec2 uSize;
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aAt;
layout(location = 2) in vec3 aColor;
out vec2 vAt;
out vec3 vColor;
void main() {
  gl_Position = vec4(aPos.x / uSize.x * 2.0 - 1.0, 1.0 - aPos.y / uSize.y * 2.0, 0.0, 1.0);
  vAt = aAt;
  vColor = aColor;
}
`;var Mo=`// NOTHING: only how far away it is. SHADOW and FIRST: the same for what has parts cut out. CUT, MIRRORED and THROUGH: the colours of what has such parts,
// of a picture upside down, which finds out for itself what is nearest, and of what is seen through.
#ifdef NOTHING
void main() {}
#else
uniform sampler2D uTex;
in vec2 vUvp;
in vec4 vColor;
#ifdef SHADOW
void main() {
  if (texture(uTex, vUvp).a * vColor.a < 0.5) discard;
}
#else
in vec3 vUvw;
#ifdef FIRST
void main() {
  if (texture(uTex, mix(vUvp, vUvw.xy / vUvw.z, style.y)).a * vColor.a < 0.5) discard;
}
#else
uniform highp sampler2DShadow uShadow;
uniform sampler2D uGlow;
uniform sampler2D uMirror;
uniform sampler2D uBeyond;
uniform highp sampler2D uFar;
in vec3 vLit;
in vec3 vSun;
in float vFog;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vShadow;
// 1 it is lit, 2 it is a window, 4 it is added; and how strongly it shines by itself.
flat in vec2 vLook;
// Relief, gloss, metal, and how bright the edge is; the wind has done its part.
flat in vec4 vSkin;
flat in uvec3 vLamps;
out vec4 outColor;

float bayer4(ivec2 p) {
  int i = (p.y & 3) * 4 + (p.x & 3);
  float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[i] + 0.5) / 16.0;
}

// The pixel, counted from the top left as WebGPU does, so that both backends have the same patterns.
ivec2 pixel() {
  return ivec2(int(gl_FragCoord.x), int(style2.z) - 1 - int(gl_FragCoord.y));
}

// A number from 0 to 1 that is another one for each pixel around.
float grain() {
  return fract(52.9829189 * fract(dot(vec2(pixel()), vec2(0.06711056, 0.00583715))));
}

// How much of the sun gets through the air between the eye and here: a few looks at its picture, not at the same places in neighbouring pixels.
float sunBetween(vec3 way, float far) {
  float looks = lightColor.w;
  float reach = min(far, fogParams.z);
  vec3 start = (shadowMat * vec4(eye.xyz, 1.0)).xyz;
  vec3 along = (shadowMat * vec4(way * reach, 0.0)).xyz;
  float first = grain();
  float open = 0.0;
  for (float i = 0.0; i < looks; i += 1.0) {
    vec3 at = start + along * ((i + first) / looks);
    bool inside = max(abs(at.x), abs(at.y)) < 1.0 && at.z < 1.0;
    open += inside ? textureLod(uShadow, vec3(at.xy * 0.5 + 0.5, at.z), 0.0) : 1.0;
  }
  return open / looks;
}

// How much of the sun arrives here: 1 all of it. Outside of the picture that the sun has taken there is no shadow, and it fades towards its edge.
float sunHere() {
  if (shadow.x < 0.5) return 1.0;
  vec3 at = vec3(vShadow.xy * 0.5 + 0.5, vShadow.z - shadow2.x);
  vec2 edge = abs(vShadow.xy);
  float far = max(edge.x, edge.y);
  if (far >= 1.0 || at.z >= 1.0) return 1.0;
  float free = 0.0;
  if (shadow.z > 0.5) {
    // Each look is at four places of the picture and between them.
    float near = shadow2.y * 0.85;
    free = (texture(uShadow, vec3(at.xy + vec2(near, near), at.z)) + texture(uShadow, vec3(at.xy + vec2(-near, near), at.z)) + texture(uShadow, vec3(at.xy + vec2(near, -near), at.z)) + texture(uShadow, vec3(at.xy - vec2(near, near), at.z))) * 0.25;
  } else {
    free = step(0.5, texture(uShadow, at));
  }
  return 1.0 - (1.0 - free) * shadow.y * (1.0 - smoothstep(0.8, 1.0, far));
}

float scatter(ivec2 p) {
  uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  return float((h ^ (h >> 16)) & 0xffffu) / 65535.0;
}

float hills(vec2 p) {
  vec2 whole = floor(p);
  vec2 f = p - whole;
  f = f * f * (3.0 - 2.0 * f);
  ivec2 c = ivec2(whole);
  float a = mix(scatter(c), scatter(c + ivec2(1, 0)), f.x);
  float b = mix(scatter(c + ivec2(0, 1)), scatter(c + ivec2(1, 1)), f.x);
  return mix(a, b, f.y);
}

// What a wet ground looks like: darker, and it shows what stands on it. In puddles clearly, on the stones between them drawn out to streaks.
vec3 wetted(vec3 c, vec3 t, float solid) {
  bool window = vLook.x > 1.5;
  if (wet2.y > 0.5) return c;
  if (!window && (wet.y <= 0.0 || vNormal.y < 0.9 * length(vNormal) || abs(vWorld.y - wet.x) > 0.3)) return c;
  vec2 p = vWorld.xz;
  float pool = window ? 1.0 : smoothstep(0.0, 0.07, wet.z - hills(p * 0.45) * 0.65 - hills(p * 1.7) * 0.35 - vSkin.x * (dot(t, vec3(0.3, 0.6, 0.1)) - 0.3) * 0.5);
  float through = window ? smoothstep(0.5, 1.0, solid) * wet2.w : 0.0;
  float strength = window ? 1.0 : wet.y;
  vec3 to = eye.xyz - vWorld;
  float far = max(length(to), 0.01);
  float slant = 1.0 - clamp(to.y / far, 0.0, 1.0);
  float shine = 0.35 + 0.65 * slant * slant * slant;
  vec2 moved = vec2(hills(p * 3.0 + vec2(0.7, 0.4) * wet2.z), hills(p * 3.0 + vec2(17.0, 5.0) - vec2(0.3, 0.6) * wet2.z)) - 0.5;
  vec2 at = gl_FragCoord.xy / style2.yz + moved * wet2.x * 0.25 / max(far, 2.0);
  float spread = wet.w * (1.0 - pool) * 0.16;
  vec4 seen = vec4(0.0);
  if (spread * style2.z < 0.5) {
    seen = textureLod(uMirror, at, 0.0);
  } else {
    float jitter = grain() - 0.5;
    float sum = 0.0;
    for (int i = -3; i <= 3; i++) {
      float k = (float(i) + jitter) / 3.5;
      float much = 1.0 - abs(k) * 0.85;
      vec4 m = textureLod(uMirror, at + vec2(0.0, k * spread), 0.0);
      float bright = max(m.r, max(m.g, m.b));
      seen += vec4(m.rgb * (1.0 + 1.5 * bright * bright * (1.0 - pool)), m.a) * much;
      sum += much;
    }
    seen /= sum;
  }
  if (through > 0.0) seen = mix(seen, textureLod(uBeyond, at, 0.0), through);
  float stones = mix(0.45, 1.0, smoothstep(0.05, 0.4, dot(t, vec3(0.3, 0.6, 0.1))));
  float amount = strength * shine * mix(stones * 0.7, 1.0, pool);
  amount = mix(amount, max(amount, 0.9), through);
  float dark = 1.0 - strength * mix(0.35, 0.6, pool);
  return c * dark * (1.0 - amount * seen.a) + seen.rgb * amount;
}

// The slope of a surface whose picture has dark parts that lie lower. \`size\` is that of the texture, the others are how things change to the right and down.
vec3 rough(vec3 n, vec2 uv, float height, vec2 size, vec2 ux, vec2 uy, vec3 px, vec3 py) {
  vec3 a = cross(py, n);
  vec3 b = cross(n, px);
  float side = dot(px, a) < 0.0 ? -1.0 : 1.0;
  vec3 along = (a * ux.x + b * uy.x) * side;
  vec3 across = (a * ux.y + b * uy.y) * side;
  float longest = max(dot(along, along), dot(across, across));
  if (longest < 1e-20) return n;
  vec2 far = max(vec2(1.0), max(abs(ux), abs(uy)) * size) / size;
  float right = dot(textureGrad(uTex, uv + vec2(far.x, 0.0), ux, uy).rgb, vec3(0.3, 0.59, 0.11)) - height;
  float down = dot(textureGrad(uTex, uv + vec2(0.0, far.y), ux, uy).rgb, vec3(0.3, 0.59, 0.11)) - height;
  return normalize(n - (along * right + across * down) * (vSkin.x * 7.0 / sqrt(longest)));
}

// How much of the light from all around reaches a place. What stands close to it takes some away: it is looked for in a picture of how far away everything is.
float openHere(vec3 n) {
  if (lightDir.w < 0.5) return 1.0;
  vec3 here = (view * vec4(vWorld, 1.0)).xyz;
  vec3 up = (view * vec4(n, 0.0)).xyz;
  float far = -here.z;
  float reach = clamp(far * 0.06, 0.5, 5.0);
  // Less than this is the surface itself, whose pixels are not looked at where they are.
  float least = 0.01 + far * 0.002;
  float turn = 6.2832 * grain();
  vec3 a = normalize(abs(up.y) < 0.9 ? cross(up, vec3(0.0, 1.0, 0.0)) : cross(up, vec3(1.0, 0.0, 0.0)));
  vec3 b = cross(up, a);
  vec2 round_ = vec2(cos(turn), sin(turn));
  float closed = 0.0;
  for (int i = 0; i < 8; i++) {
    float k = (float(i) + 0.5) / 8.0;
    vec3 to = (a * round_.x + b * round_.y) * sqrt(k) + up * sqrt(1.0 - k);
    // The angle between two seeds of a sunflower.
    round_ = vec2(round_.x * -0.737369 - round_.y * 0.675490, round_.x * 0.675490 - round_.y * 0.737369);
    vec4 at = proj * vec4(here + to * reach * (0.2 + 0.8 * fract(k * 7.0 + 0.3)), 1.0);
    vec2 uv = at.xy / at.w * 0.5 + 0.5;
    if (at.w <= 0.0 || min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) >= 1.0) continue;
    float gap = at.w - proj[3].z / (texelFetch(uFar, ivec2(uv * style2.yz), 0).r + proj[2].z);
    closed += smoothstep(least, least * 3.0, gap) * (1.0 - smoothstep(reach, reach * 2.0, gap));
  }
  return 1.0 - closed / 8.0;
}

// All the light on a surface with depth and gloss: what it scatters in its own colour, and what it throws back.
vec3 surface(vec3 own, vec3 n, vec3 v, float bright, float sunny, float open) {
  float wetness = wet.y * 0.3 * clamp(n.y * 0.5 + 0.7, 0.0, 1.0);
  float gloss = clamp(vSkin.y * mix(0.7, 1.1, bright) + (vSkin.y > 0.0 ? wetness : 0.0), 0.0, 0.92);
  float dull = 1.0 - gloss;
  vec3 back = mix(vec3(0.04), own, vSkin.z);
  vec3 soft = own * (1.0 - vSkin.z * 0.85);
  vec3 shiny;
  vec3 scattered = lampsOn(vWorld, n, v, dull, back, gloss > 0.0, vLamps, shiny);
  vec3 sum = soft * (shade(n) * open + scattered * (0.4 + 0.6 * open)) + shiny;
  if (sunny > 0.0) sum += lightColor.rgb * sunny * (soft * max(dot(n, lightDir.xyz), 0.0) + (gloss > 0.0 ? spark(n, v, lightDir.xyz, dull, back) : vec3(0.0)));
  if (gloss <= 0.0) return sum;
  // The sky and the ground in it, more of them where it is seen aslant.
  float edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
  return sum + shade(reflect(-v, n)) * (back + (max(vec3(gloss), back) - back) * edge) * gloss * bright * 1.6 * open;
}

// A thin light along the edge of a figure, as if something shone behind it: more of it where it looks up.
vec3 rim(vec3 n, vec3 v) {
  float aslant = 1.0 - max(dot(n, v), 0.0);
  return (ambient.rgb * 2.0 + 0.12) * (aslant * aslant * aslant * vSkin.w * (0.45 + 0.55 * clamp(n.y + 0.5, 0.0, 1.0)));
}

// What the air shows of the light between the eye and here: lamps with a glow around them, and a brighter side towards the sun.
vec3 air() {
  vec3 to = vWorld - eye.xyz;
  float far = length(to);
  vec3 way = to / max(far, 1e-4);
  vec3 sum = lightColor.rgb * pow(max(dot(way, lightDir.xyz), 0.0), 6.0) * (1.0 - exp(-far * 0.008)) * 0.6;
  if (fogParams.w > 0.5 && shadow.x > 0.5) {
    float open = sunBetween(way, far);
    float side = 0.12 + 0.88 * pow(max(dot(way, lightDir.xyz), 0.0), 3.0);
    sum = sum * mix(0.35, 1.0, open) + lightColor.rgb * open * side * (1.0 - exp(-min(far, fogParams.z) * 0.022)) * 0.55;
  }
  int count = int(shadow2.z);
  for (int i = 0; i < count; i++) {
    vec4 place = lamps[i * 3];
    vec3 l = place.xyz - eye.xyz;
    float along = dot(l, way);
    float aside = max(dot(l, l) - along * along, 0.0) + 0.04;
    float near = 1.0 - aside / (place.w * place.w);
    // Most lamps are nowhere near the line from the eye to here.
    if (near <= 0.0) continue;
    float off = sqrt(aside);
    sum += lamps[i * 3 + 2].rgb * (near * near * near * (atan((far - along) / off) + atan(along / off)) / (off + 0.5) * 0.13);
  }
  return sum * shadow2.w;
}

// The colour of a surface with all the light that is on it, before the ground is wet and the air is between. \`t\` is the texture, the rest how it changes.
vec3 litAs(vec4 t, vec2 uv, vec2 ux, vec2 uy, vec3 px, vec3 py) {
  if (style2.w < 0.5 || mod(vLook.x, 2.0) < 0.5) {
    vec3 light = vLit;
    if (max(vSun.r, max(vSun.g, vSun.b)) > 0.0) light += vSun * sunHere();
    return t.rgb * light;
  }
  vec3 own = t.rgb * vColor.rgb;
  vec3 n = normalize(vNormal);
  bool sunny = dot(n, lightDir.xyz) > -0.6 && max(lightColor.r, max(lightColor.g, lightColor.b)) > 0.0;
  float sun = sunny ? sunHere() : 0.0;
  if (vSkin.x + vSkin.y <= 0.0 || wet2.y > 0.5) {
    vec3 none;
    vec3 light = shade(n) + lampsOn(vWorld, n, n, 1.0, n, false, vLamps, none) + lightColor.rgb * max(dot(n, lightDir.xyz), 0.0) * sun;
    if (vSkin.w <= 0.0 || wet2.y > 0.5) return own * light;
    return own * light + rim(n, normalize(eye.xyz - vWorld));
  }
  vec3 v = normalize(eye.xyz - vWorld);
  if (dot(n, v) < 0.0) n = -n;
  float bright = dot(t.rgb, vec3(0.3, 0.59, 0.11));
  vec3 plain = n;
  if (vSkin.x > 0.0) n = rough(n, uv, bright, vec2(textureSize(uTex, 0)), ux, uy, px, py);
  vec3 lit = surface(own, n, v, bright, sun, openHere(n));
  return vSkin.w > 0.0 ? lit + rim(plain, v) : lit;
}

vec3 few(vec3 c) {
  float bits = style.z;
  if (bits < 0.5) return c;
  float levels = exp2(bits) - 1.0;
  float d = style.w > 0.5 ? (bayer4(pixel()) - 0.5) * style2.x : 0.0;
  return clamp(floor(clamp(c, 0.0, 1.0) * levels + 0.5 + d) / levels, 0.0, 1.0);
}

// How much a surface turns away from the eye: 0 it is seen from the front, 1 at the edge of the thing.
float aslant() {
  return 1.0 - min(abs(dot(normalize(vNormal), normalize(eye.xyz - vWorld))), 1.0);
}

void main() {
  vec2 uv = mix(vUvp, vUvw.xy / vUvw.z, style.y);
  vec4 t = texture(uTex, uv);
  vec3 glow = texture(uGlow, uv).rgb * vLook.y;
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  vec3 px = dFdx(vWorld), py = dFdy(vWorld);
  float a = t.a * vColor.a;
#ifdef CUT
  // A little less is cut than before, so that both agree about every pixel that is left.
  if (a < 0.49) discard;
#endif
#ifdef MIRRORED
  // A mirrored picture has only what stands above the ground.
  if (a < 0.5 || vWorld.y < wet.x + 0.02) discard;
#endif
  float edge = vSkin.w > 0.0 ? aslant() : 0.0;
  edge *= edge;
  if (vSkin.w > 0.0) glow *= mix(1.0, edge, vSkin.w);
  float fog = clamp(vFog, 0.0, 1.0);
#ifdef THROUGH
  // Glass and water, which are laid over what is behind them, and light that is added to it. They have no part in what is nearest.
  if (wet2.y > 0.5 && vWorld.y < wet.x + 0.02) discard;
  if (vLook.x > 3.5) outColor = vec4(t.rgb * vColor.rgb + glow, a * (vSkin.w > 0.0 ? mix(1.0, edge, vSkin.w) : 1.0) * (1.0 - fog));
  else outColor = vec4(few(mix(litAs(t, uv, ux, uy, px, py) + glow, fogColor.rgb, fog)), a + (1.0 - a) * edge * vSkin.w * t.a);
#else
  vec3 c = wetted(litAs(t, uv, ux, uy, px, py), t.rgb, a) + glow;
  c = mix(c, fogColor.rgb, fog);
  if (shadow2.w > 0.0 && wet2.y < 0.5) c += air();
  outColor = vec4(few(c), 1.0);
#endif
}
#endif
#endif
#endif
`;var _o=`// Retro 3D scene pass (GLSL ES 3.00 port of scene3d.wgsl). GLSL ES has no
// noperspective qualifier, so affine UVs are reconstructed from uv*w and w.
// SHADOW: the picture that the sun takes. FIRST: what is nearest in each pixel, before anything is coloured; a corner has to land where it lands later.
invariant gl_Position;
layout(std140) uniform Draw {
  mat4 model;
  mat4 normalMat;
  vec4 tint;
  vec4 drawFlags;
  vec4 skin;
  uvec4 reached;
};
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aColor;
#ifdef BENT
layout(location = 4) in uvec4 aBones;
layout(location = 5) in vec4 aWeights;
uniform highp sampler2D uBones;
// The three rows of a bone, one after the other, 256 bones in a line of the picture.
vec4 boneRow(uint bone, int row) {
  int at = int(drawFlags.z) + int(bone);
  return texelFetch(uBones, ivec2((at % 256) * 3 + row, at / 256), 0);
}
vec4 bend(int row) {
  return aWeights.x * boneRow(aBones.x, row) + aWeights.y * boneRow(aBones.y, row) + aWeights.z * boneRow(aBones.z, row) + aWeights.w * boneRow(aBones.w, row);
}
#endif
out vec2 vUvp;
out vec3 vUvw;
out vec4 vColor;
out vec3 vLit;
out vec3 vSun;
out float vFog;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vShadow;
flat out vec2 vLook;
flat out vec4 vSkin;
flat out uvec3 vLamps;
// The place on a side of a thing in metres, seen from where the side looks. A block, which reaches from -0.5 to 0.5, begins with a whole picture at a corner.
vec2 metres() {
  vec3 p = (aPos + 0.5) * vec3(length(model[0].xyz), length(model[1].xyz), length(model[2].xyz));
  vec3 n = abs(aNormal);
  if (n.y >= n.x && n.y >= n.z) return vec2(p.x, aNormal.y < 0.0 ? -p.z : p.z);
  if (n.x > n.z) return vec2(aNormal.x < 0.0 ? p.z : -p.z, -p.y);
  return vec2(aNormal.z < 0.0 ? -p.x : p.x, -p.y);
}
// The wind: the foot of a thing stands still, and the higher a part is, the more it moves. Leaves tremble a little on their own.
vec3 blown(vec3 at, float high) {
  float much = skin.w * clamp(high, 0.0, 12.0) * 0.02;
  float t = wet2.z;
  float slow = sin(t * 1.1 + at.x * 0.13 + at.z * 0.17) + 0.5 * sin(t * 2.3 + at.z * 0.31);
  float quick = sin(t * 5.3 + at.x * 3.1 + at.y * 2.3 + at.z * 2.7) * 0.35;
  return at + vec3(slow + quick, quick * 0.4, slow * 0.6 - quick) * much;
}
void main() {
#ifdef BENT
  vec4 r0 = bend(0), r1 = bend(1), r2 = bend(2);
  vec4 at = vec4(aPos, 1.0);
  vec4 world = vec4(dot(r0, at), dot(r1, at), dot(r2, at), 1.0);
#else
  vec4 world = model * vec4(aPos, 1.0);
  if (skin.w > 0.0 && (int(drawFlags.x) & 8) == 0) world.xyz = blown(world.xyz, aPos.y * length(model[1].xyz));
#endif
  vec2 uv = drawFlags.y > 0.0 ? metres() * drawFlags.y : aUv;
  vUvp = uv;
  vColor = vec4(aColor.rgb * tint.rgb, aColor.a * tint.a);
#ifdef SHADOW
  vec4 seen = shadowMat * world;
  gl_Position = vec4(seen.xy, seen.z * 2.0 - seen.w, seen.w);
#else
  vec4 viewPos = view * world;
  vec4 clip = proj * viewPos;
  vec2 res = style2.yz;
  float snap = style.x;
  if (snap > 0.0 && clip.w > 0.0) {
    vec2 px = (clip.xy / clip.w * 0.5 + 0.5) * res;
    vec2 snapped = floor(px / snap + 0.5) * snap;
    clip.xy = (snapped / res * 2.0 - 1.0) * clip.w;
  }
  // The core emits WebGPU clip space (z in [0, w]); GL expects [-w, w].
  gl_Position = vec4(clip.xy, clip.z * 2.0 - clip.w, clip.w);
  vUvw = vec3(uv * clip.w, clip.w);
#ifndef FIRST
  vWorld = world.xyz;
  vLit = vColor.rgb;
  vSun = vec3(0.0);
  vShadow = vec3(0.0);
#ifdef BENT
  vec3 n = normalize(vec3(dot(r0.xyz, aNormal), dot(r1.xyz, aNormal), dot(r2.xyz, aNormal)));
#else
  vec3 n = normalize((normalMat * vec4(aNormal, 0.0)).xyz);
#endif
  vNormal = n;
  int kind = int(drawFlags.x);
  vSkin = vec4(skin.xyz, (kind & 8) != 0 ? skin.w : 0.0);
  vLamps = reached.xyz;
  bool window = (kind & 2) != 0;
  bool lit = ambient.w > 0.5 && (kind & 1) == 0;
  vLook = vec2((lit ? 1.0 : 0.0) + (window ? 2.0 : 0.0) + ((kind & 16) != 0 ? 4.0 : 0.0), drawFlags.w);
  if (lit) {
    if (style2.w < 0.5) {
      vec3 none;
      vLit = vColor.rgb * (shade(n) + lampsOn(world.xyz, n, n, 1.0, n, false, reached.xyz, none));
      vSun = vColor.rgb * lightColor.rgb * max(dot(n, lightDir.xyz), 0.0);
    }
    if (shadow.x > 0.0) vShadow = (shadowMat * vec4(world.xyz + n * shadow.w, 1.0)).xyz;
  }
  vFog = fogColor.w > 0.5 && (kind & 4) == 0 ? (-viewPos.z - fogParams.x) / (fogParams.y - fogParams.x) : 0.0;
#endif
#endif
}
`;var Uo=`#version 300 es
precision highp float;
uniform sampler2D uAtlas;
in vec2 vUv;
in vec4 vColor;
out vec4 outColor;
void main() {
  vec4 t = texture(uAtlas, vUv) * vColor;
  if (t.a <= 0.0) discard;
  outColor = t;
}
`;var Fo=`#version 300 es
// 2D sprite pass: vertices arrive in virtual pixels (y down).
layout(std140) uniform SpriteUniforms {
  vec4 virtualSize;
};
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
layout(location = 2) in vec4 aColor;
out vec2 vUv;
out vec4 vColor;
void main() {
  vec2 ndc = vec2(aPos.x / virtualSize.x * 2.0 - 1.0, 1.0 - aPos.y / virtualSize.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
  vUv = aUv;
  vColor = aColor;
}
`;var Do=`#version 300 es
precision highp float;
precision highp int;
layout(std140) uniform SpriteUniforms {
  vec4 virtualSize;
};
uniform sampler2D uAtlas;
in vec2 vUv;
in vec4 vColor;
flat in ivec4 vRect;
out vec4 outColor;
vec4 pixel(ivec2 p) {
  vec4 t = texelFetch(uAtlas, clamp(p, vRect.xy, vRect.zw - 1), 0);
  return vec4(t.rgb * t.a, t.a);
}
void main() {
  vec2 p = vUv * vec2(textureSize(uAtlas, 0));
  vec2 w = max(fwidth(p), vec2(1e-5));
  if (virtualSize.z < 0.5) {
    // Hard pixels whose edges are as wide as one pixel of the screen.
    vec2 seam = floor(p + 0.5);
    p = seam + clamp((p - seam) / w, -0.5, 0.5);
  }
  vec2 q = p - 0.5;
  ivec2 i = ivec2(floor(q));
  vec2 f = q - floor(q);
  vec4 t = mix(mix(pixel(i), pixel(i + ivec2(1, 0)), f.x), mix(pixel(i + ivec2(0, 1)), pixel(i + ivec2(1, 1)), f.x), f.y);
  if (t.a <= 0.0) discard;
  outColor = vec4(t.rgb / t.a, t.a) * vColor;
}
`;var Lo=`#version 300 es
// Sprites that are drawn larger or smaller than they are: as sprite.vert, and each knows its place on its sheet, so that nothing of its neighbours shines in.
layout(std140) uniform SpriteUniforms {
  vec4 virtualSize;
};
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
layout(location = 2) in vec4 aColor;
layout(location = 3) in uvec4 aRect;
out vec2 vUv;
out vec4 vColor;
flat out ivec4 vRect;
void main() {
  vec2 ndc = vec2(aPos.x / virtualSize.x * 2.0 - 1.0, 1.0 - aPos.y / virtualSize.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
  vUv = aUv;
  vColor = aColor;
  vRect = ivec4(aRect);
}
`;var ut=(n,e,t=!1)=>e.clear!==void 0!==t?!1:n==="beyond"?e.beyond&&e.seen.mirror:!e.beyond&&e.seen[n==="first"?"here":n]&&(n!=="sun"||e.casts);function xr(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}function Sr(n){let e=[],t=n;for(;t.width>1||t.height>1;){let r=Math.max(1,t.width>>1),s=Math.max(1,t.height>>1),o=new Uint8Array(r*s*4),i=t.data;for(let a=0;a<s;a++){let c=a*2*t.width,l=Math.min(a*2+1,t.height-1)*t.width;for(let u=0;u<r;u++){let d=u*2,f=Math.min(d+1,t.width-1),p=[(c+d)*4,(c+f)*4,(l+d)*4,(l+f)*4],g=0,h=0,m=0,b=0;for(let y of p){let v=i[y+3];g+=i[y]*v,h+=i[y+1]*v,m+=i[y+2]*v,b+=v}let w=(a*r+u)*4;o[w]=b?Math.round(g/b):0,o[w+1]=b?Math.round(h/b):0,o[w+2]=b?Math.round(m/b):0,o[w+3]=Math.round(b/4)}}t={width:r,height:s,data:o},e.push(t)}return e}var K=class extends Error{},Io=4096;function Fn(n){let{width:e,height:t,data:r}=n;if(!Number.isInteger(e)||!Number.isInteger(t)||e<1||t<1||e>Io||t>Io)throw new K(`image size ${e}x${t} out of range`);if(r.byteLength!==e*t*4)throw new K("image data length does not match its size")}function Bo(n){if(n.vertices.length===0||n.vertices.length%9!==0)throw new K("mesh vertex data has a bad length");if(n.indices.length===0||n.indices.length%3!==0)throw new K("mesh index count must be a positive multiple of 3");let t=n.vertices.length/9;for(let r of n.indices)if(r>=t)throw new K(`mesh index ${r} out of range (${t} vertices)`);n.skin&&Hu(n.skin,t)}function Hu({bends:n,rest:e},t){let r=e.length/16;if(!Number.isInteger(r)||r<1||r>128)throw new K("a mesh bends with 1 to 128 bones");if(!e.every(Number.isFinite))throw new K("the rest of a bone has a number that is none");if(n.length!==t*8)throw new K("mesh skin data has a bad length");for(let s=0;s<n.length;s+=8)for(let o=0;o<4;o++)if(n[s+o]>=r)throw new K(`mesh bone ${n[s+o]} out of range (${r} bones)`)}function Oo(n,e){let{originX:t,originY:r,cellWidth:s,cellHeight:o,columns:i,frames:a}=n;if([t,r,s,o,i,a].some(l=>!Number.isInteger(l)||l<0))throw new K("atlas grid values must be integers >= 0");if(s===0||o===0||i===0||a===0)throw new K("atlas grid must have non-zero cells, columns and frames");let c=Math.ceil(a/i);if(t+Math.min(i,a)*s>e.width||r+c*o>e.height)throw new K("atlas grid exceeds the image")}function Co(n,e){if(!(!Number.isInteger(e)||e<0||e>=n.frames))return[n.originX+e%n.columns*n.cellWidth,n.originY+Math.floor(e/n.columns)*n.cellHeight,n.cellWidth,n.cellHeight]}var Er=class n{live=new Map;retired=new Set;nextHandle=1;generation=0;static key(e,t){return`${e}:${t}`}prepare(e,t,r,s){if(!Number.isInteger(t)||t<1||t>4294967295)throw new K(`${e} id ${t} must be an integer in 1..2^32-1`);let o=n.key(e,t);if(this.live.has(o))throw new K(`${e} ${t} already exists`);if(this.retired.has(o))throw new K(`${e} ${t} was destroyed and may not be reused this session`);return{kind:e,id:t,handle:this.nextHandle++,width:r,height:s,used:performance.now()}}commit(e){let t=n.key(e.kind,e.id);if(this.live.has(t)||this.retired.has(t))throw new K(`${e.kind} ${e.id} cannot be committed twice`);return this.live.set(t,e),this.generation++,e}create(e,t,r,s){return this.commit(this.prepare(e,t,r,s))}destroy(e,t){let r=n.key(e,t),s=this.live.get(r);if(!s)throw new K(`${e} ${t} does not exist`);return this.live.delete(r),this.retired.add(r),this.generation++,s}letGo(e,t){let r=this.destroy(e,t);return this.retired.delete(n.key(e,t)),r}get(e,t){return this.live.get(n.key(e,t))}has(e,t){return this.live.has(n.key(e,t))}get size(){return this.live.size}entries(){return[...this.live.values()]}resetSession(){this.live.clear(),this.retired.clear(),this.generation++}};var Xu=4,Dn=256;function No(n,e,t,r){let s=n.createShader(e);if(!s)throw new Error(`createShader failed for ${r}`);if(n.shaderSource(s,t),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS))throw new Error(`${r}: ${n.getShaderInfoLog(s)}`);return s}function Ve(n,e,t,r){let s=n.createProgram();if(!s)throw new Error(`createProgram failed for ${r}`);if(n.attachShader(s,No(n,n.VERTEX_SHADER,e,`${r}.vert`)),n.attachShader(s,No(n,n.FRAGMENT_SHADER,t,`${r}.frag`)),n.linkProgram(s),!n.getProgramParameter(s,n.LINK_STATUS))throw new Error(`${r}: ${n.getProgramInfoLog(s)}`);return s}function qu(n,e,t){let r={sun:"SHADOW",first:"FIRST",colour:"",mirrored:"MIRRORED",through:"THROUGH"}[n],s=n==="sun"||n==="first",o=(...i)=>i.filter(a=>a!=="").map(a=>`#define ${a}
`).join("");return{vert:o(e?"BENT":"",s?r:""),frag:o(s&&!t?"NOTHING":n==="colour"&&t?"CUT":r)}}var ju={uTex:0,uShadow:1,uBones:2,uMirror:3,uBeyond:4,uGlow:5,uFar:6},Ku=`#version 300 es
precision highp float;
precision highp int;
`,Ar=(n,e="")=>`${Ku}${e}${Po}${n}`;function z(n,e){if(n===null)throw new Error(`WebGL2: failed to create ${e}`);return n}var kr=class n{name="webgl2";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;spriteProg;smoothProg;meshPrograms=new Map;bones;boardProg;lightsProg;lightsSizeLoc;brightProg;blurProg;finishProg;compositeProg;compositeRectLoc;finishUbo;rectVbo;rectSize=0;boardVao;lightVao;looseVbo;samplers;linear;shadowMap;farMap;noShadow;picture;side="picture";frame=0;spriteUbo;frameUbo;drawUbo;spriteVao;spriteVbo;spriteIbo;emptyVao;spriteVboSize=0;spriteIboSize=0;outputCleared=!1;outW=0;outH=0;static create(e,t,r){let s=e.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,...r&&{powerPreference:r}});if(!s)throw new Error("WebGL2 is not available in this browser");let o=new n(s);return e.addEventListener("webglcontextlost",()=>{o.lostReason||o.destroyed||(o.lostReason="WebGL2 context lost",t.onLost(o.lostReason))}),o}lostReason;destroyed=!1;gl;constructor(e){this.gl=e;let t=e.getExtension("WEBGL_debug_renderer_info");this.notes.push(`renderer: ${t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER)}`),this.spriteProg=Ve(e,Fo,Uo,"sprite"),this.smoothProg=Ve(e,Lo,Do,"sprite-smooth"),this.meshProgram("colour",!1,!1),this.boardProg=Ve(e,Ar(So),Ar(xo),"billboard"),this.lightsProg=Ve(e,Ro,To,"lights2d"),this.lightsSizeLoc=e.getUniformLocation(this.lightsProg,"uSize"),this.brightProg=Ve(e,vr,Un.replace("precision",`#define BRIGHT
precision`),"bright"),this.blurProg=Ve(e,vr,Un,"blur"),this.finishProg=Ve(e,vr,ko,"finish"),this.compositeProg=Ve(e,Ao,Eo,"composite"),this.compositeRectLoc=e.getUniformLocation(this.compositeProg,"uRect");let r=[[this.spriteProg,"SpriteUniforms",0],[this.smoothProg,"SpriteUniforms",0],[this.boardProg,"Frame",1],[this.finishProg,"Finish",3]];for(let[a,c,l]of r)e.uniformBlockBinding(a,e.getUniformBlockIndex(a,c),l);let s=[[this.spriteProg,"uAtlas",0],[this.smoothProg,"uAtlas",0],[this.boardProg,"uTex",0],[this.compositeProg,"uSrc",0],[this.brightProg,"uSrc",0],[this.blurProg,"uSrc",0],[this.finishProg,"uSrc",0],[this.finishProg,"uGlow",1]];for(let[a,c,l]of s)e.useProgram(a),e.uniform1i(e.getUniformLocation(a,c),l);this.spriteUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.spriteUbo),e.bufferData(e.UNIFORM_BUFFER,16,e.DYNAMIC_DRAW),this.frameUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.frameUbo),e.bufferData(e.UNIFORM_BUFFER,We,e.DYNAMIC_DRAW),this.drawUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.drawUbo),e.bufferData(e.UNIFORM_BUFFER,kt,e.DYNAMIC_DRAW),this.finishUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.finishUbo),e.bufferData(e.UNIFORM_BUFFER,576,e.DYNAMIC_DRAW),this.spriteVao=z(e.createVertexArray(),"vao"),this.spriteVbo=z(e.createBuffer(),"buffer"),this.spriteIbo=z(e.createBuffer(),"buffer"),e.bindVertexArray(this.spriteVao),e.bindBuffer(e.ARRAY_BUFFER,this.spriteVbo),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,this.spriteIbo),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,Re,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,Re,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Re,16),this.rectVbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.rectVbo),e.vertexAttribIPointer(3,4,e.UNSIGNED_SHORT,at,0),e.bindVertexArray(null),this.emptyVao=z(e.createVertexArray(),"vao"),this.looseVbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.looseVbo),this.boardVao=z(e.createVertexArray(),"vao"),e.bindVertexArray(this.boardVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,3,e.FLOAT,!1,Fe,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,Fe,12),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Fe,20),this.lightVao=z(e.createVertexArray(),"vao"),e.bindVertexArray(this.lightVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,2,e.FLOAT,!1,28,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,28,8),e.vertexAttribPointer(2,3,e.FLOAT,!1,28,16),e.bindVertexArray(null);let o=e.getExtension("EXT_texture_filter_anisotropic"),i=(a,c,l)=>{let u=z(e.createSampler(),"sampler");e.samplerParameteri(u,e.TEXTURE_MAG_FILTER,a?e.LINEAR:e.NEAREST),e.samplerParameteri(u,e.TEXTURE_MIN_FILTER,a?l?e.LINEAR_MIPMAP_LINEAR:e.LINEAR:e.NEAREST);let d=c?e.REPEAT:e.CLAMP_TO_EDGE;return e.samplerParameteri(u,e.TEXTURE_WRAP_S,d),e.samplerParameteri(u,e.TEXTURE_WRAP_T,d),l&&o&&e.samplerParameterf(u,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,e.getParameter(o.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),u};this.samplers=[i(!1,!1,!1),i(!1,!0,!1),i(!0,!1,!0),i(!0,!0,!0)],this.linear=i(!0,!1,!1),this.noShadow=this.depthTexture(1,1,!0),this.black=this.uploadTexture({width:1,height:1,data:new Uint8Array(4)},!1,!1),this.white={texture:this.uploadTexture({width:1,height:1,data:new Uint8Array([255,255,255,255])},!1,!1),repeat:!1}}startProgram(e,t,r){let s=this.gl,o=`${e}${t?"-bent":""}${r?"-holes":""}`,i=this.meshPrograms.get(o);if(!i){let{vert:a,frag:c}=qu(e,t,r),l=z(s.createProgram(),"program"),u=[[s.VERTEX_SHADER,Ar(_o,a)],[s.FRAGMENT_SHADER,Ar(Mo,c)]].map(([d,f])=>{let p=z(s.createShader(d),"shader");return s.shaderSource(p,f),s.compileShader(p),s.attachShader(l,p),p});s.linkProgram(l),i={program:l,shaders:u,ready:!1},this.meshPrograms.set(o,i)}return i}meshProgram(e,t,r){let s=this.gl,o=this.startProgram(e,t,r&&e!=="mirrored"&&e!=="through");if(o.ready)return o.program;if(!s.getProgramParameter(o.program,s.LINK_STATUS)){let i=o.shaders.map(a=>s.getShaderInfoLog(a)).find(a=>a)??s.getProgramInfoLog(o.program);throw new Error(`scene3d-${e}${t?"-bent":""}: ${i}`)}for(let i of o.shaders)s.deleteShader(i);for(let[i,a]of[["Frame",1],["Draw",2]]){let c=s.getUniformBlockIndex(o.program,i);c!==s.INVALID_INDEX&&s.uniformBlockBinding(o.program,c,a)}s.useProgram(o.program);for(let[i,a]of Object.entries(ju))s.uniform1i(s.getUniformLocation(o.program,i),a);return o.ready=!0,o.program}warm(e){for(let t of[!1,!0])for(let r of["sun","first","colour"])this.startProgram(r,e,t);this.startProgram("through",e,!1)}writeBones(e,t){let r=this.gl,s=Math.ceil(t/Dn),o=s*Dn*De,i=e;i.length<o&&(i=new Float32Array(o),i.set(e)),this.bones||(this.bones=z(r.createTexture(),"texture"),this.source(2,this.bones,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,0)),this.source(2,this.bones,null),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.texImage2D(r.TEXTURE_2D,0,r.RGBA32F,Dn*3,s,0,r.RGBA,r.FLOAT,i),r.activeTexture(r.TEXTURE0)}uploadTexture(e,t,r){let s=this.gl,o=z(s.createTexture(),"texture");s.bindTexture(s.TEXTURE_2D,o),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,e.width,e.height,0,s.RGBA,s.UNSIGNED_BYTE,e.data),r?Sr(e).forEach((a,c)=>{s.texImage2D(s.TEXTURE_2D,c+1,s.RGBA8,a.width,a.height,0,s.RGBA,s.UNSIGNED_BYTE,a.data)}):s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAX_LEVEL,0),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.NEAREST);let i=t?s.REPEAT:s.CLAMP_TO_EDGE;return s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,i),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,i),o}depthTexture(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0);let o=z(s.createTexture(),"texture");return s.bindTexture(s.TEXTURE_2D,o),s.texStorage2D(s.TEXTURE_2D,1,s.DEPTH_COMPONENT24,e,t),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),r&&(s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_FUNC,s.LEQUAL)),o}createTexture(e,t,r,s){this.textures.set(e,{texture:this.uploadTexture(t,r,s),repeat:r})}destroyTexture(e){let t=this.textures.get(e);t&&this.gl.deleteTexture(t.texture),this.textures.delete(e)}createMesh(e,t){let r=this.gl,s=z(r.createVertexArray(),"vao"),o=z(r.createBuffer(),"buffer"),i=z(r.createBuffer(),"buffer");r.bindVertexArray(s),r.bindBuffer(r.ARRAY_BUFFER,o),r.bufferData(r.ARRAY_BUFFER,t.vertices,r.STATIC_DRAW),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,i),r.bufferData(r.ELEMENT_ARRAY_BUFFER,t.indices,r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,3,r.FLOAT,!1,36,0),r.enableVertexAttribArray(1),r.vertexAttribPointer(1,3,r.FLOAT,!1,36,12),r.enableVertexAttribArray(2),r.vertexAttribPointer(2,2,r.FLOAT,!1,36,24),r.enableVertexAttribArray(3),r.vertexAttribPointer(3,4,r.UNSIGNED_BYTE,!0,36,32);let a;this.warm(t.skin!==void 0),t.skin&&(a=z(r.createBuffer(),"buffer"),r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferData(r.ARRAY_BUFFER,t.skin.bends,r.STATIC_DRAW),r.enableVertexAttribArray(4),r.vertexAttribIPointer(4,4,r.UNSIGNED_BYTE,8,0),r.enableVertexAttribArray(5),r.vertexAttribPointer(5,4,r.UNSIGNED_BYTE,!0,8,4)),r.bindVertexArray(null);let c=t.indices instanceof Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT;this.meshes.set(e,{vao:s,vbo:o,ibo:i,skin:a,indexType:c,indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t&&(this.gl.deleteVertexArray(t.vao),this.gl.deleteBuffer(t.vbo),this.gl.deleteBuffer(t.ibo),t.skin&&this.gl.deleteBuffer(t.skin)),this.meshes.delete(e)}shadows(e){return this.shadowMap?.width!==e&&(this.shadowMap=this.depthPicture(this.shadowMap,e,e,!0)),this.shadowMap}depthPicture(e,t,r,s){let o=this.gl;e&&(o.deleteFramebuffer(e.fbo),o.deleteTexture(e.depth));let i=this.depthTexture(t,r,s),a=z(o.createFramebuffer(),"framebuffer");if(o.bindFramebuffer(o.FRAMEBUFFER,a),o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,i,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer for shadows");return{fbo:a,depth:i,width:t,height:r}}target(e,t,r){let s=`${e}${t}x${r}`,o=this.targets.get(s);if(o)return this.targets.delete(s),this.targets.set(s,o),o.used=this.frame,o;let i=this.gl;i.activeTexture(i.TEXTURE0);let a=e==="many"?Math.min(4,i.getParameter(i.MAX_SAMPLES)):0,c=z(i.createFramebuffer(),"framebuffer");i.bindFramebuffer(i.FRAMEBUFFER,c);let l=(f,p)=>{let g=z(i.createRenderbuffer(),"renderbuffer");return i.bindRenderbuffer(i.RENDERBUFFER,g),a?i.renderbufferStorageMultisample(i.RENDERBUFFER,a,f,t,r):i.renderbufferStorage(i.RENDERBUFFER,f,t,r),i.framebufferRenderbuffer(i.FRAMEBUFFER,p,i.RENDERBUFFER,g),g},u=[],d;if(a?u.push(l(i.RGBA8,i.COLOR_ATTACHMENT0)):(d=z(i.createTexture(),"texture"),i.bindTexture(i.TEXTURE_2D,d),i.texStorage2D(i.TEXTURE_2D,1,i.RGBA8,t,r),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,d,0)),(a||e==="scene"||e==="mirror"||e==="beyond")&&u.push(l(i.DEPTH_COMPONENT24,i.DEPTH_ATTACHMENT)),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer");i.bindFramebuffer(i.FRAMEBUFFER,null),o={fbo:c,color:d,buffers:u,width:t,height:r,used:this.frame},this.targets.set(s,o);for(let[f,p]of this.targets){if(this.targets.size<=Xu)break;if(p.used!==this.frame){i.deleteFramebuffer(p.fbo),p.color&&i.deleteTexture(p.color);for(let g of p.buffers)i.deleteRenderbuffer(g);this.targets.delete(f)}}return o}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){this.outW=e,this.outH=t,this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++}bindTarget(e,t,r){let s=this.gl;s.bindFramebuffer(s.FRAMEBUFFER,e.fbo),s.viewport(0,0,e.width,e.height);let[o,i,a,c]=t===void 0?[0,0,0,0]:xr(t);s.clearColor(o*c,i*c,a*c,c),s.clearDepth(1),s.depthMask(!0),s.clear(s.COLOR_BUFFER_BIT|(r?s.DEPTH_BUFFER_BIT:0))}composite(e,t,r="over"){let s=this.gl,o=this.picture;if(o){let i=this.target(this.side,o.width,o.height);s.bindFramebuffer(s.FRAMEBUFFER,i.fbo),s.viewport(0,0,i.width,i.height),this.lay(e,[-1,-1,1,1],r,o.smooth&&e.height!==i.height)}else s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,this.outW,this.outH),this.lay(e,t,r,!1)}lay(e,t,r,s){let o=this.gl;if(!e.color)throw new Error("WebGL2: a target that cannot be read");this.outputCleared||(o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),this.outputCleared=!0),o.disable(o.DEPTH_TEST),o.disable(o.CULL_FACE),o.enable(o.BLEND),r==="light"?o.blendFuncSeparate(o.DST_COLOR,o.ZERO,o.ZERO,o.ONE):o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA),o.useProgram(this.compositeProg),o.uniform4f(this.compositeRectLoc,t[0],t[1],t[2],t[3]),this.source(0,e.color,s?this.linear:null),this.four()}source(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,t),s.bindSampler(e,r)}four(){let e=this.gl;e.bindVertexArray(this.emptyVao),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null),e.bindSampler(0,null),e.bindSampler(1,null)}blend(e){let t=this.gl;e===1?t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ZERO,t.ONE):t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA)}spritePass({batch:e,width:t,height:r,filter:s,clear:o,textureFor:i,rect:a}){let c=this.gl,{header:l}=e,u=this.target("pass",t,r);if(this.bindTarget(u,o,!1),c.disable(c.DEPTH_TEST),c.disable(c.CULL_FACE),e.indexCount>0){c.useProgram(s==="none"?this.spriteProg:this.smoothProg),c.bindBuffer(c.UNIFORM_BUFFER,this.spriteUbo),c.bufferSubData(c.UNIFORM_BUFFER,0,new Float32Array([l.virtualWidth,l.virtualHeight,s==="smooth"?1:0,0])),c.bindBufferBase(c.UNIFORM_BUFFER,0,this.spriteUbo),c.bindVertexArray(this.spriteVao),this.giveRects(s==="none"?void 0:e);let d=e.vertexCount*Re;c.bindBuffer(c.ARRAY_BUFFER,this.spriteVbo),d>this.spriteVboSize&&(this.spriteVboSize=2**Math.ceil(Math.log2(d)),c.bufferData(c.ARRAY_BUFFER,this.spriteVboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ARRAY_BUFFER,0,e.vertices,0,e.vertexCount*(Re/4));let f=e.indexCount*4;f>this.spriteIboSize&&(this.spriteIboSize=2**Math.ceil(Math.log2(f)),c.bufferData(c.ELEMENT_ARRAY_BUFFER,this.spriteIboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ELEMENT_ARRAY_BUFFER,0,e.indices,0,e.indexCount),c.enable(c.BLEND),c.activeTexture(c.TEXTURE0);for(let p of e.batches){let g=this.textures.get(i(p.atlasId));g&&(this.blend(p.blend),c.bindTexture(c.TEXTURE_2D,g.texture),c.drawElements(c.TRIANGLES,p.indexCount,c.UNSIGNED_INT,p.firstIndex*4))}c.bindVertexArray(null)}this.composite(u,a)}giveRects(e){let t=this.gl;if(!e?.rects){t.disableVertexAttribArray(3);return}t.enableVertexAttribArray(3),t.bindBuffer(t.ARRAY_BUFFER,this.rectVbo);let r=e.vertexCount*at;r>this.rectSize&&(this.rectSize=2**Math.ceil(Math.log2(r)),t.bufferData(t.ARRAY_BUFFER,this.rectSize,t.DYNAMIC_DRAW)),t.bufferSubData(t.ARRAY_BUFFER,0,e.rects,0,e.vertexCount*4)}scenePass(e){let t=this.gl;t.enable(t.DEPTH_TEST),t.depthFunc(t.LESS),t.depthMask(!0),t.disable(t.BLEND),t.frontFace(t.CCW),t.cullFace(t.BACK),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms),t.bindBufferBase(t.UNIFORM_BUFFER,1,this.frameUbo),this.source(3,this.black,null),this.source(4,this.black,null),this.source(6,this.black,null),t.bindBufferBase(t.UNIFORM_BUFFER,2,this.drawUbo),e.boneCount>0&&this.writeBones(e.bones,e.boneCount);let r=this.noShadow;if(e.shadowSize>0){let i=this.shadows(e.shadowSize);this.source(1,this.noShadow,null),t.bindFramebuffer(t.FRAMEBUFFER,i.fbo),t.viewport(0,0,i.width,i.height),t.clearDepth(1),t.clear(t.DEPTH_BUFFER_BIT),this.drawMeshes(e,"sun","sun",!0),r=i.depth}if(e.mirrored){let{width:i,height:a,here:c,beyond:l}=e.mirrored;this.source(1,r,null),[this.drawMirrored("mirror",i,a,c,e),l&&this.drawMirrored("beyond",i,a,l,e)].forEach((d,f)=>{d?.color&&this.source(3+f,d.color,this.linear)}),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms)}let s=this.target("scene",e.width,e.height),o=e.antialias?this.target("many",e.width,e.height):s;this.bindTarget(o,e.clear,!0),t.colorMask(!1,!1,!1,!1),t.enable(t.POLYGON_OFFSET_FILL),t.polygonOffset(.05,4),this.drawMeshes(e,"first","first",!1),t.disable(t.POLYGON_OFFSET_FILL),t.colorMask(!0,!0,!0,!0),e.contact&&this.source(6,this.farFrom(o),null),t.bindFramebuffer(t.FRAMEBUFFER,o.fbo),this.source(1,r,null),t.depthFunc(t.LEQUAL),this.drawMeshes(e,"here","colour",!1),this.drawThrough(e,"here"),e.billboards&&this.drawBillboards(e.billboards,e),t.bindVertexArray(null);for(let i of[0,3,4,5,6])t.bindSampler(i,null);o!==s&&(t.bindFramebuffer(t.READ_FRAMEBUFFER,o.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,s.fbo),t.blitFramebuffer(0,0,s.width,s.height,0,0,s.width,s.height,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null)),this.composite(s,e.rect)}farFrom(e){let t=this.gl,{width:r,height:s}=e;return(this.farMap?.width!==r||this.farMap.height!==s)&&(this.farMap=this.depthPicture(this.farMap,r,s,!1)),t.bindFramebuffer(t.READ_FRAMEBUFFER,e.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,this.farMap.fbo),t.blitFramebuffer(0,0,r,s,0,0,r,s,t.DEPTH_BUFFER_BIT,t.NEAREST),this.farMap.depth}drawMirrored(e,t,r,s,o){let i=this.gl,a=this.target(e,t,r);return this.bindTarget(a,o.clear,!0),i.bindBuffer(i.UNIFORM_BUFFER,this.frameUbo),i.bufferSubData(i.UNIFORM_BUFFER,0,s),this.drawMeshes(o,e,"mirrored",!0),this.drawThrough(o,e),o.billboards&&e==="mirror"&&this.drawBillboards(o.billboards,o),a}drawMeshes(e,t,r,s){e.draws.forEach((o,i)=>{ut(t,o)&&this.drawMesh(e,i,r,s||o.doubleSided)})}drawThrough(e,t){let r=this.gl;if(e.through.length!==0){r.enable(r.BLEND),r.depthMask(!1);for(let s of e.through){let o=e.draws[s];ut(t,o,!0)&&(this.blend(o.clear==="light"?1:0),this.drawMesh(e,s,"through",o.doubleSided))}r.depthMask(!0),r.disable(r.BLEND)}}drawMesh(e,t,r,s){let o=this.gl,i=e.draws[t],a=this.meshes.get(i.meshHandle);if(!a)return;o.useProgram(this.meshProgram(r,i.bent,i.holes));let c=i.textureHandle&&this.textures.get(i.textureHandle)||this.white;s?o.disable(o.CULL_FACE):o.enable(o.CULL_FACE),o.bindBuffer(o.UNIFORM_BUFFER,this.drawUbo),o.bufferSubData(o.UNIFORM_BUFFER,0,e.drawUniforms,t*ze/4,kt/4);let l=e.smooth&&c!==this.white,u=this.samplers[(l?2:0)+(c.repeat?1:0)]??null;r!=="sun"&&r!=="first"&&this.source(5,i.glowHandle&&this.textures.get(i.glowHandle)?.texture||this.black,u),this.source(0,c.texture,u),o.bindVertexArray(a.vao),o.drawElements(o.TRIANGLES,a.indexCount,a.indexType,0)}drawBillboards(e,t){let r=this.gl;r.useProgram(this.boardProg),r.bindVertexArray(this.boardVao),r.bindBuffer(r.ARRAY_BUFFER,this.looseVbo),r.bufferData(r.ARRAY_BUFFER,e.vertices,r.STREAM_DRAW,0,e.vertexCount*(Fe/4)),r.disable(r.CULL_FACE),r.enable(r.BLEND),r.depthMask(!1);for(let s of e.batches){let o=s.atlasId===0?this.white:this.textures.get(t.textureFor(s.atlasId));o&&(this.blend(s.blend),this.source(0,o.texture,t.smooth?this.linear:null),r.drawArrays(r.TRIANGLES,s.firstIndex,s.indexCount))}r.depthMask(!0),r.disable(r.BLEND)}lightsPass(e){let t=this.gl,r=this.target("pass",e.width,e.height);this.bindTarget(r,(e.ambient|4278190080)>>>0,!1),t.disable(t.DEPTH_TEST),t.disable(t.CULL_FACE),e.vertexCount>0&&(t.useProgram(this.lightsProg),t.uniform2f(this.lightsSizeLoc,e.virtualWidth,e.virtualHeight),t.bindVertexArray(this.lightVao),t.bindBuffer(t.ARRAY_BUFFER,this.looseVbo),t.bufferData(t.ARRAY_BUFFER,e.vertices,t.STREAM_DRAW,0,e.vertexCount*(28/4)),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),t.drawArrays(t.TRIANGLES,0,e.vertexCount),t.bindVertexArray(null)),this.composite(r,e.rect,"light")}finishPass({uniforms:e,glow:t}){let r=this.gl,s=this.picture;if(!s)throw new Error("a finish needs a picture");let o=this.target(this.side,s.width,s.height);if(!o.color)return;this.outputCleared||(this.bindTarget(o,4278190080,!1),this.outputCleared=!0),r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.BLEND);let i=o.color;if(t){let c=this.target("glow",t.width,t.height),l=this.target("blur",t.width,t.height),u=(d,f,p,g,h,m)=>{r.bindFramebuffer(r.FRAMEBUFFER,p.fbo),r.viewport(0,0,p.width,p.height),r.useProgram(d),r.uniform4f(r.getUniformLocation(d,"uStep"),g,h,m,0),f.color&&this.source(0,f.color,this.linear),this.four()};u(this.brightProg,o,c,1/t.width,1/t.height,t.threshold),u(this.blurProg,c,l,t.stride/t.width,0,0),u(this.blurProg,l,c,0,t.stride/t.height,0),c.color&&(i=c.color)}this.side=this.side==="picture"?"other":"picture";let a=this.target(this.side,s.width,s.height);r.bindFramebuffer(r.FRAMEBUFFER,a.fbo),r.viewport(0,0,a.width,a.height),r.useProgram(this.finishProg),r.bindBuffer(r.UNIFORM_BUFFER,this.finishUbo),r.bufferSubData(r.UNIFORM_BUFFER,0,e),r.bindBufferBase(r.UNIFORM_BUFFER,3,this.finishUbo),this.source(0,o.color,null),this.source(1,i,this.linear),this.four()}async endFrame(e){let t=this.gl,r=this.picture;if(r&&this.outputCleared){let l=this.target(this.side,r.width,r.height);this.picture=void 0,this.outputCleared=!1,t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),this.lay(l,r.rect,"over",r.smooth)}if(this.outputCleared||(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)),!e)return;let s=t.getError();if(s!==t.NO_ERROR)throw new Error(`WebGL2 error 0x${s.toString(16)} during the frame`);let o=this.outW,i=this.outH,a=new Uint8Array(o*i*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,o,i,t.RGBA,t.UNSIGNED_BYTE,a);let c=new Uint8Array(o*i*4);for(let l=0;l<i;l++)c.set(a.subarray((i-1-l)*o*4,(i-l)*o*4),l*o*4);for(let l=3;l<c.length;l+=4)c[l]=255;return{width:o,height:i,data:c}}isLost(){return Promise.resolve(this.gl.isContextLost())}destroy(){this.destroyed=!0,this.gl.isContextLost()||this.gl.getExtension("WEBGL_lose_context")?.loseContext()}};var $o=`// Upscales a low-resolution pass target onto the output with nearest sampling.
struct CompositeUniforms {
  rect: vec4f, // x0, y0, x1, y1 in NDC
};
@group(0) @binding(0) var<uniform> u: CompositeUniforms;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var srcSampler: sampler;

struct VsOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs(@builtin(vertex_index) vi: u32) -> VsOut {
  let corner = vec2f(f32(vi & 1u), f32((vi >> 1u) & 1u));
  var o: VsOut;
  o.pos = vec4f(mix(u.rect.xy, u.rect.zw, corner), 0.0, 1.0);
  o.uv = vec2f(corner.x, 1.0 - corner.y);
  return o;
}

@fragment
fn fs(i: VsOut) -> @location(0) vec4f {
  return textureSample(src, srcSampler, i.uv);
}
`;var Wo=`// What changes a whole picture: the lights of a 2D picture, glow, vignette, grain, a fade, and the colours of a palette.
struct CornerOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn corner(@builtin(vertex_index) vi: u32) -> CornerOut {
  let at = vec2f(f32(vi & 1u), f32((vi >> 1u) & 1u));
  return CornerOut(vec4f(at * 2.0 - 1.0, 0.0, 1.0), vec2f(at.x, 1.0 - at.y));
}

@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var srcSampler: sampler;

// Two steps of the glow: a small picture of what is bright, and that blurred in one direction.
@group(1) @binding(0) var<uniform> stride: vec4f;

@fragment
fn bright(i: CornerOut) -> @location(0) vec4f {
  // stride: the size of a pixel of the small picture, and how bright it must be.
  var sum = vec3f(0.0);
  for (var y = 0; y < 4; y++) {
    for (var x = 0; x < 4; x++) {
      let c = textureSampleLevel(src, srcSampler, i.uv + (vec2f(f32(x), f32(y)) - 1.5) * 0.25 * stride.xy, 0.0).rgb;
      let b = max(c.r, max(c.g, c.b));
      sum += c * clamp((b - stride.z) / (1.0 - stride.z + 1e-3), 0.0, 1.0);
    }
  }
  return vec4f(sum / 16.0, 1.0);
}

@fragment
fn blur(i: CornerOut) -> @location(0) vec4f {
  // stride: from one place that is looked at to the next. The outermost is three times the usual deviation away.
  var sum = vec3f(0.0);
  var all = 0.0;
  for (var k = -8; k <= 8; k++) {
    let x = f32(k) * 0.375;
    let w = exp(-0.5 * x * x);
    sum += textureSampleLevel(src, srcSampler, i.uv + stride.xy * f32(k), 0.0).rgb * w;
    all += w;
  }
  return vec4f(sum / all, 1.0);
}

struct Finish {
  amounts: vec4f, // glow, vignette, grain, fade
  colors: vec4f,  // palette: how many, how they are found, dither; seed
  fadeTo: vec4f,
  size: vec4f,    // width, height, pixels in a grain, bars
  palette: array<vec4f, 32>,
};
@group(1) @binding(0) var<uniform> fin: Finish;
@group(1) @binding(1) var glowTex: texture_2d<f32>;

fn bayer4(p: vec2u) -> f32 {
  var m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[(p.y % 4u) * 4u + (p.x % 4u)] + 0.5) / 16.0;
}

fn noise(p: vec3u) -> f32 {
  var h = p.x * 374761393u + p.y * 668265263u + p.z * 2246822519u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = (h ^ (h >> 16u)) * 2654435769u;
  return f32(h >> 16u) / 65535.0;
}

@fragment
fn finish(i: CornerOut) -> @location(0) vec4f {
  var c = textureSampleLevel(src, srcSampler, i.uv, 0.0).rgb;
  let cell = vec2u(i.pos.xy) / u32(fin.size.z);
  if (fin.amounts.x > 0.0) {
    let glow = clamp(textureSampleLevel(glowTex, srcSampler, i.uv, 0.0).rgb * fin.amounts.x, vec3f(0.0), vec3f(1.0));
    c = 1.0 - (1.0 - c) * (1.0 - glow);
  }
  if (fin.amounts.y > 0.0) {
    c *= 1.0 - fin.amounts.y * smoothstep(0.35, 1.0, length(i.uv * 2.0 - 1.0) * 0.7071);
  }
  if (fin.size.w > 0.0 && abs(i.uv.y - 0.5) > 0.5 - 0.5 * fin.size.w) {
    c = vec3f(0.0);
  }
  if (fin.amounts.z > 0.0) {
    c += (noise(vec3u(cell, u32(fin.colors.w))) - 0.5) * fin.amounts.z * 0.4;
  }
  c = clamp(mix(clamp(c, vec3f(0.0), vec3f(1.0)), fin.fadeTo.rgb, fin.amounts.w), vec3f(0.0), vec3f(1.0));
  let count = i32(fin.colors.x);
  if (count > 0) {
    let d = (bayer4(cell) - 0.5) * fin.colors.z;
    let steps = f32(count - 1);
    if (fin.colors.y < 1.5) {
      let light = dot(c, vec3f(0.299, 0.587, 0.114));
      c = fin.palette[i32(clamp(floor(light * steps + 0.5 + d), 0.0, steps))].rgb;
    } else {
      let want = c + d / steps;
      var best = fin.palette[0].rgb;
      var least = 1e9;
      for (var k = 0; k < count; k++) {
        let off = (fin.palette[k].rgb - want) * vec3f(0.55, 0.77, 0.34);
        let far = dot(off, off);
        if (far < least - 1e-6) {
          least = far;
          best = fin.palette[k].rgb;
        }
      }
      c = best;
    }
  }
  return vec4f(c, 1.0);
}

// Lights of a 2D picture, in virtual pixels (y down).
struct LightOut {
  @builtin(position) pos: vec4f,
  @location(0) at: vec2f,
  @location(1) color: vec3f,
};

@group(0) @binding(0) var<uniform> lit: vec4f;

@vertex
fn lightVs(@location(0) p: vec2f, @location(1) at: vec2f, @location(2) color: vec3f) -> LightOut {
  return LightOut(vec4f(p.x / lit.x * 2.0 - 1.0, 1.0 - p.y / lit.y * 2.0, 0.0, 1.0), at, color);
}

@fragment
fn lightFs(i: LightOut) -> @location(0) vec4f {
  let near = clamp(1.0 - dot(i.at, i.at), 0.0, 1.0);
  return vec4f(i.color * near * near, 0.0);
}
`;var In=`// Retro 3D scene pass: vertex snapping, light for each corner or each pixel, shadows,
// affine/perspective texture blend, linear fog, colour quantisation and ordered dithering.
struct Frame {
  view: mat4x4f,
  proj: mat4x4f,
  fogColor: vec4f,
  fogParams: vec4f,
  ambient: vec4f,
  lightDir: vec4f,
  lightColor: vec4f, // rgb, how often it is looked for in the air
  style: vec4f,   // snap, affine, colorBits, ditherMode
  style2: vec4f,  // ditherStrength, targetW, targetH, light for each pixel
  shadow: vec4f,  // on, strength, soft, how far a side is moved towards where it looks
  shadow2: vec4f, // how much nearer it counts, a pixel of the shadow picture, lamps, how much the air shows
  shadowMat: mat4x4f,
  lamps: array<vec4f, 48>,
  wet: vec4f,     // height, strength, puddles, streaks
  wet2: vec4f,    // ripples, whether this is a mirrored picture, seconds, whether the other side has a picture
  eye: vec4f,
  ground: vec4f,
};
struct Draw {
  model: mat4x4f,
  normalMat: mat4x4f,
  tint: vec4f,
  flags: vec4f, // 1 unlit + 2 a window + 4 without fog + 8 it has an edge + 16 it is added, repeats of the texture in a metre, first bone, how strongly it shines by itself
  skin: vec4f,  // relief, gloss, metal; how far the wind moves it, or how bright its edge is
  lamps: vec4u, // how many lamps reach it, and which: four bits for each one
};
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var shadowTex: texture_depth_2d;
@group(0) @binding(2) var shadowSampler: sampler_comparison;
@group(0) @binding(3) var mirrorTex: texture_2d<f32>;
@group(0) @binding(4) var beyondTex: texture_2d<f32>;
@group(0) @binding(5) var mirrorSampler: sampler;
// How far away everything is; with several samples in a pixel, the backend puts another type here.
@group(0) @binding(6) var farTex: texture_depth_2d;
@group(1) @binding(0) var tex: texture_2d<f32>;
@group(1) @binding(1) var texSampler: sampler;
@group(1) @binding(2) var glowTex: texture_2d<f32>;
@group(2) @binding(0) var<uniform> draw: Draw;
@group(2) @binding(1) var<storage, read> bones: array<mat3x4f>;

struct VsOut {
  @builtin(position) @invariant pos: vec4f,
  @location(0) uvp: vec2f,
  @location(1) uvw: vec3f,
  @location(2) color: vec4f,
  @location(3) fog: f32,
  @location(4) lit: vec3f,
  @location(5) sun: vec3f,
  @location(6) world: vec3f,
  @location(7) normal: vec3f,
  @location(8) shadow: vec3f,
  // 1 it is lit, 2 it is a window, 4 it is added; and how strongly it shines by itself.
  @location(9) @interpolate(flat) look: vec2f,
  // Relief, gloss, metal, and how bright the edge is; the wind has done its part.
  @location(10) @interpolate(flat) skin: vec4f,
  @location(11) @interpolate(flat) lamps: vec3u,
};

// The light in the shade: the colour of the sky for what looks up, that of the ground for what looks down.
fn shade(n: vec3f) -> vec3f {
  return mix(frame.ground.rgb, frame.ambient.rgb, n.y * 0.5 + 0.5);
}

struct Shone {
  soft: vec3f,
  shiny: vec3f,
};

// The lamps that reach a surface: what it scatters, (reach) x (cone) x (how much a side is turned to them), and what a smooth one throws back.
fn lampsOn(at: vec3f, n: vec3f, v: vec3f, dull: f32, back: vec3f, smooth_: bool, list: vec3u) -> Shone {
  var sum = Shone(vec3f(0.0), vec3f(0.0));
  let count = i32(list.x);
  for (var k = 0; k < count; k++) {
    let i = i32((select(list.y, list.z, k >= 8) >> (u32(k & 7) * 4u)) & 15u) * 3;
    let place = frame.lamps[i];
    let to = place.xyz - at;
    let far = dot(to, to);
    let reach = place.w * place.w;
    let l = to * inverseSqrt(max(far, 1e-8));
    let turned = dot(n, l);
    if (far >= reach || turned <= 0.0) {
      continue;
    }
    var much = 1.0 - far / reach;
    much *= much;
    let cone = frame.lamps[i + 1];
    if (cone.w > -1.0) {
      much *= smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
    }
    let light = frame.lamps[i + 2].rgb * much;
    sum.soft += light * turned;
    if (smooth_ && much > 0.0) {
      sum.shiny += light * spark(n, v, l, dull, back);
    }
  }
  return sum;
}

// The place on a side of a thing in metres, seen from where the side looks. A block, which reaches from -0.5 to 0.5, begins with a whole picture at a corner.
fn metres(position: vec3f, normal: vec3f) -> vec2f {
  let p = (position + 0.5) * vec3f(length(draw.model[0].xyz), length(draw.model[1].xyz), length(draw.model[2].xyz));
  let n = abs(normal);
  if (n.y >= n.x && n.y >= n.z) {
    return vec2f(p.x, select(p.z, -p.z, normal.y < 0.0));
  }
  if (n.x > n.z) {
    return vec2f(select(-p.z, p.z, normal.x < 0.0), -p.y);
  }
  return vec2f(select(p.x, -p.x, normal.z < 0.0), -p.y);
}

fn laidOn(position: vec3f, normal: vec3f, uv: vec2f) -> vec2f {
  if (draw.flags.y > 0.0) {
    return metres(position, normal) * draw.flags.y;
  }
  return uv;
}

// The rows of what the bones do to a corner, each as much as the corner hangs from it.
fn bend(which: vec4u, weights: vec4f) -> mat3x4f {
  let first = u32(draw.flags.z);
  return bones[first + which.x] * weights.x + bones[first + which.y] * weights.y + bones[first + which.z] * weights.z + bones[first + which.w] * weights.w;
}

// The wind: the foot of a thing stands still, and the higher a part is, the more it moves. Leaves tremble a little on their own.
fn blown(at: vec4f, high: f32) -> vec4f {
  if (draw.skin.w <= 0.0 || (u32(draw.flags.x) & 8u) != 0u) {
    return at;
  }
  let much = draw.skin.w * clamp(high, 0.0, 12.0) * 0.02;
  let t = frame.wet2.z;
  let slow = sin(t * 1.1 + at.x * 0.13 + at.z * 0.17) + 0.5 * sin(t * 2.3 + at.z * 0.31);
  let quick = sin(t * 5.3 + at.x * 3.1 + at.y * 2.3 + at.z * 2.7) * 0.35;
  return vec4f(at.xyz + vec3f(slow + quick, quick * 0.4, slow * 0.6 - quick) * much, 1.0);
}

@vertex
fn vs(@location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f, @location(3) vcolor: vec4f) -> VsOut {
  return corner(position, normal, uv, vcolor, blown(draw.model * vec4f(position, 1.0), position.y * length(draw.model[1].xyz)), (draw.normalMat * vec4f(normal, 0.0)).xyz);
}

@vertex
fn bentVs(
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) vcolor: vec4f,
  @location(4) which: vec4u,
  @location(5) weights: vec4f,
) -> VsOut {
  let rows = bend(which, weights);
  return corner(position, normal, uv, vcolor, vec4f(vec4f(position, 1.0) * rows, 1.0), vec4f(normal, 0.0) * rows);
}

// Where a corner lands in the picture. Old machines had a grid for that.
fn placed(world: vec4f) -> vec4f {
  let clip = frame.proj * (frame.view * world);
  let res = frame.style2.yz;
  let snap = frame.style.x;
  if (snap > 0.0 && clip.w > 0.0) {
    let px = (clip.xy / clip.w * 0.5 + 0.5) * res;
    let snapped = floor(px / snap + 0.5) * snap;
    return vec4f((snapped / res * 2.0 - 1.0) * clip.w, clip.z, clip.w);
  }
  return clip;
}

fn corner(position: vec3f, normal: vec3f, uv: vec2f, vcolor: vec4f, world: vec4f, facing: vec3f) -> VsOut {
  let clip = placed(world);
  var o: VsOut;
  o.color = vec4f(vcolor.rgb * draw.tint.rgb, vcolor.a * draw.tint.a);
  o.world = world.xyz;
  let n = normalize(facing);
  o.normal = n;
  let kind = u32(draw.flags.x);
  o.skin = vec4f(draw.skin.xyz, select(0.0, draw.skin.w, (kind & 8u) != 0u));
  o.lamps = draw.lamps.xyz;
  let window = select(0.0, 2.0, (kind & 2u) != 0u);
  let isLit = frame.ambient.w > 0.5 && (kind & 1u) == 0u;
  o.look = vec2f(select(0.0, 1.0, isLit) + window + select(0.0, 4.0, (kind & 16u) != 0u), draw.flags.w);
  o.lit = o.color.rgb;
  o.sun = vec3f(0.0);
  o.shadow = vec3f(0.0);
  if (isLit) {
    if (frame.style2.w < 0.5) {
      o.lit = o.color.rgb * (shade(n) + lampsOn(world.xyz, n, n, 1.0, n, false, draw.lamps.xyz).soft);
      o.sun = o.color.rgb * frame.lightColor.rgb * max(dot(n, frame.lightDir.xyz), 0.0);
    }
    if (frame.shadow.x > 0.0) {
      o.shadow = (frame.shadowMat * vec4f(world.xyz + n * frame.shadow.w, 1.0)).xyz;
    }
  }
  let laid = laidOn(position, normal, uv);
  o.pos = clip;
  o.uvp = laid;
  o.uvw = vec3f(laid * clip.w, clip.w);
  let foggy = frame.fogColor.w > 0.5 && (kind & 4u) == 0u;
  o.fog = select(0.0, (-(frame.view * world).z - frame.fogParams.x) / (frame.fogParams.y - frame.fogParams.x), foggy);
  return o;
}

fn bayer4(p: vec2u) -> f32 {
  var m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[(p.y % 4u) * 4u + (p.x % 4u)] + 0.5) / 16.0;
}

fn free(uv: vec2f, depth: f32) -> f32 {
  return textureSampleCompareLevel(shadowTex, shadowSampler, uv, depth);
}

// A number from 0 to 1 that is another one for each pixel around.
fn grain(pixel: vec2f) -> f32 {
  return fract(52.9829189 * fract(dot(pixel, vec2f(0.06711056, 0.00583715))));
}

// How much of the sun gets through the air between the eye and here: a few looks at its picture, not at the same places in neighbouring pixels.
fn sunBetween(way: vec3f, far: f32, pixel: vec2f) -> f32 {
  let looks = frame.lightColor.w;
  let reach = min(far, frame.fogParams.z);
  let first = frame.shadowMat * vec4f(frame.eye.xyz, 1.0);
  let along = frame.shadowMat * vec4f(way * reach, 0.0);
  let from_ = grain(pixel);
  var open = 0.0;
  for (var i = 0.0; i < looks; i += 1.0) {
    let at = first.xyz + along.xyz * ((i + from_) / looks);
    if (max(abs(at.x), abs(at.y)) < 1.0 && at.z < 1.0) {
      open += free(vec2f(at.x * 0.5 + 0.5, 0.5 - at.y * 0.5), at.z);
    } else {
      open += 1.0;
    }
  }
  return open / looks;
}

// How much of the sun arrives here: 1 all of it. Outside of the picture that the sun has taken there is no shadow, and it fades towards its edge.
fn sunHere(at: vec3f) -> f32 {
  if (frame.shadow.x < 0.5) {
    return 1.0;
  }
  let edge = abs(at.xy);
  let far = max(edge.x, edge.y);
  let depth = at.z - frame.shadow2.x;
  if (far >= 1.0 || depth >= 1.0) {
    return 1.0;
  }
  let uv = vec2f(at.x * 0.5 + 0.5, 0.5 - at.y * 0.5);
  var open = 0.0;
  if (frame.shadow.z > 0.5) {
    // Each look is at four places of the picture and between them.
    let near = frame.shadow2.y * 0.85;
    open = (free(uv + vec2f(near, near), depth) + free(uv + vec2f(-near, near), depth) + free(uv + vec2f(near, -near), depth) + free(uv - vec2f(near, near), depth)) * 0.25;
  } else {
    open = step(0.5, free(uv, depth));
  }
  return 1.0 - (1.0 - open) * frame.shadow.y * (1.0 - smoothstep(0.8, 1.0, far));
}

fn scatter(p: vec2i) -> f32 {
  var h = bitcast<u32>(p.x) * 374761393u + bitcast<u32>(p.y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return f32((h ^ (h >> 16u)) & 0xffffu) / 65535.0;
}

fn hills(p: vec2f) -> f32 {
  let whole = floor(p);
  var f = p - whole;
  f = f * f * (3.0 - 2.0 * f);
  let c = vec2i(whole);
  let a = mix(scatter(c), scatter(c + vec2i(1, 0)), f.x);
  let b = mix(scatter(c + vec2i(0, 1)), scatter(c + vec2i(1, 1)), f.x);
  return mix(a, b, f.y);
}

// What a wet ground looks like: darker, and it shows what stands on it. In puddles clearly, on the stones between them drawn out to streaks.
fn wetted(c: vec3f, t: vec3f, solid: f32, i: VsOut) -> vec3f {
  let window = i.look.x > 1.5;
  if (frame.wet2.y > 0.5) {
    return c;
  }
  if (!window && (frame.wet.y <= 0.0 || i.normal.y < 0.9 * length(i.normal) || abs(i.world.y - frame.wet.x) > 0.3)) {
    return c;
  }
  let p = i.world.xz;
  var pool = 1.0;
  var through = 0.0;
  var strength = 1.0;
  if (window) {
    through = smoothstep(0.5, 1.0, solid) * frame.wet2.w;
  } else {
    pool = smoothstep(0.0, 0.07, frame.wet.z - hills(p * 0.45) * 0.65 - hills(p * 1.7) * 0.35 - i.skin.x * (dot(t, vec3f(0.3, 0.6, 0.1)) - 0.3) * 0.5);
    strength = frame.wet.y;
  }
  let to = frame.eye.xyz - i.world;
  let far = max(length(to), 0.01);
  let slant = 1.0 - clamp(to.y / far, 0.0, 1.0);
  let shine = 0.35 + 0.65 * slant * slant * slant;
  let moved = vec2f(hills(p * 3.0 + vec2f(0.7, 0.4) * frame.wet2.z), hills(p * 3.0 + vec2f(17.0, 5.0) - vec2f(0.3, 0.6) * frame.wet2.z)) - 0.5;
  // Down is up here, unlike in WebGL2.
  let at = i.pos.xy / frame.style2.yz + vec2f(moved.x, -moved.y) * frame.wet2.x * 0.25 / max(far, 2.0);
  let spread = frame.wet.w * (1.0 - pool) * 0.16;
  var seen = vec4f(0.0);
  if (spread * frame.style2.z < 0.5) {
    seen = textureSampleLevel(mirrorTex, mirrorSampler, at, 0.0);
  } else {
    let jitter = grain(floor(i.pos.xy)) - 0.5;
    var sum = 0.0;
    for (var s = -3; s <= 3; s++) {
      let k = (f32(s) + jitter) / 3.5;
      let much = 1.0 - abs(k) * 0.85;
      let m = textureSampleLevel(mirrorTex, mirrorSampler, at - vec2f(0.0, k * spread), 0.0);
      let bright = max(m.r, max(m.g, m.b));
      seen += vec4f(m.rgb * (1.0 + 1.5 * bright * bright * (1.0 - pool)), m.a) * much;
      sum += much;
    }
    seen /= sum;
  }
  if (through > 0.0) {
    seen = mix(seen, textureSampleLevel(beyondTex, mirrorSampler, at, 0.0), through);
  }
  let stones = mix(0.45, 1.0, smoothstep(0.05, 0.4, dot(t, vec3f(0.3, 0.6, 0.1))));
  var amount = strength * shine * mix(stones * 0.7, 1.0, pool);
  amount = mix(amount, max(amount, 0.9), through);
  let dark = 1.0 - strength * mix(0.35, 0.6, pool);
  return c * dark * (1.0 - amount * seen.a) + seen.rgb * amount;
}

// The slope of a surface whose picture has dark parts that lie lower. \`size\` is that of the texture, the others are how things change to the right and down.
fn rough(n: vec3f, uv: vec2f, height: f32, size: vec2f, ux: vec2f, uy: vec2f, px: vec3f, py: vec3f, deep: f32) -> vec3f {
  let a = cross(py, n);
  let b = cross(n, px);
  let side = select(1.0, -1.0, dot(px, a) < 0.0);
  let along = (a * ux.x + b * uy.x) * side;
  let across = (a * ux.y + b * uy.y) * side;
  let longest = max(dot(along, along), dot(across, across));
  if (longest < 1e-20) {
    return n;
  }
  let far = max(vec2f(1.0), max(abs(ux), abs(uy)) * size) / size;
  let right = dot(textureSampleGrad(tex, texSampler, uv + vec2f(far.x, 0.0), ux, uy).rgb, vec3f(0.3, 0.59, 0.11)) - height;
  let down = dot(textureSampleGrad(tex, texSampler, uv + vec2f(0.0, far.y), ux, uy).rgb, vec3f(0.3, 0.59, 0.11)) - height;
  return normalize(n - (along * right + across * down) * (deep * 7.0 / sqrt(longest)));
}

// What light from \`l\` leaves on the surface when it is smooth.
fn spark(n: vec3f, v: vec3f, l: vec3f, dull: f32, own: vec3f) -> vec3f {
  let h = normalize(v + l);
  let nl = max(dot(n, l), 0.0);
  let nh = max(dot(n, h), 0.0);
  let a = dull * dull;
  let d = nh * nh * (a * a - 1.0) + 1.0;
  let k = dull * 0.5 + 0.1;
  let f = own + (1.0 - own) * pow(1.0 - max(dot(v, h), 0.0), 5.0);
  return f * min(a * a / (d * d) * nl / (4.0 * mix(max(dot(n, v), 0.0), 1.0, k) * mix(nl, 1.0, k)), 4.0);
}

// How much of the light from all around reaches a place. What stands close to it takes some away: it is looked for in a picture of how far away everything is.
fn openHere(n: vec3f, world: vec3f, pixel: vec2f) -> f32 {
  if (frame.lightDir.w < 0.5) {
    return 1.0;
  }
  let here = (frame.view * vec4f(world, 1.0)).xyz;
  let up = (frame.view * vec4f(n, 0.0)).xyz;
  let far = -here.z;
  let reach = clamp(far * 0.06, 0.5, 5.0);
  // Less than this is the surface itself, whose pixels are not looked at where they are.
  let least = 0.01 + far * 0.002;
  let turn = 6.2832 * grain(pixel);
  let a = normalize(select(cross(up, vec3f(1.0, 0.0, 0.0)), cross(up, vec3f(0.0, 1.0, 0.0)), abs(up.y) < 0.9));
  let b = cross(up, a);
  var round = vec2f(cos(turn), sin(turn));
  var closed = 0.0;
  for (var i = 0; i < 8; i++) {
    let k = (f32(i) + 0.5) / 8.0;
    let to = (a * round.x + b * round.y) * sqrt(k) + up * sqrt(1.0 - k);
    // The angle between two seeds of a sunflower.
    round = vec2f(round.x * -0.737369 - round.y * 0.675490, round.x * 0.675490 - round.y * 0.737369);
    let at = frame.proj * vec4f(here + to * reach * (0.2 + 0.8 * fract(k * 7.0 + 0.3)), 1.0);
    let uv = vec2f(at.x / at.w * 0.5 + 0.5, 0.5 - at.y / at.w * 0.5);
    if (at.w <= 0.0 || min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) >= 1.0) {
      continue;
    }
    let gap = at.w - frame.proj[3].z / (textureLoad(farTex, vec2i(uv * frame.style2.yz), 0) + frame.proj[2].z);
    closed += smoothstep(least, least * 3.0, gap) * (1.0 - smoothstep(reach, reach * 2.0, gap));
  }
  return 1.0 - closed / 8.0;
}

// All the light on a surface with depth and gloss: what it scatters in its own colour, and what it throws back.
fn surface(own: vec3f, n: vec3f, v: vec3f, bright: f32, sunny: f32, world: vec3f, skin: vec4f, open: f32, list: vec3u) -> vec3f {
  let wetness = frame.wet.y * 0.3 * clamp(n.y * 0.5 + 0.7, 0.0, 1.0);
  let gloss = clamp(skin.y * mix(0.7, 1.1, bright) + select(0.0, wetness, skin.y > 0.0), 0.0, 0.92);
  let dull = 1.0 - gloss;
  let back = mix(vec3f(0.04), own, skin.z);
  let soft = own * (1.0 - skin.z * 0.85);
  let shone = lampsOn(world, n, v, dull, back, gloss > 0.0, list);
  var sum = soft * (shade(n) * open + shone.soft * (0.4 + 0.6 * open)) + shone.shiny;
  if (sunny > 0.0) {
    sum += frame.lightColor.rgb * sunny * (soft * max(dot(n, frame.lightDir.xyz), 0.0) + select(vec3f(0.0), spark(n, v, frame.lightDir.xyz, dull, back), gloss > 0.0));
  }
  if (gloss <= 0.0) {
    return sum;
  }
  // The sky and the ground in it, more of them where it is seen aslant.
  let edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
  return sum + shade(reflect(-v, n)) * (back + (max(vec3f(gloss), back) - back) * edge) * gloss * bright * 1.6 * open;
}

// A thin light along the edge of a figure, as if something shone behind it: more of it where it looks up.
fn rim(n: vec3f, v: vec3f, much: f32) -> vec3f {
  let aslant = 1.0 - max(dot(n, v), 0.0);
  return (frame.ambient.rgb * 2.0 + 0.12) * (aslant * aslant * aslant * much * (0.45 + 0.55 * clamp(n.y + 0.5, 0.0, 1.0)));
}

// What the air shows of the light between the eye and here: lamps with a glow around them, and a brighter side towards the sun.
fn air(world: vec3f, pixel: vec2f) -> vec3f {
  let to = world - frame.eye.xyz;
  let far = length(to);
  let way = to / max(far, 1e-4);
  var sum = frame.lightColor.rgb * pow(max(dot(way, frame.lightDir.xyz), 0.0), 6.0) * (1.0 - exp(-far * 0.008)) * 0.6;
  if (frame.fogParams.w > 0.5 && frame.shadow.x > 0.5) {
    let open = sunBetween(way, far, pixel);
    let side = 0.12 + 0.88 * pow(max(dot(way, frame.lightDir.xyz), 0.0), 3.0);
    sum = sum * mix(0.35, 1.0, open) + frame.lightColor.rgb * open * side * (1.0 - exp(-min(far, frame.fogParams.z) * 0.022)) * 0.55;
  }
  let count = i32(frame.shadow2.z);
  for (var i = 0; i < count; i++) {
    let place = frame.lamps[i * 3];
    let l = place.xyz - frame.eye.xyz;
    let along = dot(l, way);
    let aside = max(dot(l, l) - along * along, 0.0) + 0.04;
    let near = 1.0 - aside / (place.w * place.w);
    // Most lamps are nowhere near the line from the eye to here.
    if (near <= 0.0) {
      continue;
    }
    let off = sqrt(aside);
    sum += frame.lamps[i * 3 + 2].rgb * (near * near * near * (atan((far - along) / off) + atan(along / off)) / (off + 0.5) * 0.13);
  }
  return sum * frame.shadow2.w;
}

struct Texel {
  uv: vec2f,
  colour: vec4f,
  glow: vec3f,
  ux: vec2f,
  uy: vec2f,
  px: vec3f,
  py: vec3f,
};

// How much a surface turns away from the eye: 0 it is seen from the front, 1 at the edge of the thing.
fn aslant(i: VsOut) -> f32 {
  return 1.0 - min(abs(dot(normalize(i.normal), normalize(frame.eye.xyz - i.world))), 1.0);
}

fn texel(i: VsOut) -> Texel {
  let uv = mix(i.uvp, i.uvw.xy / i.uvw.z, frame.style.y);
  let t = textureSample(tex, texSampler, uv);
  var glow = textureSample(glowTex, texSampler, uv).rgb * i.look.y;
  if (i.skin.w > 0.0) {
    let edge = aslant(i);
    glow *= mix(1.0, edge * edge, i.skin.w);
  }
  return Texel(uv, t, glow, dpdx(uv), dpdy(uv), dpdx(i.world), dpdy(i.world));
}

// The colour of a surface with all the light that is on it, before the ground is wet and the air is between.
fn litAs(t: Texel, i: VsOut) -> vec3f {
  let own = t.colour.rgb * i.color.rgb;
  if (frame.style2.w < 0.5 || i.look.x % 2.0 < 0.5) {
    var light = i.lit;
    if (max(i.sun.r, max(i.sun.g, i.sun.b)) > 0.0) {
      light += i.sun * sunHere(i.shadow);
    }
    return t.colour.rgb * light;
  }
  var n = normalize(i.normal);
  let sunny = dot(n, frame.lightDir.xyz) > -0.6 && max(frame.lightColor.r, max(frame.lightColor.g, frame.lightColor.b)) > 0.0;
  var sun = 0.0;
  if (sunny) {
    sun = sunHere(i.shadow);
  }
  if (i.skin.x + i.skin.y <= 0.0 || frame.wet2.y > 0.5) {
    let light = shade(n) + lampsOn(i.world, n, n, 1.0, n, false, i.lamps).soft + frame.lightColor.rgb * max(dot(n, frame.lightDir.xyz), 0.0) * sun;
    if (i.skin.w <= 0.0 || frame.wet2.y > 0.5) {
      return own * light;
    }
    return own * light + rim(n, normalize(frame.eye.xyz - i.world), i.skin.w);
  }
  let v = normalize(frame.eye.xyz - i.world);
  if (dot(n, v) < 0.0) {
    n = -n;
  }
  let bright = dot(t.colour.rgb, vec3f(0.3, 0.59, 0.11));
  let plain = n;
  if (i.skin.x > 0.0) {
    n = rough(n, t.uv, bright, vec2f(textureDimensions(tex)), t.ux, t.uy, t.px, t.py, i.skin.x);
  }
  let lit = surface(own, n, v, bright, sun, i.world, i.skin, openHere(n, i.world, floor(i.pos.xy)), i.lamps);
  if (i.skin.w > 0.0) {
    return lit + rim(plain, v, i.skin.w);
  }
  return lit;
}

fn few(c: vec3f, pos: vec4f) -> vec3f {
  let bits = frame.style.z;
  if (bits < 0.5) {
    return c;
  }
  let levels = exp2(bits) - 1.0;
  var d = 0.0;
  if (frame.style.w > 0.5) {
    d = (bayer4(vec2u(pos.xy)) - 0.5) * frame.style2.x;
  }
  return clamp(floor(clamp(c, vec3f(0.0), vec3f(1.0)) * levels + 0.5 + d) / levels, vec3f(0.0), vec3f(1.0));
}

fn finished(t: Texel, i: VsOut) -> vec4f {
  var c = wetted(litAs(t, i), t.colour.rgb, t.colour.a * i.color.a, i) + t.glow;
  c = mix(c, frame.fogColor.rgb, clamp(i.fog, 0.0, 1.0));
  if (frame.shadow2.w > 0.0 && frame.wet2.y < 0.5) {
    c += air(i.world, floor(i.pos.xy));
  }
  return vec4f(few(c, i.pos), 1.0);
}

// What is nearest has been found out before (\`first\`), so nothing is worked out that nobody sees.
@fragment
fn fs(i: VsOut) -> @location(0) vec4f {
  return finished(texel(i), i);
}

// The same for what has parts cut out. A little less is cut than there, so that both agree about every pixel that is left.
@fragment
fn cutFs(i: VsOut) -> @location(0) vec4f {
  let t = texel(i);
  if (t.colour.a * i.color.a < 0.49) {
    discard;
  }
  return finished(t, i);
}

// A mirrored picture has only what stands above the ground, and finds out for itself what is nearest.
@fragment
fn mirroredFs(i: VsOut) -> @location(0) vec4f {
  let t = texel(i);
  if (t.colour.a * i.color.a < 0.5 || i.world.y < frame.wet.x + 0.02) {
    discard;
  }
  return finished(t, i);
}

// Glass and water, which are laid over what is behind them, and light that is added to it. They have no part in what is nearest.
@fragment
fn throughFs(i: VsOut) -> @location(0) vec4f {
  let t = texel(i);
  if (frame.wet2.y > 0.5 && i.world.y < frame.wet.x + 0.02) {
    discard;
  }
  let fog = clamp(i.fog, 0.0, 1.0);
  let edge = aslant(i);
  let solid = t.colour.a * i.color.a;
  if (i.look.x > 3.5) {
    return vec4f(t.colour.rgb * i.color.rgb + t.glow, solid * mix(1.0, edge * edge, i.skin.w) * (1.0 - fog));
  }
  return vec4f(few(mix(litAs(t, i) + t.glow, frame.fogColor.rgb, fog), i.pos), solid + (1.0 - solid) * edge * edge * i.skin.w * t.colour.a);
}

// The picture that the sun takes: only how far away everything is.
struct SeenOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
};

@vertex
fn seen(@location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f, @location(3) vcolor: vec4f) -> SeenOut {
  var o: SeenOut;
  o.pos = frame.shadowMat * blown(draw.model * vec4f(position, 1.0), position.y * length(draw.model[1].xyz));
  o.uv = laidOn(position, normal, uv);
  o.alpha = vcolor.a * draw.tint.a;
  return o;
}

@vertex
fn bentSeen(
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) vcolor: vec4f,
  @location(4) which: vec4u,
  @location(5) weights: vec4f,
) -> SeenOut {
  var o: SeenOut;
  o.pos = frame.shadowMat * vec4f(vec4f(position, 1.0) * bend(which, weights), 1.0);
  o.uv = uv;
  o.alpha = vcolor.a * draw.tint.a;
  return o;
}

// What is nearest in each pixel, before anything is coloured. A corner has to land exactly where it lands later.
struct FirstOut {
  @builtin(position) @invariant pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
  @location(2) uvw: vec3f,
};

fn firstAt(world: vec4f, uv: vec2f, alpha: f32) -> FirstOut {
  let pos = placed(world);
  return FirstOut(pos, uv, alpha, vec3f(uv * pos.w, pos.w));
}

@vertex
fn first(@location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f, @location(3) vcolor: vec4f) -> FirstOut {
  return firstAt(blown(draw.model * vec4f(position, 1.0), position.y * length(draw.model[1].xyz)), laidOn(position, normal, uv), vcolor.a * draw.tint.a);
}

@vertex
fn bentFirst(
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) vcolor: vec4f,
  @location(4) which: vec4u,
  @location(5) weights: vec4f,
) -> FirstOut {
  return firstAt(vec4f(vec4f(position, 1.0) * bend(which, weights), 1.0), uv, vcolor.a * draw.tint.a);
}

@fragment
fn cutFirst(i: FirstOut) {
  if (textureSample(tex, texSampler, mix(i.uv, i.uvw.xy / i.uvw.z, frame.style.y)).a * i.alpha < 0.5) {
    discard;
  }
}

// Where the same pass goes on with the colours, it has to have one that leaves them alone.
@fragment
fn nothing() {}

@fragment
fn cut(i: SeenOut) {
  if (textureSample(tex, texSampler, i.uv).a * i.alpha < 0.5) {
    discard;
  }
}

// Pictures in a 3D scene that look at the camera: their corners are worked out beforehand, in the world.
struct BoardOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec4f,
  @location(2) fog: f32,
  @location(3) high: f32,
};

@vertex
fn boardVs(@location(0) position: vec3f, @location(1) uv: vec2f, @location(2) color: vec4f) -> BoardOut {
  let viewPos = frame.view * vec4f(position, 1.0);
  var o: BoardOut;
  o.pos = frame.proj * viewPos;
  o.uv = uv;
  o.color = color;
  o.high = select(1.0, position.y - frame.wet.x, frame.wet2.y > 0.5);
  o.fog = select(0.0, (-viewPos.z - frame.fogParams.x) / (frame.fogParams.y - frame.fogParams.x), frame.fogColor.w > 0.5);
  return o;
}

@fragment
fn boardFs(i: BoardOut) -> @location(0) vec4f {
  let t = textureSample(tex, texSampler, i.uv) * i.color;
  if (t.a <= 0.0 || i.high < 0.0) {
    discard;
  }
  // What is far away in the fog is not seen, whichever way it is laid on.
  return vec4f(t.rgb, t.a * (1.0 - clamp(i.fog, 0.0, 1.0)));
}
`;var zo=`// 2D sprite pass: vertices arrive in virtual pixels (y down).
struct SpriteUniforms {
  virtualSize: vec4f,
};
@group(0) @binding(0) var<uniform> u: SpriteUniforms;
@group(1) @binding(0) var atlas: texture_2d<f32>;
@group(1) @binding(1) var atlasSampler: sampler;

struct VsOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec4f,
};

fn placed(p: vec2f) -> vec4f {
  return vec4f(p.x / u.virtualSize.x * 2.0 - 1.0, 1.0 - p.y / u.virtualSize.y * 2.0, 0.0, 1.0);
}

@vertex
fn vs(@location(0) p: vec2f, @location(1) uv: vec2f, @location(2) color: vec4f) -> VsOut {
  var o: VsOut;
  o.pos = placed(p);
  o.uv = uv;
  o.color = color;
  return o;
}

@fragment
fn fs(i: VsOut) -> @location(0) vec4f {
  let t = textureSample(atlas, atlasSampler, i.uv) * i.color;
  if (t.a <= 0.0) {
    discard;
  }
  return t;
}

// Sprites that are drawn larger or smaller than they are: each knows its place on its sheet, so that nothing of its neighbours shines in.
struct SmoothOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec4f,
  @location(2) @interpolate(flat) rect: vec4u,
};

@vertex
fn smoothVs(@location(0) p: vec2f, @location(1) uv: vec2f, @location(2) color: vec4f, @location(3) rect: vec4u) -> SmoothOut {
  return SmoothOut(placed(p), uv, color, rect);
}

fn pixel(p: vec2i, rect: vec4u) -> vec4f {
  let t = textureLoad(atlas, clamp(p, vec2i(rect.xy), vec2i(rect.zw) - 1), 0);
  return vec4f(t.rgb * t.a, t.a);
}

@fragment
fn smoothFs(i: SmoothOut) -> @location(0) vec4f {
  var p = i.uv * vec2f(textureDimensions(atlas));
  let w = max(fwidth(p), vec2f(1e-5));
  if (u.virtualSize.z < 0.5) {
    // Hard pixels whose edges are as wide as one pixel of the screen.
    let seam = floor(p + 0.5);
    p = seam + clamp((p - seam) / w, vec2f(-0.5), vec2f(0.5));
  }
  let q = p - 0.5;
  let c = vec2i(floor(q));
  let f = q - floor(q);
  let top = mix(pixel(c, i.rect), pixel(c + vec2i(1, 0), i.rect), f.x);
  let bottom = mix(pixel(c + vec2i(0, 1), i.rect), pixel(c + vec2i(1, 1), i.rect), f.x);
  let t = mix(top, bottom, f.y);
  if (t.a <= 0.0) {
    discard;
  }
  return vec4f(t.rgb / t.a, t.a) * i.color;
}
`;var el=4,Vo=5e3,tl=100;function Ho(n){return new Promise((e,t)=>{let r=setTimeout(()=>t(new Error(`the browser gave no answer about WebGPU in ${Vo/1e3} seconds`)),Vo);n.then(e,t).finally(()=>clearTimeout(r))})}var we="rgba8unorm",Bn=4,Pt="depth24plus",He=class{buffer;device;usage;label;constructor(e,t,r){this.device=e,this.usage=t,this.label=r}ensure(e){if(!this.buffer||this.buffer.size<e){this.buffer?.destroy();let t=Math.max(1024,2**Math.ceil(Math.log2(e)));this.buffer=this.device.createBuffer({size:t,usage:this.usage|GPUBufferUsage.COPY_DST,label:this.label})}return this.buffer}},Tr=class n{name="webgpu";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;nearestClamp;nearestRepeat;spritePipelines;smoothPipelines;meshPipelines=new Map;describeMesh;warmed=new Set;boardPipelines=new Map;makeBoardPipelines;bones;lightsPipeline;brightPipeline;blurPipeline;finishPipeline;compositePipelines;linearClamp;filteredClamp;filteredRepeat;shadowSampler;shadowMap;noShadow;noDepth;compositeLayout;sourceLayout;frameLayouts;finishLayout;stepGroups;finishUniforms;lightsUniforms;lightsGroup;rects;loose;picture;side="picture";frame=0;spriteUniforms;spriteUniformGroup;frameUniforms;drawUniforms;drawGroup;drawGroupBuffers=[];compositeUniforms;spriteVertices;spriteIndices;outputTexture;outputCleared=!1;outW=0;outH=0;static async create(e,t,r){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not available in this browser");let s=await Ho(navigator.gpu.requestAdapter(r?{powerPreference:r}:void 0));if(!s)throw new Error("no WebGPU adapter");let o=await Ho(s.requestDevice()),i=navigator.gpu.getPreferredCanvasFormat();o.pushErrorScope("out-of-memory"),o.pushErrorScope("internal"),o.pushErrorScope("validation");let a;try{a=new n(o,i,t)}catch(f){throw o.destroy(),f}let c=[await o.popErrorScope(),await o.popErrorScope(),await o.popErrorScope()].filter(f=>f!==null),l=[];for(let f of a.modules){let p=await f.getCompilationInfo();for(let g of p.messages)g.type==="error"&&l.push(`${f.label}:${g.lineNum}:${g.linePos} ${g.message}`)}if(c.length>0||l.length>0)throw o.destroy(),new Error(`WebGPU pipeline setup failed: ${[...l,...c.map(f=>f.message)].join("; ")}`);let u=e.getContext("webgpu");if(!u)throw o.destroy(),new Error("could not create a WebGPU canvas context");u.configure({device:o,format:i,alphaMode:"opaque",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC}),a.ctx=u;let d=s.info;return a.notes.push(`adapter: ${d?.vendor||"unknown"} ${d?.architecture||""} ${d?.description||""}`.trim()),d?.isFallbackAdapter&&a.notes.push("WebGPU is running on a software fallback adapter"),o.lost.then(({reason:f,message:p})=>{a.destroyed||(a.lostReason=`WebGPU device lost (${f}: ${p})`,t.onLost(a.lostReason))}),a}lostReason;destroyed=!1;modules=[];device;ctx;format;constructor(e,t,r){this.device=e,this.format=t,e.addEventListener("uncapturederror",T=>{r.onError(`WebGPU error: ${T.error.message}`)}),this.nearestClamp=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.nearestRepeat=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"repeat",addressModeV:"repeat"}),this.linearClamp=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"});let s={magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4};this.filteredClamp=e.createSampler({...s,addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.filteredRepeat=e.createSampler({...s,addressModeU:"repeat",addressModeV:"repeat"}),this.shadowSampler=e.createSampler({magFilter:"linear",minFilter:"linear",compare:"less-equal"});let o=e.createShaderModule({code:zo,label:"sprite.wgsl"}),i=e.createShaderModule({code:In,label:"scene3d.wgsl"}),a=e.createShaderModule({code:In.replace("farTex: texture_depth_2d","farTex: texture_depth_multisampled_2d"),label:"scene3d-many.wgsl"}),c=e.createShaderModule({code:$o,label:"composite.wgsl"}),l=e.createShaderModule({code:Wo,label:"finish.wgsl"});this.modules=[o,i,a,c,l];let u={module:o,entryPoint:"vs",buffers:[{arrayStride:Re,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"unorm8x4"}]}]},d={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}},f={color:{srcFactor:"src-alpha",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}},p=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),g=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]}),h=e.createPipelineLayout({bindGroupLayouts:[p,g]});this.spritePipelines=[d,f].map((T,G)=>e.createRenderPipeline({label:`sprite-${G}`,layout:h,vertex:u,fragment:{module:o,entryPoint:"fs",targets:[{format:we,blend:T}]},primitive:{topology:"triangle-list"}}));let m={arrayStride:at,attributes:[{shaderLocation:3,offset:0,format:"uint16x4"}]};this.smoothPipelines=[d,f].map((T,G)=>e.createRenderPipeline({label:`sprite-smooth-${G}`,layout:h,vertex:{module:o,entryPoint:"smoothVs",buffers:[...u.buffers??[],m]},fragment:{module:o,entryPoint:"smoothFs",targets:[{format:we,blend:T}]},primitive:{topology:"triangle-list"}}));let b=T=>e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"comparison"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth",multisampled:T}}]});this.frameLayouts={one:b(!1),many:b(!0)};let w=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}}]}),y=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});this.boardTexLayout=y,this.meshTexLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{}}]}),this.drawLayout=w;let{one:v,many:x}=this.frameLayouts,E=(...T)=>[v,x].map(G=>e.createPipelineLayout({bindGroupLayouts:[G,...T]})),[A,R]=[E(this.meshTexLayout,w),E(y)],P=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"},{shaderLocation:3,offset:32,format:"unorm8x4"}]}],L=[...P,{arrayStride:8,attributes:[{shaderLocation:4,offset:0,format:"uint8x4"},{shaderLocation:5,offset:4,format:"unorm8x4"}]}];this.describeMesh=({job:T,samples:G,bent:pe,twoSides:Ye=!1,holes:st=!1,inside:vt=!1})=>{let Ze=G>1?a:i,xt=T==="sun"||T==="first",ar=T==="sun"?pe?"bentSeen":"seen":T==="first"?pe?"bentFirst":"first":pe?"bentVs":"vs",$e;xt?(st||vt)&&($e={module:Ze,entryPoint:st?T==="sun"?"cut":"cutFirst":"nothing",targets:vt?[{format:we,writeMask:0}]:[]}):T==="glass"||T==="light"?$e={module:Ze,entryPoint:"throughFs",targets:[{format:we,blend:T==="glass"?d:f}]}:$e={module:Ze,entryPoint:T==="mirrored"?"mirroredFs":st?"cutFs":"fs",targets:[{format:we}]};let St=xt||T==="mirrored";return{label:`scene3d-${T}-${G}${pe?"-bent":""}`,layout:A[G>1?1:0],vertex:{module:Ze,entryPoint:ar,buffers:pe?L:P},...$e&&{fragment:$e},primitive:{topology:"triangle-list",cullMode:Ye?"none":"back",frontFace:"ccw"},depthStencil:{format:Pt,depthWriteEnabled:St,depthCompare:St?"less":"less-equal"},multisample:{count:G}}},this.makeBoardPipelines=T=>[d,f].map(G=>{let pe=T>1?a:i;return e.createRenderPipeline({label:`billboard-${T}`,layout:R[T>1?1:0],vertex:{module:pe,entryPoint:"boardVs",buffers:[{arrayStride:Fe,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"unorm8x4"}]}]},fragment:{module:pe,entryPoint:"boardFs",targets:[{format:we,blend:G}]},primitive:{topology:"triangle-list"},depthStencil:{format:Pt,depthWriteEnabled:!1,depthCompare:"less"},multisample:{count:T}})}),this.boards(1),this.pipeline({job:"colour",samples:1,bent:!1}),this.pipeline({job:"sun",samples:1,bent:!1,twoSides:!0}),this.compositeLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});let U=e.createPipelineLayout({bindGroupLayouts:[this.compositeLayout]}),I={srcFactor:"one",dstFactor:"one-minus-src-alpha"},O=(T,G)=>e.createRenderPipeline({label:`composite-${G}`,layout:U,vertex:{module:c,entryPoint:"vs"},fragment:{module:c,entryPoint:"fs",targets:[{format:T,blend:G==="over"?{color:I,alpha:I}:{color:{srcFactor:"dst",dstFactor:"zero"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},primitive:{topology:"triangle-strip"}}),Q=T=>({over:O(T,"over"),light:O(T,"light")});this.compositePipelines={picture:Q(we),canvas:Q(t)},this.sourceLayout=y;let X=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});this.finishLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}}]});let W=(T,G)=>e.createRenderPipeline({label:T,layout:e.createPipelineLayout({bindGroupLayouts:[this.sourceLayout,G]}),vertex:{module:l,entryPoint:"corner"},fragment:{module:l,entryPoint:T,targets:[{format:we}]},primitive:{topology:"triangle-strip"}});this.brightPipeline=W("bright",X),this.blurPipeline=W("blur",X),this.finishPipeline=W("finish",this.finishLayout);let _=GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST;this.stepGroups=[0,1,2].map(()=>{let T=e.createBuffer({size:16,usage:_});return{buffer:T,group:e.createBindGroup({layout:X,entries:[{binding:0,resource:{buffer:T}}]})}}),this.finishUniforms=e.createBuffer({size:576,usage:_}),this.lightsUniforms=e.createBuffer({size:16,usage:_}),this.lightsGroup=e.createBindGroup({layout:p,entries:[{binding:0,resource:{buffer:this.lightsUniforms}}]}),this.lightsPipeline=e.createRenderPipeline({label:"lights2d",layout:e.createPipelineLayout({bindGroupLayouts:[p]}),vertex:{module:l,entryPoint:"lightVs",buffers:[{arrayStride:28,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"float32x3"}]}]},fragment:{module:l,entryPoint:"lightFs",targets:[{format:we,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-list"}}),this.rects=new He(e,GPUBufferUsage.VERTEX,"sprite-rects"),this.loose=new He(e,GPUBufferUsage.VERTEX,"billboards-and-lights");let C={size:[1,1],format:Pt,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT};this.noShadow=e.createTexture(C),this.noDepth=e.createTexture({...C,sampleCount:Bn}),this.spriteUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteUniformGroup=e.createBindGroup({layout:p,entries:[{binding:0,resource:{buffer:this.spriteUniforms}}]}),this.spriteTexLayout=g,this.drawUniforms=new He(e,GPUBufferUsage.UNIFORM,"draw-uniforms"),this.bones=new He(e,GPUBufferUsage.STORAGE,"bones"),this.compositeUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteVertices=new He(e,GPUBufferUsage.VERTEX,"sprite-vertices"),this.spriteIndices=new He(e,GPUBufferUsage.INDEX,"sprite-indices");let $=e.createTexture({size:[1,1],format:we,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});e.queue.writeTexture({texture:$},new Uint8Array([255,255,255,255]),{bytesPerRow:4},[1,1]),this.white={texture:$,repeat:!1,sceneGroups:new Map,boardGroups:[]},this.black=e.createTexture({size:[1,1],format:we,usage:GPUTextureUsage.TEXTURE_BINDING}),this.frameUniforms=[0,1,2].map(()=>e.createBuffer({size:We,usage:_}))}spriteTexLayout;boardTexLayout;meshTexLayout;drawLayout;frameWith(e,t={}){let r=t.far??(e>1?this.noDepth:this.noShadow);return this.device.createBindGroup({layout:this.frameLayouts[e>1?"many":"one"],entries:[{binding:0,resource:{buffer:this.frameUniforms[t.numbers??0]}},{binding:1,resource:(t.shadows??this.noShadow).createView()},{binding:2,resource:this.shadowSampler},{binding:3,resource:t.here?.view??this.black.createView()},{binding:4,resource:t.beyond?.view??this.black.createView()},{binding:5,resource:this.linearClamp},{binding:6,resource:r.createView()}]})}static nameOf(e){return`${e.job}${e.samples}${e.bent?"b":""}${e.twoSides?"2":""}${e.holes?"h":""}${e.inside?"i":""}`}pipeline(e){let t=n.nameOf(e),r=this.meshPipelines.get(t);return r||(r=this.device.createRenderPipeline(this.describeMesh(e)),this.meshPipelines.set(t,r)),r}boards(e){let t=this.boardPipelines.get(e);return t||(t=this.makeBoardPipelines(e),this.boardPipelines.set(e,t)),t}async warm(e,t){if(this.warmed.has(`${e}${t}`))return;this.warmed.add(`${e}${t}`);let r=[!1,!0],s=r.flatMap(o=>[...r.flatMap(i=>["glass","light"].map(a=>({job:a,samples:e,bent:o,twoSides:i}))),...r.flatMap(i=>[...r.flatMap(a=>[{job:"first",samples:e,bent:o,twoSides:a,holes:i,inside:t},{job:"colour",samples:e,bent:o,twoSides:a,holes:i}]),{job:"sun",samples:1,bent:o,twoSides:!0,holes:i}])]);for(let o of s){let i=n.nameOf(o);if(this.meshPipelines.has(i))continue;let a=await this.device.createRenderPipelineAsync(this.describeMesh(o)).catch(()=>{});if(this.destroyed||this.lostReason)return;a&&!this.meshPipelines.has(i)&&this.meshPipelines.set(i,a)}}createTexture(e,t,r,s){let o=s?[t,...Sr(t)]:[t],i=this.device.createTexture({size:[t.width,t.height],mipLevelCount:o.length,format:we,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});o.forEach((a,c)=>{this.device.queue.writeTexture({texture:i,mipLevel:c},a.data,{bytesPerRow:a.width*4},[a.width,a.height])}),this.textures.set(e,{texture:i,repeat:r,sceneGroups:new Map,boardGroups:[]})}destroyTexture(e){this.textures.get(e)?.texture.destroy(),this.textures.delete(e)}createMesh(e,t){let r=this.device.createBuffer({size:t.vertices.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});this.device.queue.writeBuffer(r,0,t.vertices);let s=t.indices instanceof Uint16Array,o=Math.ceil(t.indices.byteLength/4)*4,i=this.device.createBuffer({size:o,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),a=new Uint8Array(o);a.set(new Uint8Array(t.indices.buffer,t.indices.byteOffset,t.indices.byteLength)),this.device.queue.writeBuffer(i,0,a);let c;t.skin&&(c=this.device.createBuffer({size:t.skin.bends.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(c,0,t.skin.bends)),this.meshes.set(e,{vertices:r,indices:i,skin:c,indexFormat:s?"uint16":"uint32",indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t?.vertices.destroy(),t?.indices.destroy(),t?.skin?.destroy(),this.meshes.delete(e)}target(e,t,r){let s=`${e}${t}x${r}`,o=this.targets.get(s);if(o)return this.targets.delete(s),this.targets.set(s,o),o.used=this.frame,o;let{device:i}=this,a=e==="many"?Bn:1,{RENDER_ATTACHMENT:c,TEXTURE_BINDING:l}=GPUTextureUsage,u=e==="many"?c:c|l,d=e==="many"||e==="scene"?l:0,f=i.createTexture({size:[t,r],format:we,sampleCount:a,usage:u}),g=e==="many"||e==="scene"||e==="mirror"||e==="beyond"?i.createTexture({size:[t,r],format:Pt,sampleCount:a,usage:c|d}):void 0,h=f.createView(),m=y=>i.createBindGroup({layout:this.compositeLayout,entries:[{binding:0,resource:{buffer:this.compositeUniforms}},{binding:1,resource:h},{binding:2,resource:y}]}),b=()=>i.createBindGroup({layout:this.sourceLayout,entries:[{binding:0,resource:h},{binding:1,resource:this.linearClamp}]}),w=e==="many"?void 0:{composite:[m(this.nearestClamp),m(this.linearClamp)],finish:b()};o={view:h,color:f,depth:g,groups:w,used:this.frame},this.targets.set(s,o);for(let[y,v]of this.targets){if(this.targets.size<=el)break;v.used!==this.frame&&(v.color.destroy(),v.depth?.destroy(),this.targets.delete(y))}return o}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){if(!this.ctx)throw new Error("WebGPU backend has no canvas context");this.outW=e,this.outH=t,this.outputTexture=this.ctx.getCurrentTexture(),this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++,this.device.pushErrorScope("validation")}composite(e,t,r,s="over"){let{picture:o}=this;if(o){let i=this.target(this.side,o.width,o.height),a=o.smooth&&t.color.height!==i.color.height;this.lay(e,t,i.view,this.compositePipelines.picture[s],[-1,-1,1,1],a)}else this.lay(e,t,this.canvasView(),this.compositePipelines.canvas[s],r,!1)}canvasView(){if(!this.outputTexture)throw new Error("beginFrame was not called");return this.outputTexture.createView()}lay(e,t,r,s,o,i){this.device.queue.writeBuffer(this.compositeUniforms,0,new Float32Array(o));let a=e.beginRenderPass({colorAttachments:[{view:r,loadOp:this.outputCleared?"load":"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});this.outputCleared=!0,a.setPipeline(s),a.setBindGroup(0,t.groups?.composite[i?1:0]),a.draw(4),a.end()}clearValue(e){if(e===void 0)return{r:0,g:0,b:0,a:0};let[t,r,s,o]=xr(e);return{r:t*o,g:r*o,b:s*o,a:o}}spritePass({batch:e,width:t,height:r,filter:s,clear:o,textureFor:i,rect:a}){let{header:c}=e,l=this.target("pass",t,r),u=this.device.queue;u.writeBuffer(this.spriteUniforms,0,new Float32Array([c.virtualWidth,c.virtualHeight,s==="smooth"?1:0,0]));let d=this.device.createCommandEncoder({label:"sprites"}),f=d.beginRenderPass({colorAttachments:[{view:l.view,loadOp:"clear",clearValue:this.clearValue(o),storeOp:"store"}]});if(e.indexCount>0){let p=e.vertexCount*Re,g=this.spriteVertices.ensure(p),h=this.spriteIndices.ensure(e.indexCount*4);u.writeBuffer(g,0,e.vertices.buffer,0,p),u.writeBuffer(h,0,e.indices.buffer,0,e.indexCount*4),f.setVertexBuffer(0,g),f.setIndexBuffer(h,"uint32");let m=s!=="none"&&e.rects?this.smoothPipelines:this.spritePipelines;if(s!=="none"&&e.rects){let b=e.vertexCount*at,w=this.rects.ensure(b);u.writeBuffer(w,0,e.rects.buffer,0,b),f.setVertexBuffer(1,w)}f.setBindGroup(0,this.spriteUniformGroup);for(let b of e.batches){let w=this.textures.get(i(b.atlasId));w&&(w.spriteGroup??=this.device.createBindGroup({layout:this.spriteTexLayout,entries:[{binding:0,resource:w.texture.createView()},{binding:1,resource:this.nearestClamp}]}),f.setPipeline(m[b.blend]??m[0]),f.setBindGroup(1,w.spriteGroup),f.drawIndexed(b.indexCount,1,b.firstIndex))}}f.end(),this.composite(d,l,a),u.submit([d.finish()])}scenePass(e){let t=this.target("scene",e.width,e.height),r=e.antialias?this.target("many",e.width,e.height):void 0,s=r?Bn:1,o=this.device.queue;o.writeBuffer(this.frameUniforms[0],0,e.frameUniforms),this.giveDraws(e);let i=this.device.createCommandEncoder({label:"scene3d"}),a=this.noShadow;e.shadowSize>0&&(a=this.shadows(e.shadowSize),this.drawDepth(i,a,e,"sun",1));let c=this.clearValue(e.clear),l={};if(e.mirrored){let{width:p,height:g,here:h,beyond:m}=e.mirrored,b=(w,y,v)=>{let x=this.target(w,p,g);o.writeBuffer(this.frameUniforms[y],0,v);let E=i.beginRenderPass({colorAttachments:[{view:x.view,loadOp:"clear",clearValue:c,storeOp:"store"}],depthStencilAttachment:{view:x.depth.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});return E.setBindGroup(0,this.frameWith(1,{numbers:y,shadows:a})),this.drawMeshes(E,e,w,({bent:A})=>({job:"mirrored",samples:1,bent:A,twoSides:!0})),this.drawThrough(E,e,w,1),e.billboards&&w==="mirror"&&this.drawBillboards(E,e.billboards,e,1),E.end(),x};l.here=b("mirror",1,h),l.beyond=m&&b("beyond",2,m)}let u=(r??t).depth,d=!e.contact;d||this.drawDepth(i,u,e,"first",s);let f=i.beginRenderPass({colorAttachments:[r?{view:r.view,resolveTarget:t.view,loadOp:"clear",clearValue:c,storeOp:"discard"}:{view:t.view,loadOp:"clear",clearValue:c,storeOp:"store"}],depthStencilAttachment:d?{view:u.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}:{view:u.createView(),depthReadOnly:!0}});f.setBindGroup(0,this.frameWith(s,{shadows:a,...l,...!d&&{far:u}})),d&&this.drawFirst(f,e,s,!0),this.drawMeshes(f,e,"here",({bent:p,doubleSided:g,holes:h})=>({job:"colour",samples:s,bent:p,twoSides:g,holes:h})),this.drawThrough(f,e,"here",s),e.billboards&&this.drawBillboards(f,e.billboards,e,s),f.end(),this.composite(i,t,e.rect),o.submit([i.finish()]),this.warm(s,d)}giveDraws(e){let t=this.device.queue,r=e.draws.length*ze,s=this.drawUniforms.ensure(Math.max(ze,r));r>0&&t.writeBuffer(s,0,e.drawUniforms.buffer,e.drawUniforms.byteOffset,r);let o=e.boneCount*De*4,i=this.bones.ensure(o);o>0&&t.writeBuffer(i,0,e.bones.buffer,e.bones.byteOffset,o),!(this.drawGroupBuffers[0]===s&&this.drawGroupBuffers[1]===i)&&(this.drawGroup=this.device.createBindGroup({layout:this.drawLayout,entries:[{binding:0,resource:{buffer:s,size:kt}},{binding:1,resource:{buffer:i}}]}),this.drawGroupBuffers=[s,i])}shadows(e){return this.shadowMap?.width===e?this.shadowMap:(this.shadowMap?.destroy(),this.shadowMap=this.device.createTexture({size:[e,e],format:Pt,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),this.shadowMap)}drawDepth(e,t,r,s,o){let i=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:t.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});i.setBindGroup(0,this.frameWith(o)),s==="first"?this.drawFirst(i,r,o,!1):this.drawMeshes(i,r,"sun",({bent:a,holes:c})=>({job:"sun",samples:o,bent:a,twoSides:!0,holes:c})),i.end()}drawFirst(e,t,r,s){this.drawMeshes(e,t,"first",({bent:o,doubleSided:i,holes:a})=>({job:"first",samples:r,bent:o,twoSides:i,holes:a,inside:s}))}drawThrough(e,t,r,s){for(let o of t.through){let i=t.draws[o];ut(r,i,!0)&&this.drawMesh(e,t,o,{job:i.clear,samples:s,bent:i.bent,twoSides:i.doubleSided})}}drawMeshes(e,t,r,s){t.draws.forEach((o,i)=>{ut(r,o)&&this.drawMesh(e,t,i,s(o))})}drawMesh(e,t,r,s){let o=t.draws[r],i=this.meshes.get(o.meshHandle);if(!i)return;let a=o.textureHandle&&this.textures.get(o.textureHandle)||this.white,c=t.smooth&&a!==this.white,l=o.glowHandle?this.textures.get(o.glowHandle):void 0,u=(l?o.glowHandle*2:0)+(c?1:0),d=a.sceneGroups.get(u);d||(d=this.device.createBindGroup({layout:this.meshTexLayout,entries:[{binding:0,resource:a.texture.createView()},{binding:1,resource:c?a.repeat?this.filteredRepeat:this.filteredClamp:a.repeat?this.nearestRepeat:this.nearestClamp},{binding:2,resource:(l?.texture??this.black).createView()}]}),a.sceneGroups.set(u,d)),e.setPipeline(this.pipeline(s)),e.setBindGroup(1,d),e.setBindGroup(2,this.drawGroup,[r*ze]),e.setVertexBuffer(0,i.vertices),o.bent&&i.skin&&e.setVertexBuffer(1,i.skin),e.setIndexBuffer(i.indices,i.indexFormat),e.drawIndexed(i.indexCount)}drawBillboards(e,t,r,s){let o=this.boards(s),i=t.vertexCount*Fe,a=this.loose.ensure(i);this.device.queue.writeBuffer(a,0,t.vertices.buffer,0,i),e.setVertexBuffer(0,a);let c=r.smooth?1:0;for(let l of t.batches){let u=l.atlasId===0?this.white:this.textures.get(r.textureFor(l.atlasId));u&&(u.boardGroups[c]??=this.device.createBindGroup({layout:this.boardTexLayout,entries:[{binding:0,resource:u.texture.createView()},{binding:1,resource:c?this.linearClamp:this.nearestClamp}]}),e.setPipeline(o[l.blend]??o[0]),e.setBindGroup(1,u.boardGroups[c]),e.draw(l.indexCount,1,l.firstIndex))}}lightsPass(e){let t=this.target("pass",e.width,e.height),r=this.device.queue;r.writeBuffer(this.lightsUniforms,0,new Float32Array([e.virtualWidth,e.virtualHeight,0,0]));let s=this.device.createCommandEncoder({label:"lights2d"}),o=s.beginRenderPass({colorAttachments:[{view:t.view,loadOp:"clear",clearValue:this.clearValue((e.ambient|4278190080)>>>0),storeOp:"store"}]});if(e.vertexCount>0){let i=e.vertexCount*28,a=this.spriteVertices.ensure(i);r.writeBuffer(a,0,e.vertices.buffer,0,i),o.setPipeline(this.lightsPipeline),o.setBindGroup(0,this.lightsGroup),o.setVertexBuffer(0,a),o.draw(e.vertexCount)}o.end(),this.composite(s,t,e.rect,"light"),r.submit([s.finish()])}finishPass({uniforms:e,glow:t}){let{picture:r,device:s}=this;if(!r)throw new Error("a finish needs a picture");let o=s.queue,i=s.createCommandEncoder({label:"finish"}),a=this.target(this.side,r.width,r.height),c=(f,p,g,h)=>{let m=i.beginRenderPass({colorAttachments:[{view:f.view,loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});m.setPipeline(p),m.setBindGroup(0,g.groups?.finish),m.setBindGroup(1,h),m.draw(4),m.end()};if(!this.outputCleared){let f={r:0,g:0,b:0,a:1};i.beginRenderPass({colorAttachments:[{view:a.view,loadOp:"clear",clearValue:f,storeOp:"store"}]}).end(),this.outputCleared=!0}let l=a;if(t){let f=this.target("glow",t.width,t.height),p=this.target("blur",t.width,t.height),g=(h,m,b,w)=>{let y=this.stepGroups[h];return o.writeBuffer(y.buffer,0,new Float32Array([m,b,w,0])),y.group};c(f,this.brightPipeline,a,g(0,1/t.width,1/t.height,t.threshold)),c(p,this.blurPipeline,f,g(1,t.stride/t.width,0,0)),c(f,this.blurPipeline,p,g(2,0,t.stride/t.height,0)),l=f}this.side=this.side==="picture"?"other":"picture";let u=this.target(this.side,r.width,r.height);o.writeBuffer(this.finishUniforms,0,e);let d=s.createBindGroup({layout:this.finishLayout,entries:[{binding:0,resource:{buffer:this.finishUniforms}},{binding:1,resource:l.view}]});c(u,this.finishPipeline,a,d),o.submit([i.finish()])}async endFrame(e){let t=this.outputTexture;if(!t){await this.device.popErrorScope();return}let r=this.device.createCommandEncoder({label:"end-frame"}),{picture:s}=this;if(s&&this.outputCleared){let p=this.target(this.side,s.width,s.height);this.outputCleared=!1,this.lay(r,p,this.canvasView(),this.compositePipelines.canvas.over,s.rect,s.smooth)}this.outputCleared||r.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]}).end();let o,i=this.outW,a=this.outH,c=Math.ceil(i*4/256)*256;e&&(o=this.device.createBuffer({size:c*a,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),r.copyTextureToBuffer({texture:t},{buffer:o,bytesPerRow:c},[i,a])),this.device.queue.submit([r.finish()]),this.outputTexture=void 0;let l=await this.device.popErrorScope();if(l)throw o?.destroy(),new Error(`WebGPU validation error during the frame: ${l.message}`);if(!o)return;await o.mapAsync(GPUMapMode.READ);let u=new Uint8Array(o.getMappedRange()),d=new Uint8Array(i*a*4),f=this.format==="bgra8unorm";for(let p=0;p<a;p++)for(let g=0;g<i;g++){let h=p*c+g*4,m=(p*i+g)*4;d[m]=u[h+(f?2:0)],d[m+1]=u[h+1],d[m+2]=u[h+(f?0:2)],d[m+3]=255}return o.unmap(),o.destroy(),{width:i,height:a,data:d}}async isLost(){return this.lostReason||await new Promise(e=>setTimeout(e,tl)),this.lostReason!==void 0}destroy(){this.destroyed=!0,this.device.destroy()}};function Xo(n){if(n.length===0)return[0,0,0,0];let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let a=0;a<n.length;a+=9)for(let c=0;c<3;c++){let l=n[a+c];l<e[c]&&(e[c]=l),l>t[c]&&(t[c]=l)}let[r,s,o]=e.map((a,c)=>(a+t[c])/2),i=0;for(let a=0;a<n.length;a+=9)i=Math.max(i,(n[a]-r)**2+(n[a+1]-s)**2+(n[a+2]-o)**2);return[r,s,o,Math.sqrt(i)]}var rl=1.05;function Mr(n,e,t=new Float32Array(24)){let r=o=>[0,1,2,3].map(i=>[0,1,2,3].reduce((a,c)=>a+n[c*4+o]*e[i*4+c],0)),s=r(3);for(let o=0;o<3;o++){let i=r(o);for(let[a,c]of[1,-1].entries()){let l=s.map((d,f)=>d*(o<2?rl:1)+c*i[f]),u=Math.hypot(l[0],l[1],l[2])||1;t.set(l.map(d=>d/u),(o*2+a)*4)}}return t}function qo(n){let e=0;for(let t=0;t<12;t+=4){let r=0;for(let s=0;s<12;s+=4)r+=Math.abs(n[t]*n[s]+n[t+1]*n[s+1]+n[t+2]*n[s+2]);e=Math.max(e,r)}return Math.sqrt(e)}function jo(n,e){let[t,r,s,o]=n;return[e[0]*t+e[4]*r+e[8]*s+e[12],e[1]*t+e[5]*r+e[9]*s+e[13],e[2]*t+e[6]*r+e[10]*s+e[14],o*qo(e)]}function Ko(n,e,t){let r=new Float32Array(t.length/16);for(let s=0;s<n.length/9;s++){let[o,i,a]=[n[s*9],n[s*9+1],n[s*9+2]];for(let c=0;c<4;c++){if(e[s*8+4+c]===0)continue;let l=e[s*8+c],u=l*16,d=0;for(let f=0;f<3;f++)d+=(t[u+f]*o+t[u+4+f]*i+t[u+8+f]*a+t[u+12+f])**2;d>r[l]&&(r[l]=d)}}return r.map(Math.sqrt)}var Rr=new Float32Array(16);function Yo(n,e,t){let r=[1/0,1/0,1/0],s=[-1/0,-1/0,-1/0];for(let c=0;c<t.length;c++){if(t[c]===0)continue;for(let u=0;u<12;u++)Rr[u%4*4+(u>>2)]=n[(e+c)*12+u];let l=t[c]*qo(Rr);for(let u=0;u<3;u++)r[u]=Math.min(r[u],Rr[12+u]-l),s[u]=Math.max(s[u],Rr[12+u]+l)}let[o,i,a]=r.map((c,l)=>(c+s[l])/2);return[o,i,a,Math.hypot(s[0]-o,s[1]-i,s[2]-a)]}function Zo(n,[e,t,r,s]){for(let o=0;o<24;o+=4)if(n[o]*e+n[o+1]*t+n[o+2]*r+n[o+3]<-s)return!1;return!0}var nl=/swiftshader|llvmpipe|softpipe|basic render|software/i,On=n=>nl.test(n);function Jo(n){let e=n.trim().replace(/, or similar$/,""),t=/^ANGLE \((.*)\)$/s.exec(e)?.[1],s=(t===void 0?e:t.split(", ")[1]??t).replace(/^ANGLE Metal Renderer: /,"").replace(/\s*\(0x[\da-f]+\)/gi,"").replace(/\s+Direct3D.*$/,"").replace(/\/PCIe.*$/,"").replace(/\((R|TM)\)/g,"").replace(/\s+/g," ").trim();return/[a-z]{2}/i.test(s)&&!/^(WebKit WebGL|Mozilla|Generic Renderer)$/i.test(s)?s:void 0}var lt=n=>!/Windows/.test(n);function Cn(n){try{let e=document.createElement("canvas").getContext("webgl2",n?{powerPreference:n}:{});if(!e)return;let t=e.getExtension("WEBGL_debug_renderer_info"),r=String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER));return e.getExtension("WEBGL_lose_context")?.loseContext(),Jo(r)}catch{return}}function Qo(n,e,t,r,s,o=!1){let i=s[0]>0&&s[1]>0?s[0]/s[1]:t/r,a=Math.min(e/r,n/(r*i))+1e-9,c=a>=1&&!o,l=c?Math.floor(a):a-1e-9,u=Math.round(r*l),d=Math.round(r*l*i);return{x:Math.floor((n-d)/2),y:Math.floor((e-u)/2),width:d,height:u,scale:l,integer:c}}var Rt={light:{maxLines:1080,shadows:!0,glow:!0,antialias:!0,mirrorLines:360,rays:0,contact:!1,finer:1,lamps:8},full:{maxLines:1440,shadows:!0,glow:!0,antialias:!0,mirrorLines:540,rays:8,contact:!0,finer:1,lamps:16},top:{maxLines:2160,shadows:!0,glow:!0,antialias:!0,mirrorLines:1080,rays:16,contact:!0,finer:2,lamps:16}},ol=4096;function ei(n,e,t){for(let r=e;r<n.length;r+=t)if(n[r]<255)return!0;return!1}var il=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];function ti(n){return n.kind===ge.Scene3D?n.offset+128:n.kind===ge.Sprites2D||n.kind===ge.Lights2D?n.offset:void 0}var al=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],Tt=class n{resources=new Er;limits;atlasGrids=new Map;batcher=new gr;frameUniforms=new Float32Array(We/4);mirrorUniforms=[new Float32Array(We/4),new Float32Array(We/4)];drawUniforms=new Float32Array(0);draw=ro();rests=new Map;balls=new Map;reaches=new Map;holes={mesh:new Set,texture:new Set};bones=new Float32Array(0);boards=new br;finishUniforms=new Float32Array(576/4);sceneDraws=[];warnedKinds=new Set;drawn=0;backend;diagnostics;canvas;onWarning;shown;fit=!1;quality={...Rt.full};constructor(e,t,r,s,o){this.backend=e,this.diagnostics=t,this.canvas=r,this.onWarning=s,this.limits=o}static async create(e,t={}){let r=t.backend??"auto",s=[],o=d=>{s.push(d),(t.onWarning??(f=>console.warn(`retro32: ${f}`)))(d)},i={onError:o,onLost:d=>{o(d),t.onLost?.(d)}},a=t.card&&lt(navigator.userAgent)?t.card:void 0,c,l;if(r!=="webgl2")try{c=await Tr.create(e,i,a)}catch(d){if(l=d instanceof Error?d.message:String(d),r==="webgpu")throw new Error(`WebGPU was requested but failed: ${l}`);o(`WebGPU unavailable (${l}); falling back to WebGL2`)}c||(c=kr.create(e,i,a));let u={requested:r,backend:c.name,notes:c.notes,warnings:s};return l!==void 0&&(u.fallbackReason=l),new n(c,u,e,o,t.limits??{})}get lost(){return this.backend.lostReason}isLost(){return this.backend.isLost()}hasResource(e,t){return this.resources.has(e,t)}idle(e,t){return Math.max(0,this.drawn-(this.resources.get(e,t)?.used??0))}get resourceCount(){return this.resources.size}get cachedTargets(){return this.backend.cachedTargets}createAtlas(e,t){Fn(t.image),t.grid&&Oo(t.grid,t.image);let r=this.resources.prepare("atlas",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,!1,!1),this.resources.commit(r),this.atlasGrids.set(e,t.grid)}destroyAtlas(e){let t=this.resources.destroy("atlas",e);this.backend.destroyTexture(t.handle),this.atlasGrids.delete(e)}atlasFrame(e,t){let r=this.atlasGrids.get(e);if(!r)throw new K(`atlas ${e} has no grid`);let s=Co(r,t);if(!s)throw new K(`atlas ${e} has no frame ${t}`);return s}createTexture(e,t){Fn(t.image);let r=this.resources.prepare("texture",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,t.repeat,!0),this.resources.commit(r),ei(t.image.data,3,4)&&this.holes.texture.add(e)}destroyTexture(e){this.backend.destroyTexture(this.resources.destroy("texture",e).handle),this.holes.texture.delete(e)}createMesh(e,t){Bo(t);let r=this.resources.prepare("mesh",e,0,0);this.backend.createMesh(r.handle,t),this.resources.commit(r),t.skin?(this.rests.set(e,t.skin.rest.slice()),this.reaches.set(e,Ko(t.vertices,t.skin.bends,t.skin.rest))):this.balls.set(e,Xo(t.vertices)),ei(new Uint8Array(t.vertices.buffer,t.vertices.byteOffset,t.vertices.byteLength),35,36)&&this.holes.mesh.add(e)}destroyMesh(e){this.backend.destroyMesh(this.resources.destroy("mesh",e).handle),this.forgetMesh(e)}forgetMesh(e){this.rests.delete(e),this.reaches.delete(e),this.balls.delete(e),this.holes.mesh.delete(e)}letGo(e,t){let{handle:r}=this.resources.letGo(e,t);if(e==="mesh"){this.backend.destroyMesh(r),this.forgetMesh(t);return}this.backend.destroyTexture(r),e==="atlas"?this.atlasGrids.delete(t):this.holes.texture.delete(t)}resetSession(){for(let e of this.resources.entries())e.kind==="mesh"?this.backend.destroyMesh(e.handle):this.backend.destroyTexture(e.handle);this.atlasGrids.clear(),this.rests.clear(),this.reaches.clear(),this.balls.clear(),this.holes={mesh:new Set,texture:new Set},this.fit=!1,this.resources.resetSession()}get picture(){return this.shown}plan(e,t,r){let s,o={width:0,height:0},i=!1,a=!1;for(let w of e.passes){w.kind===ge.Finish&&(a=!0);let y=ti(w);if(y===void 0)continue;s??=w,w.flags&Je.Window&&(i=!0);let v={width:e.view.getUint16(y,!0),height:e.view.getUint16(y+2,!0)};v.width*v.height>o.width*o.height&&(o=v)}let c=s&&ti(s);if(c===void 0)return{rect:[-1,-1,1,1],window:{width:t,height:r},picture:void 0};let[l,u,d,f]=[0,2,4,6].map(w=>e.view.getUint16(c+w,!0)),p=Qo(t,r,l,u,[d,f],this.fit||i);this.shown=p;let g=[p.x/t*2-1,1-(p.y+p.height)/r*2,(p.x+p.width)/t*2-1,1-p.y/r*2],h=Math.min(1,this.quality.maxLines/Math.max(1,p.height),4096/Math.max(1,p.width)),m={width:Math.max(1,Math.round(p.width*h)),height:Math.max(1,Math.round(p.height*h))},b=a||i&&h<1?{...i?m:o,rect:g,smooth:i}:void 0;return{rect:g,window:m,picture:b}}drawScene(e,t,r,s,o){let i=this.resources,a=(t.flags&Je.Smooth)!==0,c=Array.from({length:Math.min(r.lightCount,this.quality.lamps)},(v,x)=>so(e,t,x));r.shadowSize=this.quality.shadows?Math.max(r.shadowSize,Math.min(r.shadowSize*this.quality.finer,ol)):0,po(r,this.frameUniforms,s.width,s.height,c,this.quality.rays);let l=_n(r),u={here:Mr(r.projection,r.view),sun:l?Mr(al,this.frameUniforms.subarray(wr,wr+16)):void 0,mirror:Mr(r.projection,Mn(r.view,r.wet.height))},d=0,f=ze/4;this.drawUniforms.length<r.count*f&&(this.drawUniforms=new Float32Array(Math.max(16,r.count)*f)),this.sceneDraws.length=0;let p=[],g=!1,h=!1,m=!1,b=ao(e,t),w=0;for(let v=0;v<r.count;v++){no(e,t,v,this.draw);let x=An(this.draw.flags),E=x===void 0?void 0:this.rests.get(this.draw.meshId),A=this.around(this.draw,b,x);if(wo(this.draw,this.drawUniforms,v*f,w,yo(A,c)),x!==void 0&&E){let O=w+E.length/16;if(this.bones.length<O*De){let Q=new Float32Array(Math.max(64,O*2)*De);Q.set(this.bones),this.bones=Q}vo(b,x,E,this.bones,w*De),w=O}let R=(this.draw.flags&ie.OtherSide)!==0;R?h=!0:this.draw.skin&255&&(m=!0),this.draw.flags&ie.Window&&(g=!0);let P=O=>!A||!O||Zo(O,A),L={here:P(u.here),sun:P(u.sun),mirror:P(u.mirror)};!R&&!L.here&&d++;let U=Et(this.draw.flags),I=U==="glass"||U==="light"?U:void 0;if(I){let[O,Q,X]=A??[this.draw.model[12],this.draw.model[13],this.draw.model[14]];p.push({which:v,far:-(r.view[2]*O+r.view[6]*Q+r.view[10]*X+r.view[14])})}this.sceneDraws.push({meshHandle:i.get("mesh",this.draw.meshId)?.handle??0,textureHandle:this.draw.textureId?i.get("texture",this.draw.textureId)?.handle??0:0,bent:E!==void 0,doubleSided:(this.draw.flags&ie.DoubleSided)!==0,casts:(this.draw.flags&ie.Unlit)===0&&!I,clear:I,holes:this.holes.mesh.has(this.draw.meshId)||this.holes.texture.has(this.draw.textureId)||this.draw.tint>>>24<128,glowHandle:this.draw.glowId?i.get("texture",this.draw.glowId)?.handle??0:0,beyond:R,seen:L})}go(this.frameUniforms,e.frame%216e3/60,g&&h);let y=this.quality.contact&&m&&(r.flags&Ue.PixelLight)!==0&&(r.flags&Ue.Lighting)!==0;return this.frameUniforms[47]=y?1:0,p.sort((v,x)=>x.far-v.far||v.which-x.which),this.backend.scenePass({...s,clear:t.flags&Je.ClearColor?t.clearRgba:void 0,frameUniforms:this.frameUniforms,drawUniforms:this.drawUniforms,draws:this.sceneDraws,through:p.map(v=>v.which),bones:this.bones,boneCount:w,billboards:this.boards.build(e,t,r,v=>i.get("atlas",v),a),textureFor:v=>i.get("atlas",v)?.handle??0,smooth:a,antialias:this.quality.antialias&&(r.flags&Ue.Antialias)!==0,shadowSize:l?r.shadowSize:0,contact:y,mirrored:r.wet.strength>0||g?this.mirrored(r.wet.height,s,g&&h):void 0,rect:o}),d}around(e,t,r){let s=r===void 0?void 0:this.reaches.get(e.meshId);if(s)return Yo(t,r,s);let o=this.balls.get(e.meshId);if(!o)return;let i=jo(o,e.model),a=Et(e.flags)==="solid"?e.skin>>>24:0;return a?[i[0],i[1],i[2],i[3]+.5*a/255]:i}mirrored(e,t,r){let s=Math.min(t.height,Math.max(t.height/2,270),this.quality.mirrorLines),o={width:Math.max(1,Math.round(t.width*s/t.height)),height:Math.max(1,Math.round(s))},[i,a]=this.mirrorUniforms;return Rn(this.frameUniforms,i,e,o,!1),r&&Rn(this.frameUniforms,a,e,o,!0),{...o,here:i,beyond:r?a:void 0}}drawLights(e,t,r,s){let o=uo(e,t),i=new Float32Array(o.count*6*7),a=Math.cos(-o.rotation),c=Math.sin(-o.rotation),l=0;for(let p=0;p<o.count;p++){let g=lo(e,t,p),h=(g.x-o.cameraX)*o.zoom,m=(g.y-o.cameraY)*o.zoom,b=h*a-m*c+o.virtualWidth/2,w=h*c+m*a+o.virtualHeight/2,y=g.radius*o.zoom,[v,x,E]=Ee(g.color);for(let[A,R]of il)i.set([b+A*y,w+R*y,A,R,v*g.intensity,x*g.intensity,E*g.intensity],l),l+=7}let{virtualWidth:u,virtualHeight:d,ambient:f}=o;return this.backend.lightsPass({...r,virtualWidth:u,virtualHeight:d,ambient:f,vertices:i,vertexCount:o.count*6,rect:s}),o.count}drawFinish(e,t,{width:r,height:s,smooth:o}){let i=fo(e,t),a=this.quality.glow&&i.glow>0,c=this.finishUniforms.fill(0);c.set([a?i.glow:0,i.vignette,i.grain,i.fade]),c.set([i.palette.length,i.paletteMode,i.paletteDither,i.seed&65535],4),c.set(Ee(i.fadeColor),8),c.set([r,s,o?Math.max(1,Math.round(s/360)):1,i.bars],12),i.palette.forEach((u,d)=>{c.set(Ee(u),16+d*4)});let l;if(a){let u=Math.max(1,Math.min(Math.ceil(s/2),270,Math.ceil(8/Math.max(.01,i.glowSize))));l={width:Math.max(1,Math.round(r*u/s)),height:u,stride:i.glowSize*u/8,threshold:i.glowThreshold}}this.backend.finishPass({uniforms:c,glow:l})}async render(e,t={}){let r=performance.now();if(this.drawn=r,this.backend.lostReason)return{ok:!1,error:this.backend.lostReason,lost:!0};let s=this.resources,o,i=Ks(e,{hasResource:(m,b)=>{let w=s.get(m,b);return w?(w.used=r,!0):(o={kind:m,id:b},!1)},atlasSize:m=>s.get("atlas",m),meshBones:m=>(this.rests.get(m)?.length??0)/16,limits:this.limits});if(!i.ok)return{ok:!1,error:i.error,...o?{missing:o}:{}};let a=i.packet,c=this.canvas.width,l=this.canvas.height,u={passes:0,skippedPasses:0,sprites:0,spriteBatches:0,spritesCulled:0,draws3d:0,culled3d:0,billboards:0,lights:0,cpuMs:0},d,{rect:f,window:p,picture:g}=this.plan(a,c,l);this.backend.beginFrame(c,l,g);try{for(let m of a.passes){let b=(m.flags&Je.Window)!==0,w=(y,v)=>b?p:{width:y,height:v};if(m.kind===ge.Sprites2D){let v=(m.flags&Je.Smooth)!==0?"smooth":b?"sharp":"none",x=this.batcher.build(a,m,A=>s.get("atlas",A),v!=="none"),E=x.header;this.backend.spritePass({batch:x,...w(E.virtualWidth,E.virtualHeight),filter:v,clear:m.flags&Je.ClearColor?m.clearRgba:void 0,textureFor:A=>s.get("atlas",A)?.handle??0,rect:f}),u.sprites+=E.count,u.spriteBatches+=x.batches.length,u.spritesCulled+=x.culled,u.passes++}else if(m.kind===ge.Scene3D){let y=to(a,m);u.culled3d+=this.drawScene(a,m,y,w(y.internalWidth,y.internalHeight),f),u.draws3d+=y.count,u.billboards+=y.billboardCount,u.lights+=y.lightCount,u.passes++}else if(m.kind===ge.Lights2D){let y=m.offset;u.lights+=this.drawLights(a,m,w(a.view.getUint16(y,!0),a.view.getUint16(y+2,!0)),f),u.passes++}else m.kind===ge.Finish?(g&&this.drawFinish(a,m,g),u.passes++):(u.skippedPasses++,this.warnedKinds.has(m.kind)||(this.warnedKinds.add(m.kind),this.onWarning(`${Xs[m.kind]} is not implemented yet; pass skipped`)))}}catch(m){d=m}u.cpuMs=performance.now()-r;let h;try{h=await this.backend.endFrame(t.capture===!0&&d===void 0)}catch(m){d??=m}if(d!==void 0){let m=d instanceof Error?d.message:String(d);return await this.isLost()?{ok:!1,error:m,lost:!0}:(this.onWarning(`frame ${a.frame} failed: ${m}`),{ok:!1,error:m})}return h?{ok:!0,stats:u,pixels:h}:{ok:!0,stats:u}}destroy(){this.backend.destroy()}};var ri=4294967295,cl=36/4;function ni(n,e){let t=new ArrayBuffer(n.length*36),r=new Float32Array(t),s=new Uint32Array(t);return n.forEach((o,i)=>{let a=i*cl;r.set([o.p[0],o.p[1],o.p[2],o.n[0],o.n[1],o.n[2],o.uv[0],o.uv[1]],a),s[a+8]=o.color>>>0}),{vertices:r,indices:n.length>65535?new Uint32Array(e):new Uint16Array(e)}}function si(n=[]){let e=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]],t=[],r=[];return e.forEach(([s,o,i],a)=>{let c=n[a]??ri,l=(d,f)=>[0,1,2].map(p=>(s[p]+o[p]*d+i[p]*f)*.5),u=t.length;t.push({p:l(-1,-1),n:s,uv:[0,1],color:c},{p:l(1,-1),n:s,uv:[1,1],color:c},{p:l(1,1),n:s,uv:[1,0],color:c},{p:l(-1,1),n:s,uv:[0,0],color:c}),r.push(u,u+1,u+2,u,u+2,u+3)}),ni(t,r)}function oi(n=8,e=8){let t=[],r=[],s=n+1;for(let o=0;o<=n;o++)for(let i=0;i<=n;i++)t.push({p:[i/n-.5,0,o/n-.5],n:[0,1,0],uv:[i/n*e,o/n*e],color:ri});for(let o=0;o<n;o++)for(let i=0;i<n;i++){let a=o*s+i;r.push(a,a+s,a+s+1,a,a+s+1,a+1)}return ni(t,r)}var Ae=class{data;width;height;constructor(e,t){this.width=e,this.height=t,this.data=new Uint8Array(e*t*4)}set(e,t,r){e<0||t<0||e>=this.width||t>=this.height||this.data.set(r,(t*this.width+e)*4)}rect(e,t,r,s,o){let i=Math.round(e),a=Math.round(t);for(let c=0;c<s;c++)for(let l=0;l<r;l++)this.set(i+l,a+c,o)}ellipse(e,t,r,s,o){for(let i=Math.floor(t-s);i<=Math.ceil(t+s);i++)for(let a=Math.floor(e-r);a<=Math.ceil(e+r);a++){let c=(a+.5-e)/r,l=(i+.5-t)/s;c*c+l*l<=1&&this.set(a,i,o)}}get(e,t){return this.data[(t*this.width+e)*4+3]}outline(e,t,r,s,o){let i=[];for(let a=t;a<t+s;a++)for(let c=e;c<e+r;c++){if(this.get(c,a)!==0)continue;[[1,0],[-1,0],[0,1],[0,-1]].some(([u,d])=>{let f=c+u,p=a+d;return f>=e&&p>=t&&f<e+r&&p<t+s&&this.get(f,p)!==0})&&i.push([c,a])}for(let[a,c]of i)this.set(a,c,o)}},ii=[24,16,40,255],Gn=[248,196,144,255],ai=[64,40,120,255],ci=[228,52,60,255],ui=[160,28,52,255],ul=[40,40,56,255],li=[56,96,200,255],di=[72,48,32,255],ve=[255,255,255,255];function hi(){let n=new Ae(128,32),e=[[-3,3],[0,0],[3,-3],[0,0]],t=[0,-1,0,-1];for(let r=0;r<4;r++){let s=r*32,o=t[r],[i,a]=e[r];n.rect(s+12+i,21+o,3,7,li),n.rect(s+17+a,21+o,3,7,li),n.rect(s+11+i,28,4,3,di),n.rect(s+17+a,28,4,3,di),n.rect(s+11,12+o,10,9,ci),n.rect(s+11,12+o,2,9,ui),n.rect(s+11,19+o,10,2,ul),n.rect(s+8-i/1.5,13+o,3,7,ci),n.rect(s+21+a/1.5,13+o,3,7,ui),n.rect(s+8-i/1.5,20+o,3,2,Gn),n.rect(s+21+a/1.5,20+o,3,2,Gn),n.rect(s+12,4+o,8,8,Gn),n.rect(s+11,2+o,10,4,ai),n.rect(s+11,5+o,2,3,ai),n.set(s+18,7+o,ii),n.rect(s+13,3+o,6,1,ve),n.outline(s,0,32,32,ii)}return n}function mi(){let n=new Ae(64,16),e=[72,200,88,255],t=[40,140,72,255],r=[148,92,52,255],s=[108,64,40,255];n.rect(0,0,16,16,r),n.rect(0,0,16,4,e);for(let o=0;o<16;o+=3)n.set(o,4,t);for(let[o,i]of[[3,8],[10,11],[6,13],[13,7]])n.rect(o,i,2,1,s);n.rect(16,0,16,16,r);for(let[o,i]of[[18,2],[26,5],[21,9],[29,12],[17,14]])n.rect(o,i,2,1,s);for(let o=0;o<16;o++){let i=Math.round(8+6*Math.sin(o/16*Math.PI));n.rect(32+o,16-i,1,i,ve)}for(let o=0;o<8;o++)n.set(55,4+o,ve),n.set(52+o,7,ve);return n.rect(54,6,3,3,ve),n.set(55,2,[255,255,255,160]),n.set(55,13,[255,255,255,160]),n.set(50,7,[255,255,255,160]),n.set(61,7,[255,255,255,160]),n}function pi(){let n=new Ae(32,32),e=[196,136,64,255],t=[132,84,40,255],r=[92,56,28,255];n.rect(0,0,32,32,e);for(let s=0;s<32;s+=8)n.rect(0,s,32,1,t);n.rect(0,0,32,3,r),n.rect(0,29,32,3,r),n.rect(0,0,3,32,r),n.rect(29,0,3,32,r);for(let s=3;s<29;s++)n.set(s,s,r),n.set(s+1,s,r);for(let[s,o]of[[1,1],[30,1],[1,30],[30,30]])n.set(s,o,[220,220,220,255]);return n}function gi(){let n=new Ae(16,16),e=[90,160,110,255],t=[60,110,90,255];for(let r=0;r<16;r++)for(let s=0;s<16;s++)n.set(s,r,s>>3^r>>3?e:t);for(let r=0;r<16;r++)n.set(r,0,[120,190,130,255]);return n}var bi=[24,16,40,255],yi=[248,200,56,255],fi=[200,136,32,255],$n=[255,240,160,255];function wi(){let n=new Ae(160,32),e=[72,200,88,255],t=[136,232,112,255],r=[40,140,72,255],s=[148,92,52,255],o=[108,64,40,255],i=[180,120,72,255];n.rect(0,0,32,32,s);for(let g of[15,23,31])n.rect(0,g,32,1,o);for(let[g,h]of[[16,9],[8,16],[24,16],[0,24],[16,24]])n.rect(g,h,1,7,o);for(let[g,h]of[[4,12],[21,11],[12,19],[28,20],[5,27],[22,28]])n.rect(g,h,2,1,i);n.rect(0,0,32,6,e),n.rect(0,0,32,1,t);let a=[2,1,3,1,2,0,1,2];for(let g=0;g<32;g++){let h=a[g%8];n.rect(g,6,1,h,e),n.set(g,6+h,r)}let c=[150,150,170,255];n.rect(32,0,32,32,c),n.rect(32,0,32,2,[200,200,215,255]),n.rect(32,0,2,32,[200,200,215,255]),n.rect(32,30,32,2,[90,90,110,255]),n.rect(62,0,2,32,[90,90,110,255]);for(let g=0;g<6;g++)n.set(44+g,10+(g>>1),[110,110,130,255]);let l=[164,104,56,255],u=[120,72,36,255];n.rect(64,3,32,8,l),n.rect(64,7,32,1,u),n.rect(64,3,1,8,u),n.rect(80,3,1,8,u),n.rect(64,11,32,1,[92,56,28,255]),n.rect(64,0,32,3,e),n.rect(64,0,32,1,t);for(let g=64;g<96;g+=2)n.set(g,3,r);let d=[40,140,72,255],f=[72,184,88,255];n.ellipse(106,25,8,7,d),n.ellipse(118,25,8,7,d),n.ellipse(112,21,9,8,d),n.rect(99,26,26,6,d),n.ellipse(110,19,4,3,f),n.ellipse(104,24,3,2,f),n.ellipse(119,23,3,2,f),n.outline(96,0,32,32,bi);let p=[200,220,248,255];return n.ellipse(144,21,12,3,p),n.ellipse(138,18,7,5,ve),n.ellipse(150,18,7,5,ve),n.ellipse(144,13,8,7,ve),n.outline(128,0,32,32,[112,144,216,255]),n}function vi(){let n=new Ae(64,16),e=[6.5,4.5,1.5,4.5];for(let t=0;t<4;t++){let r=t*16+8,s=e[t];n.ellipse(r,8,s,7,fi),s>2&&n.ellipse(r,8,s-1.25,5.75,yi),t===0&&n.rect(r-1,5,2,6,fi),(t===0||t===1)&&n.rect(Math.round(r-s/2),4,1,4,$n),t===3&&n.rect(Math.round(r+s/2)-1,4,1,4,$n),n.outline(t*16,0,16,16,[88,48,0,255])}return n}function xi(){let n=new Ae(64,48),e=[232,56,56,255],t=[255,128,112,255],r=[176,32,48,255];for(let s=0;s<2;s++){let o=s*32;n.rect(o+3,6,2,42,[232,232,240,255]),n.rect(o+4,6,1,42,[150,150,170,255]),n.ellipse(o+4,4,2.5,2.5,yi),n.set(o+3,3,$n);let i=a=>Math.round(1.5*Math.sin(a/21*Math.PI*2+s*Math.PI)*(a/21));for(let a=0;a<22;a++){let c=7+i(a);n.rect(o+5+a,c,1,14,e),n.set(o+5+a,c,t),n.set(o+5+a,c+13,r)}n.ellipse(o+16,14+i(11),3,3,ve),n.outline(o,0,32,48,bi)}return n}var ll="0123456789/!-: ABCDEFGHIJKLMNOPQRSTUVWXYZ",dl={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],"/":[0,1,2,4,8,16,0],"!":[4,4,4,4,4,0,4],"-":[0,0,0,31,0,0,0],":":[0,12,12,0,12,12,0]," ":[0,0,0,0,0,0,0],A:[14,17,17,17,31,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[28,18,17,17,17,18,28],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,17,10,4,4,4],Z:[31,1,2,4,8,16,31]},Si=[32,32,56,255];function Wn(n,e,t,r,s,o,i){let a=dl[e];if(!a)throw new Error(`no glyph for ${JSON.stringify(e)}`);for(let[c,l]of[[s,()=>i],[0,o]])a.forEach((u,d)=>{for(let f=0;f<5;f++)u>>4-f&1&&n.rect(t+f*s+c,r+d*s+c,s,s,l(d))})}function Nn(n,e,t,r,s,o){[...e].forEach((i,a)=>{Wn(n,i,t+(a*8+1)*s,r,s,o,Si)})}function Ei(){let n=new Ae(128,24);return[...ll].forEach((e,t)=>{Wn(n,e,t%16*8+1,Math.floor(t/16)*8,1,()=>ve,Si)}),n}function Ai(){let n=new Ae(96,64),e=t=>t<4?[255,232,120,255]:[255,176,32,255];return[..."CLEAR!"].forEach((t,r)=>{Wn(n,t,r*16+2,0,2,e,[64,32,16,255])}),Nn(n,"PRESS ENTER",-1,16,1,()=>ve),Nn(n,"GEMS",-1,32,1,()=>ve),Nn(n,"COINS",-1,48,1,()=>ve),n}function ki(){let n=new Ae(128,16),e=r=>{let s=Math.min(1,Math.max(0,r));return s*s*(3-2*s)};return[(r,s)=>e(1-Math.hypot(r,s)),(r,s)=>Math.max(Math.abs(r),Math.abs(s))<.5?1:0,(r,s)=>e(1.4*(1-5*Math.abs(r*s)-.9*Math.hypot(r,s))),(r,s)=>.75*Math.max(...[[-.3,.2],[.35,.15],[0,-.3]].map(([o,i])=>e(1.5*(1-Math.hypot(r-o,s-i)/.65)))),(r,s)=>Math.abs(r)<.13&&Math.abs(s)<.8?1-.5*Math.max(0,-s):0,(r,s)=>Math.hypot(r*1.9-s*.5,s)<.75?Math.abs(r-s*.25)<.07?.6:1:0,(r,s)=>Math.hypot(r,s)<.8&&[0,1,2].some(o=>Math.abs(r*Math.sin(o*Math.PI/3)-s*Math.cos(o*Math.PI/3))<.1)?1:0,(r,s)=>e(1-Math.abs(Math.hypot(r,s)-.7)/.25)].forEach((r,s)=>{for(let o=0;o<16;o++)for(let i=0;i<16;i++)n.set(s*16+i,o,[255,255,255,Math.round(255*r((i-7.5)/8,(o-7.5)/8))])}),n}var Ti=[7,12],Mt=16,fl=[["ABCDEFGHIJKLM",`
.###. ####. .###. ###.. ##### ##### .###. #...# ### ..### #...# #.... #...#
#...# #...# #...# #..#. #.... #.... #...# #...# .#. ...#. #..#. #.... ##.##
#...# #...# #.... #...# #.... #.... #.... #...# .#. ...#. #.#.. #.... #.#.#
#...# ####. #.... #...# ####. ####. #.### ##### .#. ...#. ##... #.... #.#.#
##### #...# #.... #...# #.... #.... #...# #...# .#. ...#. #.#.. #.... #...#
#...# #...# #...# #..#. #.... #.... #...# #...# .#. #..#. #..#. #.... #...#
#...# ####. .###. ###.. ##### #.... .#### #...# ### .##.. #...# ##### #...#`],["NOPQRSTUVWXYZ",`
#...# .###. ####. .###. ####. .#### ##### #...# #...# #...# #...# #...# #####
#...# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# #...# #...# ....#
##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# .#.#. #...# ...#.
#.#.# #...# ####. #...# ####. .###. ..#.. #...# #...# #.#.# ..#.. .#.#. ..#..
#..## #...# #.... #.#.# #.#.. ....# ..#.. #...# #...# #.#.# .#.#. ..#.. .#...
#...# #...# #.... #..#. #..#. ....# ..#.. #...# .#.#. #.#.# #...# ..#.. #....
#...# .###. #.... .##.# #...# ####. ..#.. .###. ..#.. .#.#. #...# ..#.. #####`],["abcdefghijklm",`
.... #... .... ...# .... .## .... #... # .# #... #. .....
.... #... .... ...# .... #.. .... #... . .. #... #. .....
.##. ###. .### .### .##. ### .### ###. # .# #..# #. ####.
...# #..# #... #..# #..# #.. #..# #..# # .# #.#. #. #.#.#
.### #..# #... #..# #### #.. #..# #..# # .# ##.. #. #.#.#
#..# #..# #... #..# #... #.. #..# #..# # .# #.#. #. #.#.#
.### ###. .### .### .### #.. .### #..# # .# #..# .# #.#.#
.... .... .... .... .... ... ...# .... . .# .... .. .....
.... .... .... .... .... ... .##. .... . #. .... .. .....`],["nopqrstuvwxyz",`
.... .... .... .... ... .... .#. .... ..... ..... ..... .... ....
.... .... .... .... ... .... .#. .... ..... ..... ..... .... ....
###. .##. ###. .### #.# .### ### #..# #...# #...# #...# #..# ####
#..# #..# #..# #..# ##. #... .#. #..# #...# #.#.# .#.#. #..# ...#
#..# #..# #..# #..# #.. .##. .#. #..# #...# #.#.# ..#.. #..# .##.
#..# #..# #..# #..# #.. ...# .#. #..# .#.#. #.#.# .#.#. #..# #...
#..# .##. ###. .### #.. ###. .## .### ..#.. .#.#. #...# .### ####
.... .... #... ...# ... .... ... .... ..... ..... ..... ...# ....
.... .... #... ...# ... .... ... .... ..... ..... ..... .##. ....`],["0123456789",`
.###. ..#.. .###. ##### ...#. ##### ..##. ##### .###. .###.
#...# .##.. #...# ...#. ..##. #.... .#... ....# #...# #...#
#..## ..#.. ....# ..#.. .#.#. ####. #.... ...#. #...# #...#
#.#.# ..#.. ...#. ...#. #..#. ....# ####. ..#.. .###. .####
##..# ..#.. ..#.. ....# ##### ....# #...# .#... #...# ....#
#...# ..#.. .#... #...# ...#. #...# #...# .#... #...# ...#.
.###. .###. ##### .###. ...#. .###. .###. .#... .###. .##..`],[`!"#$%&'()*+,-./`,`
# #.# .#.#. ..#.. ##... .##.. # .# #. ..... ..... .. ... . ...#
# #.# .#.#. .#### ##..# #..#. # #. .# ..#.. ..#.. .. ... . ...#
# ... ##### #.#.. ...#. #.#.. . #. .# #.#.# ..#.. .. ... . ..#.
# ... .#.#. .###. ..#.. .#... . #. .# .###. ##### .. ### . ..#.
# ... ##### ..#.# .#... #.#.# . #. .# #.#.# ..#.. .. ... . .#..
. ... .#.#. ####. #..## #..#. . #. .# ..#.. ..#.. .. ... . .#..
# ... .#.#. ..#.. ...## .##.# . .# #. ..... ..... .# ... # #...
. ... ..... ..... ..... ..... . .. .. ..... ..... #. ... . ....`],[":;<=>?@[\\]^_`{|}~",`
. .. ...# .... #... .###. .###. ## #... ## .#. .... #. .## # ##. .....
. .. ..#. .... .#.. #...# #...# #. #... .# #.# .... .# .#. # .#. .....
. .. .#.. #### ..#. ....# #.### #. .#.. .# ... .... .. .#. # .#. .....
# .# #... .... ...# ...#. #.#.# #. .#.. .# ... .... .. #.. # ..# .#..#
. .. .#.. #### ..#. ..#.. #.### #. ..#. .# ... .... .. .#. # .#. #.##.
. .. ..#. .... .#.. ..... #.... #. ..#. .# ... .... .. .#. # .#. .....
# .# ...# .... #... ..#.. .###. ## ...# ## ... .... .. .## # ##. .....
. #. .... .... .... ..... ..... .. .... .. ... #### .. ... # ... .....`],["\xA1\xBF\xAB\xBB\xB0\u20AC\xA3\xA9\xD7\xF7\xB7\u2022\u2013\u2014\u2026",`
. ..... ..... ..... .#. ..### ..##. ..###.. ... ..... . ... ..... ....... .....
. ..... ..... ..... #.# .#... .#..# .#...#. ... ..#.. . ... ..... ....... .....
# ..#.. ..#.# #.#.. .#. ####. .#... #..##.# ... ..... . ### ..... ....... .....
. ..... .#.#. .#.#. ... .#... ####. #.#...# #.# ##### # ### ##### ####### .....
# ..#.. #.#.. ..#.# ... ####. .#... #..##.# .#. ..... . ### ..... ....... .....
# .#... .#.#. .#.#. ... .#... .#... .#...#. #.# ..#.. . ... ..... ....... .....
# #.... ..#.# #.#.. ... ..### ##### ..###.. ... ..... . ... ..... ....... #.#.#
# #...# ..... ..... ... ..... ..... ....... ... ..... . ... ..... ....... .....
# .###. ..... ..... ... ..... ..... ....... ... ..... . ... ..... ....... .....`],["\u2018\u2019\u201A\u201C\u201D\u201E\xAA\xBA",`
.# .# .. .#..# .#..# ..... .## .#.
#. .# .. #..#. .#..# ..... #.# #.#
#. #. .. #..#. #..#. ..... .## .#.
.. .. .. ..... ..... ..... ... ...
.. .. .. ..... ..... ..... ### ###
.. .. .. ..... ..... ..... ... ...
.. .. .# ..... ..... .#..# ... ...
.. .. .# ..... ..... .#..# ... ...
.. .. #. ..... ..... #..#. ... ...`],["\u2190\u2192\u2191\u2193\u25B6\u25C0\u25B2\u25BC\u2665\u2605\u266A\u2713",`
...... ...... ..#.. ..#.. #... ...# ....... ....... ....... ...#... ..#.. ......
..#... ...#.. .###. ..#.. ##.. ..## ....... ....... .##.##. ...#... ..##. .....#
.#.... ....#. #.#.# ..#.. ###. .### ...#... ####### ####### ####### ..#.# ....#.
###### ###### ..#.. ..#.. #### #### ..###.. .#####. ####### .#####. ..#.. #..#..
.#.... ....#. ..#.. #.#.# ###. .### .#####. ..###.. .#####. ..###.. .##.. #.#...
..#... ...#.. ..#.. .###. ##.. ..## ####### ...#... ..###.. .##.##. ###.. .#....
...... ...... ..#.. ..#.. #... ...# ....... ....... ...#... .#...#. .#... ......`],["\xC6\xD0\xD8\xDE\xDF\xE6\xF0\xF8\xFE\u0141\u0142\u0152\u0153\u0131\u0110\u0111\u010F\u0165",`
.###### ###.. .###. #.... .##. ....... .#.# ..... #... #.... #. .###### ....... . ###.. ..#. ...#.# .#..#
#..#... #..#. #..## ####. #..# ....... ..#. ..... #... #.... #. #..#... ....... . #..#. .### ...#.# .#..#
#..#... #...# #..## #...# #..# .##.##. .#.# .###. ###. #.#.. ## #..#... .##.##. # #...# ..#. .###.. ###..
####### ###.# #.#.# #...# #.#. ...#..# ...# #..## #..# ##... #. #..#### #..#..# # ###.# .### #..#.. .#...
#..#... #...# ##..# ####. #..# .###### .### #.#.# #..# #.... ## #..#... #..#### # #...# #.#. #..#.. .#...
#..#... #..#. ##..# #.... #..# #..#... #..# ##..# #..# #.... #. #..#... #..#... # #..#. #.#. #..#.. .#...
#..#### ###.. .###. #.... #.#. .##.### .##. .###. ###. ##### .# .###### .##.### # ###.. .### .###.. .##..
....... ..... ..... ..... .... ....... .... ..... #... ..... .. ....... ....... . ..... .... ...... .....
....... ..... ..... ..... .... ....... .... ..... #... ..... .. ....... ....... . ..... .... ...... .....`]],hl={grave:["#.",".#"],acute:[".#","#."],circumflex:[".#.","#.#"],tilde:[".#.#","#.#."],dots:["#.#"],ring:[".#.","#.#",".#."],caron:["#.#",".#."],breve:["#..#",".##."],double:["#.#","#.#"],dot:["#"]},Pi={cedilla:[".#","#."],ogonek:["#.",".#"],comma:["#","#"]},ml=[["grave","\xC0A\xC8E\xCCI\xD2O\xD9U\xE0a\xE8e\xEC\u0131\xF2o\xF9u"],["acute","\xC1A\xC9E\xCDI\xD3O\xDAU\xDDY\xE1a\xE9e\xED\u0131\xF3o\xFAu\xFDy\u0106C\u0107c\u0143N\u0144n\u015AS\u015Bs\u0179Z\u017Az"],["circumflex","\xC2A\xCAE\xCEI\xD4O\xDBU\xE2a\xEAe\xEE\u0131\xF4o\xFBu"],["tilde","\xC3A\xD1N\xD5O\xE3a\xF1n\xF5o"],["dots","\xC4A\xCBE\xCFI\xD6O\xDCU\xE4a\xEBe\xEF\u0131\xF6o\xFCu\xFFy"],["ring","\xC5A\xE5a\u016EU\u016Fu"],["cedilla","\xC7C\xE7c\u015ES\u015Fs"],["ogonek","\u0104A\u0105a\u0118E\u0119e"],["caron","\u010CC\u010Dc\u010ED\u011AE\u011Be\u0147N\u0148n\u0158R\u0159r\u0160S\u0161s\u0164T\u017DZ\u017Ez"],["breve","\u011EG\u011Fg"],["double","\u0150O\u0151o\u0170U\u0171u"],["dot","\u0130I\u017BZ\u017Cz"],["comma","\u0218S\u0219s\u021AT\u021Bt"]];function pl(){let n=new Map([[" ",{width:3,pixels:[]}]]);for(let[e,t]of fl){let s=t.trim().split(`
`).map(o=>o.split(" "));[...e].forEach((o,i)=>{let a=[];s.forEach((c,l)=>{[...c[i]??""].forEach((u,d)=>{u==="#"&&a.push([d,l])})}),n.set(o,{width:s[0]?.[i]?.length??0,pixels:a})})}for(let[e,t]of ml){let r=[...t];for(let s=0;s<r.length;s+=2){let[o,i]=[r[s],r[s+1]],a=n.get(i);if(!a)throw new Error(`no letter "${i}" to make "${o}" from`);let c=Object.hasOwn(Pi,e),l=c?Pi[e]:hl[e],u=l[0]?.length??0,d=Math.min(...a.pixels.map(b=>b[1])),f=Math.max(a.width,u),p=Math.floor((f-a.width)/2),g=e==="ogonek"?f-u:Math.floor((f-u+(e==="acute"||e==="cedilla"?1:0))/2),h=c?7:Math.max(-3,d-1-l.length),m=a.pixels.map(([b,w])=>[b+p,w]);l.forEach((b,w)=>{[...b].forEach((y,v)=>{y==="#"&&m.push([v+Math.min(g,f-u),w+h])})}),n.set(o,{width:f,pixels:m})}}return n}var zn=pl(),_t=[...zn.keys()].sort((n,e)=>n.codePointAt(0)-e.codePointAt(0)),_r={cell:Ti,columns:Mt,frames:_t.length},Vn={chars:_t.join(""),widths:_t.map(n=>zn.get(n).width),spacing:1,lineHeight:12};function Ur(){let[n,e]=Ti,[t,r]=[Mt*n,Math.ceil(_t.length/Mt)*e],s=new Uint8Array(t*r*4);return _t.forEach((o,i)=>{let[a,c]=[i%Mt*n,Math.floor(i/Mt)*e+3];for(let[l,u]of zn.get(o).pixels){let d=((c+u)*t+a+l)*4;s.fill(255,d,d+4)}}),{width:t,height:r,data:s}}var Ut=" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\xA1\xA2\xA3\xA4\xA5\xA6\xA7\xA8\xA9\xAA\xAB\xAC\xAE\xAF\xB0\xB1\xB2\xB3\xB4\xB5\xB6\xB7\xB8\xB9\xBA\xBB\xBC\xBD\xBE\xBF\xC0\xC1\xC2\xC3\xC4\xC5\xC6\xC7\xC8\xC9\xCA\xCB\xCC\xCD\xCE\xCF\xD0\xD1\xD2\xD3\xD4\xD5\xD6\xD7\xD8\xD9\xDA\xDB\xDC\xDD\xDE\xDF\xE0\xE1\xE2\xE3\xE4\xE5\xE6\xE7\xE8\xE9\xEA\xEB\xEC\xED\xEE\xEF\xF0\xF1\xF2\xF3\xF4\xF5\xF6\xF7\xF8\xF9\xFA\xFB\xFC\xFD\xFE\xFF\u0100\u0101\u0102\u0103\u0104\u0105\u0106\u0107\u0108\u0109\u010A\u010B\u010C\u010D\u010E\u010F\u0110\u0111\u0112\u0113\u0114\u0115\u0116\u0117\u0118\u0119\u011A\u011B\u011C\u011D\u011E\u011F\u0120\u0121\u0122\u0123\u0124\u0125\u0126\u0127\u0128\u0129\u012A\u012B\u012C\u012D\u012E\u012F\u0130\u0131\u0132\u0133\u0134\u0135\u0136\u0137\u0138\u0139\u013A\u013B\u013C\u013D\u013E\u013F\u0140\u0141\u0142\u0143\u0144\u0145\u0146\u0147\u0148\u0149\u014A\u014B\u014C\u014D\u014E\u014F\u0150\u0151\u0152\u0153\u0154\u0155\u0156\u0157\u0158\u0159\u015A\u015B\u015C\u015D\u015E\u015F\u0160\u0161\u0162\u0163\u0164\u0165\u0166\u0167\u0168\u0169\u016A\u016B\u016C\u016D\u016E\u016F\u0170\u0171\u0172\u0173\u0174\u0175\u0176\u0177\u0178\u0179\u017A\u017B\u017C\u017D\u017E\u017F\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2022\u2026\u2039\u203A\u20AC\u2122\u2190\u2191\u2192\u2193\u25A0\u25B2\u25B6\u25BC\u25C0\u25CF\u2605\u2665\u2713",gl=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,333,556,556,556,556,260,556,333,737,370,556,584,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1e3,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500,667,556,667,556,667,556,722,500,722,500,722,500,722,500,722,615,722,556,667,556,667,556,667,556,667,556,667,556,778,556,778,556,778,556,778,556,722,556,722,556,278,278,278,278,278,278,278,222,278,278,735,444,500,222,667,500,500,556,222,556,222,556,292,556,334,556,222,722,556,722,556,722,556,604,723,556,778,556,778,556,778,556,1e3,944,722,333,722,333,722,333,667,500,667,500,667,500,667,500,611,278,611,375,611,278,722,556,722,556,722,556,722,556,722,556,722,556,944,722,667,500,667,611,500,611,500,611,500,222,556,1e3,222,222,222,333,333,333,556,350,1e3,333,333,556,1e3,1e3,500,1e3,500,604,990,917,990,917,604,1045,594,884],bl=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,333,556,556,556,556,280,556,333,737,370,556,584,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1e3,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556,722,556,722,556,722,556,722,556,722,556,722,556,722,556,722,719,722,611,667,556,667,556,667,556,667,556,667,556,778,611,778,611,778,611,778,611,722,611,722,611,278,278,278,278,278,278,278,278,278,278,785,556,556,278,722,556,556,611,278,611,278,611,385,611,479,611,278,722,611,722,611,722,611,708,723,611,778,611,778,611,778,611,1e3,944,722,389,722,389,722,389,667,556,667,556,667,556,667,556,611,333,611,479,611,333,722,611,722,611,722,611,722,611,722,611,722,611,944,778,667,556,667,611,500,611,500,611,500,278,556,1e3,278,278,278,500,500,500,556,350,1e3,333,333,556,1e3,1e3,500,1e3,500,604,990,917,990,917,604,1045,594,884],yl=[250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,333,500,500,500,500,200,500,333,760,276,500,564,760,500,400,549,300,300,333,576,453,333,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,549,500,500,500,500,500,500,500,500,722,444,722,444,722,444,667,444,667,444,667,444,667,444,722,646,722,500,611,444,611,444,611,444,611,444,611,444,722,500,722,500,722,500,722,500,722,500,722,500,333,278,333,278,333,278,333,278,333,278,708,552,389,278,722,500,500,611,278,611,278,611,406,611,344,611,278,722,500,722,500,722,500,604,702,495,722,500,722,500,722,500,889,722,667,333,667,333,667,333,556,389,556,389,556,389,556,389,611,278,611,427,611,278,722,500,722,500,722,500,722,500,722,500,722,500,944,722,722,500,722,611,444,611,444,611,444,278,500,1e3,333,333,333,444,444,444,500,350,1e3,333,333,500,980,1e3,500,1e3,500,604,990,917,990,917,604,1045,594,884],Fr={sans:{size:48,css:'Arial, "Liberation Sans", Helvetica, sans-serif',widths:gl},"sans-bold":{size:48,css:'Arial, "Liberation Sans", Helvetica, sans-serif',widths:bl},serif:{size:80,css:'"Times New Roman", "Liberation Serif", Times, serif',widths:yl}},Ri=Object.keys(Fr),et=16;function Hn({size:n,widths:e}){let t=Math.ceil(n*.08);return{cell:[Math.ceil(Math.max(...e)*n/1e3)+2*t,Math.ceil(n*1.24)],pad:t,base:Math.ceil(n*.98)}}function Mi(n){let e=Fr[n];return{grid:{cell:Hn(e).cell,columns:et,frames:Ut.length},font:{chars:Ut,widths:e.widths.map(t=>Math.round(t*e.size/1e3)),spacing:0,lineHeight:Math.round(e.size*1.2),shadow:Math.round(e.size/16)}}}function wl(n,e){if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(n,e).getContext("2d",{willReadFrequently:!0})??void 0;if(typeof document>"u")return;let t=document.createElement("canvas");return Object.assign(t,{width:n,height:e}),t.getContext("2d",{willReadFrequently:!0})??void 0}function _i(n){let e=Fr[n],{grid:t,font:r}=Mi(n),[s,o]=t.cell,[i,a]=[et*s,Math.ceil(Ut.length/et)*o],{pad:c,base:l}=Hn(e),u=wl(i,a);if(!u)return vl(i,a,n);u.font=`${n==="sans-bold"?"bold ":""}${e.size}px ${e.css}`,u.fillStyle="#fff",[...Ut].forEach((p,g)=>{let[h,m]=[g%et*s,Math.floor(g/et)*o],b=u.measureText(p).width;u.save(),u.beginPath(),u.rect(h,m,s,o),u.clip(),u.translate(h+c,m+l),b>0&&u.scale(Math.min(1.5,Math.max(.6,r.widths[g]/b)),1),u.fillText(p,0,0),u.restore()});let{data:d}=u.getImageData(0,0,i,a),f=new Uint8Array(d.length).fill(255);for(let p=3;p<d.length;p+=4)f[p]=d[p];return{width:i,height:a,data:f}}function vl(n,e,t){let r=Fr[t],{grid:s,font:o}=Mi(t),{pad:i,base:a}=Hn(r),c=Ur(),l=[...Vn.chars],[u,d]=_r.cell,f=new Uint8Array(n*e*4).map((g,h)=>h%4===3?0:255),p=Math.floor(r.size*.65/7);return[...Ut].forEach((g,h)=>{if(g===" ")return;let m=l.indexOf(l.includes(g)?g:"?"),b=Math.max(1,Math.min(p,Math.floor(o.widths[h]/Vn.widths[m]))),[w,y]=[h%et*s.cell[0]+i,Math.floor(h/et)*s.cell[1]+a-10*p],[v,x]=[m%_r.columns*u,Math.floor(m/_r.columns)*d];for(let E=0;E<d*p;E++)for(let A=0;A<u*b;A++){let R=(x+Math.floor(E/p))*c.width+v+Math.floor(A/b);c.data[R*4+3]>0&&(f[((y+E)*n+w+A)*4+3]=255)}}),{width:n,height:e,data:f}}var xl=4294967295,Ui=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],Sl=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],El=(n,e)=>n[0]*e[0]+n[1]*e[1]+n[2]*e[2],Al=n=>{let e=Math.hypot(n[0],n[1],n[2]);return[n[0]/e,n[1]/e,n[2]/e]};function Fi(n,e,t){return Al(Sl(Ui(e,n),Ui(t,n)))}function Di(n){let e=36/4,t=new ArrayBuffer(n.length*3*36),r=new Float32Array(t),s=new Uint32Array(t);n.forEach((i,a)=>{let c=Fi(i.p[0],i.p[1],i.p[2]);for(let l=0;l<3;l++){let u=(a*3+l)*e,d=i.p[l],f=i.uv?.[l]??[0,0];r.set([d[0],d[1],d[2],c[0],c[1],c[2],f[0],f[1]],u),s[u+8]=xl}});let o=new Uint16Array(n.length*3);for(let i=0;i<o.length;i++)o[i]=i;return{vertices:r,indices:o}}function Li(){let n=[0,1,0],e=[0,-1,0],t=[0,1,2,3].map(s=>[.6*Math.cos(s*Math.PI/2),0,.6*Math.sin(s*Math.PI/2)]),r=[];for(let s=0;s<4;s++){let o=t[s],i=t[(s+1)%4];for(let a of[n,e]){let c=[a,o,i],l=[(a[0]+o[0]+i[0])/3,(a[1]+o[1]+i[1])/3,(a[2]+o[2]+i[2])/3];El(Fi(...c),l)<0&&(c=[a,i,o]),r.push({p:c})}}return Di(r)}function Ii(n=16){let e=[0,0,0],t=o=>{let i=o/n*Math.PI*2;return[.5*Math.cos(i),0,.5*Math.sin(i)]},r=o=>[.5+o[0],.5+o[2]],s=[];for(let o=0;o<n;o++){let i=[e,t(o+1),t(o)];s.push({p:i,uv:[r(i[0]),r(i[1]),r(i[2])]})}return Di(s)}var Lr=class extends Error{name="ModelFileError"},dt={bytes:16777216,vertices:2e5,triangles:2e5,bones:128},kl=1179937895,Pl=1313821514,Tl=5130562,Rl=1048576,Bi=5126,Ml=5121,Dr=5123,Oi=5125,Oe=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),N=n=>new Lr(`this is not a model file of retro32 (${n}): bring in the glTF file again, which writes it as it has to be`);function _l(n){if(n.length<20)throw N("it is too short");let e=new DataView(n.buffer,n.byteOffset,n.byteLength);if(e.getUint32(0,!0)!==kl)throw N("it does not begin like a GLB file");if(e.getUint32(4,!0)!==2)throw N("it is not version 2");if(e.getUint32(8,!0)!==n.length)throw N("its length is not what it says");let t=e.getUint32(12,!0);if(e.getUint32(16,!0)!==Pl||t%4!==0||t>n.length-20)throw N("its first part is damaged");let r;try{r=new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,20+t))}catch{throw N("its first part is not text")}let s=20+t;if(s===n.length)return{text:r,numbers:new Uint8Array(0)};if(n.length-s<8)throw N("its second part is damaged");let o=e.getUint32(s,!0);if(e.getUint32(s+4,!0)!==Tl||o>n.length-s-8)throw N("its second part is damaged");return{text:r,numbers:n.subarray(s+8,s+8+o)}}var Xn=class{accessors;views;numbers;constructor(e,t){this.accessors=Array.isArray(e.accessors)?e.accessors:[],this.views=Array.isArray(e.bufferViews)?e.bufferViews:[],this.numbers=t}count(e){let t=typeof e=="number"?this.accessors[e]:void 0,r=Oe(t)?t.count:void 0;if(typeof r!="number"||!Number.isInteger(r)||r<1||r>dt.triangles*3)throw N("a list has no proper length");return r}bytes(e,t,r,s,o){let i=this.count(e),a=this.accessors[e],c=a.componentType;if(!t.includes(c)||a.type!==r||(a.normalized??!1)!==o||a.sparse!==void 0||(a.byteOffset??0)!==0)throw N("a list is of another kind");let l=typeof a.bufferView=="number"?this.views[a.bufferView]:void 0;if(!Oe(l)||(l.buffer??0)!==0||l.byteStride!==void 0)throw N("a list is not where it has to be");let[u,d]=[l.byteOffset??0,l.byteLength],f=i*s*(c===Bi||c===Oi?4:c===Dr?2:1);if(typeof u!="number"||!Number.isInteger(u)||u<0||d!==f||u+f>this.numbers.length)throw N("a list goes beyond the end of the file");return{kind:c,data:new DataView(this.numbers.buffer,this.numbers.byteOffset+u,f)}}floats(e,t,r){let{data:s}=this.bytes(e,[Bi],t,r,!1),o=new Float32Array(s.byteLength/4);for(let i=0;i<o.length;i++){let a=s.getFloat32(i*4,!0);if(!Number.isFinite(a))throw N("it has a number that is none");o[i]=a}return o}small(e,t){let{data:r}=this.bytes(e,[Ml],"VEC4",4,t);return new Uint8Array(r.buffer,r.byteOffset,r.byteLength)}};function Ci(n){if(n.length>dt.bytes)throw new Lr(`a model file has at most ${dt.bytes/1048576} MB`);let{text:e,numbers:t}=_l(n);if(e.length>Rl)throw N("its first part is too long");let r;try{r=JSON.parse(e)}catch{throw N("its first part cannot be read")}if(!Oe(r)||!Oe(r.asset)||r.asset.version!=="2.0")throw N("it is not glTF 2.0");if(r.extensionsRequired!==void 0)throw N("it needs an extension");let s=r.meshes,[o]=Array.isArray(s)?s:[],[i,...a]=Oe(o)&&Array.isArray(o.primitives)?o.primitives:[];if(!Array.isArray(s)||s.length!==1||!Oe(i)||a.length>0||(i.mode??4)!==4||!Oe(i.attributes))throw N("it does not have one mesh of triangles");let c=new Xn(r,t),{POSITION:l,NORMAL:u,TEXCOORD_0:d,COLOR_0:f,JOINTS_0:p,WEIGHTS_0:g}=i.attributes,h=c.count(l);if(h>dt.vertices)throw N(`it has more than ${dt.vertices} corners`);if([u,d,f,...p===void 0?[]:[p,g]].some(_=>c.count(_)!==h))throw N("its lists are not equally long");let[m,b,w]=[c.floats(l,"VEC3",3),c.floats(u,"VEC3",3),c.floats(d,"VEC2",2)],y=c.small(f,!0),v=36/4,x=new Float32Array(h*v),E=new Uint8Array(x.buffer);for(let _=0;_<h;_++)x.set(m.subarray(_*3,_*3+3),_*v),x.set(b.subarray(_*3,_*3+3),_*v+3),x.set(w.subarray(_*2,_*2+2),_*v+6),E.set(y.subarray(_*4,_*4+4),_*36+32);let A=c.bytes(i.indices,[Dr,Oi],"SCALAR",1,!1),R=c.count(i.indices);if(R%3!==0)throw N("its last triangle is not whole");let P=A.kind===Dr?new Uint16Array(R):new Uint32Array(R);for(let _=0;_<R;_++){let C=A.kind===Dr?A.data.getUint16(_*2,!0):A.data.getUint32(_*4,!0);if(C>=h)throw N("a triangle has a corner that is not there");P[_]=C}if(p===void 0)return{mesh:{vertices:x,indices:P},bones:[]};let L=Array.isArray(r.skins)?r.skins[0]:void 0,U=Array.isArray(r.nodes)?r.nodes:[];if(!Oe(L)||!Array.isArray(L.joints)||L.joints.length<1||L.joints.length>dt.bones)throw N("it bends, and has no bones");let I=L.joints.map(_=>{let C=typeof _=="number"?U[_]:void 0;if(!Oe(C)||typeof C.name!="string"||C.name===""||C.name.length>128)throw N("a bone has no name");return C.name});if(new Set(I).size!==I.length)throw N("two bones have one name");if(c.count(L.inverseBindMatrices)!==I.length)throw N("its bones have no place");let O=c.floats(L.inverseBindMatrices,"MAT4",16),[Q,X]=[c.small(p,!1),c.small(g,!0)],W=new Uint8Array(h*8);for(let _=0;_<h;_++){let C=0;for(let $=0;$<4;$++){let[T,G]=[Q[_*4+$],X[_*4+$]];if(T>=I.length)throw N("a corner hangs from a bone that is not there");W[_*8+$]=T,W[_*8+4+$]=G,C+=G}if(C!==255)throw N("a corner does not hang from its bones as a whole")}return{mesh:{vertices:x,indices:P,skin:{bends:W,rest:O}},bones:I}}var qn=[137,80,78,71,13,10,26,10],Gi={0:1,2:3,3:1,4:2,6:4},Ul=new Uint32Array(256).map((n,e)=>{let t=e;for(let r=0;r<8;r++)t=t&1?3988292384^t>>>1:t>>>1;return t>>>0});function Ni(n,e,t){let r=4294967295;for(let s=e;s<t;s++)r=Ul[(r^n[s])&255]^r>>>8;return(r^4294967295)>>>0}var $i=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],Wi=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],zi=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],Vi=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];function Hi(n,e,t){let r=Math.abs(e-t),s=Math.abs(n-t),o=Math.abs(n+e-2*t);return r<=s&&r<=o?n:s<=o?e:t}function Xi(n){let e=1,t=0;for(let r=0;r<n.length;){for(let s=Math.min(r+3800,n.length);r<s;r++)e+=n[r],t+=e;e%=65521,t%=65521}return(t<<16|e)>>>0}function Fl(){return new Promise(n=>{let{port1:e,port2:t}=new MessageChannel;e.onmessage=()=>{e.close(),n()},t.postMessage(0)})}async function Ir(n,e){let t=performance.now();for(;;){let r=n.next();if(r.done)return r.value;if(!(performance.now()-t<=5)){if(await Fl(),!e())throw new Error("the game was closed");t=performance.now()}}}var q=class extends Error{name="PngError"},Yi={side:2048,bytes:17825792},Dl={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]},Ll=[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]],Dt=(n,e)=>(n[e]<<24|n[e+1]<<16|n[e+2]<<8|n[e+3])>>>0,Il=n=>qn.every((e,t)=>n[t]===e);function Zi(n,e){if(e+12>n.length)throw new q("The picture file ends too early; it is damaged or was not copied completely.");let t=Dt(n,e),r=e+12+t;if(r>n.length)throw new q("The picture file ends too early; it is damaged or was not copied completely.");let s=String.fromCharCode(...n.subarray(e+4,e+8));if(!/^[A-Za-z]{4}$/.test(s)||Ni(n,e+4,r-4)!==Dt(n,r-4))throw new q("The picture file is damaged (a checksum does not match).");return{type:s,start:e,end:r,data:n.subarray(e+8,r-4)}}function Ji(n,e){if(!Il(n))throw new q("This is not a PNG picture.");if(n.length>e.bytes)throw new q(`The picture file is ${n.length} bytes; the most is ${e.bytes} (${Math.floor(e.bytes/1024)} KB).`);let t=Zi(n,qn.length),r=t.data;if(t.type!=="IHDR"||r.length!==13)throw new q("The picture file does not start with its size, as a PNG has to.");let[s,o]=[Dt(r,0),Dt(r,4)],[i,a,c,l,u]=r.subarray(8);if(s<1||o<1)throw new q("The picture has no size.");if(s>e.side||o>e.side)throw new q(`The picture is ${s}x${o} pixels; the most is ${e.side}x${e.side}.`);if(!Dl[a]?.includes(i)||c!==0||l!==0||u>1)throw new q("The picture file says it is of a kind that PNG does not have.");return{chunk:t,header:{width:s,height:o,depth:i,colour:a,interlaced:u===1}}}function Qi(n){let{width:e,height:t}=Ji(n,Yi).header;return{width:e,height:t}}function Bl(n,e){let{chunk:t,header:r}=Ji(n,e),s=[t],o=[],i,a;for(let u=t.end,d=t.type;;){let f=Zi(n,u),p=f.type==="PLTE"||f.type==="tRNS"||f.type==="IDAT"||f.type==="IEND";if(!p&&(f.type.charCodeAt(0)&32)===0)throw new q(`The picture file needs something this editor does not know ("${f.type}").`);if(f.type==="IDAT"){if(o.length>0&&d!=="IDAT")throw new q("The picture file is damaged (its data is in pieces).");o.push(f.data)}else if(f.type==="PLTE"){if(i||o.length>0||f.data.length===0||f.data.length%3!==0||f.data.length>768)throw new q("The picture file is damaged (its palette is wrong).");i=f.data}else if(f.type==="tRNS"){if(a||o.length>0)throw new q("The picture file is damaged (its transparency is wrong).");a=f.data}if(p&&s.push(f),f.type==="IEND")break;d=f.type,u=f.end}let{colour:c}=r;if(o.length===0)throw new q("The picture file has no picture in it.");if(c===3&&!i)throw new q("The picture file is damaged (its palette is missing).");if(a&&(c===0?a.length!==2:c===2?a.length!==6:c!==3||a.length*3>(i?.length??0)))throw new q("The picture file is damaged (its transparency is wrong).");let l=o[0];if(o.length>1){l=new Uint8Array(o.reduce((d,f)=>d+f.length,0));let u=0;for(let d of o)l.set(d,u),u+=d.length}return{...r,palette:i,alpha:a,packed:l,keep:s}}function*ea(n,e=Yi){let t=Bl(n,e),{width:r,height:s,depth:o,colour:i}=t,a=o*Gi[i],c=(t.interlaced?Ll:[[0,0,1,1]]).map(([g,h,m,b])=>({x:g,y:h,dx:m,dy:b,w:Math.ceil((r-g)/m),h:Math.ceil((s-h)/b)})).filter(g=>g.w>0&&g.h>0),l=c.reduce((g,h)=>g+h.h*(1+Math.ceil(h.w*a/8)),0),u=yield*$l(t.packed,l),d=new Uint8Array(r*s*4),f=Math.max(1,a>>3),p=0;for(let g of c){let h=Math.ceil(g.w*a/8),m=new Uint8Array(h);for(let b=0;b<g.h;b++){b%qi===qi-1&&(yield),m=Ol(u,p+b*(h+1),m,f);let w=p+b*(h+1)+1;Cl(t,u,w,g.w,d,((g.y+b*g.dy)*r+g.x)*4,g.dx*4)}p+=g.h*(h+1)}return{width:r,height:s,data:d}}var qi=64,ji=65536;function Ol(n,e,t,r){let s=t.length,o=n.subarray(e+1,e+1+s),i=n[e];if(i===1)for(let a=r;a<s;a++)o[a]=o[a]+o[a-r];else if(i===2)for(let a=0;a<s;a++)o[a]=o[a]+t[a];else if(i===3)for(let a=0;a<s;a++)o[a]=o[a]+((a<r?0:o[a-r])+t[a]>>1);else if(i===4)for(let a=0;a<s;a++){let c=a<r?0:o[a-r],l=t[a];o[a]=o[a]+Hi(c,l,a<r?0:t[a-r])}else if(i!==0)throw new q("The picture file is damaged (a line has an unknown filter).");return o}function Cl(n,e,t,r,s,o,i){let{depth:a,colour:c,palette:l,alpha:u}=n,d=a===16,f=c===0||c===2?u:void 0,p=t,g=o,h=(b,w,y,v)=>{s[g]=b,s[g+1]=w,s[g+2]=y,s[g+3]=v,g+=i};if(c===0||c===3){if(!d){let b=(1<<a)-1,w=f?(f[0]<<8|f[1])&65535:-1;for(let y=0;y<r;y++){let v=y*a,x=e[t+(v>>3)]>>8-a-(v&7)&b;if(c===0){let E=x*255/b;h(E,E,E,x===w?0:255)}else{let E=x*3;if(!l||E>=l.length)throw new q("The picture file is damaged (it uses a colour that is not in its palette).");h(l[E],l[E+1],l[E+2],u&&x<u.length?u[x]:255)}}return}for(let b=0;b<r;b++,p+=2){let w=e[p];h(w,w,w,f&&w===f[0]&&e[p+1]===f[1]?0:255)}return}let m=d?2:1;if(c===4){for(let b=0;b<r;b++,p+=2*m){let w=e[p];h(w,w,w,e[p+m])}return}if(c===6){for(let b=0;b<r;b++,p+=4*m)h(e[p],e[p+m],e[p+2*m],e[p+3*m]);return}for(let b=0;b<r;b++,p+=3*m){let w=f!==void 0;for(let y=0;f&&w&&y<3;y++)w=d?e[p+2*y]===f[2*y]&&e[p+2*y+1]===f[2*y+1]:f[2*y]===0&&e[p+y]===f[2*y+1];h(e[p],e[p+m],e[p+2*m],w?0:255)}}var fe=()=>new q("The picture file is damaged (its data cannot be unpacked)."),Br=9,Gl=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];function Ft(n){let e=new Uint16Array(16);for(let c of n)e[c]=e[c]+1;e[0]=0;let t=new Uint16Array(16),r=new Uint16Array(16),s=1,o=0;for(let c=1,l=0,u=0;c<16;c++){if(s=s*2-e[c],s<0)throw fe();l=l+e[c-1]<<1,t[c]=l,r[c]=u,u+=e[c],o=u}if(s>0&&o>1)throw fe();let i=new Uint16Array(o),a=new Uint16Array(1<<Br);for(let c=0;c<n.length;c++){let l=n[c];if(l===0)continue;let u=t[l];if(t[l]=u+1,i[r[l]]=c,r[l]=r[l]+1,l>Br)continue;let d=0;for(let f=0;f<l;f++)d|=(u>>f&1)<<l-1-f;for(;d<1<<Br;d+=1<<l)a[d]=c<<4|l}return{fast:a,count:e,symbols:i}}var Ki;function Nl(){return Ki??={lengths:Ft(new Uint8Array(288).map((n,e)=>e<144?8:e<256?9:e<280?7:8)),distances:Ft(new Uint8Array(32).fill(5))},Ki}var Kn=class{bytes;at;hold=0;have=0;constructor(e,t){this.bytes=e,this.at=t}fill(){for(;this.have<=16;)this.hold|=(this.at<this.bytes.length?this.bytes[this.at]:0)<<this.have,this.at++,this.have+=8}drop(e){if(this.hold>>>=e,this.have-=e,this.at-(this.have>>3)>this.bytes.length)throw fe()}take(e){this.fill();let t=this.hold&(1<<e)-1;return this.drop(e),t}symbol(e){this.fill();let t=e.fast[this.hold&(1<<Br)-1];if(t!==0)return this.drop(t&15),t>>4;for(let r=1,s=0,o=0,i=0;r<16;r++){s|=this.hold>>r-1&1;let a=e.count[r];if(s-o<a)return this.drop(r),e.symbols[i+s-o];i+=a,o=o+a<<1,s<<=1}throw fe()}bytesOf(e){let t=this.wholeByte();if(t+e>this.bytes.length)throw fe();return this.at=t+e,this.bytes.subarray(t,t+e)}wholeByte(){return this.at-=this.have>>3,this.hold=0,this.have=0,this.at}};function*$l(n,e){let[t=0,r=0]=n;if(n.length<6||(t&15)!==8||t>>4>7||(t*256+r)%31!==0||(r&32)!==0)throw fe();let s=new Uint8Array(e),o=new Kn(n,2),i=0,a=ji;for(let c=!1;!c;){i>=a&&(yield,a=i+ji),c=o.take(1)===1;let l=o.take(2);if(l===0){let[d,f,p,g]=o.bytesOf(4),h=d|f<<8;if((h^65535)!==(p|g<<8))throw fe();if(i+h>e)throw jn();s.set(o.bytesOf(h),i),i+=h;continue}if(l===3)throw fe();let u=l===1?Nl():Wl(o);for(;;){let d=o.symbol(u.lengths);if(d<256){if(i>=e)throw jn();s[i++]=d;continue}if(d===256)break;let f=Wi[d-257];if(f===void 0)throw fe();let p=$i[d-257]+o.take(f),g=o.symbol(u.distances),h=Vi[g];if(h===void 0)throw fe();let m=zi[g]+o.take(h);if(m>i)throw fe();if(i+p>e)throw jn();for(let b=i+p;i<b;i++)s[i]=s[i-m]}}if(i!==e)throw new q("The picture file is damaged (part of the picture is missing).");if(Xi(s)!==Dt(o.bytesOf(4),0))throw fe();return s}var jn=()=>new q("The picture file is damaged (it holds more than the size of the picture says).");function Wl(n){let[e,t,r]=[n.take(5)+257,n.take(5)+1,n.take(4)+4];if(e>286||t>30)throw fe();let s=new Uint8Array(19);for(let a=0;a<r;a++)s[Gl[a]]=n.take(3);let o=Ft(s),i=new Uint8Array(e+t);for(let a=0;a<e+t;){let c=n.symbol(o);if(c<16){i[a++]=c;continue}if(c===16&&a===0)throw fe();let l=c===16?i[a-1]:0,u=c===16?3+n.take(2):c===17?3+n.take(3):11+n.take(7);if(a+u>e+t)throw fe();i.fill(l,a,a+u),a+=u}if(i[256]===0)throw fe();return{lengths:Ft(i.subarray(0,e)),distances:Ft(i.subarray(e))}}var Cr=["cube","sphere","cylinder","cone","capsule"],zl=8,Yn=(n,e,t)=>n+(e-n)*t,ft=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],ta=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],Or=n=>Math.hypot(n[0],n[1],n[2]),na=n=>{let e=Or(n);return e>0?[n[0]/e,n[1]/e,n[2]/e]:[0,1,0]};function ra(n){let e=t=>Number.parseInt(n.slice(t,t+2),16);return[e(1),e(3),e(5),n.length>7?e(7):255]}var Zn=class{corners=[];indices=[];add(e){let t=e.filter((o,i)=>Or(ft(o.p,e[(i+1)%e.length].p))>1e-9);if(t.length<3)return;let r=sa(t);if(Or(r)<1e-12)return;let s=this.corners.length;for(let o of t)this.corners.push({p:o.p,uv:o.uv,n:o.n??na(r)});for(let o=2;o<t.length;o++)this.indices.push(s,s+o-1,s+o)}pack(e,t=[]){let r=ra(t[0]??"#ffffff"),s=t[1]===void 0?r:ra(t[1]),o=36/4,i=new ArrayBuffer(this.corners.length*36),a=new Float32Array(i),c=new Uint8Array(i);return this.corners.forEach(({p:l,n:u,uv:d},f)=>{a.set([...l,...u,...d],f*o);let p=Math.min(Math.max(l[1]/e+.5,0),1);for(let g=0;g<4;g++)c[f*36+32+g]=Math.round(Yn(s[g],r[g],p))}),{vertices:a,indices:new Uint16Array(this.indices)}}};function sa([n,e,t,r]){return!n||!e||!t?[0,0,0]:r?ta(ft(t.p,n.p),ft(r.p,e.p)):ta(ft(e.p,n.p),ft(t.p,n.p))}function Jn(n,e={}){let{size:t=[1,1,1],segments:r=zl,smooth:s=!1,colors:o}=e,i=e.taper??(n==="cone"?[0,0]:[1,1]),[,a]=t,c=(u,d,f)=>{let p=d+.5;return[u*t[0]*Yn(1,i[0],p),d*a,f*t[2]*Yn(1,i[1],p)]},l=new Zn;return n==="cube"?Vl(l,c):ql(l,c,Hl(n,t,r),r,s),l.pack(a,o)}function Vl(n,e){let t=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];for(let[r,s,o]of t){let i=(a,c)=>{let[l,u,d]=[0,1,2].map(f=>(r[f]+s[f]*a+o[f]*c)/2);return{p:e(l,u,d),uv:[(a+1)/2,(1-c)/2]}};n.add([i(-1,-1),i(1,-1),i(1,1),i(-1,1)])}}function Hl(n,[e,t,r],s){if(n==="cylinder"||n==="cone")return[{y:-.5,width:0},{y:-.5,width:1,edge:!0},{y:.5,width:1,edge:!0},{y:.5,width:0}];let o=Math.max(1,Math.round(s/4)),i=n==="sphere"?.5:Math.min(Math.min(e,r)/2/t,.5),a=[];for(let l=0;l<=o;l++){let u=l/o*(Math.PI/2);a.push({y:-.5+i*(l===o?1:1-Math.cos(u)),width:l===0?0:Math.sin(u)})}let c=a.map(({y:l,width:u})=>({y:-l,width:u})).reverse();return[...a,...i<.5?c:c.slice(1)]}function Xl(n){let e=Array.from({length:n},(i,a)=>{let c=(a-.5)/n*Math.PI*2;return[Math.sin(c),-Math.cos(c)]}),t=i=>{let a=e.map(u=>u[i]),[c,l]=[Math.min(...a),Math.max(...a)];return u=>(u-c)/(l-c)-.5},[r,s]=[t(0),t(1)],o=e.map(i=>[r(i[0]),s(i[1])]);return[...o,o[0]]}function ql(n,e,t,r,s){let o=Xl(r),i=t.map(({y:h,width:m})=>o.map(([b,w])=>e(b*m,h,w*m))),a=h=>t[h].y===t[h+1].y,c=i.slice(1).map((h,m)=>a(m)?0:Or(ft(h[0],i[m][0]))),l=c.reduce((h,m)=>h+m,0),u=i.map((h,m)=>1-c.slice(0,m).reduce((b,w)=>b+w,0)/l),d=(h,m)=>{let b=(w,y)=>{let v=i[w][y],[x,E]=o[y],{width:A}=t[w];return{p:v,uv:a(h)?[.5+x*A,.5+E*A*(h===0?-1:1)]:[1-y/r,u[w]]}};return[b(h,m+1),b(h,m),b(h+1,m),b(h+1,m+1)]},f=t.length-1,p=Array.from({length:f},(h,m)=>Array.from({length:r},(b,w)=>sa(d(m,w)))),g=(h,m,b)=>{let w=t[h].edge?[b]:[h-1,h].filter(x=>x>=0&&x<f),y=[0,0,0],v=t[h].width===0;for(let x of w)for(let E of v?o.slice(1).keys():[(m+r-1)%r,m%r]){let A=p[x][E];for(let R=0;R<3;R++)y[R]=y[R]+A[R]}return na(y)};for(let h=0;h<f;h++)for(let m=0;m<r;m++){let b=d(h,m);if(s)for(let[w,[y,v]]of[[h,m+1],[h,m],[h+1,m],[h+1,m+1]].entries())b[w].n=g(y,v,h);n.add(b)}}var oa=n=>n.grid?.frames??n.rects?.length??0;function ia(n,e){if(n.grid){let{cell:a,columns:c,frames:l}=n.grid,[u,d]=n.grid.origin??[0,0],f=u+Math.min(c,l)*a[0],p=d+Math.ceil(l/c)*a[1];return f<=e.width&&p<=e.height?void 0:`${l} frames of ${a[0]}x${a[1]}, ${c} to a row, starting at ${u},${d}, need ${f}x${p} pixels`}let t=(n.rects??[]).findIndex(([a,c,l,u])=>a+l>e.width||c+u>e.height);if(t<0)return;let[r,s,o,i]=n.rects[t];return`frame ${t} (${o}x${i} at ${r},${s}) reaches ${r+o}x${s+i}`}function aa(n,e){let t=new Map(Object.entries(e).map(([s,o])=>[Number.parseInt(s.slice(1),16),Number.parseInt(o.slice(1),16)])),r=n.data.slice();for(let s=0;s<r.length;s+=4){let o=t.get(r[s]<<16|r[s+1]<<8|r[s+2]);o!==void 0&&(r[s]=o>>16,r[s+1]=o>>8&255,r[s+2]=o&255)}return{...n,data:r}}var xe=n=>({type:"image",create:n}),ht=n=>({type:"mesh",create:n}),Qn=new Map([["builtin:hero",xe(hi)],["builtin:tiles",xe(mi)],["builtin:level",xe(wi)],["builtin:coin",xe(vi)],["builtin:flag",xe(xi)],["builtin:font",xe(Ei)],["builtin:letters",xe(Ur)],...Ri.map(n=>[`builtin:${n}`,xe(()=>_i(n))]),["builtin:banner",xe(Ai)],["builtin:particles",xe(ki)],["builtin:crate",xe(pi)],["builtin:checker",xe(gi)],["builtin:cube",ht(()=>si())],["builtin:plane",ht(()=>oi(16,16))],["builtin:gem",ht(Li)],["builtin:disc",ht(()=>Ii(16))],...Cr.filter(n=>n!=="cube").map(n=>[`builtin:${n}`,ht(()=>Jn(n))])]);function jl(n){return Cr.find(e=>n===`builtin:${e}`)}function Kl({source:n,shape:e}){let t=Qn.get(n);if(t?.type!=="mesh")throw new Error(t?"is an image, not a mesh":`there is no mesh "${n}"`);if(!e)return t.create();let r=jl(n);if(!r)throw new Error(`${n} has no shape to change; these have: ${Cr.map(s=>`builtin:${s}`).join(", ")}`);return Jn(r,e)}function Yl(n,{bones:e}){let t=n.joints??[];if(!(t.length===e.length&&t.every((r,s)=>r===e[s])))return`the model bends with ${e.length} bones, and the project names ${t.length===e.length?"others":t.length}: bring the figure in again`}function ca(n){let e=n.length+1;return n.map((t,r)=>[r+1,...t.kind==="atlas"?Object.keys(t.palettes??{}).map(()=>e++):[]])}function ua(n,e,[t=0,...r],{picture:s,model:o}){let i=`asset "${e.id}" (${e.source})`,a=s?xe(()=>s):o?ht(()=>o.mesh):Qn.get(e.source);if(!a&&e.source.startsWith("assets/"))throw new Error(`${i}: the ${e.kind==="mesh"?"model":"picture"} is not there`);if(!a)throw new Error(`${i}: unknown source; built-in sources are ${[...Qn.keys()].join(", ")}`);try{if(e.kind==="mesh"){let d=o&&Yl(e,o);if(d)throw new Error(d);let f=o?o.mesh:Kl(e);return n.createMesh(t,f),f.vertices.byteLength+f.indices.byteLength+(f.skin?.bends.byteLength??0)}if(a.type!=="image")throw new Error(`is a mesh, not an image for a ${e.kind}`);if(e.kind!=="atlas"){let d=a.create();return n.createTexture(t,{image:d,repeat:e.repeat??!0}),Math.ceil(d.data.byteLength*4/3)}if(oa(e)===0)throw new Error("atlas has no frames (a grid or a list of rects)");let c=a.create(),l=ia(e,c);if(l)throw new Error(`${l}, and the picture is ${c.width}x${c.height}`);n.createAtlas(t,{image:c});let u=Object.keys(e.palettes??{}).sort();return u.forEach((d,f)=>{n.createAtlas(r[f],{image:aa(c,e.palettes?.[d]??{})})}),c.data.byteLength*(1+u.length)}catch(c){throw new Error(`${i}: ${c instanceof Error?c.message:String(c)}`)}}function la(n){if(n.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(n))return;let e=atob(n),t=new Uint8Array(e.length);for(let r=0;r<e.length;r++)t[r]=e.charCodeAt(r);return t}var Gr=class{stepMs;maxStepsPerFrame;paused=!1;timeScale=1;pace=1;droppedMs=0;accumulator=0;last;pendingSingle=0;constructor(e){if(!(e.stepHz>0))throw new RangeError(`stepHz must be positive, got ${e.stepHz}`);if(!(e.maxStepsPerFrame>=1))throw new RangeError(`maxStepsPerFrame must be at least 1, got ${e.maxStepsPerFrame}`);this.stepMs=1e3/e.stepHz,this.maxStepsPerFrame=Math.floor(e.maxStepsPerFrame)}advance(e){let t=this.last;if(this.last=e,t===void 0)return{steps:0,alpha:1};if(this.paused){let o=this.pendingSingle;return this.pendingSingle=0,{steps:o,alpha:1}}let r=Math.max(0,e-t)*Math.max(0,this.timeScale*this.pace);this.accumulator+=r;let s=Math.floor((this.accumulator+1e-6)/this.stepMs);return this.accumulator=Math.max(0,this.accumulator-s*this.stepMs),s>this.maxStepsPerFrame&&(this.droppedMs+=(s-this.maxStepsPerFrame)*this.stepMs,s=this.maxStepsPerFrame),{steps:s,alpha:Math.min(1,this.accumulator/this.stepMs)}}stepOnce(){this.paused&&this.pendingSingle++}resetTiming(){this.last=void 0,this.accumulator=0}};var re={gone:0,there:1,pressed:2},Zl=8,es=127,ma=.2,Jl=.5,mt={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,Select:8,Start:9,LS:10,RS:11,DPadUp:12,DPadDown:13,DPadLeft:14,DPadRight:15,Home:16},tt={Left:0,Middle:1,Right:2,Back:3,Forward:4,WheelUp:5,WheelDown:6},pa=12,ga=.25,Ql=.11,da=3,ed={LeftStick:[0,1],RightStick:[2,3]};function Nr(n,e){return Object.hasOwn(n,e)?n[e]:void 0}var ts={move:{axis:{left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],up:["ArrowUp","KeyW"],down:["ArrowDown","KeyS"]},gamepad:["LeftStick","DPad"]},look:{axis:{left:["KeyJ"],right:["KeyL"],up:["KeyI"],down:["KeyK"]},gamepad:["RightStick"]},jump:{keys:["Space","KeyZ"],gamepad:["A"]},attack:{keys:["KeyX"],gamepad:["X"]},interact:{keys:["KeyE"],gamepad:["Y"]},confirm:{keys:["Enter"],gamepad:["Start"]},cancel:{keys:["Backspace"],gamepad:["B"]},pause:{keys:["KeyP","Escape"],gamepad:["Select"]}},td=/^(Key[A-Z]|Digit\d|Arrow(Left|Right|Up|Down)|F\d{1,2}|Numpad\w+|(Shift|Control|Alt|Meta)(Left|Right)|Space|Enter|Escape|Tab|Backspace|Delete|Insert|Home|End|Page(Up|Down)|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|ContextMenu|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl\w+|Lang\d|Convert|NonConvert|KanaMode)$/,ba=n=>n==="move"||n==="look";function ya(n){return Object.keys(n?.actions??ts).filter(e=>!ba(e))}function rs(n){return n?.pointer===!0||Object.entries(n?.actions??{}).some(([e,t])=>!ba(e)&&t.pointer===!0)}function ns(n){return rs(n.settings?.input)?"game":[...(n.scenes??[]).flatMap(t=>t.entities??[]),...n.prefabs??[]].some(t=>t.components?.DialoguePlayer!==void 0)&&"dialogue"}function wa(n,e,t){for(let r of e)td.test(r)||t.push(`${n}: "${r}" is not the name of a key, so it does nothing (names are like KeyW, ArrowUp, Space)`)}function fa(n,e,t){let r={left:[],right:[],up:[],down:[]};if(e?.keys&&e.keys.length>0)if(e.keys.length===4){let[a,c,l,u]=e.keys;r.left.push(a),r.right.push(c),r.up.push(l),r.down.push(u)}else t.push(`${n}: "keys" needs exactly four entries (left, right, up, down) and was ignored; use "axis" for per-direction keys`);for(let a of["left","right","up","down"])r[a].push(...e?.axis?.[a]??[]);wa(n,Object.values(r).flat(),t);let s=[],o=!1;for(let a of e?.gamepad??[]){let c=Nr(ed,a);c?s.push(c):a==="DPad"?o=!0:t.push(`${n}: gamepad "${a}" is not LeftStick, RightStick or DPad and was ignored`)}let i=n==="look"&&e?.mouse===!0;return{left:new Set(r.left),right:new Set(r.right),up:new Set(r.up),down:new Set(r.down),sticks:s,dpad:o,mouse:i}}function va(n,e=rs(n)&&"game"){let t=n?.actions??ts,r=[],s=[];for(let a of ya(n)){let c=t[a]??{},l=[];for(let d of c.gamepad??[]){let f=Nr(mt,d);f===void 0?r.push(`${a}: gamepad "${d}" is not a standard gamepad button and was ignored`):l.push(f)}let u=[];for(let d of Array.isArray(c.mouse)?c.mouse:[]){let f=Nr(tt,d);f===void 0?r.push(`${a}: "${d}" is not a button of a mouse (${Object.keys(tt).join(", ")}) and was ignored`):u.push(f)}wa(a,c.keys??[],r),s.push({name:a,bit:s.length,keys:new Set(c.keys??[]),pads:l,pointer:c.pointer===!0,mouse:u})}if(s.length>32)throw new Error(`${s.length} button actions; at most 32 fit the step input`);let[o,i]=[fa("move",t.move,r),fa("look",t.look,r)];return{buttons:s,move:o,look:i,pointer:e,mouse:i.mouse||s.some(a=>a.mouse.length>0),warnings:r}}function Lt(n){return Number.isFinite(n)?Math.round(Math.max(-1,Math.min(1,n))*es):0}function xa(n,e,t=ma){let r=Math.hypot(n,e);if(!(r>t))return[0,0];let s=Math.min(1,(r-t)/(1-t))/r;return[n*s,e*s]}function $r(){try{return navigator.getGamepads?.()??[]}catch{return[]}}var ha=(n,e,t)=>{let r=0;for(let s of t)e.has(s)?r=1:n.has(s)&&(r=-1);return r},It=class{bindings;onPress;held=new Set;keyBits=new Map;axisKeys=new Set;latched=0;padButtons=0;padMove=[0,0];padLook=[0,0];padDpad=[0,0];touchButtons=0;touchMove=[0,0];mouseButtons=0;turned=[0,0];turnSpeed=1;upsideDown=!1;pointer=[0,0,re.gone];pointerEdges=[];pointerBits=0;gamepads;constructor(e,t={}){this.bindings=va(e,t.pointer),this.gamepads=t.gamepads??$r;for(let r of this.bindings.buttons){for(let s of r.keys)this.keyBits.set(s,(this.keyBits.get(s)??0)|1<<r.bit);r.pointer&&(this.pointerBits|=1<<r.bit)}for(let r of[this.bindings.move,this.bindings.look])for(let s of[r.left,r.right,r.up,r.down])for(let o of s)this.axisKeys.add(o)}isBound(e){return this.keyBits.has(e)||this.axisKeys.has(e)}keyDown(e){if(!this.held.has(e)){this.held.add(e);let t=this.keyBits.get(e)??0;this.latched|=t,this.notify(t)}return this.isBound(e)}keyUp(e){return this.held.delete(e),this.isBound(e)}clearLatched(){this.latched=0,this.pointerEdges=[]}releaseKeys(){this.held.clear()}releaseAll(){this.releaseKeys(),this.latched=0,this.touchButtons=0,this.touchMove=[0,0],this.releaseMouse(),this.pointer=[this.pointer[0],this.pointer[1],re.gone],this.pointerEdges=[]}turn(e,t,r=Ql){if(!this.bindings.look.mouse||!Number.isFinite(e)||!Number.isFinite(t))return;let s=r*this.turnSpeed/pa,o=i=>Math.max(-da,Math.min(da,i));this.turned=[o(this.turned[0]+e*s),o(this.turned[1]+(this.upsideDown?t:-t)*s)]}setMouseButton(e,t){let r=0;for(let s of this.bindings.buttons)s.mouse.includes(e)&&(r|=1<<s.bit);if(t){let s=r&~this.mouseButtons;this.latched|=s,this.notify(s)}this.mouseButtons=t?this.mouseButtons|r:this.mouseButtons&~r}releaseMouse(){this.mouseButtons=0,this.turned=[0,0]}setTouchButton(e,t){let r=1<<e;t&&!(this.touchButtons&r)&&(this.latched|=r,this.notify(r)),this.touchButtons=t?this.touchButtons|r:this.touchButtons&~r}setPointer(e,t,r){let s=this.pointer[2]===re.pressed!=(r===re.pressed);this.pointer=[e,t,r],!(!s||!this.bindings.pointer)&&(this.pointerEdges.push(this.pointer),this.pointerEdges.length>Zl&&this.pointerEdges.splice(0,2),r===re.pressed&&this.notify(this.pointerBits))}setTouchMove(e,t){this.touchMove=[e,t]}poll(){let e=this.gamepads().find(i=>i?.connected===!0);if(!e){this.padButtons=0,this.padMove=[0,0],this.padLook=[0,0],this.padDpad=[0,0];return}let t=i=>{let a=e.buttons[i];return a!==void 0&&(a.pressed||a.value>Jl)},r=0;for(let i of this.bindings.buttons)i.pads.some(t)&&(r|=1<<i.bit);let s=r&~this.padButtons;this.latched|=s,this.padButtons=r,this.notify(s);let o=i=>{let a=0,c=0;for(let[l,u]of i.sticks){let[d,f]=xa(e.axes[l]??0,-(e.axes[u]??0));a+=d,c+=f}return[a,c]};this.padMove=o(this.bindings.move),this.padLook=o(this.bindings.look),this.padDpad=[(t(mt.DPadRight)?1:0)-(t(mt.DPadLeft)?1:0),(t(mt.DPadUp)?1:0)-(t(mt.DPadDown)?1:0)]}sample(){let e=this.padButtons|this.touchButtons|this.mouseButtons,t=this.pointerEdges.shift()??this.pointer;for(let i of this.held)e|=this.keyBits.get(i)??0;let r=(e|this.latched)>>>0;this.latched=0;let s=this.axis(this.bindings.move,this.padMove,this.touchMove).map(Lt),o=this.looked();return this.bindings.pointer?{buttons:r,move:s,look:o,pointer:t}:{buttons:r,move:s,look:o}}axis(e,t,r){let s=this.held,o=ha(e.left,e.right,s)+t[0]+r[0],i=ha(e.down,e.up,s)+t[1]+r[1];return e.dpad&&(o+=this.padDpad[0],i+=this.padDpad[1]),[o,i]}looked(){let e=this.axis(this.bindings.look,this.padLook,[0,0]);return this.bindings.look.mouse?[0,1].map(r=>{let s=Math.max(-1,Math.min(1,e[r]))*ga+this.turned[r],o=Lt(s);return this.turned[r]=s-o/es,o}):[Lt(e[0]),Lt(e[1])]}notify(e){if(!(!e||!this.onPress))for(let t of this.bindings.buttons)e&1<<t.bit&&this.onPress(t.name)}},ss=n=>Object.keys(tt).find(e=>tt[e]===n)??"",rd={ArrowLeft:"\u2190",ArrowRight:"\u2192",ArrowUp:"\u2191",ArrowDown:"\u2193"},os=n=>Nr(rd,n)??n.replace(/^Key/,"").replace(/^Digit/,"");function Sa(n){let e=n.settings.render2d;return[e?.virtualWidth??320,e?.virtualHeight??240]}function Ea(n,e,t){let r=n.getBoundingClientRect(),s=e.picture()??{x:0,y:0,width:n.width,height:n.height},o=((t.clientX-r.left)/(r.width||1)*n.width-s.x)/(s.width||1),i=((t.clientY-r.top)/(r.height||1)*n.height-s.y)/(s.height||1),a=(c,l)=>Math.min(l-1,Math.max(0,Math.floor(c*l)));return{x:a(o,e.size[0]),y:a(i,e.size[1]),inside:o>=0&&o<1&&i>=0&&i<1}}function Aa(n,e,t,r){let{x:s,y:o}=Ea(n,t,r);e.setPointer(s,o,re.pressed),e.setPointer(s,o,re.gone)}function ka(n,e,t){let r,s=[0,0],o=m=>{let b=Ea(n,t,m);return s=[b.x,b.y],b},i=m=>{r!==void 0&&e.setPointer(s[0],s[1],re.gone);let{x:b,y:w}=o(m);r=m.pointerId;try{n.setPointerCapture(m.pointerId)}catch{}e.setPointer(b,w,re.pressed)},a=m=>{let{x:b,y:w,inside:y}=o(m);r=void 0,e.setPointer(b,w,m.pointerType==="mouse"&&y&&m.type!=="pointercancel"?re.there:re.gone)},c=m=>{m.button===0&&(n.focus({preventScroll:!0}),i(m))},l=m=>{if(m.pointerType==="mouse"&&m.button===0){m.buttons&1?i(m):m.pointerId===r&&a(m);return}if(r!==void 0&&m.pointerId!==r||r===void 0&&m.pointerType!=="mouse")return;let{x:b,y:w,inside:y}=o(m);r!==void 0?e.setPointer(b,w,re.pressed):e.setPointer(b,w,y?re.there:re.gone)},u=m=>{m.pointerId===r&&a(m)},d=m=>{r===void 0&&m.pointerType==="mouse"&&e.setPointer(s[0],s[1],re.gone)},f=()=>{r=void 0},p=m=>{m.pointerType!=="mouse"&&m.preventDefault()},g=n.style.touchAction;n.style.touchAction="none";let h=[["pointerdown",c],["pointermove",l],["pointerup",u],["pointercancel",u],["pointerleave",d],["contextmenu",p]];for(let[m,b]of h)n.addEventListener(m,b);return window.addEventListener("blur",f),()=>{for(let[m,b]of h)n.removeEventListener(m,b);window.removeEventListener("blur",f),n.style.touchAction=g,e.setPointer(s[0],s[1],re.gone)}}var nd=[[1,!1],[.85,!1],[.72,!1],[.72,!0],[.6,!0],[.5,!0]],sd=.5,Pa={pictures:12,ms:500},Wr=5,od=1e3,id=20,ad=17.5,cd=15,ud=.7,ld=4,Ta={first:3e4,most:6e5},dd=12e4;function Ra(n,e){let t=Math.max(1,Math.min(n.maxLines,e)),r={...n,mirrorLines:Math.min(n.mirrorLines,360),rays:0,contact:!1,finer:1,lamps:Math.min(n.lamps,8)},s=[];for(let[o,i]of nd){let a=Math.round(Math.max(t*o,Math.min(t,540))),c=(a/t)**2*(i?sd:1),l=s.at(-1);l&&c>l.cost*.97||s.push({quality:{...i?r:n,maxLines:s.length===0?n.maxLines:a},cost:c})}return s}var Ma=n=>n.sort((e,t)=>e-t)[n.length>>1]??0,Bt=class{most;rungs;lines=0;at=0;last;skip=Wr;since=0;times=[];work=[];quick=0;began;trying=!1;restsUntil=0;waits=new Map;constructor(e){this.most={...e},this.rungs=Ra(this.most,540)}get quality(){return{...this.rungs[this.at].quality}}get weak(){return this.at>0&&this.at===this.rungs.length-1}again(){this.last=void 0,this.look(Wr)}seen(e,t,r){r!==this.lines&&r>0&&this.fit(r);let s=this.last===void 0?Number.NaN:e-this.last;if(this.last=e,!(s<=od)){this.look(Wr);return}if(this.skip>0){this.skip--,this.since=e;return}if(this.times.push(s),this.work.push(t),this.times.length<Pa.pictures||e-this.since<Pa.ms)return;let o=this.at;return this.decide(e,Ma(this.times),Ma(this.work)),this.look(this.at===o?0:Wr),this.since=e,this.at===o?void 0:this.quality}look(e){this.skip=e,this.times=[],this.work=[]}fit(e){this.lines=e;let{cost:t}=this.rungs[this.at];this.rungs=Ra(this.most,e),this.at>0&&(this.at=this.rungs.findIndex((r,s)=>r.cost<=t*1.03||s===this.rungs.length-1)),this.waits.clear(),this.began=void 0,this.trying=!1}decide(e,t,r){if(t>id){if(this.quick=0,r>t*ud||e<this.restsUntil)return;if(this.trying){this.trying=!1;let s=this.waits.get(this.at)?.next??Ta.first;this.waits.set(this.at,{until:e+s,next:Math.min(s*2,Ta.most)}),this.at++;return}if(this.at<this.rungs.length-1){this.began??={at:this.at,ms:t};let s=this.rungs[this.at].cost*cd/t,o=this.rungs.findIndex((i,a)=>a>this.at&&i.cost<=s);this.at=o<0?this.rungs.length-1:o}else this.began&&t>this.began.ms*.85&&(this.at=this.began.at,this.began=void 0,this.restsUntil=e+dd);return}if(this.trying=!1,t>ad){this.quick=0;return}this.began=void 0,this.quick++,!(this.at===0||this.quick<ld||e<(this.waits.get(this.at-1)?.until??0))&&(this.quick=0,this.trying=!0,this.at--)}};function _a(n){let[e,t,r]=n.pointer??[0,0,re.gone];return[n.buttons|0,n.move[0],n.move[1],n.look[0],n.look[1],e,t,r]}var Ua=400,Fa=100,fd=[500,900],Ce=n=>n.ownerDocument.pointerLockElement===n;function zr(n){Ce(n)&&n.ownerDocument.exitPointerLock()}async function Vr(n,e=()=>!0){let t=async()=>{if(typeof n.requestPointerLock!="function")return!1;try{await n.requestPointerLock({unadjustedMovement:!0})}catch(r){if(r?.name!=="NotSupportedError")return!1;try{await n.requestPointerLock()}catch{return!1}}return!0};if(Ce(n)||await t())return!0;for(let r of fd){if(await new Promise(s=>setTimeout(s,r)),!e())return!1;if(Ce(n)||await t())return!0}return!1}function is(n,e,t){let r=n.ownerDocument,s=Ce(n),o=!1,i=!1,a=0,c=!1,l=h=>{if(s||o&&h.target===n){h.button>2&&h.preventDefault(),e.setMouseButton(h.button,!0);return}h.target!==n||i||(i=!0,Vr(n,()=>!c).then(m=>{i=!1,o=!m}))},u=h=>{s&&h.button>2&&h.preventDefault(),e.setMouseButton(h.button,!1)},d=h=>{!Ce(n)&&!(o&&h.target===n)||Math.abs(h.movementX)>Ua||Math.abs(h.movementY)>Ua||e.turn(h.movementX,h.movementY)},f=h=>{if(!s||(h.preventDefault(),a=Math.sign(a)===-Math.sign(h.deltaY)?0:a,a+=h.deltaMode===0?h.deltaY:Math.sign(h.deltaY)*Fa,Math.abs(a)<Fa))return;let m=tt[a<0?"WheelUp":"WheelDown"];a=0,e.setMouseButton(m,!0),e.setMouseButton(m,!1)},p=h=>h.preventDefault(),g=()=>{let h=Ce(n);h!==s&&(s=h,h?o=!1:e.releaseMouse(),t?.(h))};return r.addEventListener("mousedown",l),r.addEventListener("mouseup",u),r.addEventListener("mousemove",d),r.addEventListener("pointerlockchange",g),n.addEventListener("wheel",f,{passive:!1}),n.addEventListener("contextmenu",p),()=>{c=!0,r.removeEventListener("mousedown",l),r.removeEventListener("mouseup",u),r.removeEventListener("mousemove",d),r.removeEventListener("pointerlockchange",g),n.removeEventListener("wheel",f),n.removeEventListener("contextmenu",p),e.releaseMouse(),zr(n)}}var Hr={time:350,way:10},hd=.34,md=n=>[16+n%2*72,16+n*44,64],Da=[[20,20,82],[16,114,62],[114,18,62],[100,98,62],[186,44,54],[20,188,52],[176,112,52],[92,174,52]];function Ot(n,e){return Object.assign(n.style,e),n}function pd(n,e){let t=Ot(document.createElement("div"),{position:"absolute",right:"0",top:"0",bottom:"0",width:"50%",pointerEvents:"auto",touchAction:"none"}),r=-1,s=[0,0],o=0,i=0;t.addEventListener("pointerdown",c=>{r===-1&&(r=c.pointerId,t.setPointerCapture(c.pointerId),s=[c.clientX,c.clientY],o=c.timeStamp,i=0,c.preventDefault())}),t.addEventListener("pointermove",c=>{if(c.pointerId!==r)return;let[l,u]=[c.clientX-s[0],c.clientY-s[1]];s=[c.clientX,c.clientY],i+=Math.hypot(l,u),n.turn(l,u,hd)});let a=c=>{c.pointerId===r&&(r=-1,i<Hr.way&&c.type==="pointerup"&&c.timeStamp-o<Hr.time&&e.onTap?.(c))};return t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t}function La(n,e,t={}){let r=t.radius??56,s=t.actions??e.bindings.buttons.filter(m=>m.name!=="pause").map(m=>m.name),o=e.bindings.look.mouse,i=e.bindings.buttons.filter(m=>s.includes(m.name)).slice(0,o?Da.length:3),a=Ot(document.createElement("div"),{position:"absolute",inset:"0",pointerEvents:"none",userSelect:"none",touchAction:"none"});a.className="r32-touch";let c=Ot(document.createElement("div"),{position:"absolute",left:"0",top:"0",bottom:"0",width:"50%",pointerEvents:"auto",touchAction:"none"}),l=Ot(document.createElement("div"),{position:"absolute",width:"48px",height:"48px",margin:"-24px 0 0 -24px",borderRadius:"50%",background:"rgba(255,255,255,0.35)",border:"2px solid rgba(255,255,255,0.7)",display:"none"});c.appendChild(l);let u=-1,d=[0,0],f=0,p=!1,g=(m,b)=>{l.style.left=`${m}px`,l.style.top=`${b}px`};c.addEventListener("pointerdown",m=>{if(u!==-1)return;u=m.pointerId,c.setPointerCapture(m.pointerId);let b=c.getBoundingClientRect();d=[m.clientX-b.left,m.clientY-b.top],f=m.timeStamp,p=!0,l.style.display="block",g(d[0],d[1]),m.preventDefault()}),c.addEventListener("pointermove",m=>{if(m.pointerId!==u)return;let b=c.getBoundingClientRect(),w=(m.clientX-b.left-d[0])/r,y=(m.clientY-b.top-d[1])/r,v=Math.hypot(w,y);v*r>Hr.way&&(p=!1),v>1&&(w/=v,y/=v),g(d[0]+w*r,d[1]+y*r),e.setTouchMove(w,-y)});let h=m=>{m.pointerId===u&&(u=-1,l.style.display="none",e.setTouchMove(0,0),p&&m.type==="pointerup"&&m.timeStamp-f<Hr.time&&t.onTap?.(m))};return c.addEventListener("pointerup",h),c.addEventListener("pointercancel",h),a.appendChild(c),o&&a.appendChild(pd(e,t)),i.forEach((m,b)=>{let[w,y,v]=o?Da[b]:md(b),x=Ot(document.createElement("div"),{position:"absolute",right:`calc(${w}px + env(safe-area-inset-right, 0px))`,bottom:`${y}px`,width:`${v}px`,height:`${v}px`,borderRadius:"50%",background:"rgba(255,255,255,0.3)",border:"2px solid rgba(255,255,255,0.7)",color:"#fff",font:"12px system-ui, sans-serif",textAlign:"center",lineHeight:"1.15",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",touchAction:"none"});x.textContent=t.label?.(m.name)??m.name;let E=()=>e.setTouchButton(m.bit,!1);x.addEventListener("pointerdown",A=>{x.setPointerCapture(A.pointerId),e.setTouchButton(m.bit,!0),A.preventDefault()}),x.addEventListener("pointerup",E),x.addEventListener("pointercancel",E),a.appendChild(x)}),n.appendChild(a),()=>{e.setTouchMove(0,0);for(let m of i)e.setTouchButton(m.bit,!1);a.remove()}}var Ge=()=>matchMedia("(pointer: coarse)").matches;function as(n,e,t,r,s={}){let{canvas:o}=e,{pointer:i}=t.bindings,a={size:Sa(r),picture:()=>e.picture},c=[];return i&&c.push(ka(o,t,a)),t.bindings.mouse&&c.push(is(o,t,s.onMouse)),i!=="game"&&(s.always||Ge())&&c.push(La(n,t,{...s.actions&&{actions:s.actions.filter(l=>l!=="pause")},...s.label&&{label:s.label},...i&&{onTap:l=>Aa(o,t,a,l)}})),()=>{for(let l of c.splice(0))l()}}var gd=["Space","Enter","NumpadEnter"];function Ia(n,e=window){let t=o=>{let i=o.target;return i===null?!1:i.tagName==="BUTTON"||i.tagName==="SUMMARY"?gd.includes(o.code):i.tagName==="INPUT"||i.tagName==="SELECT"||i.tagName==="TEXTAREA"||i.isContentEditable===!0},r=o=>{o.metaKey&&n.releaseKeys(),!(t(o)||o.ctrlKey||o.metaKey||o.altKey)&&n.keyDown(o.code)&&o.preventDefault()},s=o=>{n.keyUp(o.code)&&!t(o)&&o.preventDefault()};return e.addEventListener("keydown",r),e.addEventListener("keyup",s),()=>{e.removeEventListener("keydown",r),e.removeEventListener("keyup",s)}}var Ct=class{clock;port;screen;input;opts;running=!1;generation=0;settled=Promise.resolve();raf=0;dirty=!0;held=!1;detach=[];constructor(e,t,r,s={}){this.port=e,this.screen=t,this.input=r,this.opts=s,this.clock=new Gr({stepHz:e.stepHz,maxStepsPerFrame:e.maxStepsPerFrame});let o=s.pauseAction===void 0?"pause":s.pauseAction;r.onPress=o?i=>{i===o&&this.setPaused(!this.clock.paused)}:void 0}get paused(){return this.clock.paused}setPaused(e){this.clock.paused!==e&&(this.clock.paused=e,this.input.clearLatched(),this.quiet(),this.opts.onPauseChange?.(e))}hold(e){this.held!==e&&(this.held=e,this.input.clearLatched(),this.clock.resetTiming(),this.dirty=!0,this.quiet())}quiet(){this.opts.sound?.setPaused(!this.running||this.clock.paused||this.held||document.visibilityState==="hidden")}stepOnce(){this.clock.stepOnce()}requestRedraw(){this.dirty=!0}async frame(e){this.input.poll();let{steps:t,alpha:r}=this.clock.advance(e),s=[];for(let l=0;l<t;l++)s.push(this.input.sample());let o=t===0&&this.clock.paused&&!this.dirty,i=await this.port.advance(s,o?void 0:r);i.scene!==void 0&&(this.screen.enter?.(i.scene),this.opts.sound?.enter?.(i.scene)),this.clock.pace=i.pace??1,i.heard&&this.opts.sound?.hear(i.heard),i.record!==void 0&&this.opts.onRecord?.(i.record);let a={steps:t,alpha:r,tick:i.tick,packetBytes:0,stats:void 0,stepMs:i.stepMs,packetMs:i.packetMs};if(i.finished&&this.opts.onFinished?.()||!i.packet)return a;a.packetBytes=i.packet.byteLength;let c=await this.screen.render(i.packet);if(c.ok)a.stats=c.stats,this.dirty=!1;else if(!c.lost)throw new Error(`frame rejected: ${c.error}`);return a}start(){if(this.running)return;this.running=!0;let e=++this.generation,t=()=>this.running&&this.generation===e;this.clock.resetTiming(),this.quiet(),this.dirty=!0;let r=async i=>{if(!t()||(await this.settled,!t()))return;if(this.held){this.raf=requestAnimationFrame(r);return}let a=this.frame(i);this.settled=a.then(()=>{},()=>{});try{let c=await a;if(!t())return;this.opts.onFrame?.(c)}catch(c){if(!t())return;this.stop(),this.opts.onError?.(c instanceof Error?c:new Error(String(c)));return}t()&&(this.raf=requestAnimationFrame(r))};this.raf=requestAnimationFrame(r);let s=()=>{this.input.releaseAll(),this.clock.resetTiming(),this.quiet()},o=()=>this.input.releaseAll();document.addEventListener("visibilitychange",s),window.addEventListener("blur",o),this.detach.push(Ia(this.input),()=>document.removeEventListener("visibilitychange",s),()=>window.removeEventListener("blur",o))}stop(){this.running=!1,this.generation++,this.quiet(),cancelAnimationFrame(this.raf);for(let e of this.detach.splice(0))e();this.input.releaseAll()}};var ke={from:440,at:0,attack:.005,hold:0,fall:.2,volume:.5,duty:.5};var pt=600;var bd=6,yd=4,cs=n=>n.loop??(n.group==="music"||n.group==="ambience");var us=n=>60/(n.tempo*(n.steps??yd)),ls=n=>n.flatMap(e=>e.split(" ").filter(t=>t!==""&&t!=="|")),Ba=n=>Math.max(...n.tracks.map(e=>ls(e.notes).length))*us(n),wd={C:0,D:2,E:4,F:5,G:7,A:9,B:11},vd={"":0,"#":1,b:-1,t:.5,d:-.5},xd=/^(?:x|([A-G])([#btd]?)([0-8]))([!?]?)$/;function Sd(n){let e=xd.exec(n);if(!e)return;let t=e[4]==="!"?1.3:e[4]==="?"?.6:1;return e[1]===void 0?{loudness:t}:{pitch:(wd[e[1]]??0)+(vd[e[2]??""]??0)+(Number(e[3])-4)*12,loudness:t}}function Oa(n){if(n==="-"||n===".")return[];let e=n.split(",").map(Sd);return e.length<=bd&&e.every(t=>t!==void 0)?e:void 0}var oe=class extends Error{name="SoundFileError"},Xr=n=>new DataView(n.buffer,n.byteOffset,n.byteLength),he=(n,e,t)=>[...t].every((r,s)=>n[e+s]===r.charCodeAt(0)),Wa=(...n)=>{let e=new Uint8Array(n.reduce((r,s)=>r+s.length,0)),t=0;for(let r of n)e.set(r,t),t+=r.length;return e},Ca=64,qr=class{format="wav";kind=0;channels=0;rate=0;bits=0;from=0;to=0;size=0;at=12;about=[0,0];get width(){return this.bits/8*this.channels}get samples(){return this.from?Math.floor((this.to-this.from)/this.width):0}get seconds(){return this.from?this.samples/this.rate:0}read(e,t){let r=Xr(e);for(;!this.from&&this.at+8<=e.length;){let s=r.getUint32(this.at+4,!0),o=this.at+8;if(he(e,this.at,"data"))this.check(),this.from=o,this.size=s;else{if(o+s>e.length&&!t)return;if(he(e,this.at,"fmt ")&&s>=16&&o+16<=e.length){let i=r.getUint16(o,!0);this.kind=i===65534&&s>=26&&o+26<=e.length?r.getUint16(o+24,!0):i,this.channels=r.getUint16(o+2,!0),this.rate=r.getUint32(o+4,!0),this.bits=r.getUint16(o+14,!0),this.about=[this.at,Math.min(e.length,o+s)]}this.at=o+s+s%2}}if(this.from)this.to=Math.min(e.length,this.from+this.size);else if(t)throw new oe("There is no sound in the WAV file.")}check(){let{kind:e,bits:t,channels:r,rate:s}=this;if(!this.about[1])throw new oe("The WAV file does not say what is in it.");if(!(e===1&&[8,16,24,32].includes(t))&&!(e===3&&[32,64].includes(t)))throw new oe("This kind of WAV file cannot be read. Save it with 16 bits (PCM).");if(r<1||r>8||s<1e3||s>384e3)throw new oe("The WAV file is damaged.")}cut(e,t,r){let s=Math.max(0,Math.floor(t*this.rate)-Ca),o=Math.min(this.samples,Math.ceil(r*this.rate)+Ca),i=e.subarray(this.from+s*this.width,this.from+o*this.width),a=e.subarray(...this.about),c=Wa(new Uint8Array(12),a,new Uint8Array(8),i),l=Xr(c),u=(d,f,p)=>{[...f].forEach((g,h)=>{l.setUint8(d+h,g.charCodeAt(0))}),l.setUint32(d+4,p,!0)};return u(0,"RIFF",c.length-8),[..."WAVE"].forEach((d,f)=>{l.setUint8(8+f,d.charCodeAt(0))}),u(12+a.length,"data",i.length),{file:c,begins:s/this.rate,ends:o/this.rate}}},Ed=[44100,48e3,32e3],Ga={first:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],later:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]},Na=529,$a={frames:10,bytes:1024};function Gt(n,e){let[t=0,r=0,s=0,o=0]=n.subarray(e,e+4);if(t!==255||(r&224)!==224)return;let i=r>>3&3,a=Ed[s>>2&3],c=(i===3?Ga.first:Ga.later)[s>>4];if(i===1||(r>>1&3)!==1||!a||!c)return;let l=i===3,u=l?a:i===2?a/2:a/4,d=o>>6===3;return{bytes:Math.floor((l?144:72)*c*1e3/u)+(s>>1&1),samples:l?1152:576,rate:u,channels:d?1:2,side:l?d?17:32:d?9:17}}function Ad(n,e){let t=0;for(;he(n,t,"ID3")&&t+10<=n.length;){let r=n.subarray(t+6,t+10).reduce((s,o)=>s*128+(o&127),0);t+=10+r+((n[t+5]??0)&16?10:0)}for(let r=t+65536;t<r;t++){if(t+4>n.length&&!e)return;if(t>=n.length)break;let s=Gt(n,t);if(s){if(t+s.bytes+4>n.length&&!e)return;if(t+s.bytes>=n.length||Gt(n,t+s.bytes))return t}}return-1}var jr=class{format="mp3";from=0;to=0;head;frames=[];samples=0;before=0;around=0;even=!0;over=!1;get rate(){return this.head?.rate??0}get channels(){return this.head?.channels??0}get seconds(){return this.head?Math.max(0,this.samples-(this.over?this.around:this.before))/this.head.rate:0}read(e,t){if(!this.head){let s=Ad(e,t);if(s===void 0)return;if(this.head=s<0?void 0:Gt(e,s),!this.head)throw new oe("This is not an MP3 file, or it is damaged.");this.from=s,this.to=s+this.note(e,s,this.head)}let{head:r}=this;for(;this.to<e.length&&(t||this.to+9<=e.length);){let s=Gt(e,this.to);if(s){if(this.to+s.bytes>e.length&&!t||this.to+s.bytes>e.length+1)break;this.frames.push(this.to),this.even&&=s.rate===r.rate&&s.samples===r.samples,this.samples+=s.samples*(r.rate/s.rate),this.to=Math.min(e.length,this.to+s.bytes)}else{if(he(e,this.to,"TAG")||he(e,this.to,"APETAGEX")||he(e,this.to,"LYRICS"))break;this.to++}}this.over=t}note(e,t,r){let s=t+4+r.side;if(he(e,t+36,"VBRI"))return r.bytes;if(!he(e,s,"Xing")&&!he(e,s,"Info"))return 0;let o=e[s+7]??0,i=s+8+(o&1?4:0)+(o&2?4:0)+(o&4?100:0)+(o&8?4:0),[a=0,c=0,l=0]=e.subarray(i+21,i+24);if(e[i]){let u=a*16+(c>>4);this.before=u+Na,this.around=u+Math.max(Na,(c&15)*256+l)}return r.bytes}cut(e,t,r){let{head:s,frames:o,before:i}=this;if(!s||!this.even)throw new oe("The frames of this MP3 file are of different kinds.");let a=f=>(f*s.rate+i)/s.samples,c=Math.min(o.length,Math.ceil(a(r))),l=Math.min(c-1,Math.max(0,Math.floor(a(t)))),[u,d]=[l,o[l]??0];for(;l>0&&(u-l<$a.frames||d-o[l]<$a.bytes);)l--;return{file:e.slice(o[l],o[c]??this.to),begins:(l*s.samples-i)/s.rate,ends:(c*s.samples-i)/s.rate}}},kd=.3,Pd=120;function Td(n,e){let t=n>>3,r=t<12?[10,20,40,60][t%4]:t<16?[10,20][t%2]:[2.5,5,10,20][t%4],s=[1,2,2,e&63][n&3];return(r??20)*s/1e3}var ds=class{format="ogg";codec;channels=0;rate=0;most=0;serial;skip=0;longest=0;packets=0;whole=0;begins=!0;at=0;head=0;pages=[];get ends(){return this.pages.at(-1)?.ends??0}get seconds(){return this.rate?Math.max(0,this.ends-this.skip)/this.rate:0}read(e,t){let r="The OGG file is damaged.",s=Xr(e);for(;this.at<e.length;){let{at:o}=this,i=o+27<=e.length&&o+27+e[o+26]<=e.length;if(!i&&!t)break;if(!i||!he(e,o,"OggS")){if(this.packets>2)break;throw new oe(r)}let a=e.subarray(o+27,o+27+e[o+26]),c=o+27+a.length+a.reduce((d,f)=>d+f,0);if(c>e.length)break;let l=s.getUint32(o+14,!0);if(this.serial!==void 0&&l!==this.serial)throw new oe("The OGG file holds more than one piece of sound. Save it as one.");this.serial=l;let u=o+27+a.length;for(let d of a)this.begins&&d>0&&(this.packets===0?this.identify(e,u):this.most+=this.codec==="opus"?Td(e[u],e[u+1]??0):this.longest/2/this.rate,this.packets++),this.begins=d<255,this.begins&&this.whole++,u+=d;if(!this.head)this.whole>=(this.codec==="opus"?2:3)&&(this.head=c);else{let d=s.getInt32(o+10,!0),f=d>=0?d*2**32+s.getUint32(o+6,!0):0;this.pages.push({at:o,ends:Math.max(this.ends,f),most:this.most})}this.at=c}if(t&&!this.codec)throw new oe(r);if(this.most>3*Math.max(this.seconds,pt))throw new oe(`The OGG file unpacks to more than ${pt/60} minutes.`)}identify(e,t){let r=Xr(e);if(he(e,t,"OpusHead"))this.codec="opus",this.channels=e[t+9]??0,this.rate=48e3,this.skip=t+12<=e.length?r.getUint16(t+10,!0):0;else if(he(e,t+1,"vorbis")&&e[t]===1&&t+30<=e.length)this.codec="vorbis",this.channels=e[t+11]??0,this.rate=r.getUint32(t+12,!0),this.longest=2**(e[t+28]>>4);else throw new oe("This OGG file holds something else than Vorbis or Opus sound.");if(this.channels<1||this.channels>8||this.rate<8e3||this.rate>192e3)throw new oe("The OGG file is damaged.")}cut(e,t,r){let{pages:s,rate:o,skip:i}=this,a=h=>h*o+i,c=a(t-kd),l=0;for(;l+1<s.length&&s[l].ends<=c;)l++;let u=l;for(;u+1<s.length&&s[u].ends<a(r);)u++;let[d,f]=[s[u],s[l-1]];if(!d||d.most-(f?.most??0)>Pd)throw new oe("A page of this OGG file holds too much.");let p=Wa(e.subarray(0,this.head),e.subarray(s[l]?.at,s[u+1]?.at??this.at)),g=(d.ends-i)/o;return l===0?{file:p,begins:0,ends:g}:{file:p,ends:g}}};function Rd(n){return he(n,0,"RIFF")&&he(n,8,"WAVE")?"wav":he(n,0,"OggS")?"ogg":he(n,0,"ID3")||Gt(n,0)?"mp3":void 0}var za=12;function Kr(n){let e=Rd(n);if(!e)throw new oe("This is not a WAV, MP3 or OGG file.");return e==="wav"?new qr:e==="mp3"?new jr:new ds}var Nt=(n,e,t)=>n<t?n:e+(n-e)%Math.max(.001,t-e),Yr=class{context;source;seconds;from;since;speed;constructor(e,t,r,{at:s,place:o,pitch:i,loopFrom:a,onOver:c}){this.context=e,this.seconds=t.duration,this.from=o,this.since=s,this.speed=i;let l=e.createBufferSource();l.buffer=t,l.playbackRate.value=i,a!==void 0&&(l.loop=!0,l.loopStart=a,l.loopEnd=t.duration),l.connect(r),l.onended=()=>{l.disconnect(),c()},l.start(s,a===void 0?o:Nt(o,a,t.duration)),this.source=l}place(e){return this.from+(e-this.since)*this.speed}left(){return this.source.loop?Number.POSITIVE_INFINITY:(this.seconds-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){let t=this.context.currentTime;this.from=this.place(t),this.since=t,this.speed=e,this.source.playbackRate.cancelScheduledValues(t),this.source.playbackRate.setTargetAtTime(e,t,.012)}stop(e){this.source.stop(e)}};var Ha=20,Xa=2,Md=[0,1.5,4.5],qa=6,$t=.01,_d=8,Ud=4,Fd=3,gt=.03,Zr=n=>$t/Math.max(1,n),Va=(n,e)=>Math.ceil(n*e-.001),fs=n=>Md[n]??4.5+(n-2)*qa,Dd=n=>n<1.5?0:n<4.5?1:2+Math.floor((n-4.5)/qa),Jr=class{voices=new Set;loaded;context;events;abort=new AbortController;file=new Uint8Array(0);length=0;parts;complete=!1;over=!1;pieces=new Map;wanted=new Set;working=new Set;constructor(e,t,r){this.context=e,this.events=r,this.loaded=this.load(t)}get bytes(){let e=this.file.length;for(let{buffer:t}of this.pieces.values())e+=t.length*t.numberOfChannels*4;return e}get ready(){return this.pieces.size>0}get unpacking(){return this.working.size>0}get end(){return this.complete?Math.round((this.parts?.seconds??0)*this.context.sampleRate):void 0}piece(e){let{sampleRate:t}=this.context,r=Dd(e/t+2*$t),s=this.pieces.get(r);if(!s){this.wanted.add(r),this.unpack(r);return}return this.pieces.delete(r),this.pieces.set(r,s),{...s,until:Math.round(fs(r+1)*t)}}get closed(){return this.over}close(){this.over=!0,this.abort.abort(),this.pieces.clear(),this.wanted.clear(),this.file=new Uint8Array(0)}async load(e){try{let t=await e(r=>this.take(r),this.abort.signal);if(this.closed)return;this.length===0&&t&&this.take(new Uint8Array(t)),this.file=this.file.slice(0,this.length),this.look(!0)}catch(t){this.fail(t)}}take(e){if(this.closed||this.complete)return;let t=this.length+e.length;if(t>this.file.length){let r=new Uint8Array(Math.max(t,2*this.file.length));r.set(this.file),this.file=r}this.file.set(e,this.length),this.length=t,this.look(!1)}look(e){let t=this.file.subarray(0,this.length);if((e||t.length>=za)&&(this.parts??=Kr(t)),this.parts?.read(t,e),this.complete=e,e&&this.end===0)throw new Error("there is no sound in the file");for(let r of this.wanted)this.unpack(r);if(e)for(let r of this.voices)r.fill();this.events.onGrow()}fail(e){if(!this.closed){this.close();for(let t of[...this.voices])t.stop(this.context.currentTime+gt);this.events.onFail(e instanceof Error?e:new Error(String(e)))}}async unpack(e){let{parts:t,complete:r,context:s}=this,o=Math.max(0,fs(e)-2*$t),i=fs(e+1)+$t;if(!(!t?.rate||this.closed||this.working.has(e)||t.seconds<i&&!r)&&(this.wanted.delete(e),!(o>=t.seconds))){this.working.add(e);try{let a=t.cut(this.file.subarray(0,this.length),o,Math.min(i,t.seconds)),c=await s.decodeAudioData(a.file.buffer);if(this.closed)return;let{sampleRate:l}=s,{begins:u,ends:d}=a,f=u!==void 0&&Math.abs((d-u)*l-c.length)<2,p=Math.round(f?u*l:d*l-c.length);if(p>o*l+2)throw new Error("this browser leaves something out when it unpacks a part of the file");this.pieces.set(e,{buffer:c,first:p});let g=1+Fd*Math.max(1,this.voices.size);for(let h of this.pieces.keys()){if(this.pieces.size<=g)break;h!==0&&this.pieces.delete(h)}}catch(a){this.fail(a);return}finally{this.working.delete(e)}for(let a of this.voices)a.fill();this.events.onGrow(),this.events.onReady()}}},Qr=class{context;sound;out;loopFrom;onOver;parts=[];from;when;far;soft;speed;constructor(e,t,r,{at:s,place:o,pitch:i,loopFrom:a,onOver:c}){let{sampleRate:l}=e;this.context=e,this.sound=t,this.out=r,this.loopFrom=a===void 0?void 0:Math.round(a*l),this.onOver=c,this.far=Math.round(o*l),this.from=this.far,this.when=Math.round(s*l),this.soft=this.far>0,this.speed=i,t.voices.add(this),this.fill()}place(e){let{sampleRate:t}=this.context,r=e*t,s=this.parts[0]?.place??this.far;for(let o of this.parts)o.when<=r&&(s=o.place+(Math.min(r,o.until)-o.when)*o.pitch);return s/t}left(){let{end:e}=this.sound;return this.loopFrom!==void 0||e===void 0?Number.POSITIVE_INFINITY:(e/this.context.sampleRate-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){this.speed=e;let{sampleRate:t,currentTime:r}=this.context,s=Va(r+gt,t),o=this.parts.find(c=>c.until>s);if(!o)return;let i=Math.max(s,Math.ceil(o.when)),a=o.from+(i-o.when)*o.pitch;this.from=e===1?Math.round(a):a,this.far=o.place+this.from-o.from,this.when=i,this.soft=o.soft||i>o.when;for(let c of[...this.parts])c.when>=i?this.drop(c):c===o&&this.leave(c,i);this.fill()}stop(e){this.from=void 0;let{sampleRate:t}=this.context;for(let r of[...this.parts])r.when>=e*t?this.drop(r):r.source.stop(e);this.parts.length===0&&this.finish()}fill(){let{context:e,sound:t,parts:r,loopFrom:s}=this,{sampleRate:o,currentTime:i}=e;for(;this.from!==void 0&&(r.length<2||r.length<Ud&&this.when<(i+_d)*o);){let{end:a}=t;if(a!==void 0&&this.from>=a&&(this.from=s===void 0?void 0:Math.round(Nt(this.from,s<a?s:0,a)),this.from===void 0))break;let c=this.from,l=t.piece(c);if(!l)break;let u=a!==void 0&&a<=l.until+$t*o,d=u?a:l.until;this.when<(i+gt/4)*o&&(this.when=Va(i+gt,o));let f=(d-c)/this.speed;this.begin({when:this.when,until:this.when+f,from:c,place:this.far,pitch:this.speed,soft:this.soft},l,u),this.when+=f,this.far+=d-c,this.soft=!u,this.from=d}this.from===void 0&&r.length===0&&this.finish()}begin(e,t,r){let{context:s}=this,{sampleRate:o}=s,i=s.createBufferSource();i.buffer=t.buffer,i.playbackRate.value=e.pitch;let a=s.createGain(),[c,l,u]=[e.when/o,e.until/o,Zr(e.pitch)];e.soft&&(a.gain.setValueAtTime(0,c),a.gain.linearRampToValueAtTime(1,c+u)),r||(a.gain.setValueAtTime(1,l),a.gain.linearRampToValueAtTime(0,l+u)),i.connect(a).connect(this.out),i.start(c,Math.max(0,e.from-t.first)/o),i.stop(r?l:l+u);let d={...e,source:i,loudness:a};i.onended=()=>{this.drop(d),this.fill()},this.parts.push(d)}drop(e){e.source.onended=null,e.source.stop(),e.source.disconnect(),e.loudness.disconnect();let t=this.parts.indexOf(e);t>=0&&this.parts.splice(t,1)}leave(e,t){let{sampleRate:r}=this.context,s=Zr(this.speed),{gain:o}=e.loudness,i=e.soft?Math.min(1,(t-e.when)/r/Zr(e.pitch)):1;o.cancelScheduledValues(e.when/r+(i<1?0:Zr(e.pitch))+1e-6),i<1?o.linearRampToValueAtTime(i,t/r):o.setValueAtTime(1,t/r),o.linearRampToValueAtTime(0,t/r+s),e.until=t,e.source.stop(t/r+s)}finish(){this.sound.voices.delete(this)&&this.onOver(this.sound.closed)}};var Y=32e3,Ld=16,Id=.02;function Bd(n){let e=n*2654435769>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/2147483648-1)}function hs(n,e){if(n<e){let t=n/e;return t+t-t*t-1}if(n>1-e){let t=(n-1)/e;return t*t+t+t+1}return 0}var en=class{a=0;b=0;g=0;d=0;highPass;constructor(e){this.highPass=e}tune(e){this.g=Math.tan(Math.PI*Math.min(e,Y*.49)/Y),this.d=1/(1+this.g*(this.g+Math.SQRT2))}run(e){let t=(e-(this.g+Math.SQRT2)*this.a-this.b)*this.d,r=this.g*t+this.a,s=this.g*r+this.b;return this.a=this.g*t+r,this.b=this.g*r+s,this.highPass?t:s}},ms=class{line;at=0;ring;constructor(e,t,r){let s=Math.ceil(Y/e)+3;this.line=new Float32Array(s),this.ring=t;let o=0,i=0;for(let a=0;a<s;a++){let c=r();this.line[a]=(c+o)/2,o=c,i+=this.line[a]}for(let a=0;a<s;a++)this.line[a]=this.line[a]-i/s}run(e){let{line:t}=this,r=Y/e,s=r-.5,o=Math.floor(s),i=s-o,a=f=>t[(this.at-f+2*t.length)%t.length],c=a(o)*(1-i)+a(o+1)*i,l=a(o+1)*(1-i)+a(o+2)*i,u=10**(-3*r/(Y*this.ring)),d=(c+l)/2*u;return t[this.at]=d,this.at=(this.at+1)%t.length,d}};function Od(n,e,t,r,s){let o=e.at??ke.at,i=e.attack??ke.attack,a=e.fall??ke.fall,c=s&&r.held!==void 0?Math.max(0,r.held-o-i):e.hold??ke.hold,l=e.volume??ke.volume,u=e.duty??ke.duty,d=i+c+a,f=Math.round(d*Y);if(f===0)return;let p=Math.round(o*Y),g=e.wave==="noise"?1:2**((r.semitones??0)/12),h=Y/2,m=Math.min(h,Math.max(1,(e.from??ke.from)*g)),b=Math.min(h,Math.max(1,e.to===void 0?m:e.to*g)),w=(b/m)**(1/f),[y,v]=e.vibrato??[0,0],x=Bd(t),E=e.low===void 0&&e.lowTo===void 0?void 0:new en(!1),A=e.low??h,R=e.lowTo??A,P=e.high===void 0?void 0:new en(!0);P?.tune(e.high??10);let L=e.wave==="string"?new ms(Math.min(m,b)*2**(-(v??0)/12),Math.max(.01,c+a),x):void 0,U=m,I=1,O=0,Q=0,X=x();for(let W=0;W<f;W++){let _=W/Y;W%Ld===0&&(v&&(I=2**(v*Math.sin(2*Math.PI*(y??0)*_)/12)),E?.tune(A*(R/A)**(W/f)));let C=Math.min(h,U*I);U*=w;let $=C/Y,T;switch(e.wave){case"sine":T=Math.sin(2*Math.PI*O);break;case"triangle":T=1-4*Math.abs((O+.25)%1-.5);break;case"saw":T=2*O-1-hs(O,$);break;case"square":T=(O<u?1:-1)+hs(O,$)-hs((O+1-u)%1,$)-(2*u-1);break;case"string":T=L.run(C);break;case"noise":T=Q+(X-Q)*O;break}O+=$,O>=1&&(O-=Math.floor(O),Q=X,X=x()),E&&(T=E.run(T)),P&&(T=P.run(T));let G=_<i?_/i:1;if(L)G=Math.min(G,(d-_)/Id,1);else if(_>i+c){let Ye=Math.max(0,(d-_)/a);G=Ye*Ye}let pe=p+W;pe<n.length&&(n[pe]=n[pe]+T*G*l)}}function Cd(n){let e=0;for(let t of n)e=Math.max(e,Math.abs(t));return e}function ja(n){let e=Math.max(...n.map(Cd));if(!(e<=1))for(let t of n)for(let r=0;r<t.length;r++)t[r]=t[r]/e}function Ka(n,e={}){let t=n.sustain===!0,r=Math.max(...n.layers.map(o=>{let i=o.at??ke.at,a=o.attack??ke.attack,c=t&&e.held!==void 0?Math.max(0,e.held-i-a):o.hold??ke.hold;return i+a+c+(o.fall??ke.fall)})),s=new Float32Array(Math.max(1,Math.ceil(r*Y)));return n.layers.forEach((o,i)=>{Od(s,o,i+1,e,t)}),Gd(s,n),ja([s]),s}function Gd(n,{rate:e=Y,bits:t=16}){if(e<Y){let r=0,s=0;for(let o=0;o<n.length;o++)o>=s&&(r=n[o],s+=Y/e),n[o]=r}if(t<16){let r=2**(t-1);for(let s=0;s<n.length;s++)n[s]=Math.round(n[s]*r)/r}}function*Nd(n,e){let t=Math.max(1,Math.round(Ba(n)*Y)),r=us(n)*Y,s=new Float32Array(t),o=new Float32Array(t),i=e===void 0?0:t-Math.min(t-1,Math.round(e*Y)),a=new Map,c=n.tracks.map(u=>({...u,words:ls(u.notes)})),l=Math.max(...c.map(u=>u.words.length));for(let{instrument:u,words:d,volume:f=1,pan:p=0}of c){let g=n.instruments[u];if(!g||d.length===0)continue;let h=Math.cos((p+1)*Math.PI/4)*f,m=Math.sin((p+1)*Math.PI/4)*f;for(let b=0;b<l;b++){let w=Oa(d[b%d.length])??[];if(w.length===0)continue;let y=1;for(;b+y<l&&d[(b+y)%d.length]==="-";)y++;let v=Math.round((b+b%2*(n.swing??0))*r);for(let{pitch:x=0,loudness:E}of w){let A=`${u} ${x}${g.sustain?` ${y}`:""}`,R=a.get(A);R||(R=Ka(g,{semitones:x,held:y*r/Y}),a.set(A,R));let P=h*E,L=m*E,U=v;for(let I of R){if(U>=t){if(i===0)break;U-=i}s[U]=s[U]+I*P,o[U]=o[U]+I*L,U++}yield}}}return ja([s,o]),[s,o]}function*Ya(n,e){return n.tone?[Ka(n.tone)]:n.tune?yield*Nd(n.tune,e?n.loopFrom??0:void 0):[]}function Za(n){let e=Kr(n);e.read(n,!0);let{format:t,seconds:r,channels:s,rate:o,codec:i}=e;if(!(r>=.01))throw new oe("There is no sound in the file.");if(r>pt)throw new oe(`A sound may take ${pt/60} minutes at most, and this one takes ${Math.ceil(r/60)}.`);return{format:t,seconds:r,channels:t==="wav"?Math.min(2,s):s,rate:o,...i?{codec:i}:{}}}var $d=64*1024*1024,Ja=n=>n?.kind==="sound",Qa=n=>(n.seconds??0)>=Ha&&(n.seconds??0)-(n.loopFrom??0)>=Xa,tn=class{context;assets;opts;ready=new Map;longs=new Map;inOne=new Map;broken=new Set;wanted=[];maybe=[];next=[];named=new Set;working=!1;closed=!1;waiting=new Map;onReady;constructor(e,t,r){this.context=e,this.assets=t,this.opts=r}asset(e){let t=this.assets[e-1];return Ja(t)?t:void 0}get bytes(){let e=0;for(let t of this.ready.values())e+=t.length*t.numberOfChannels*4;for(let t of this.longs.values())e+=t.bytes;return e}get size(){return this.ready.size+[...this.longs.values()].filter(e=>e.ready).length}long(e){let t=this.asset(e);if(!t||!Qa(t)||this.closed||this.inOne.has(e))return;let r=this.longs.get(e);return r?this.longs.delete(e):r=new Jr(this.context,(s,o)=>this.opts.read(t.source,s,o),{onGrow:()=>this.makeRoom(),onReady:()=>this.onReady?.(),onFail:s=>{this.inOne.set(e,s.message),this.longs.delete(e),this.onReady?.()}}),this.longs.set(e,r),r}get(e){this.expect(this.asset(e));let t=this.ready.get(e);return t?(this.ready.delete(e),this.ready.set(e,t)):this.asset(e)&&!this.broken.has(e)&&!this.wanted.includes(e)&&(this.wanted.push(e),this.work()),t}expect(e){let t=e&&this.opts.lines?.after(e.id);if(!t||t.length===0)return;let r=t.map(s=>this.assets.findIndex(o=>o.id===s)+1).filter(s=>s>0&&!this.ready.has(s)&&!this.broken.has(s));r.length===0||r.every((s,o)=>s===this.next[o])||(this.next=r,this.work())}load(e){let t=this.get(e);return t||!this.asset(e)||this.broken.has(e)||this.closed?Promise.resolve(t):new Promise(r=>{this.waiting.set(e,[...this.waiting.get(e)??[],r])})}prepare(e=[],t=[]){let r=new Map(t.map((u,d)=>[u,d])),s=u=>{let d=e.indexOf(u.id);return d>=0?d-e.length:cs(u)||u.tune?1:0},o=this.assets.flatMap((u,d)=>Ja(u)?[{sound:d+1,rank:s(u),place:r.get(u.id)??t.length,long:Qa(u)}]:[]).sort((u,d)=>u.rank-d.rank||u.place-d.place||u.sound-d.sound);t.length>0&&this.forget(o.filter(u=>u.rank>=0).map(u=>u.sound)),this.named=new Set(o.filter(u=>u.rank<0).map(u=>u.sound));let{lines:i}=this.opts,a=({id:u,group:d})=>i!==void 0&&d==="voice"&&(!r.has(u)||i.has(u)&&!i.openings.has(u)),c=o.filter(u=>!this.ready.has(u.sound)&&!a(this.asset(u.sound)));this.maybe=c.filter(u=>!u.long).map(u=>u.sound),this.work();let l=c.filter(u=>u.long&&u.rank<1);for(let u of l)u.rank<0&&this.long(u.sound)?.piece(0);this.readAhead(l.map(u=>u.sound))}forget(e){for(let t of[...e].reverse()){if(this.bytes<this.memory/2)return;let r=this.longs.get(t);r?.voices.size===0&&(r.close(),this.longs.delete(t)),this.ready.delete(t)}}async readAhead(e){for(let t of e){if(this.closed||this.bytes>=this.memory/2)break;let r=this.long(t);r?.piece(0),await r?.loaded}}close(){this.closed=!0,this.wanted=[],this.maybe=[],this.next=[],this.ready.clear();for(let e of this.longs.values())e.close();this.longs.clear();for(let[e]of this.waiting)this.answer(e,void 0)}get memory(){return this.opts.memory??$d}makeRoom(e){let[t]=[...this.longs.keys()].slice(-1);for(let[r,s]of this.longs){if(this.bytes<=this.memory)return;r===t||s.voices.size>0||(s.close(),this.longs.delete(r))}for(let[r]of this.ready){if(this.bytes<=this.memory||r===e)break;this.ready.delete(r)}}answer(e,t){let r=this.waiting.get(e)??[];this.waiting.delete(e);for(let s of r)s(t)}async work(){if(!this.working){for(this.working=!0;!this.closed;){let e=this.wanted.length>0,t=!e&&this.next.length>0,r=this.wanted.shift()??this.next.shift()??this.maybe.shift();if(r===void 0)break;let s=this.asset(r);if(!(!s||this.ready.has(r)||this.broken.has(r))){if(!e&&!t&&this.bytes>=this.memory/2){this.maybe=[];continue}try{let o=await this.make(s);if(this.closed)break;this.ready.set(r,o),!e&&!t&&!this.named.has(r)&&!this.wanted.includes(r)&&this.bytes>this.memory&&this.ready.delete(r),this.makeRoom(r);let i=this.inOne.get(r);i&&this.opts.onProblem?.(`the sound "${s.id}" is played as a whole, which takes more memory: ${i}`),this.answer(r,o);let a=this.wanted.indexOf(r);a>=0&&this.wanted.splice(a,1),(e||a>=0)&&this.onReady?.()}catch(o){this.broken.add(r),this.opts.onProblem?.(`the sound "${s.id}" cannot be played: ${o instanceof Error?o.message:String(o)}`),this.answer(r,void 0)}}}this.working=!1}}async make(e){if(!e.tone&&!e.tune){let s=await this.opts.read(e.source);if(!s)throw new Error("there is no file");return Za(new Uint8Array(s)),await this.context.decodeAudioData(s)}let t=await Ir(Ya(e,cs(e)),()=>!this.closed),r=this.context.createBuffer(t.length,t[0]?.length??1,Y);return t.forEach((s,o)=>{r.copyToChannel(s,o)}),r}};var Xe=(n,e,t)=>Math.min(t,Math.max(e,n||0));function ec(n){let e=[];for(let t=2;t+7<=n.length&&e.length<32;t+=7){let[r,s,o,i,a,c,l]=n.slice(t,t+7);e.push({id:Xe(r,0,4294967295),sound:Xe(s,0,65535),time:Xe(o,0,86400),loudness:Xe(i,0,4),side:Xe(a,-1,1),pitch:Xe(c,.05,16),loops:((l||0)&1)!==0,inRoom:((l||0)&2)!==0})}return{echo:{seconds:Xe(n[0],0,10),amount:Xe(n[1],0,1)},voices:e}}var Wd=.012,ps=.02,zd=.06,Vd=.25,Hd=3,Xd=.15,qd=.005,rc=4,tc=n=>Math.min(1,Math.max(0,n));function jd(){let e=new Float32Array(4097);for(let t=0;t<4097;t++){let r=(t/4096*2-1)*rc,s=Math.abs(r);e[t]=s<=.7?r:Math.sign(r)*(.7+.3*Math.tanh((s-.7)/.3))}return e}function Kd(n,e){let t=n.sampleRate,r=Math.max(1,Math.round(e*t)),s=n.createBuffer(2,r,t),o=Math.min(r-1,Math.round(.012*t)),i=324508639;for(let a=0;a<2;a++){let c=s.getChannelData(a),l=0;for(let u=o;u<r;u++){i^=i<<13,i^=i>>>17,i^=i<<5;let d=u/r,f=.75-.65*d;l+=(i/2147483648-l)*f,c[u]=l*10**(-3*d)}}return s}var rn=class{context;live;bank;running;clock;voices=new Map;heard={echo:{seconds:0,amount:0},voices:[]};since=0;began=new Map;stood=0;stoodSince;together;out;room;level=1;wishes={};closed=!1;onScene;constructor(e,t,r={}){this.context=e,this.live=typeof AudioContext<"u"&&e instanceof AudioContext?e:void 0,this.bank=t,this.running=r.running??(()=>e.state==="running"),this.clock=r.now??(()=>performance.now()/1e3),this.together=e.createGain(),this.together.gain.value=1/rc;let s=e.createWaveShaper();s.curve=jd(),this.out=e.createGain(),this.together.connect(s).connect(this.out).connect(e.destination),t.onReady=()=>this.follow()}get volume(){return this.level}set volume(e){this.level=tc(e),this.stoodSince===void 0&&this.soft(this.out.gain,this.level)}get levels(){return this.wishes}set levels(e){this.wishes=e;for(let t of this.heard.voices){let r=this.voices.get(t.id);r&&this.adjust(r,t)}}get playing(){return[...this.voices].filter(([,e])=>!e.over).map(([e])=>e)}tap(e){this.out.connect(e)}enter(e){this.onScene?.(e)}hear(e){if(this.closed)return;this.heard=ec(e),this.since=this.time();let{voices:t}=this.heard;for(let r of t)this.began.has(r.id)||this.began.set(r.id,this.since-r.time/r.pitch);for(let r of this.began.keys())t.some(s=>s.id===r)||this.began.delete(r);this.follow()}setPaused(e){if(this.closed||e===(this.stoodSince!==void 0))return;let{live:t}=this;e?(this.stoodSince=this.clock(),this.soft(this.out.gain,0),t&&setTimeout(()=>{this.stoodSince!==void 0&&!this.closed&&t.suspend()},ps*2e3)):(this.stood+=this.clock()-(this.stoodSince??0),this.stoodSince=void 0,this.soft(this.out.gain,this.level),this.wake())}wake(){this.closed||this.stoodSince!==void 0||(this.running()||!this.live?this.follow():this.live.resume().then(()=>this.follow(),()=>{}))}close(){this.closed=!0,this.onScene=void 0,this.bank.onReady=void 0;for(let t of this.voices.values())this.end(t);this.voices.clear(),this.soft(this.out.gain,0);let{out:e}=this;setTimeout(()=>e.disconnect(),200)}time(){return(this.stoodSince??this.clock())-this.stood}loudnessOf(e){return e.loudness*tc(this.wishes[this.bank.asset(e.sound)?.group??"effects"]??1)}soft(e,t){let r=this.context.currentTime;e.cancelScheduledValues(r),e.setTargetAtTime(t,r,Wd)}follow(){if(this.closed||!this.running())return;this.setRoom(this.heard.echo);let e=new Set;for(let t of this.heard.voices){e.add(t.id);let r=this.voices.get(t.id);r?this.adjust(r,t):this.start(t)}for(let[t,r]of this.voices)e.has(t)||(this.voices.delete(t),r.over||this.leave(r))}start(e){let{bank:t,context:r}=this,s=t.asset(e.sound),o=t.long(e.sound),i=o?void 0:t.get(e.sound);if(!s||!o&&!i)return;let a=i?.duration??s.seconds??0,c=e.loops?Math.min(s.loopFrom??0,a):void 0,l=this.began.get(e.id)??this.since,u=this.time()-l,d=r.currentTime,f=e.loops||o?d+gt:d,p=e.loops?this.joined(e,l,f):u<=zd?0:e.time+(this.time()-this.since)*e.pitch;if(!e.loops&&(p>=a||u>Vd&&a<Hd)||(p<1e-4&&(p=0),o&&!o.piece(Math.round((c===void 0?p:Nt(p,c,a))*r.sampleRate))))return;let g=r.createGain(),h=r.createStereoPanner();h.pan.value=e.side,g.gain.value=p>0?0:this.loudnessOf(e),p>0&&this.soft(g.gain,this.loudnessOf(e)),g.connect(h).connect(this.together);let m;e.inRoom&&(m=r.createGain(),h.connect(m),this.room&&m.connect(this.room.echo));let b={at:f,place:p,pitch:e.pitch,loopFrom:c,onOver:y=>{w.over=!0,g.disconnect(),h.disconnect(),m?.disconnect(),!(!y||this.voices.get(e.id)!==w)&&(this.voices.delete(e.id),this.follow())}},w={loudness:g,side:h,toRoom:m,loops:e.loops,began:l,over:!1};w.voice=o?new Qr(r,o,g,b):new Yr(r,i,g,b),this.voices.set(e.id,w)}joined(e,t,r){for(let s of this.voices.values())if(s.loops&&!s.over&&s.voice.pitch===e.pitch&&Math.abs(s.began-t)<qd)return s.voice.place(r);return 0}adjust(e,t){e.over||(this.soft(e.loudness.gain,this.loudnessOf(t)),this.soft(e.side.pan,t.side),e.voice.pitch!==t.pitch&&(e.voice.pitch=t.pitch))}leave(e){e.voice.left()>Xd&&this.end(e)}end(e){if(e.over)return;let t=this.context.currentTime;e.loudness.gain.cancelScheduledValues(t),e.loudness.gain.setTargetAtTime(0,t,ps/4),e.voice.stop(t+ps*1.5)}setRoom({seconds:e,amount:t}){let{context:r,room:s}=this,o=Math.round(e*10)/10;if(s&&(t<=0||o!==s.seconds)){let c=r.currentTime;s.loudness.gain.cancelScheduledValues(c),s.loudness.gain.setTargetAtTime(0,c,.1);for(let l of this.voices.values())l.over||l.toRoom?.disconnect();setTimeout(()=>{s.echo.disconnect(),s.loudness.disconnect()},1e3),this.room=void 0}if(t<=0||o<=0)return;if(this.room){this.soft(this.room.loudness.gain,t);return}let i=r.createConvolver();i.buffer=Kd(r,o);let a=r.createGain();a.gain.value=t,i.connect(a).connect(this.together);for(let c of this.voices.values())c.over||c.toRoom?.connect(i);this.room={echo:i,loudness:a,seconds:o}}};var Yd=["equals","notEquals","gt","gte","lt","lte"];var Ep=Yd.map(n=>`"${n}"`).join(", ");function*Wt(n,e=""){for(let[t,r]of n.entries()){let s=`${e}/${t}`;if(yield{step:r,pointer:s},r.type==="choose")for(let[o,i]of r.choices.entries())yield*Wt(i.steps??[],`${s}/choices/${o}/steps`);r.type==="if"&&(yield*Wt(r.then,`${s}/then`),yield*Wt(r.else??[],`${s}/else`))}}var nc=3,nn=class{openings;next=new Map;constructor(e){let t=new Set,r=new Map;for(let s of e?.dialogues??[]){for(let i of s.passages){let a={voices:[],goes:[]},c=l=>{l!==void 0&&a.goes.push(l.includes("/")?l:`${s.id}/${l}`)};for(let{step:l}of Wt(i.steps))if(l.type==="say"&&l.voice!==void 0&&a.voices.push(l.voice),l.type==="go"&&c(l.to),l.type==="choose")for(let u of l.choices)c(u.go);r.set(`${s.id}/${i.id}`,a)}let o=r.get(`${s.id}/${s.passages[0]?.id}`)?.voices[0];o!==void 0&&t.add(o)}for(let{voices:s,goes:o}of r.values()){let i=o.flatMap(a=>r.get(a)?.voices[0]??[]);s.forEach((a,c)=>{let l=s.slice(c+1,c+1+nc),u=l.length<nc?i:[];this.next.set(a,[...new Set([...this.next.get(a)??[],...l,...u])])})}this.openings=t}after(e){return this.next.get(e)??[]}has(e){return this.next.has(e)}};var sc=n=>n.assets?.some(e=>e.kind==="sound")??!1;function sn(n){return new Set((n.assets??[]).flatMap(e=>e.kind==="sound"?[e.group??"effects"]:[]))}var zt=class{context;player;bank;project;map;scene;onProblem;loudness=1;wishes={};constructor(e){this.onProblem=e}get volume(){return this.loudness}set volume(e){this.loudness=e,this.player&&(this.player.volume=e)}get levels(){return this.wishes}set levels(e){this.wishes=e,this.player&&(this.player.levels=e)}open(e,t,r,s=e.entryScene){this.project!==e&&this.close(),this.player?.close(),this.player=void 0,this.project=e,this.map=r;let o=sc(e)?this.start():void 0;if(o)return this.bank||(this.bank=new tn(o,e.assets??[],{read:t,onProblem:this.onProblem,lines:new nn(e.story)})),this.enter(s),this.player=new rn(o,this.bank),this.player.onScene=i=>this.enter(i),this.player.volume=this.loudness,this.player.levels=this.wishes,this.player}enter(e){if(!this.bank||e===this.scene)return;this.scene=e;let t=this.project?.scenes?.find(s=>s.id===e),r=[t?.sound?.music,t?.sound?.ambience].filter(s=>s!==void 0);this.bank.prepare(r,this.map?[...this.map.needs(e),...this.map.after(e)]:[])}wake(){this.player?.wake()}close(){this.player?.close(),this.bank?.close(),this.player=void 0,this.bank=void 0,this.scene=void 0,this.project=void 0}start(){if(this.context)return this.context;try{this.context=new AudioContext({sampleRate:Y,latencyHint:"interactive"})}catch(t){this.onProblem(`this browser plays no sound: ${t instanceof Error?t.message:String(t)}`);return}let e=()=>this.wake();for(let t of["pointerdown","pointerup","keydown","touchend"])window.addEventListener(t,e,{capture:!0,passive:!0});return this.context.addEventListener("statechange",e),this.context}};function gs(n){let e=JSON.parse(n);if(typeof e!="object"||e===null||typeof e.id!="string"||typeof e.settings!="object"||e.settings===null)throw new Error("not a retro32 project file");return e}var Zd=64*1024*1024,Jd=192*1024*1024,oc=5e3,ic=4,ac=n=>n instanceof Error?n.message:String(n),Vt=class{assets;handles;places;map;opts;fit;renderer;here=new Set;files=new Map;order=[];needed=0;asked=new Set;failed=new Map;sizes=new Map;full=!1;working=!1;later;waiting=[];scene;constructor(e,t,r,s){this.assets=e.assets??[],this.handles=ca(this.assets),this.places=new Map(this.assets.map((o,i)=>[o.id,i])),this.fit=e.settings.render2d?.scaling==="fit",this.map=t,this.opts=s,this.scene=r,this.plan()}static filesOf(e,t,r){let s=t.needs(r);return[...new Set((e.assets??[]).flatMap(o=>s.has(o.id)&&o.kind!=="sound"&&cc(o)?[o.source]:[]))]}get bytes(){return[...this.here].reduce((e,t)=>e+this.size(t),0)}get held(){return[...this.here].map(e=>this.assets[e].id)}async into(e){this.renderer=e,this.here.clear(),this.failed.clear(),this.full=!1,e.fit=this.fit,await this.wait(this.order.slice(0,this.needed))}enter(e){e!==this.scene&&(this.scene=e,this.plan(),this.failed.clear(),this.full=!1,this.makeRoom(0,this.needed),this.work())}close(){clearTimeout(this.later),this.renderer=void 0,this.here.clear(),this.files.clear();for(let{fail:e}of this.waiting.splice(0))e(new Error("the game was closed"))}async fetch(e){let t=this.handles.findIndex(s=>s.includes(e.id));if(!this.assets[t])throw new Error(`the picture has ${e.kind} ${e.id}, which is no asset of the project`);this.asked.add(t),this.failed.delete(t),await this.wait([t])}plan(){let e=r=>[...r].flatMap(s=>{let o=this.places.get(s),i=o===void 0?void 0:this.assets[o]?.kind;return o===void 0||i==="script"||i==="sound"?[]:[o]}),t=e(this.map.needs(this.scene));this.needed=t.length,this.order=[...t,...e(this.map.after(this.scene))],this.asked.clear()}wait(e){return new Promise((t,r)=>{this.waiting.push({places:e,ok:t,fail:r}),this.answer(),this.work()})}answer(e=this.full){this.waiting=this.waiting.filter(({places:t,ok:r,fail:s})=>{let o=t.map(i=>this.failed.get(i)).find(i=>i!==void 0);if(o)s(o);else if(t.every(i=>this.here.has(i)||e&&!this.isUrgent(i)))r();else return!0;return!1})}next(e,t=this.full){let r=[],s=c=>{!this.here.has(c)&&!this.failed.has(c)&&!r.includes(c)&&r.push(c)};for(let c of[...this.asked,...this.order.slice(0,this.needed)])s(c);let o=t?0:this.most,i=[...this.sizes.values()],a=i.reduce((c,l)=>c+l,0)/Math.max(1,i.length);for(let c=this.needed;c<this.order.length&&r.length<e&&o>0;c++){let l=this.order[c];o-=this.sizes.get(l)??a,o>=0&&s(l)}return r.slice(0,e)}get most(){return this.opts.ahead??Zd}isUrgent(e){return this.asked.has(e)||this.order.indexOf(e)<this.needed}async work(){if(!this.working){for(this.working=!0;;){let e=this.next(ic),[t]=e,{renderer:r}=this;if(t===void 0||!r)break;for(let s of e)this.file(this.assets[s])?.catch(()=>{});try{await this.make(r,t)}catch(s){if(r!==this.renderer)continue;let o=s instanceof Error?s:new Error(String(s));this.failed.set(t,o),this.isUrgent(t)||this.opts.onProblem?.(ac(s))}this.answer()}this.working=!1,this.renderer&&this.answer(!0),this.forgetFiles()}}file(e){if(!cc(e))return;let t=this.files.get(e.source);return t||(t=this.opts.read(e.source),this.files.set(e.source,t),t.catch(()=>this.files.delete(e.source))),t}async make(e,t){let r=this.assets[t],s=await this.file(r),o=()=>e===this.renderer&&!this.here.has(t);if(!o())return;let i=s&&this.opts.unpack?.(r.source,s),a=s?Qd(r,s,i):0;this.sizes.set(t,a);let c=this.order.indexOf(t);if(c<this.needed&&!this.asked.has(t)&&this.sum(0,this.needed)+a>Jd&&(this.needed=c),!this.makeRoom(a,c)&&!this.isUrgent(t)){this.full=this.later!==void 0;return}let l=s&&await this.unpack(r,s,o,i);if(!o())return;let u=ua(e,r,this.handles[t],l??{});this.sizes.set(t,u+(s?.length??0)),this.here.add(t)}async unpack(e,t,r,s){try{return s?{picture:await s.picture()}:e.source.endsWith(".glb")?{model:Ci(t)}:{picture:await Ir(ea(t),r)}}catch(o){throw new Error(`${e.source}: ${ac(o)}`)}}sum(e,t){return this.order.slice(e,t).reduce((r,s)=>r+this.size(s),0)}size(e){return this.here.has(e)?this.sizes.get(e)??0:0}makeRoom(e,t){let{most:r}=this,s=this.sum(this.needed)+(t<this.needed?0:e);for(let o=this.order.length-1;s>r&&o>=Math.max(t+1,this.needed);o--){let i=this.order[o];if(this.here.has(i)){if(this.idle(i)<oc){this.lookAgain();continue}s-=this.size(i),this.letGo(i)}}return s<=r}lookAgain(){this.later??=setTimeout(()=>{this.later=void 0,this.full=!1,this.makeRoom(0,this.needed),this.work()},oc+100)}idle(e){let{kind:t}=this.assets[e];return Math.min(...this.handles[e].map(r=>this.renderer?.idle(t,r)??0))}letGo(e){let{kind:t}=this.assets[e];for(let r of this.handles[e])this.renderer?.letGo(t,r);this.here.delete(e),this.forgetFiles()}forgetFiles(){if(this.working)return;let e=new Set([...this.here,...this.next(ic,!1)].map(t=>this.assets[t].source));for(let t of this.files.keys())e.has(t)||this.files.delete(t)}},cc=n=>n.source.startsWith("assets/");function Qd(n,e,t){if(n.source.endsWith(".glb"))return e.length*2;let{width:r,height:s}=t??Qi(e),o=r*s*4;return e.length+(n.kind==="atlas"?o*(1+Object.keys(n.palettes??{}).length):Math.ceil(o*4/3))}var bs=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),Ht=n=>Array.isArray(n)?n.filter(bs):[],Xt=class{scenes;project;scripts;names=new Map;found=new Map;words=new Map;art;constructor(e,t=new Map){this.project=e,this.scripts=t;let r=(a,c)=>{typeof a=="string"&&this.names.set(a,[...this.names.get(a)??[],c])},s=Ht(this.project.assets);for(let a of s){let c=String(a.id);r(c,{kind:a.kind==="script"?"script":"asset",id:c,data:a})}let o=bs(this.project.story)?this.project.story:{};for(let a of[this.project.prefabs,o.characters,o.dialogues,this.project.cinematics])for(let c of Ht(a))r(c.id,{kind:"part",data:c});let i=Ht(this.project.scenes).map(a=>String(a.id));for(let a of i)r(a,{kind:"scene",id:a});this.scenes=i,this.art=s.filter(a=>a.kind!=="script"&&a.group!=="voice").map(a=>String(a.id))}needs(e){return this.read(e).assets}next(e){return[...this.read(e).scenes]}after(e){let t=this.needs(e),r=new Set([e]),s=[e];for(let i=0;i<s.length;i++)for(let a of this.next(s[i]))r.has(a)||(r.add(a),s.push(a));let o=new Set;for(let i of[...s.slice(1),...this.scenes.filter(a=>!r.has(a))])for(let a of this.needs(i))t.has(a)||o.add(a);for(let i of this.art)t.has(i)||o.add(i);return[...o]}read(e){let t=this.found.get(e);if(t)return t;t={assets:new Set,scenes:new Set},this.found.set(e,t);let r=new Set,s=i=>{if(typeof i=="string")o(i);else if(Array.isArray(i)){if(typeof i[0]=="number"&&typeof i[i.length-1]=="number")return;for(let a of i)s(a)}else if(bs(i))for(let a of Object.values(i))s(a)},o=i=>{for(let a of this.names.get(i)??[])if(!r.has(a)){if(r.add(a),a.kind==="scene"){a.id!==e&&t.scenes.add(a.id);continue}if(a.kind==="script")for(let c of this.wordsOf(a.id))o(c);a.kind==="asset"&&t.assets.add(a.id),s(a.data)}};s(Ht(this.project.scenes).find(i=>i.id===e));for(let i of Ht(this.project.cinematics))i.scene===e&&s(i);return t}wordsOf(e){let t=this.words.get(e);return t||(t=[...new Set((this.scripts.get(e)??"").split(/["'`]/))].filter(r=>this.names.has(r)),this.words.set(e,t)),t}};var ws="The browser took the graphics away and does not give them back. The game waits where it is. Close other tabs or programs that draw a lot, then try again.";var ef=[0,250,500,1e3,2e3,4e3],uc=1e4,ys={within:6e4,webgpu:2,any:5},lc=n=>n instanceof Error?n.message:String(n);function tf(){return new Promise(n=>{let e=()=>{document.visibilityState!=="hidden"&&(document.removeEventListener("visibilitychange",e),n())};document.addEventListener("visibilitychange",e),e()})}function fc(n){let e=window.devicePixelRatio||1,{width:t,height:r}=n.getBoundingClientRect(),s=[t,r].map(o=>Math.max(1,Math.round(o*e)));n.width!==s[0]&&(n.width=s[0]),n.height!==s[1]&&(n.height=s[1])}var qt=class n{canvas;renderer;state="shown";why="";opts;backend;art;closed=!1;losses=[];wanted;drawing=new Set;waiting=[];constructor(e,t,r){this.canvas=e,this.renderer=t,this.opts=r,this.backend=r.backend??"auto"}static async create(e,t){let r,s=await dc(e,t.backend??"auto",t,(o,i)=>{r&&r.renderer===o&&r.lose(i)});return r=new n(e,s,t),s.lost&&r.lose(s.lost),r}set quality(e){this.wanted=e,this.renderer.quality={...e}}async show(e){if(e!==this.art&&this.art?.close?.(),this.art=e,this.state==="shown"){let{renderer:t}=this;try{t.resetSession(),await e.into(t);return}catch(r){if(this.state==="shown"&&!await t.isLost())throw r;t===this.renderer&&this.lose(lc(r))}}this.state==="gone"&&this.retry(),await this.back()}enter(e){this.art?.enter?.(e)}async render(e,t){let r=!1,s;try{for(;;){let{art:o}=this,i=await this.draw(e,t);if(i.ok||!i.missing||!o?.fetch)return i;s??=setTimeout(()=>{r=!0,this.opts.onWait?.(!0)},150);try{await o.fetch(i.missing)}catch(a){if(this.closed||o!==this.art)return i;let c=a instanceof Error?a:new Error(String(a));if(!this.opts.onMissing)return{ok:!1,error:c.message};await this.opts.onMissing(c)}}}finally{clearTimeout(s),r&&this.opts.onWait?.(!1)}}async draw(e,t){if(this.state!=="shown")return{ok:!1,error:this.why,lost:!0};let{renderer:r}=this,s;try{let o=await new Promise((i,a)=>{s=i,this.drawing.add(i),r.render(e,t).then(i,a)});return!o.ok&&o.lost&&r===this.renderer&&this.lose(o.error),o}finally{s&&this.drawing.delete(s)}}async capture(e){for(;;){let t=await this.render(e,{capture:!0});if(t.ok&&t.pixels)return{pixels:t.pixels,stats:t.stats};if(t.ok||!t.lost)throw new Error(t.ok?"the renderer returned no pixels":t.error);await this.back()}}back(){return this.state==="shown"?Promise.resolve():this.state==="gone"?Promise.reject(new Error(this.why)):new Promise((e,t)=>this.waiting.push({ok:e,fail:t}))}retry(){this.state!=="gone"||this.closed||(this.losses=[],this.again())}fit(){fc(this.canvas)}get picture(){return this.renderer.picture}destroy(){this.closed=!0,this.state="gone",this.why="the screen was closed";for(let{fail:e}of this.waiting.splice(0))e(new Error(this.why));this.renderer.destroy()}set(e,t){if(this.state=e,this.why=t,e!=="shown")for(let r of this.drawing)r({ok:!1,error:t,lost:!0});if(e==="shown")for(let{ok:r}of this.waiting.splice(0))r();if(e==="gone")for(let{fail:r}of this.waiting.splice(0))r(new Error(t));this.opts.onState?.(e,t)}lose(e){if(this.state!=="shown"||this.closed)return;let t=performance.now();this.losses=[...this.losses.filter(r=>t-r<ys.within),t],this.renderer.diagnostics.backend==="webgpu"&&this.backend==="auto"&&this.losses.length>=ys.webgpu&&(this.backend="webgl2",this.opts.onWarning?.(`WebGPU was lost ${this.losses.length} times within a minute; WebGL2 takes its place`)),this.losses.length>ys.any?this.set("gone",e):this.again(e)}async again(e=this.why){let t=e;this.set("away",t);for(let r of ef){if(await new Promise(s=>setTimeout(s,r)),await tf(),this.closed)return;try{await this.renew(),this.closed||this.set("shown","");return}catch(s){t=lc(s),this.opts.onWarning?.(`the graphics did not come back: ${t}`)}}this.closed||this.set("gone",t)}async renew(){let e=this.canvas,t=document.activeElement===e,r=e.cloneNode(!1);e.replaceWith(r),this.renderer.destroy(),this.canvas=r,t&&r.focus({preventScroll:!0}),this.opts.onCanvas?.(r);let s=await dc(r,this.backend,this.opts,(o,i)=>{this.renderer===o&&this.lose(i)});if(this.closed){s.destroy();return}this.renderer=s,this.wanted&&(s.quality={...this.wanted});for(let o;o!==this.art;)o=this.art,s.resetSession(),await o?.into(s);if(s.lost)throw new Error(s.lost)}};function dc(n,e,t,r){let s;return new Promise((o,i)=>{let a=!1,c=setTimeout(()=>{a=!0,i(new Error(`the browser did not make the graphics in ${uc/1e3} seconds`))},uc),l=u=>{s&&r(s,u)};t.make(n,{backend:e,card:t.card,...t.onWarning?{onWarning:t.onWarning}:{},onLost:l}).then(u=>{clearTimeout(c),s=u,a?u.destroy():o(u)},u=>{clearTimeout(c),i(u)})})}var hc=n=>typeof n=="object"&&n!==null?n:{};function jt(n){let e;try{e=JSON.parse(n)}catch{return}let{scene:t,point:r,steps:s}=hc(hc(e).saved);if(!(typeof t!="string"||t===""))return{scene:t,point:typeof r=="string"?r:"",steps:typeof s=="number"?s:0}}var V={callsPerStep:2e4,stepBudgetMs:250,slowCallbackMs:40,watchdogMs:1500,initWatchdogMs:1e4,logLinesPerSecond:200,logLineChars:500,logLinesPerFrame:100,messagesPerSecond:600,packetBytes:8*1024*1024,textChars:64*1024,statusChars:4096,scriptBytes:256*1024,totalScriptBytes:1024*1024,stepsPerFrame:16,scripts:256,editProjectChars:16777216,recordChars:262144,editMapChars:2*1024*1024,editMapsTotalChars:8*1024*1024,editPictures:600,editPictureBytes:17*1024*1024,editSounds:600,editSoundBytes:8388608,editAssetsTotalBytes:256*1024*1024},vs={slowest:.02,fastest:4,longest:10};var xs=["Transform2D","Transform3D","SpriteRenderer","SpriteAnimator","Camera2D","Collider2D","CharacterController2D","MeshRenderer","Camera3D","Light","Collider3D","CharacterController3D","AnimationPlayer","Script","Tilemap2D","Parallax2D","Text2D","DialoguePlayer","Bone","SoundSource"];var Ss=class extends Error{name="ProtocolError"};function me(n,e){throw new Ss(`${n||"message"}: ${e}`)}var yc=n=>{if(typeof n!="object"||n===null||Array.isArray(n))return!1;let e=Object.getPrototypeOf(n);return e===Object.prototype||e===null},se=(n=V.textChars)=>(e,t)=>typeof e!="string"?me(t,`must be a string, found ${typeof e}`):e.length>n?me(t,`must be at most ${n} characters`):e;var B=(n,e)=>(t,r)=>typeof t!="number"||!Number.isInteger(t)?me(r,"must be an integer"):t<n||t>e?me(r,`must be between ${n} and ${e}`):t,Kt=(n,e)=>(t,r)=>typeof t!="number"||!Number.isFinite(t)?me(r,"must be a finite number"):t<n||t>e?me(r,`must be between ${n} and ${e}`):t,qe=(n,e)=>typeof n=="boolean"?n:me(e,"must be true or false"),ne=(...n)=>(e,t)=>typeof e=="string"&&n.includes(e)?e:me(t,`must be one of ${n.join(", ")}`),Le=(n,e)=>(t,r)=>{if(!Array.isArray(t))return me(r,"must be an array");if(t.length>e)return me(r,`must have at most ${e} items`);let s=[];for(let o=0;o<t.length;o++)s.push(n(t[o],`${r}/${o}`));return s},wc=n=>(e,t)=>e instanceof ArrayBuffer?e.byteLength>n?me(t,`must be at most ${n} bytes`):e:me(t,"must be an ArrayBuffer"),D=n=>(e,t)=>e===void 0?void 0:n(e,t),mc=n=>(e,t)=>e===null?null:n(e,t);function j(n){let e=Object.keys(n);return Object.assign((r,s)=>{if(!yc(r))return me(s,"must be an object");for(let i of Object.keys(r))if(!e.includes(i))return me(`${s}/${i}`,"is not an allowed property");let o={};for(let i of e){let a=n[i],c=Object.hasOwn(r,i)?r[i]:void 0,l=a(c,`${s}/${i}`);l!==void 0&&(o[i]=l)}return o},{fields:e})}function vc(n){return Object.assign((t,r)=>{if(!yc(t))return me(r,"must be an object");let s=Object.hasOwn(t,"type")?t.type:void 0;return typeof s!="string"||!Object.hasOwn(n,s)?me(`${r}/type`,`must be one of ${Object.keys(n).join(", ")}`):n[s](t,r)},{variants:n})}var Es=se(128),rf=j({kind:ne("script","api","limit","load","timeout","worker"),message:se(2e3),script:D(Es),file:D(se(256)),line:D(B(0,1e7)),column:D(B(0,1e7)),callback:D(Es),entity:D(B(0,4294967295)),stack:D(se(4e3))}),pc=j({level:ne("info","warn","error"),text:se(V.logLineChars+8),tick:D(B(0,4294967295))}),gc=j({id:se(64),url:D(se(300)),code:D(se(V.scriptBytes)),map:D(se(2*1024*1024))}),xc=se(V.recordChars),nf=j({saved:mc(j({scene:se(128),point:se(128),steps:B(0,Number.MAX_SAFE_INTEGER)})),problem:mc(j({id:ne("damaged","newer","foreign","gone"),message:se(500)})),notes:Le(se(300),20)}),sf=ne("new","saved","wait"),bc=ne(...xs),As=j({entities:D(qe),ids:D(Le(B(1,4294967295),64)),name:D(se(128)),tag:D(se(128)),has:D(bc),fields:D(Le(bc,xs.length)),after:D(B(0,4294967295)),limit:D(B(1,500)),vars:D(qe),status:D(qe),sounds:D(qe),events:D(j({since:B(0,4294967295),limit:D(B(1,200))}))}),of=8,ag=vc({init:j({type:ne("init"),wasm:wc(16*1024*1024),project:se(V.editProjectChars),scripts:Le(gc,V.scripts),limits:D(j({watchdogMs:D(B(1,6e5)),stepBudgetMs:D(B(1,6e5)),callsPerStep:D(B(1,1e7))})),record:D(xc),begin:D(sf),goesOver:D(qe)}),begin:j({type:ne("begin"),seq:B(1,2147483647),goOn:qe}),frame:j({type:ne("frame"),seq:B(1,2147483647),inputs:Le(B(-2147483648,4294967295),V.stepsPerFrame*of),alpha:D(Kt(0,1))}),query:j({type:ne("query"),seq:B(1,2147483647),what:ne("hash","worldHash","status")}),inspect:j({type:ne("inspect"),seq:B(1,2147483647),query:As}),reload:j({type:ne("reload"),seq:B(1,2147483647),scripts:Le(gc,V.scripts)}),shutdown:j({type:ne("shutdown")})}),Sc=vc({ready:j({type:ne("ready"),stepHz:B(1,1e3),maxSteps:B(1,100),abi:B(0,1e3),packetVersion:se(16),scripts:B(0,V.scripts),warnings:Le(se(500),50),record:D(nf)}),begun:j({type:ne("begun"),seq:B(1,2147483647),goesOn:qe}),frame:j({type:ne("frame"),seq:B(1,2147483647),tick:B(0,4294967295),stepMs:Kt(0,1e9),packetMs:Kt(0,1e9),packet:D(wc(V.packetBytes)),scene:D(Es),heard:D(Le(Kt(-1e9,1e9),226)),record:D(xc),finished:D(qe),pace:D(Kt(vs.slowest,vs.fastest)),logs:Le(pc,V.logLinesPerFrame),droppedLogs:B(0,2147483647)}),answer:j({type:ne("answer"),seq:B(1,2147483647),value:se()}),reloaded:j({type:ne("reloaded"),seq:B(1,2147483647),scripts:B(0,V.scripts)}),error:j({type:ne("error"),seq:B(0,2147483647),diagnostic:rf}),log:j({type:ne("log"),logs:Le(pc,V.logLinesPerFrame),droppedLogs:B(0,2147483647)})});function ks(n,e){try{return{ok:!0,value:n(e,"")}}catch(t){return{ok:!1,error:t instanceof Error?t.message:String(t)}}}var Yt=class{stamps=[];perSecond;now;constructor(e,t){this.perSecond=e,this.now=t}allow(){let e=this.now();for(;this.stamps.length>0&&this.stamps[0]<e-1e3;)this.stamps.shift();return this.stamps.length>=this.perSecond?!1:(this.stamps.push(e),!0)}};var ae=class extends Error{name="WorkerFailure";diagnostic;constructor(e){super(e.message),this.diagnostic=e}},af=3,Ec=4,on=class n{stepHz=60;maxStepsPerFrame=5;tick=0;info;terminated;failure;worker;opts;pending=new Map;seq=0;limiter;stray=0;logLimiter;now;constructor(e){this.opts=e,this.now=e.now??(()=>performance.now()),this.limiter=new Yt(V.messagesPerSecond,this.now),this.logLimiter=new Yt(V.logLinesPerSecond,this.now),this.worker=e.spawn(),this.worker.onmessage=t=>this.receive(t.data),this.worker.onerror=t=>{t.preventDefault(),this.terminate({kind:"worker",message:`the script Worker failed${t.message?`: ${t.message}`:""}`})},this.worker.onmessageerror=()=>this.terminate({kind:"worker",message:"the script Worker sent a message that could not be read"})}static async create(e){let t=new n(e);try{let s=await t.request(0,"init",e.initWatchdogMs??V.initWatchdogMs,()=>{let{wasm:a,project:c,scripts:l,limits:u,record:d,begin:f,goesOver:p}=e,g={type:"init",wasm:a,project:c,scripts:l,limits:u,record:d,begin:f,goesOver:p};t.worker.postMessage(g,[e.wasm])});if(s.type!=="ready")throw new ae({kind:"worker",message:`the Worker answered init with "${s.type}"`});let{type:o,...i}=s;return t.info=i,t.stepHz=s.stepHz,t.maxStepsPerFrame=s.maxSteps,t}catch(r){throw t.dispose(),r}}request(e,t,r,s){return this.terminated?Promise.reject(new ae(this.terminated)):new Promise((o,i)=>{let a=Ec,c=()=>setTimeout(()=>{let u=this.pending.get(e);if(u&&--a>0){u.timer=c();return}this.terminate({kind:"timeout",message:`the scripts did not answer within ${r} ms (an endless loop?); the Worker was ended`})},r/Ec),l=c();this.pending.set(e,{type:t,resolve:o,reject:i,timer:l});try{s()}catch(u){clearTimeout(l),this.pending.delete(e),i(new ae({kind:"worker",message:`could not send to the Worker: ${u instanceof Error?u.message:String(u)}`}))}})}next(){return this.seq=this.seq>=2147483646?1:this.seq+1,this.seq}async advance(e,t){if(this.failure)throw new ae(this.failure);if(e.length>V.stepsPerFrame)throw new ae({kind:"limit",message:`a frame asked for ${e.length} steps; the limit is ${V.stepsPerFrame}`});let r=this.next(),s=[];for(let g of e)s.push(..._a(g));let o=await this.request(r,"frame",this.opts.watchdogMs??V.watchdogMs,()=>{let g={type:"frame",seq:r,inputs:s,alpha:t};this.worker.postMessage(g)});if(o.type!=="frame")throw new ae({kind:"worker",message:`the Worker answered a frame with "${o.type}"`});this.tick=o.tick,(o.logs.length>0||o.droppedLogs>0)&&this.opts.onLog?.(o.logs,o.droppedLogs);let{tick:i,scene:a,heard:c,record:l,finished:u,pace:d,stepMs:f,packetMs:p}=o;return{tick:i,packet:o.packet?new Uint8Array(o.packet):void 0,scene:a,heard:c,record:l,finished:u,pace:d,stepMs:f,packetMs:p}}async begin(e){let t=this.next(),r=await this.request(t,"begin",this.opts.initWatchdogMs??V.initWatchdogMs,()=>{let s={type:"begin",seq:t,goOn:e};this.worker.postMessage(s)});if(r.type!=="begun")throw new ae({kind:"worker",message:`the Worker answered begin with "${r.type}"`});return r.goesOn}async query(e){let t=this.next(),r=await this.request(t,"query",this.opts.watchdogMs??V.watchdogMs,()=>{let s={type:"query",seq:t,what:e};this.worker.postMessage(s)});if(r.type!=="answer")throw new ae({kind:"worker",message:`the Worker answered a query with "${r.type}"`});return r.value}async inspect(e){let t=ks(As,e);if(!t.ok)throw new ae({kind:"api",message:`inspect: ${t.error}`});let r=this.next(),s=await this.request(r,"inspect",this.opts.watchdogMs??V.watchdogMs,()=>{let o={type:"inspect",seq:r,query:e};this.worker.postMessage(o)});if(s.type!=="answer")throw new ae({kind:"worker",message:`the Worker answered an inspect request with "${s.type}"`});return s.value}async reload(e){let t=this.next(),r=await this.request(t,"reload",this.opts.initWatchdogMs??V.initWatchdogMs,()=>{let s={type:"reload",seq:t,scripts:e};this.worker.postMessage(s)});if(r.type!=="reloaded")throw new ae({kind:"worker",message:`the Worker answered a reload with "${r.type}"`});return this.failure=void 0,r.scripts}dispose(){this.terminated||this.terminate({kind:"worker",message:"the game was closed"},!1)}receive(e){if(this.terminated)return;let t=ks(Sc,e);if(!t.ok){this.terminate({kind:"worker",message:`the script Worker sent an invalid message and was ended (${t.error})`});return}let r=t.value;switch(r.type){case"log":if(this.flooding())return;this.acceptLogs(r.logs,r.droppedLogs);return;case"error":{let s=this.pending.get(r.seq)?.type;r.diagnostic.kind==="load"&&s==="reload"||r.diagnostic.kind==="api"&&s==="inspect"||(this.failure=r.diagnostic);let i=r.seq===0&&!this.pending.has(0)?[...this.pending.keys()]:[r.seq],a=!1;for(let c of i)a=this.settle(c,r)||a;if(!a){if(this.flooding())return;this.opts.onFailure?.(r.diagnostic,!1)}return}case"ready":!this.settle(0,r)&&!this.flooding()&&this.strayMessage("ready");return;case"frame":case"answer":case"reloaded":case"begun":!this.settle(r.seq,r)&&!this.flooding()&&this.strayMessage(r.type);return}}flooding(){return this.limiter.allow()?!1:(this.terminate({kind:"limit",message:`the script Worker sent more than ${V.messagesPerSecond} messages in a second that nobody asked for; it was ended`}),!0)}settle(e,t){let r=this.pending.get(e);if(!r)return!1;let s={frame:"frame",query:"answer",inspect:"answer",reload:"reloaded",init:"ready",begin:"begun"}[r.type];return t.type!=="error"&&t.type!==s?(this.terminate({kind:"worker",message:`the script Worker answered ${r.type==="inspect"||r.type==="init"?"an":"a"} ${r.type} request with "${t.type}" and was ended`}),!0):(this.pending.delete(e),clearTimeout(r.timer),t.type==="error"?r.reject(new ae(t.diagnostic)):r.resolve(t),!0)}strayMessage(e){++this.stray>af&&this.terminate({kind:"worker",message:`the script Worker sent unrequested "${e}" messages and was ended`})}acceptLogs(e,t){let r=[],s=t;for(let o of e)this.logLimiter.allow()?r.push(o):s++;this.opts.onLog?.(r,s)}terminate(e,t=!0){if(this.terminated)return;this.terminated=e,this.worker.onmessage=null,this.worker.onerror=null,this.worker.onmessageerror=null,this.worker.terminate();let r=new ae(e);for(let[s,o]of this.pending)clearTimeout(o.timer),o.reject(r),this.pending.delete(s);t&&this.opts.onFailure?.(e,!0)}};var Pe=n=>{let e=document.getElementById(n);if(!e)throw new Error(`the page has no element "${n}"`);return e};function M(n,e,...t){let r=document.createElement(n);return e!==""&&(r.className=e),r.append(...t.filter(s=>s!==void 0&&s!==!1)),r}function Z(n,e,t){let r=M("button",e,n);return r.type="button",r.addEventListener("click",t),r}var Ac="http://www.w3.org/2000/svg",cf={menu:"M9 5v14M15 5v14",keys:"M3 7h18v10H3zM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8",picture:"M3.500 5h17v14h-17zM3.500 16l5-5 4 4 3-2.500 5 4M15.500 8.500h.01",sound:"M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",language:"M3.5 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c-5 4.500-5 12.500 0 17M12 3.500c5 4.500 5 12.500 0 17",full:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"};function Zt(n){let e=document.createElementNS(Ac,"svg");e.setAttribute("viewBox","0 0 24 24"),e.setAttribute("aria-hidden","true");let t=document.createElementNS(Ac,"path");return t.setAttribute("d",cf[n]),e.append(t),e}var ce=class extends Error{name="FileTrouble";trouble;path;constructor(e,t,r){super(r),this.trouble=e,this.path=t}},uf=[1e3,3e3,9e3],kc=n=>n instanceof Error?n.message:String(n),Jt=class{base;build;wait;constructor(e,t,r=s=>new Promise(o=>{setTimeout(o,s)})){this.base=e,this.build=t,this.wait=r}async read(e,t){for(let r=0;;r++){let s=0,o=[];try{await this.pour(e,c=>{o.push(c),s+=c.length,t?.(c.length)});let i=new Uint8Array(s),a=0;for(let c of o)i.set(c,a),a+=c.length;return i}catch(i){t?.(-s);let a=uf[r];if(!(i instanceof ce)||i.trouble!=="connection"||a===void 0)throw i;await this.wait(a)}}}async pour(e,t,r){let s=await this.ask(e,r),o=s.body?.getReader();if(!o)return t(new Uint8Array(await s.arrayBuffer()));try{for(;;){let{done:i,value:a}=await o.read();if(i)return;t(a)}}catch(i){throw r?.aborted?i:new ce("connection",e,kc(i))}}async ask(e,t){let r;try{r=await fetch(new URL(`${e}?v=${this.build}`,this.base),t?{signal:t}:{})}catch(s){throw t?.aborted?s:new ce("connection",e,kc(s))}if(r.ok)return r;throw new ce(r.status>=500||r.status===429?"connection":"missing",e,`the website answered ${r.status}`)}},an=class{page;constructor(e){this.page=e}async read(e,t){let r=[...this.page.querySelectorAll("script[data-file]")].find(o=>o.dataset.file===e);if(!r)throw new ce("missing",e,"it is not in this file");let s=la(r.textContent??"");if(!s)throw new ce("damaged",e,"a part of it is missing");return t?.(s.length),s}async pour(e,t){t(await this.read(e))}};var rt={core:"core.wasm",worker:"worker.js",game:"game.json"};var Pc=n=>`scripts/${n}.js`;var Ts=["light","full","top"],un=["strong","saving"];var Ps=n=>typeof n=="number"&&n>=0&&n<=1,cn=class{trouble;record;wishes;store;finished;names;onTrouble;timer;due=!1;constructor(e,t,r){this.names={record:`retro32/${e}/record`,wishes:`retro32/${e}/wishes`,finished:`retro32/${e}/finished`},this.onTrouble=r,this.store=this.open(t),this.record=this.store?.getItem(this.names.record)??void 0,this.wishes=this.readWishes(),this.finished=this.store?.getItem(this.names.finished)==="yes"}finish(){this.finished=!0,this.put(this.names.finished,"yes")}keep(e){this.record=e,this.due=!0,this.timer===void 0&&this.write()}flush(){clearTimeout(this.timer),this.timer=void 0,this.due&&this.write()}setWishes(e){Object.assign(this.wishes,e),this.put(this.names.wishes,JSON.stringify(this.wishes))}open(e){try{let t=e(),r=`${this.names.record}/try`;t.setItem(r,"x");let s=t.getItem(r);if(t.removeItem(r),s==="x")return t}catch(t){if(Tc(t))return this.trouble="full",e()}this.trouble="refused"}write(){this.due=!1,this.timer=setTimeout(()=>{this.timer=void 0,this.due&&this.write()},400),this.record!==void 0&&this.put(this.names.record,this.record)}put(e,t){let r=this.trouble;if(this.store)try{this.store.setItem(e,t),this.trouble=void 0}catch(s){this.trouble=Tc(s)?"full":"refused"}this.trouble&&this.trouble!==r&&this.onTrouble?.(this.trouble)}readWishes(){let e;try{e=JSON.parse(this.store?.getItem(this.names.wishes)??"{}")}catch{return{}}let{volume:t,levels:r,language:s,picture:o,slow:i,card:a,turning:c,upsideDown:l}=typeof e=="object"&&e!==null?e:{},u={};Ps(t)&&(u.volume=t);let d=Ts.find(p=>p===o);d&&(u.picture=d),i===!0&&(u.slow=!0);let f=un.find(p=>p===a);return f&&(u.card=f),Ps(c)&&(u.turning=c),typeof l=="boolean"&&(u.upsideDown=l),typeof r=="object"&&r!==null&&(u.levels=Object.fromEntries(Object.entries(r).filter(([,p])=>Ps(p)))),typeof s=="string"&&(u.language=s),u}},Tc=n=>n instanceof DOMException&&(n.name==="QuotaExceededError"||n.name==="NS_ERROR_DOM_QUOTA_REACHED");var Rs=[{name:"Music",groups:["music"]},{name:"Effects",groups:["effects","interface"]},{name:"Voices",groups:["voice"]},{name:"Surroundings",groups:["ambience"]}],je={words:{loading:"Loading",slow:"This takes longer than usual. The connection may be slow.",play:"Play",goOn:"Go on",newGame:"New game",keys:"Keys",sound:"Sound",picture:"Picture",language:"Language",full:"Full screen",notFull:"Leave full screen",paused:"Paused",title:"Back to the title",back:"Back",done:"Done",menu:"Menu",saved:"Saved",everything:"Everything",again:"Try again",details:"For whoever made this game",copy:"Copy",copied:"Copied",away:"The browser has lost the picture and is getting it back\u2026"},picture:{fitting:"As good as it runs well here",light:"Light, for phones",full:"Normal",top:"Top, for a strong graphics card"},card:{now:"Drawn by: {name}",none:"This browser draws without a graphics card, and that is slow. Its settings may have hardware acceleration switched off.",windows:"Does your computer have two graphics cards? Windows chooses. Open Settings, System, Display, Graphics. Add your browser there and set it to High performance. Then close the browser and open it again.",which:"Graphics card, if your computer has two",strong:"The strong one",saving:"The one that saves the battery",next:"This counts the next time you open the game.",slow:"The graphics card that draws this page is slow for this game. Does your computer have a stronger one? Look under Picture."},loudness:{Music:"Music",Effects:"Effects",Voices:"Voices",Surroundings:"Surroundings"},ask:{newGame:{title:"Start a new game?",text:"It begins from the start. The game that you have saved is replaced as soon as the new one saves.",yes:"New game",no:"Keep my game"},leave:{title:"Back to the title?",text:"What you did since the game was saved last is lost.",yes:"Back to the title",no:"Stay"}},problem:{missing:{title:"A part of the game is missing",text:"The website does not have all files of this game. That is a mistake of the website or of whoever put the game there, not yours. Try again later."},connection:{title:"The game could not be loaded",text:"The connection broke off. Check that you are online, then try again."},damaged:{title:"A part of the game is damaged",text:"One of its files is not what it should be. Try again, and if that does not help, get the game anew from where you have it."},folder:{title:"This game needs a website",text:"You opened it from a folder, and there a browser does not let a page read the other files of the game. Ask whoever gave it to you for the single file, or for a link."},graphics:{title:"This browser cannot draw the game",text:"The game needs WebGL 2 or WebGPU. Use a current version of Chrome, Edge, Firefox or Safari, and check that hardware acceleration is switched on in its settings."},start:{title:"The game could not start",text:"Load the page again. If it happens again, try another browser and tell whoever made the game."},stopped:{title:"The game has stopped",text:"Something in the game went wrong. What it has saved is still there."},picture:{title:"The picture is gone",text:ws}},keep:{refused:"This browser keeps nothing for this page, as in a private window. A saved game is lost when you close it.",full:"This browser has no room left, so your game could not be saved. It is lost when you close this page."},record:{damaged:"Your saved game is damaged and cannot be used.",newer:"Your saved game is from a newer version of this game. Load the page again to get that version.",foreign:"The saved game here belongs to another game.",gone:"Your saved game is from an older version of this game, and the place where you saved is not in it any more."},time:{less:"less than a minute played",minute:["{n} minute","{n} minutes"],hour:["{n} hour","{n} hours"],both:"{h} and {m}",played:"{t} played"},keys:{Enter:"Enter \u21B5",Space:"Space",Shift:"Shift",Escape:"Esc",tap:"Click or tap",pointer:"Mouse or finger",or:"or",readOn:"Read on",play:"Play"},mouse:{mouse:"Mouse",Left:"Left mouse button",Middle:"Mouse wheel pressed",Right:"Right mouse button",Back:"Back button of the mouse",Forward:"Forward button of the mouse",WheelUp:"Wheel up",WheelDown:"Wheel down",turning:"How fast the view turns",upsideDown:"Up and down the other way round",take:"Click the picture: then the mouse looks around"},actions:{move:"Move",look:"Look",jump:"Jump",attack:"Attack",interact:"Interact",confirm:"Confirm",cancel:"Cancel",pause:"Pause"},by:"by {name}",old:"This game needs JavaScript and a current version of Chrome, Edge, Firefox or Safari. If you have opened it from a folder on your computer: it only runs on a website. Ask for the single file instead."};function Rc(n,{time:e}=je){let t=Math.round(n/60);if(t<1)return e.less;let r=([c,l],u)=>(u===1?c:l).replace("{n}",String(u)),[s,o]=[Math.floor(t/60),t%60],a=s>0&&o>0?e.both.replace("{h}",r(e.hour,s)).replace("{m}",r(e.minute,o)):s>0?r(e.hour,s):r(e.minute,o);return e.played.replace("{t}",a)}var lf=n=>{let e=n.replace(/([a-z])([A-Z0-9])/g,"$1 $2").toLowerCase();return e.charAt(0).toUpperCase()+e.slice(1)},Ms=(n,{actions:e}=je)=>Object.hasOwn(e,n)?e[n]:lf(n);function Mc(n,e,t=je){let{keys:r,mouse:s}=t,o={Enter:r.Enter,Space:r.Space,ShiftLeft:r.Shift,ShiftRight:r.Shift,Escape:r.Escape},i=u=>o[u]??os(u),a=u=>Ms(u,t),c=u=>e?.includes(u)??!0,l=[];for(let u of["move","look"]){if(!c(u))continue;let d=[n[u].left,n[u].up,n[u].down,n[u].right].map(g=>[...g]),f=Math.max(...d.map(g=>g.length)),p=Array.from({length:f},(g,h)=>d.flatMap(m=>m[h]===void 0?[]:[i(m[h])]));u==="look"&&n.look.mouse&&p.unshift([s.mouse]),p.length>0&&l.push({what:a(u),ways:p})}for(let u of n.buttons){if(!c(u.name))continue;let d=[...new Set([...u.keys].map(i))].map(f=>[f]);u.pointer&&d.push([r.tap]),d.unshift(...u.mouse.map(f=>[s[ss(f)]])),d.length>0&&l.push({what:a(u.name),ways:d})}return n.pointer==="dialogue"?l.push({what:r.readOn,ways:[[r.tap]]}):n.pointer&&!n.buttons.some(u=>u.pointer)&&l.push({what:r.play,ways:[[r.pointer]]}),l}var _c=n=>n.toLowerCase().split("-")[0];function Uc(n,e,t){let r=n.find(s=>s.id===e);if(r)return r;for(let s of t){let o=n.find(i=>i.id===s.toLowerCase())??n.find(i=>_c(i.id)===_c(s));if(o)return o}return n[0]}function ln(n){try{let e=new Intl.DisplayNames([n],{type:"language",languageDisplay:"standard",fallback:"none"}).of(n);return e===void 0?n:e.charAt(0).toLocaleUpperCase(n)+e.slice(1)}catch{return n}}var Fc=16,Dc=n=>n.replace(/\.png$/,".webp"),df=n=>Math.ceil(n/Fc)*Fc;function ff({width:n,height:e,data:t},[r,s,o]){let i=df(s);if(n!==r||e!==(o?i+s:s))throw new Error("it is not the picture that belongs here");if(!o)return{width:r,height:s,data:t};let a=r*4,c=t.slice(0,s*a);for(let l=0;l<c.length;l+=4){let u=t[i*a+l+1];c[l+3]=u<8?0:u>247?255:u}return{width:r,height:s,data:c}}async function Lc(n,e){let t=await createImageBitmap(new Blob([n],{type:"image/webp"}),{colorSpaceConversion:"none"}),{width:r,height:s}=t,o=document.createElement("canvas");o.width=r,o.height=s;let i=o.getContext("2d",{willReadFrequently:!0});if(!i)throw new Error("the browser gives no place to unpack it");i.drawImage(t,0,0),t.close();let{data:a}=i.getImageData(0,0,r,s);return o.width=0,ff({width:r,height:s,data:new Uint8Array(a.buffer)},e)}var Ic={begin:6e4,frame:1e4},Bc={loading:15e3,nothing:2e4},hf=400,H=JSON.parse(Pe("game").textContent??""),nt=H.inPage?new an(document):new Jt(document.baseURI,H.build),Os=Pe("stage"),mf=Pe("fingers"),ye=Pe("title"),Me=Pe("start"),Be=Pe("pause"),Te=Pe("over"),er=Pe("note"),k=je,yt,Ke,ue,J,bt,Us=n=>new cn(n,()=>localStorage,e=>sr(k.keep[e],8e3)),F=Us(H.key),wt=new zt(n=>console.warn(n)),Oc;function sr(n,e){clearTimeout(Oc),er.textContent=n,er.hidden=!1,Oc=setTimeout(()=>{er.hidden=!0},e)}var Ie=n=>n instanceof ae?Xc(n.diagnostic):n instanceof Error?`${n.name}: ${n.message}`:String(n),Xc=n=>[`${n.kind}: ${n.message}`,n.script&&`script ${n.script}`,n.stack].filter(Boolean).join(`
`);function Cs({title:n,text:e},t){let r=`${document.title}, ${H.build}
${t}
${navigator.userAgent}`;return[M("h2","",n),M("p","",e),...t===""?[]:[M("details","",M("summary","",k.words.details),M("pre","",r))]]}var pn=class extends Error{name="NoGraphics"};function qc(n){return n instanceof ce?k.problem[n.trouble]:n instanceof pn?k.problem.graphics:k.problem.start}var Fs,gn;function Ne(n,e){Te.hidden&&(Fs=document.activeElement instanceof HTMLElement?document.activeElement:void 0),Te.replaceChildren(M("div","panel",...n)),Te.hidden=!1,gn=e;for(let t of[Os,ye,Be])t.inert=!0;(Te.querySelector(".first")??Te.querySelector("button"))?.focus()}function _e(){if(!Te.hidden){Te.hidden=!0,gn=void 0;for(let n of[Os,ye,Be])n.inert=!1;Fs?.isConnected&&Fs.focus({preventScroll:!0})}}function jc(n,e){let t=()=>J?.begun?yn():_e();Ne([M("h2","",n.title),M("p","",n.text),M("div","column",Z(n.no,"first",t),Z(n.yes,"second",e))],t)}function pf(n){let e=J?.mapper;if(!e)return;let t=Mc(e.bindings,H.actions,k).flatMap(({what:s,ways:o})=>[M("dt","",s),M("dd","",...o.flatMap((i,a)=>[a>0&&M("span","or",k.keys.or),M("span","way",...i.map(c=>M("kbd","",c)))]))]),r=e.bindings.look.mouse?[bf()]:[];Ne([M("h2","",k.words.keys),M("dl","keys",...t),...r,M("div","column",Z(k.words.back,"first",n))],n)}var gf=n=>16**(n-.5);function bf(){let n=M("input","");return Object.assign(n,{type:"checkbox",checked:F.wishes.upsideDown===!0}),n.addEventListener("change",()=>{F.setWishes({upsideDown:n.checked}),or()}),M("div","sliders",Ds(k.mouse.turning,F.wishes.turning??.5,e=>F.setWishes({turning:e})),M("label","check",n,M("span","",k.mouse.upsideDown)))}var Cc=n=>n*n,yf={strong:"high-performance",saving:"low-power"},Kc=F.wishes.card&&lt(navigator.userAgent)?yf[F.wishes.card]:void 0,Gc,dn=new Bt(Rt[Ge()?"light":"full"]);function or(){let{picture:n}=F.wishes;ue.quality=n?Rt[n]:dn.quality,wt.volume=Cc(F.wishes.volume??1);let e=F.wishes.levels??{};wt.levels=Object.fromEntries(Rs.flatMap(({name:t,groups:r})=>r.map(s=>[s,Cc(e[t]??1)]))),J&&Object.assign(J.mapper,{turnSpeed:gf(F.wishes.turning??.5),upsideDown:F.wishes.upsideDown===!0})}function Yc(n){if(!n.mapper.bindings.mouse||Ge())return;let e=()=>J===n&&n.begun&&!n.over&&Te.hidden&&ye.hidden;Vr(ue.canvas,e).then(t=>{!t&&e()&&sr(k.mouse.take,4e3)})}function Ds(n,e,t){let r=M("input","");return Object.assign(r,{type:"range",min:"0",max:"100",step:"5",value:String(Math.round(e*100))}),r.addEventListener("input",()=>{t(Number(r.value)/100),or()}),M("label","",M("span","",n),r)}function wf(n){let e=t=>Z(k.picture[t??"fitting"],t===F.wishes.picture?"first":"second",()=>{F.setWishes({picture:t}),or(),n()});Ne([M("h2","",k.words.picture),M("div","column",...[void 0,...Ts].map(e)),...xf()],n)}function vf({stepMs:n,packetMs:e,stats:t}){if(F.wishes.picture||!t)return;let r=dn.seen(performance.now(),n+e+t.cpuMs,ue.picture?.height??0);r&&(ue.quality=r),dn.weak!==(F.wishes.slow===!0)&&F.setWishes({slow:dn.weak})}function xf(){Gc??={name:Cn(Kc)};let{name:n}=Gc,e=n===void 0?[]:[M("p","place",On(n)?k.card.none:k.card.now.replace("{name}",n))];if(Ge())return e;if(!lt(navigator.userAgent))return[...e,M("p","place",k.card.windows)];let t=M("p","place","");t.setAttribute("role","status");let r=o=>{let i=Z(k.card[o],"second",()=>{F.setWishes({card:o});for(let[a,c]of un.entries())s[a]?.setAttribute("aria-pressed",String(c===o));t.textContent=k.card.next});return i.setAttribute("aria-pressed",String(F.wishes.card===o)),i},s=un.map(r);return[...e,M("p","place",k.card.which),M("div","column",...s),t]}function Sf(n){let e=sn(Ke.project),t=Rs.filter(s=>s.groups.some(o=>e.has(o))),r=F.wishes.levels??{};Ne([M("h2","",k.words.sound),M("div","sliders",Ds(k.words.everything,F.wishes.volume??1,s=>F.setWishes({volume:s})),...t.length>1?t.map(({name:s})=>Ds(k.loudness[s],r[s]??1,o=>F.setWishes({levels:{...F.wishes.levels,[s]:o}}))):[]),M("div","column",Z(k.words.back,"first",n))],n)}var Gs=document,Nc=document.documentElement,Ns=()=>(document.fullscreenElement??Gs.webkitFullscreenElement??null)!==null,Ef=()=>document.fullscreenEnabled||Gs.webkitFullscreenEnabled===!0,bn=!1;async function Af(){bn=!Ns();try{if(!bn)await(document.exitFullscreen?.()??Gs.webkitExitFullscreen?.());else{await(Nc.requestFullscreen?.({navigationUI:"hide"})??Nc.webkitRequestFullscreen?.());let{render2d:n}=Ke.project.settings,e=(n?.virtualWidth??4)>(n?.virtualHeight??3),{orientation:t}=window.screen;Ge()&&await t?.lock?.(e?"landscape":"portrait")}}catch{}}function kf(){let n=Z("","tool",()=>{Af()}),e=()=>n.replaceChildren(Zt("full"),Ns()?k.words.notFull:k.words.full);return e(),document.addEventListener("fullscreenchange",e),document.addEventListener("webkitfullscreenchange",e),n}function Pf(){let n=t=>{_e(),t!==yt?.id&&(F.setWishes({language:t}),wn(),xn())},e=({id:t})=>{let r=Z(ln(t),t===yt?.id?"first":"second",()=>n(t));return r.lang=t,r};Ne([M("h2","",k.words.language),M("div","column",...(H.languages??[]).map(e))],_e)}function Tf({id:n}){let e=Z(ln(n),"tool",Pf);return e.prepend(Zt("language")),e.setAttribute("aria-label",`${k.words.language}: ${ln(n)}`),e}function Zc(n,...e){let t=(r,s)=>{let o=Z(k.words[r],"tool",()=>s(n));return o.prepend(Zt(r)),o};return M("div","tools",!Ge()&&t("keys",pf),sn(Ke.project).size>0&&t("sound",Sf),Ke.text.includes('"Camera3D"')&&t("picture",wf),Ef()&&kf(),...e)}function Jc(){let{saved:n=null,problem:e=null}=J?.port.info?.record??{},t=F.wishes.slow&&!F.wishes.picture&&!Ge()&&k.card.slow,r=[e&&k.record[e.id],F.trouble&&k.keep[F.trouble],t].filter(c=>typeof c=="string"),s=()=>jc(k.ask.newGame,()=>{fn(!1)}),o=n&&Ke.project.scenes?.find(c=>c.id===n.scene)?.name,i=J?.port.stepHz??60,a=F.finished&&!n?H.next:void 0;Me.replaceChildren(...r.map(c=>M("p","news",c)),M("div","row",a&&Z(k.words.goOn,"first",()=>{su(a,!0)}),n?Z(k.words.goOn,"first",()=>{fn(!0)}):Z(a?k.words.newGame:k.words.play,a?"second":"first",e?.id==="newer"?s:()=>{fn(!1)}),n!==null&&Z(k.words.newGame,"second",s)),...n?[M("p","place",[o,Rc(n.steps/i,k)].filter(Boolean).join(" \xB7 "))]:[],Zc(_e,yt!==void 0&&(H.languages?.length??0)>1&&Tf(yt))),ye.hidden=!1,Be.hidden=!0,_e(),Me.querySelector(".first")?.focus({preventScroll:!0})}var Rf=n=>{for(let e of n)(e.level==="error"||e.level==="warn"?console.warn:console.debug)(`${e.level}: ${e.text}`)};function Mf(n){let e=F.record===void 0?void 0:jt(F.record),t=jt(n);F.keep(n),t&&(t.steps!==e?.steps||t.scene!==e.scene||t.point!==e.point)&&!F.trouble&&sr(k.words.saved,1600)}function Qc({scenes:n,entryScene:e}){let t=F.record===void 0?void 0:jt(F.record)?.scene;return n?.some(r=>r.id===t)&&t?t:e}async function eu(){let{project:n,core:e,scripts:t,text:r,worker:s,map:o,art:i}=Ke,a=Qc(n);i.enter(a);let c,l=await on.create({spawn:()=>new Worker(s,{name:"game"}),wasm:e.slice(0),project:r,scripts:t,record:F.record,begin:"wait",goesOver:H.next!==void 0,initWatchdogMs:Ic.begin,watchdogMs:Ic.frame,onLog:Rf,onFailure:f=>Ls(c,Xc(f))}),u=new It(n.settings.input,{pointer:ns(n)}),d=new Ct(l,ue,u,{sound:wt.open(n,async(f,p,g)=>{if(!p)return(await nt.read(f)).buffer;await nt.pour(f,p,g)},o,a),onFrame:f=>{ye.hidden||$c(),vf(f)},onPauseChange:f=>{f?yn():$c(),f?zr(ue.canvas):c?.begun&&Yc(c)},onRecord:Mf,onFinished:()=>H.next?(F.finish(),su(H.next,!1),!0):!1,onError:f=>Ls(c,Ie(f))});c={port:l,host:d,mapper:u,begun:!1,over:!1},J=c,or()}async function fn(n){wt.wake();let e=J;if(!(!e||e.begun)){e.begun=!0,_e();for(let t of Me.querySelectorAll("button"))t.disabled=!0;try{await e.port.begin(n)}catch(t){Ls(e,Ie(t));return}bt=tu(e.mapper),$s(),e.host.start(),Yc(e)}}var tu=n=>as(mf,ue,n,Ke.project,{actions:H.actions,label:e=>Ms(e,k),onMouse:e=>{!e&&Te.hidden&&ye.hidden&&ir()}});function $c(){ye.hidden=!0,Be.hidden=!1,_e(),ue.canvas.focus({preventScroll:!0})}function yn(){let n=()=>J?.host.setPaused(!1);Ne([M("h2","",k.words.paused),M("div","column",Z(k.words.goOn,"first",n),Z(k.words.title,"second",()=>jc(k.ask.leave,()=>{ru()}))),Zc(yn)],n)}async function ru(){wn(),nu();try{await eu(),Jc()}catch(n){vn(n)}}function nu(){Me.replaceChildren(M("p","wait",k.words.loading)),ye.hidden=!1,Be.hidden=!0,_e()}async function Wc(n){let e;try{let r=await fetch(n,{cache:"no-cache"});if(!r.ok)throw new ce(r.status>=500||r.status===429?"connection":"missing",n.pathname,`the website answered ${r.status}`);e=await r.text()}catch(r){throw r instanceof ce?r:new ce("connection",n.pathname,Ie(r))}let t=new DOMParser().parseFromString(e,"text/html");try{return{page:t,told:JSON.parse(t.getElementById("game")?.textContent??"")}}catch(r){throw rr(n.pathname,Ie(r))}}async function su(n,e){e&&wt.wake(),wn(),nu();try{let t=new URL(n,document.baseURI),{page:r,told:s}=await Wc(t),o=Us(s.key);for(let i=new Set([H.key]);e&&o.finished&&!jt(o.record??"")&&s.next&&!i.has(s.key);)i.add(s.key),t=new URL(s.next,t),{page:r,told:s}=await Wc(t),o=Us(s.key);if(s.page!==H.page)return location.assign(t);o.setWishes(F.wishes),[H,nt,F]=[s,new Jt(t.href,s.build),o],[tr,Is,yt,k]=[new Map,0,void 0,je],mn.clear(),nr&&URL.revokeObjectURL(nr),nr=void 0,history.replaceState(null,"",t),_f(r),await xn(e?"where they were":"new")}catch(t){vn(t)}}function _f(n){document.title=n.title,Pe("view").setAttribute("aria-label",n.title);let e=n.getElementById("words");e?.querySelector("#start")?.replaceWith(Me),ye.replaceChildren(...[n.getElementById("cover"),e].filter(t=>t!==null).map(t=>document.adoptNode(t)))}function wn(){let n=J;J=void 0,n&&(n.over=!0,n.host.stop(),bt?.(),bt=void 0,wt.player?.close(),n.port.dispose(),F.flush())}function Ls(n,e){if(!n||n.over||n!==J)return;console.error(e),wn(),Be.hidden=!0;let t=()=>{ru()};Ne([...Cs(k.problem.stopped,e),M("div","column",Z(k.words.title,"first",t))],t)}var zc,_s=!1,ou=!1;function $s(){J?.host.hold(ue.state!=="shown"||ou)}function Uf(n){ou=n,$s(),n?sr(`${k.words.loading}\u2026`,6e4):er.hidden=!0}function Ff(n){return console.warn(n),new Promise(e=>{let t=Z(k.words.again,"first",()=>{_e(),e()});Ne([...Cs(qc(n),Ie(n)),M("div","column",t)],()=>{})})}function Df(n){if($s(),clearTimeout(zc),n==="gone")_s=!0,Ne([M("h2","",k.problem.picture.title),M("p","",k.problem.picture.text),M("div","column",Z(k.words.again,"first",()=>ue.retry()))],()=>{});else if(n==="away")zc=setTimeout(()=>sr(k.words.away,2e4),hf);else{if(er.hidden=!0,!_s)return;_s=!1,J?.host.paused?yn():_e()}}var tr=new Map,iu=n=>H.small&&Object.hasOwn(H.small,n)?H.small[n]:void 0;function Lf(){let[n,e]=[tr,nt];return async t=>{let r=iu(t)?Dc(t):t,s=n.get(r)??e.read(r);return n.delete(r),s}}function If(n,e){let t=iu(n);return t&&{width:t[0],height:t[1],picture:()=>Lc(e,t)}}var hn=n=>new TextDecoder().decode(n),rr=(n,e="something else is in it")=>new ce("damaged",n,e);async function Bf(){let[n,...e]=H.languages??[];if(!n)return;let t=Uc([n,...e],F.wishes.language,navigator.languages),r;if(t.file!==void 0)try{r=JSON.parse(hn(await nt.read(t.file)))}catch(s){throw s instanceof ce?s:rr(t.file,Ie(s))}return yt=t,k=r?.page??je,Of(t),r?.lines}function Of({id:n,title:e,about:t}){document.documentElement.lang=n,document.title=e,Pe("view").setAttribute("aria-label",e),Be.setAttribute("aria-label",k.words.menu);let r=(s,o)=>{let i=ye.querySelector(s);i&&o!==void 0&&(i.textContent=o)};r("h1",e),r("#about",t),r("#by",H.by&&k.by.replace("{name}",H.by))}var mn=new Map,Is=0,nr;async function Cf(n,e){let t=new Set(H.languages?.map(h=>h.file)),r=Object.keys(H.files).filter(h=>!h.startsWith("assets/")&&!t.has(h)),s=H.first??[],o=[...r,...s].reduce((h,m)=>h+(H.files[m]??0),0),i=h=>{Is+=h,n(Math.min(1,Is/Math.max(1,o)))},a=async h=>{let m=mn.get(h);return m||(m=nt.read(h,i),mn.set(h,m),m.catch(()=>mn.delete(h))),[h,await m]};for(let h of s){if(tr.has(h))continue;let m=nt.read(h,i);tr.set(h,m),m.catch(()=>tr.delete(h))}let c=new Map(await Promise.all(r.map(a))),l=c.get(rt.core);if(l?.[0]!==0||l[1]!==97)throw rr(rt.core);let u=hn(c.get(rt.game)),d;try{d=gs(u)}catch(h){throw rr(rt.game,Ie(h))}e&&(d=zs(d,e),u=JSON.stringify(d));let f=(d.assets??[]).filter(h=>h.kind==="script").map(({id:h})=>({id:h,code:hn(c.get(Pc(h)))})),p=new Xt(d,new Map(f.map(h=>[h.id,h.code]))),g=new Vt(d,p,Qc(d),{read:Lf(),unpack:If,onProblem:h=>console.warn(h)});try{await ue.show(g)}catch(h){throw h instanceof ce?h:rr(rt.game,Ie(h))}return nr??=URL.createObjectURL(new Blob([hn(c.get(rt.worker))],{type:"text/javascript"})),{core:l.buffer,worker:nr,text:u,project:d,scripts:f,map:p,art:g}}function Gf(){let n=M("progress","");n.max=1,n.value=0;let e=M("p","wait",k.words.loading);e.setAttribute("role","status");let t=M("p","wait","");Me.replaceChildren(e,n,t);let r=performance.now(),s=r,o=setInterval(()=>{let i=performance.now();i-r>Bc.loading&&t.textContent===""&&(t.textContent=k.words.slow),i-s>Bc.nothing&&!Me.querySelector("button")&&Me.append(Z(k.words.again,"second",()=>location.reload()))},1e3);return{share(i){s=performance.now(),n.value=i,e.textContent=`${k.words.loading} ${Math.floor(i*100)} %`},end:()=>clearInterval(o)}}var Qt=!H.inPage&&location.protocol==="file:";function vn(n){Qt||console.error(n);let e=Z(k.words.again,"first",()=>n instanceof ce?void xn():location.reload());Me.replaceChildren(M("div","problem",...Cs(Qt?k.problem.folder:qc(n),Qt?"":Ie(n))),...Qt?[]:[e]),Me.querySelector(".problem")?.setAttribute("role","alert"),ye.hidden=!1,_e(),Me.querySelector("button")?.focus()}async function Nf(){try{let n=await qt.create(Pe("view"),{make:Tt.create,card:Kc,onWarning:e=>console.warn(e),onState:Df,onWait:Uf,onMissing:Ff,onCanvas:e=>{ue.fit(),!(!bt||!J)&&(bt(),bt=tu(J.mapper),Te.hidden&&e.focus({preventScroll:!0}))}});return n.fit(),n}catch(n){throw new pn(Ie(n))}}async function xn(n){let e=Gf();try{let t=Bf();t.then(()=>e.share(0),()=>{}),ue??=await Nf(),Ke=await Cf(e.share,await t),or(),await eu();let{saved:r=null,problem:s=null}=J?.port.info?.record??{};n&&!s&&(!r||n==="where they were")?await fn(r!==null):Jc()}catch(t){vn(t)}finally{e.end()}}function ir(){J?.begun&&ye.hidden&&J.host.setPaused(!0)}Be.append(Zt("menu"));Be.setAttribute("aria-label",k.words.menu);Be.addEventListener("click",ir);document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&(ir(),F.flush())});window.addEventListener("pagehide",()=>F.flush());var au=()=>{Ns()||!bn||(bn=!1,ir())};document.addEventListener("fullscreenchange",au);document.addEventListener("webkitfullscreenchange",au);new ResizeObserver(()=>{ue&&(ue.fit(),J?.host.requestRedraw())}).observe(Os);var Vc;window.addEventListener("pointermove",n=>{n.pointerType!=="mouse"||ue&&Ce(ue.canvas)||(document.body.classList.remove("still"),clearTimeout(Vc),Vc=setTimeout(()=>document.body.classList.add("still"),2500))});var Hc=new Set,cu=()=>Te.hidden?ye.hidden?void 0:ye:Te;function uu(){requestAnimationFrame(uu);let n=cu(),e=new Set($r().flatMap(s=>s?.buttons.flatMap((o,i)=>o.pressed?[i]:[])??[])),t=[...e].filter(s=>!Hc.has(s));if(Hc=e,!n||t.length===0)return;(t.includes(12)||t.includes(14))&&Bs(n,-1),(t.includes(13)||t.includes(15))&&Bs(n,1);let r=document.activeElement;(t.includes(0)||t.includes(9))&&r instanceof HTMLButtonElement&&r.click()}function Bs(n,e){let t=[...n.querySelectorAll("button:enabled, input, summary")],r=t.indexOf(document.activeElement);t[(r+e+t.length)%t.length]?.focus()}window.addEventListener("keydown",n=>{let e=cu();if(!e){n.code==="Escape"&&!J?.mapper.isBound("Escape")&&ir();return}if(n.code==="Escape"&&gn)n.preventDefault(),n.stopImmediatePropagation(),gn();else if(!(n.target instanceof HTMLInputElement)){let t={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[n.code];t!==void 0&&Bs(e,t)}});Qt?vn(void 0):(uu(),xn());})();
