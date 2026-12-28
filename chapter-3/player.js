"use strict";(()=>{var Tc=n=>/\p{L}/u.test(n.replace(/\{[^{}]*\}/g,"")),_c=n=>typeof n=="string"&&/\p{L}\S*\s+\S*\p{L}/u.test(n);function Mc(n){let e=2166136261;for(let t of n)e=Math.imul(e^t.codePointAt(0),16777619)>>>0;return e.toString(36)}function be(n,e){let t;return n.forEach((r,s)=>{let i=e(r,s);i!==r&&(t??=[...n],t[s]=i)}),t??n}function J(n,e){return Object.keys(e).every(t=>e[t]===n[t])?n:{...n,...e}}function Uc(n,e){let t=(c,u)=>u?.text&&u.text.length<=c.most?u.text:c.text,r=c=>Tc(c.text)?t(c,e(c)):c.text,s=(c,u)=>be(c,l=>{if(l.type==="say"){let{id:d,text:f,who:p,voice:g}=l;if(d===void 0)return l;let h={key:d,text:f,where:u,most:2e3,...p===void 0?{}:{who:p},...g===void 0?{}:{voice:g}},m=e(h);return J(l,{text:t(h,m),...m?.voice===void 0?{}:{voice:m.voice}})}return l.type==="choose"?J(l,{choices:be(l.choices,d=>J(d,{...d.id===void 0?{}:{text:r({key:d.id,text:d.text,where:u,most:200})},...d.steps?{steps:s(d.steps,u)}:{}}))}):l.type==="if"?J(l,{then:s(l.then,u),...l.else?{else:s(l.else,u)}:{}}):l}),i=(c,u,l)=>{let{Text2D:d,Script:f}=c.components,p={};if(d?.text!==void 0&&(p.Text2D=J(d,{text:r({key:u,text:d.text,where:l,most:2e3})})),f?.props){let g=(m,y)=>_c(m)?r({key:`${u}/${y}`,text:m,where:l,most:128}):m,h=Object.fromEntries(Object.entries(f.props).map(([m,y])=>[m,Array.isArray(y)?be(y,(w,b)=>g(w,`${m}/${b}`)):g(y,m)]));p.Script=J(f,{props:J(f.props,h)})}return J(c,{components:J(c.components,p)})},o={};typeof n.name=="string"&&(o.name=r({key:"@game",text:n.name,where:"the game",most:128}));let a=n.publish?.about;if(a!==void 0&&(o.publish=J(n.publish,{about:r({key:"@game/about",text:a,where:"the game",most:300})})),n.story){let c=n.story,u={};c.characters&&(u.characters=be(c.characters,l=>J(l,{name:r({key:`@character/${l.id}`,text:l.name,where:"the characters",most:64})}))),c.dialogues&&(u.dialogues=be(c.dialogues,l=>J(l,{passages:be(l.passages,d=>J(d,{steps:s(d.steps,`dialogue "${l.id}"`)}))}))),o.story=J(c,u)}if(n.texts){let c=n.texts;o.texts=J(c,Object.fromEntries(Object.entries(c).map(([u,l])=>[u,r({key:`@text/${u}`,text:l,where:"the texts of the scripts",most:2e3})])))}return n.scenes&&(o.scenes=be(n.scenes,c=>{let u=`the scene "${c.name}"`;return J(c,{name:r({key:`@scene/${c.id}`,text:c.name,where:u,most:128}),entities:be(c.entities,l=>i(l,`@scene/${c.id}/${l.id}`,u))})})),n.prefabs&&(o.prefabs=be(n.prefabs,c=>i(c,`@prefab/${c.id}`,`the prefab "${c.id}"`))),n.cinematics&&(o.cinematics=be(n.cinematics,c=>J(c,{tracks:be(c.tracks,u=>u.type==="text"?J(u,{items:be(u.items,l=>J(l,{text:r({key:l.id??`@cinematic/${c.id}/${Mc(l.text)}`,text:l.text,where:`the cinematic "${c.name??c.id}"`,most:2e3,...l.who===void 0?{}:{who:l.who}})}))}):u)}))),J(n,o)}var vs=(n,e)=>Uc(n,t=>Object.hasOwn(e,t.key)?e[t.key]:void 0);var fe={Sprites2D:1,Tilemap2D:2,Lights2D:3,Finish:4,Scene3D:16,UiOverlay:32,Debug:48},Es={1:"PASS_2D_SPRITES",2:"PASS_2D_TILEMAP",3:"PASS_2D_LIGHTS",4:"PASS_FINISH",16:"PASS_3D_SCENE",32:"PASS_UI_OVERLAY",48:"PASS_DEBUG"},qe={ClearColor:1,ClearDepth:2,Window:4,Smooth:8},Fc=15,As={PixelSnap:1},Dc=1,he={FlipX:1,FlipY:2,BlendShift:4,BlendMask:240,BlendAlpha:0,BlendAdditive:1},Bc=243,Me={Fog:1,Lighting:2,PixelLight:4,Antialias:8,SoftShadow:16},Ic=31,me={Unlit:1,DoubleSided:2,Bent:4,OtherSide:8,Window:16,Clear:32,RepeatShift:8},Lc=63|-1<<me.RepeatShift,Ps=n=>n&me.Bent?0:(n>>>me.RepeatShift)/65536,Jr=n=>n&me.Bent?n>>>me.RepeatShift:void 0,Yt={Begins:1,Additive:2},Oc=3,xs={Brightness:1,Nearest:2},Ss=4096*2160,Cc=4,Gc={maxPacketBytes:8*1024*1024,maxPasses:16,maxSpritesPerPass:65536,maxDrawsPerPass:4096,maxBillboardsPerPass:16384,maxBonesPerPass:16384,maxTargetDimension:4096,maxTargetPixels:Ss,maxTargetPixelsPerPacket:Cc*Ss},qt=class extends Error{};function S(n){throw new qt(n)}function ce(n,e){Number.isFinite(n)||S(`${e} is not finite`)}var Nc=new Set(Object.values(fe));function ks(n,e={}){let t=n instanceof Uint8Array?n:new Uint8Array(n);try{return{ok:!0,packet:$c(t,e)}}catch(r){if(r instanceof qt)return{ok:!1,error:r.message};throw r}}function $c(n,e){let t={...Gc,...e.limits},r={opts:e,limits:t,targetPixels:0},s=n.byteLength;s>t.maxPacketBytes&&S(`packet of ${s} bytes exceeds the ${t.maxPacketBytes}-byte budget`),s<32&&S(`packet too short: ${s} bytes`),s%4!==0&&S(`packet length ${s} is not a multiple of 4`),n.byteOffset%4!==0&&S("packet buffer is not 4-byte aligned");let i=new DataView(n.buffer,n.byteOffset,s);i.getUint32(0,!0)!==1177695058&&S("bad magic");let o=i.getUint16(4,!0),a=i.getUint16(6,!0);o!==5&&S(`unsupported major version ${o}`);let c=i.getUint32(8,!0),u=i.getUint32(12,!0);u!==0&&S(`unknown packet flags 0x${u.toString(16)}`);let l=i.getUint32(16,!0),d=i.getUint32(20,!0),f=i.getUint32(24,!0);f!==s&&S(`total_length ${f} != buffer length ${s}`),i.getUint16(28,!0)!==32&&S("unexpected header_size"),i.getUint16(30,!0)!==32&&S("unexpected pass_desc_size"),l>64&&S(`pass_count ${l} exceeds 64`),l>t.maxPasses&&S(`pass_count ${l} exceeds the budget of ${t.maxPasses}`);let p=32+l*32;p>s&&S("pass table exceeds packet");let g=[],h=p;for(let m=0;m<l;m++){let y=32+m*32,w=i.getUint16(y,!0);Nc.has(w)||S(`pass ${m}: unknown kind ${w}`);let b=i.getUint16(y+2,!0);b&~Fc&&S(`pass ${m}: unknown flags`);let x=i.getUint32(y+4,!0);x!==0&&S(`pass ${m}: target ${x} is reserved`);let v=[i.getUint16(y+8,!0),i.getUint16(y+10,!0),i.getUint16(y+12,!0),i.getUint16(y+14,!0)];v.some(U=>U!==0)&&S(`pass ${m}: viewport must be zero (full output)`);let E=i.getUint32(y+16,!0);i.getUint32(y+20,!0)!==0&&S(`pass ${m}: reserved field is not zero`);let R=i.getUint32(y+24,!0),_=i.getUint32(y+28,!0);(R%4!==0||_%4!==0)&&S(`pass ${m}: payload is not 4-byte aligned`),R<h&&S(`pass ${m}: payload overlaps the table or a previous payload`),R>h&&S(`pass ${m}: gap of ${R-h} bytes before the payload`),_>s-R&&S(`pass ${m}: payload exceeds packet`),h=R+_;let A={index:m,kind:w,flags:b,target:x,viewport:v,clearRgba:E,offset:R,length:_};w===fe.Sprites2D?Wc(i,A,r):w===fe.Scene3D?Vc(i,A,r):w===fe.Lights2D?zc(i,A,r):w===fe.Finish&&Hc(i,A),g.push(A)}return h!==s&&S("trailing bytes after the last payload"),{bytes:n,view:i,versionMajor:o,versionMinor:a,frame:c,flags:u,resourceGeneration:d,passes:g}}function Qr(n,e,t,r){(e===0||t===0||e>4096||t>4096)&&S(`${r} ${e}x${t} out of range`),(e>n.limits.maxTargetDimension||t>n.limits.maxTargetDimension)&&S(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetDimension}`),e*t>n.limits.maxTargetPixels&&S(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetPixels} pixels`),n.targetPixels+=e*t,n.targetPixels>n.limits.maxTargetPixelsPerPacket&&S(`${r}: pass targets exceed the budget of ${n.limits.maxTargetPixelsPerPacket} pixels per packet`)}function en(n,e,t){n===0!=(e===0)&&S(`${t} display aspect ${n}:${e} is invalid`)}function Wc(n,e,t){let r=t.opts,s=e.offset,i=`pass ${e.index} (sprites)`;e.length<32&&S(`${i}: payload too short`),Qr(t,n.getUint16(s,!0),n.getUint16(s+2,!0),`${i}: virtual resolution`),en(n.getUint16(s+4,!0),n.getUint16(s+6,!0),i);for(let a=8;a<24;a+=4)ce(n.getFloat32(s+a,!0),`${i}: camera`);n.getFloat32(s+16,!0)>0||S(`${i}: zoom must be > 0`);let o=n.getUint32(s+24,!0);n.getUint32(s+28,!0)&~Dc&&S(`${i}: unknown flags`),e.length!==32+o*56&&S(`${i}: length does not match sprite_count ${o}`),o>t.limits.maxSpritesPerPass&&S(`${i}: ${o} sprites exceed the budget of ${t.limits.maxSpritesPerPass}`);for(let a=0;a<o;a++){let c=s+32+a*56;Rs(n,c,r,`${i}: sprite ${a}`);for(let d=12;d<40;d+=4)ce(n.getFloat32(c+d,!0),`${i}: sprite ${a} field @${d}`);let u=n.getUint32(c+48,!0);u&~Bc&&S(`${i}: sprite ${a} unknown flags`);let l=(u&he.BlendMask)>>>he.BlendShift;l>he.BlendAdditive&&S(`${i}: sprite ${a} unknown blend mode ${l}`),n.getUint16(c+52,!0)!==0&&S(`${i}: sprite ${a} effect ids are reserved`),n.getUint16(c+54,!0)!==0&&S(`${i}: sprite ${a} reserved field is not zero`)}}function Vc(n,e,t){let r=t.opts,s=e.offset,i=`pass ${e.index} (scene3d)`;e.length<232&&S(`${i}: payload too short`);for(let b=0;b<128;b+=4)ce(n.getFloat32(s+b,!0),`${i}: matrix`);Qr(t,n.getUint16(s+128,!0),n.getUint16(s+130,!0),`${i}: internal resolution`),en(n.getUint16(s+132,!0),n.getUint16(s+134,!0),i);for(let b of[140,144,152,156,160,168,172,180])ce(n.getFloat32(s+b,!0),`${i}: field @${b}`);n.getFloat32(s+168,!0)<0&&S(`${i}: snap precision must be >= 0`);let o=n.getFloat32(s+172,!0);(o<0||o>1)&&S(`${i}: affine must be within [0, 1]`),n.getUint8(s+176)>8&&S(`${i}: color_bits > 8`),n.getUint8(s+177)>1&&S(`${i}: unknown dither mode`),ce(n.getFloat32(s+216,!0),`${i}: wet ground`),n.getUint16(s+178,!0)!==0&&S(`${i}: reserved field is not zero`),n.getFloat32(s+228,!0)>=0&&n.getFloat32(s+228,!0)<=1||S(`${i}: haze must be within [0, 1]`);let a=n.getUint32(s+184,!0);n.getUint32(s+188,!0)&~Ic&&S(`${i}: unknown flags`);let c=n.getUint32(s+192,!0),u=n.getUint32(s+196,!0),l=n.getFloat32(s+200,!0),d=n.getFloat32(s+204,!0);ce(l,`${i}: shadow strength`),ce(d,`${i}: shadow distance`),(l<0||l>1)&&S(`${i}: shadow strength must be within [0, 1]`);let f=n.getUint16(s+208,!0);f>4096&&S(`${i}: shadow size ${f} exceeds 4096`),f>0&&!(d>0)&&S(`${i}: shadow distance must be > 0`);let p=n.getUint32(s+212,!0),g=n.getUint16(s+210,!0);c>16&&S(`${i}: ${c} lights exceed 16`);let h=s+232+a*92,m=h+c*48,y=m+u*48,w=y+p*48;e.length!==w-s+g*40&&S(`${i}: length does not match draw_count ${a}, light_count ${c}, billboard_count ${u}, bone_count ${p}, trail_count ${g}`),p>t.limits.maxBonesPerPass&&S(`${i}: ${p} bones exceed the budget of ${t.limits.maxBonesPerPass}`),u>t.limits.maxBillboardsPerPass&&S(`${i}: ${u} billboards exceed the budget of ${t.limits.maxBillboardsPerPass}`),a>t.limits.maxDrawsPerPass&&S(`${i}: ${a} draws exceed the budget of ${t.limits.maxDrawsPerPass}`);for(let b=0;b<a;b++){let x=s+232+b*92,v=n.getUint32(x,!0),E=n.getUint32(x+4,!0);v===0&&S(`${i}: draw ${b} has mesh id 0`),r.hasResource&&!r.hasResource("mesh",v)&&S(`${i}: draw ${b} references missing mesh ${v}`),E!==0&&r.hasResource&&!r.hasResource("texture",E)&&S(`${i}: draw ${b} references missing texture ${E}`);for(let F=8;F<72;F+=4)ce(n.getFloat32(x+F,!0),`${i}: draw ${b} model matrix`);let R=n.getUint32(x+76,!0);R&~Lc&&S(`${i}: draw ${b} unknown flags`);let _=n.getUint32(x+80,!0);_!==0&&r.hasResource&&!r.hasResource("texture",_)&&S(`${i}: draw ${b} references missing texture ${_}`),n.getFloat32(x+84,!0)>=0||S(`${i}: draw ${b} glow must be >= 0`),ce(n.getFloat32(x+84,!0),`${i}: draw ${b} glow`);let A=Jr(R);if(A===void 0)continue;let U=r.meshBones?.(v)??1;U===0&&S(`${i}: draw ${b} bends mesh ${v}, which has no bones`),A+U>p&&S(`${i}: draw ${b} needs bones ${A} to ${A+U-1} of ${p}`)}for(let b=y;b<y+p*48;b+=4)ce(n.getFloat32(b,!0),`${i}: bone`);for(let b=0;b<g;b++){let x=w+b*40;for(let E=0;E<24;E+=4)ce(n.getFloat32(x+E,!0),`${i}: trail edge ${b}`);let v=n.getUint32(x+32,!0);v&~Oc&&S(`${i}: trail edge ${b} unknown flags`),b===0&&!(v&Yt.Begins)&&S(`${i}: the first trail edge does not begin a ribbon`),n.getUint32(x+36,!0)!==0&&S(`${i}: trail edge ${b} reserved field is not zero`)}for(let b=0;b<c;b++){let x=h+b*48;for(let v of[0,4,8,12,16,20,24,28,36])ce(n.getFloat32(x+v,!0),`${i}: light ${b} field @${v}`);n.getFloat32(x+12,!0)>0||S(`${i}: light ${b} range must be > 0`),Math.abs(n.getFloat32(x+28,!0))>1&&S(`${i}: light ${b} cone must be within [-1, 1]`),n.getFloat32(x+36,!0)<0&&S(`${i}: light ${b} intensity must be >= 0`),(n.getUint32(x+40,!0)||n.getUint32(x+44,!0))&&S(`${i}: light ${b} reserved field is not zero`)}for(let b=0;b<u;b++){let x=m+b*48;Rs(n,x,r,`${i}: billboard ${b}`);for(let E=12;E<36;E+=4)ce(n.getFloat32(x+E,!0),`${i}: billboard ${b} field @${E}`);let v=n.getUint32(x+40,!0);v&~he.BlendMask&&S(`${i}: billboard ${b} unknown flags`),v>>>he.BlendShift>he.BlendAdditive&&S(`${i}: billboard ${b} unknown blend mode`),n.getUint32(x+44,!0)!==0&&S(`${i}: billboard ${b} reserved field is not zero`)}}function Rs(n,e,t,r){let s=n.getUint32(e,!0);t.hasResource&&!t.hasResource("atlas",s)&&S(`${r} references missing atlas ${s}`);let i=t.atlasSize?.(s);if(!i)return;let o=n.getUint16(e+4,!0)+n.getUint16(e+8,!0),a=n.getUint16(e+6,!0)+n.getUint16(e+10,!0);(o>i.width||a>i.height)&&S(`${r} source rect exceeds atlas ${s} (${i.width}x${i.height})`)}function zc(n,e,t){let r=e.offset,s=`pass ${e.index} (lights2d)`;e.length<32&&S(`${s}: payload too short`),Qr(t,n.getUint16(r,!0),n.getUint16(r+2,!0),`${s}: virtual resolution`),en(n.getUint16(r+4,!0),n.getUint16(r+6,!0),s);for(let o=8;o<24;o+=4)ce(n.getFloat32(r+o,!0),`${s}: camera`);n.getFloat32(r+16,!0)>0||S(`${s}: zoom must be > 0`);let i=n.getUint32(r+28,!0);i>256&&S(`${s}: ${i} lights exceed 256`),e.length!==32+i*24&&S(`${s}: length does not match light_count ${i}`);for(let o=0;o<i;o++){let a=r+32+o*24;for(let c of[0,4,8,16])ce(n.getFloat32(a+c,!0),`${s}: light ${o} field @${c}`);n.getFloat32(a+8,!0)>0||S(`${s}: light ${o} radius must be > 0`),n.getFloat32(a+16,!0)<0&&S(`${s}: light ${o} intensity must be >= 0`),n.getUint32(a+20,!0)!==0&&S(`${s}: light ${o} reserved field is not zero`)}}function Hc(n,e){let t=e.offset,r=`pass ${e.index} (finish)`;e.length<48&&S(`${r}: payload too short`),e.flags!==0&&S(`${r}: unknown flags`);let s=(a,c,u)=>{let l=n.getFloat32(t+a,!0);ce(l,`${r}: ${u}`),(l<0||l>c)&&S(`${r}: ${u} must be within [0, ${c}]`)};s(0,4,"glow"),s(4,1,"glow threshold"),s(8,.25,"glow size"),s(12,1,"grain"),s(16,1,"vignette"),s(20,1,"fade"),s(32,4,"palette dither");let i=n.getUint8(t+36);i!==xs.Brightness&&i!==xs.Nearest&&S(`${r}: unknown palette mode ${i}`);let o=n.getUint8(t+37);(o===1||o>32)&&S(`${r}: a palette of ${o} colours`),s(40,1,"bars"),(n.getUint16(t+38,!0)||n.getUint32(t+44,!0))&&S(`${r}: reserved field is not zero`),e.length!==48+o*4&&S(`${r}: length does not match ${o} colours`)}function Ts(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),count:t.getUint32(r+24,!0),flags:t.getUint32(r+28,!0)}}function _s(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,scaleX:1,scaleY:1,rotation:0,pivotX:0,pivotY:0,tint:4294967295,layer:0,order:0,flags:0}}function Ms(n,e,t){let r=e.offset+32+t*56;return n.view.getUint16(r+44,!0)*65536+n.view.getUint16(r+46,!0)}function Us(n,e,t,r){let s=n.view,i=e.offset+32+t*56;return r.atlasId=s.getUint32(i,!0),r.srcX=s.getUint16(i+4,!0),r.srcY=s.getUint16(i+6,!0),r.srcW=s.getUint16(i+8,!0),r.srcH=s.getUint16(i+10,!0),r.x=s.getFloat32(i+12,!0),r.y=s.getFloat32(i+16,!0),r.scaleX=s.getFloat32(i+20,!0),r.scaleY=s.getFloat32(i+24,!0),r.rotation=s.getFloat32(i+28,!0),r.pivotX=s.getFloat32(i+32,!0),r.pivotY=s.getFloat32(i+36,!0),r.tint=s.getUint32(i+40,!0),r.layer=s.getUint16(i+44,!0),r.order=s.getUint16(i+46,!0),r.flags=s.getUint32(i+48,!0),r}function Zr(n,e,t){for(let r=0;r<16;r++)t[r]=n.getFloat32(e+r*4,!0);return t}function Fs(n,e){let t=n.view,r=e.offset;return{view:Zr(t,r,new Float32Array(16)),projection:Zr(t,r+64,new Float32Array(16)),internalWidth:t.getUint16(r+128,!0),internalHeight:t.getUint16(r+130,!0),displayAspect:[t.getUint16(r+132,!0),t.getUint16(r+134,!0)],fogColor:t.getUint32(r+136,!0),fogNear:t.getFloat32(r+140,!0),fogFar:t.getFloat32(r+144,!0),ambient:t.getUint32(r+148,!0),lightDir:[t.getFloat32(r+152,!0),t.getFloat32(r+156,!0),t.getFloat32(r+160,!0)],lightColor:t.getUint32(r+164,!0),snapPrecision:t.getFloat32(r+168,!0),affine:t.getFloat32(r+172,!0),colorBits:t.getUint8(r+176),dither:t.getUint8(r+177),ditherStrength:t.getFloat32(r+180,!0),count:t.getUint32(r+184,!0),flags:t.getUint32(r+188,!0),lightCount:t.getUint32(r+192,!0),billboardCount:t.getUint32(r+196,!0),shadowStrength:t.getFloat32(r+200,!0),shadowDistance:t.getFloat32(r+204,!0),shadowSize:t.getUint16(r+208,!0),boneCount:t.getUint32(r+212,!0),trailCount:t.getUint16(r+210,!0),wet:{height:t.getFloat32(r+216,!0),strength:t.getUint8(r+220)/255,puddles:t.getUint8(r+221)/255,streaks:t.getUint8(r+222)/255,ripples:t.getUint8(r+223)/255},ground:t.getUint32(r+224,!0),haze:t.getFloat32(r+228,!0)}}function Ds(){return{meshId:0,textureId:0,model:new Float32Array(16),tint:4294967295,flags:0,glowId:0,glow:0,skin:0}}function Bs(n,e,t,r){let s=n.view,i=e.offset+232+t*92;return r.meshId=s.getUint32(i,!0),r.textureId=s.getUint32(i+4,!0),Zr(s,i+8,r.model),r.tint=s.getUint32(i+72,!0),r.flags=s.getUint32(i+76,!0),r.glowId=s.getUint32(i+80,!0),r.glow=s.getFloat32(i+84,!0),r.skin=s.getUint32(i+88,!0),r}function Is(n,e,t){let r=n.view,s=e.offset+232+r.getUint32(e.offset+184,!0)*92+t*48,i=o=>r.getFloat32(s+o,!0);return{position:[i(0),i(4),i(8)],range:i(12),direction:[i(16),i(20),i(24)],cone:i(28),color:r.getUint32(s+32,!0),intensity:i(36)}}function Ls(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,z:0,width:1,height:1,rotation:0,tint:4294967295,flags:0}}function Os(n,e,t,r){let s=n.view,i=e.offset,a=i+232+s.getUint32(i+184,!0)*92+s.getUint32(i+192,!0)*48+t*48;return r.atlasId=s.getUint32(a,!0),r.srcX=s.getUint16(a+4,!0),r.srcY=s.getUint16(a+6,!0),r.srcW=s.getUint16(a+8,!0),r.srcH=s.getUint16(a+10,!0),r.x=s.getFloat32(a+12,!0),r.y=s.getFloat32(a+16,!0),r.z=s.getFloat32(a+20,!0),r.width=s.getFloat32(a+24,!0),r.height=s.getFloat32(a+28,!0),r.rotation=s.getFloat32(a+32,!0),r.tint=s.getUint32(a+36,!0),r.flags=s.getUint32(a+40,!0),r}function Cs(n,e){let t=n.view.getUint32(e.offset+212,!0),r=n.view.getUint16(e.offset+210,!0)*40,s=e.offset+e.length-r-t*48;return new Float32Array(n.bytes.buffer,n.bytes.byteOffset+s,t*(48/4))}function Gs(n,e,t){let r=n.view,s=e.offset+e.length-(r.getUint16(e.offset+210,!0)-t)*40,i=o=>r.getFloat32(s+o,!0);return{from:[i(0),i(4),i(8)],to:[i(12),i(16),i(20)],colorFrom:r.getUint32(s+24,!0),colorTo:r.getUint32(s+28,!0),flags:r.getUint32(s+32,!0)}}function Ns(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),ambient:t.getUint32(r+24,!0),count:t.getUint32(r+28,!0)}}function $s(n,e,t){let r=n.view,s=e.offset+32+t*24;return{x:r.getFloat32(s,!0),y:r.getFloat32(s+4,!0),radius:r.getFloat32(s+8,!0),color:r.getUint32(s+12,!0),intensity:r.getFloat32(s+16,!0)}}function Ws(n,e){let t=n.view,r=e.offset;return{glow:t.getFloat32(r,!0),glowThreshold:t.getFloat32(r+4,!0),glowSize:t.getFloat32(r+8,!0),grain:t.getFloat32(r+12,!0),vignette:t.getFloat32(r+16,!0),fade:t.getFloat32(r+20,!0),fadeColor:t.getUint32(r+24,!0),seed:t.getUint32(r+28,!0),paletteDither:t.getFloat32(r+32,!0),paletteMode:t.getUint8(r+36),bars:t.getFloat32(r+40,!0),palette:Array.from({length:t.getUint8(r+37)},(s,i)=>t.getUint32(r+48+i*4,!0))}}function ye(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}var Ae=20,Xc=Ae/4,nt=8,Zt=class{vertexBuf=new ArrayBuffer(0);vertices=new Float32Array(0);vertexWords=new Uint32Array(0);indices=new Uint32Array(0);keys=new Float64Array(0);orderIdx=new Uint32Array(0);sprite=_s();batches=[];rects=new Uint16Array(0);ensure(e){if(this.orderIdx.length>=e)return;let t=Math.max(64,1<<Math.ceil(Math.log2(e)));this.vertexBuf=new ArrayBuffer(t*4*Ae),this.vertices=new Float32Array(this.vertexBuf),this.vertexWords=new Uint32Array(this.vertexBuf),this.indices=new Uint32Array(t*6),this.keys=new Float64Array(t),this.orderIdx=new Uint32Array(t)}build(e,t,r,s=!1){let i=Ts(e,t),o=i.count;this.ensure(o),s&&this.rects.length<o*16&&(this.rects=new Uint16Array(Math.max(64,o)*16));let a=s?this.rects:void 0,c=this.keys,u=this.orderIdx,l=this.sprite,d=!0,f=0;for(let F=0;F<o;F++){let B=Ms(e,t,F);B<f&&(d=!1),f=B,c[F]=B*4294967296+F,u[F]=F}d||u.subarray(0,o).sort((F,B)=>c[F]-c[B]);let p=i.virtualWidth,g=i.virtualHeight,h=Math.cos(-i.rotation),m=Math.sin(-i.rotation),y=i.zoom,w=(i.flags&As.PixelSnap)!==0,b=this.vertices,x=this.vertexWords,v=this.indices,E=this.batches;E.length=0;let R=0,_=0,A=0,U;for(let F=0;F<o;F++){Us(e,t,u[F],l);let B=r(l.atlasId);if(!B||l.srcW===0||l.srcH===0||l.scaleX===0||l.scaleY===0){A++;continue}let G=(l.x-i.cameraX)*y,re=(l.y-i.cameraY)*y,j=G*h-re*m+p/2,T=G*m+re*h+g/2;w&&(j=Math.round(j),T=Math.round(T));let P=l.rotation-i.rotation,I=P===0?1:Math.cos(P),N=P===0?0:Math.sin(P),$=l.scaleX*y*(l.flags&he.FlipX?-1:1),ae=l.scaleY*y*(l.flags&he.FlipY?-1:1),$e=-l.pivotX,Ke=-l.pivotY,ds=l.srcW-l.pivotX,fs=l.srcH-l.pivotY,hs=l.srcX/B.width,ms=(l.srcX+l.srcW)/B.width,ps=l.srcY/B.height,gs=(l.srcY+l.srcH)/B.height,bs=Math.max(Math.abs($e),Math.abs(ds))*Math.abs($),ys=Math.max(Math.abs(Ke),Math.abs(fs))*Math.abs(ae),Vt=Math.sqrt(bs*bs+ys*ys);if(j+Vt<0||T+Vt<0||j-Vt>p||T-Vt>g){A++;continue}let tt=R,zt=$e*$,Ht=ds*$,Xt=Ke*ae,jt=fs*ae,Kt=l.tint>>>0,Z=R*Xc;if(b[Z]=j+zt*I-Xt*N,b[Z+1]=T+zt*N+Xt*I,b[Z+2]=hs,b[Z+3]=ps,x[Z+4]=Kt,b[Z+5]=j+Ht*I-Xt*N,b[Z+6]=T+Ht*N+Xt*I,b[Z+7]=ms,b[Z+8]=ps,x[Z+9]=Kt,b[Z+10]=j+Ht*I-jt*N,b[Z+11]=T+Ht*N+jt*I,b[Z+12]=ms,b[Z+13]=gs,x[Z+14]=Kt,b[Z+15]=j+zt*I-jt*N,b[Z+16]=T+zt*N+jt*I,b[Z+17]=hs,b[Z+18]=gs,x[Z+19]=Kt,a)for(let rt=R*4;rt<(R+4)*4;rt+=4)a[rt]=l.srcX,a[rt+1]=l.srcY,a[rt+2]=l.srcX+l.srcW,a[rt+3]=l.srcY+l.srcH;R+=4,v[_++]=tt,v[_++]=tt+1,v[_++]=tt+2,v[_++]=tt,v[_++]=tt+2,v[_++]=tt+3;let ws=(l.flags&he.BlendMask)>>>he.BlendShift;U&&U.atlasId===l.atlasId&&U.blend===ws?U.indexCount+=6:(U={atlasId:l.atlasId,blend:ws,firstIndex:_-6,indexCount:6},E.push(U))}return{header:i,vertices:b,vertexWords:x,vertexCount:R,indices:v,indexCount:_,batches:E,culled:A,rects:a}}};var Ue=24,pt=Ue/4,Vs=[0,1,2,0,2,3],Jt=class{vertices=new Float32Array(0);words=new Uint32Array(0);one=Ls();build(e,t,r,s,i){let o=r.billboardCount,a=o+r.trailCount;if(a===0)return;if(this.vertices.length<a*6*pt){let x=new ArrayBuffer(Math.max(64,a)*6*Ue);this.vertices=new Float32Array(x),this.words=new Uint32Array(x)}let c=this.vertices,u=r.view,l=u[0],d=u[4],f=u[8],p=u[1],g=u[5],h=u[9],m=[],y=0,w=(x,v)=>{let E=m.at(-1);E&&E.atlasId===x&&E.blend===v?E.indexCount+=6:m.push({atlasId:x,blend:v,firstIndex:y/pt-6,indexCount:6})};for(let x=0;x<o;x++){let v=Os(e,t,x,this.one),E=s(v.atlasId);if(!E||v.srcW===0||v.srcH===0||v.width===0||v.height===0)continue;let R=Math.cos(v.rotation),_=Math.sin(v.rotation),A=i?.5:0,U=(v.srcX+A)/E.width,F=(v.srcX+v.srcW-A)/E.width,B=(v.srcY+A)/E.height,G=(v.srcY+v.srcH-A)/E.height;for(let re of Vs){let j=re===1||re===2,T=re>=2,P=(j?.5:-.5)*v.width,I=(T?-.5:.5)*v.height,N=P*R-I*_,$=P*_+I*R;c[y]=v.x+l*N+p*$,c[y+1]=v.y+d*N+g*$,c[y+2]=v.z+f*N+h*$,c[y+3]=j?F:U,c[y+4]=T?G:B,this.words[y+5]=v.tint>>>0,y+=pt}w(v.atlasId,v.flags>>>he.BlendShift)}let b;for(let x=0;x<r.trailCount;x++){let v=Gs(e,t,x);if(b&&!(v.flags&Yt.Begins)){let E=[[b.from,b.colorFrom],[b.to,b.colorTo],[v.to,v.colorTo],[v.from,v.colorFrom]];for(let R of Vs){let[_,A]=E[R];c.set(_,y),c[y+3]=.5,c[y+4]=.5,this.words[y+5]=A>>>0,y+=pt}w(0,v.flags&Yt.Additive?he.BlendAdditive:0)}b=v}return m.length>0?{vertices:c,vertexCount:y/pt,batches:m}:void 0}};function zs(n,e,t=0){let r=n[0],s=n[1],i=n[2],o=n[4],a=n[5],c=n[6],u=n[8],l=n[9],d=n[10],f=d*a-c*l,p=-d*o+c*u,g=l*o-a*u,h=r*f+s*p+i*g;h=h===0?0:1/h;let m=f*h,y=(-d*s+i*l)*h,w=(c*s-i*a)*h,b=p*h,x=(d*r-i*u)*h,v=(-c*r+i*o)*h,E=g*h,R=(-l*r+s*u)*h,_=(a*r-s*o)*h,A=t;e[A+0]=m,e[A+1]=b,e[A+2]=E,e[A+3]=0,e[A+4]=y,e[A+5]=x,e[A+6]=R,e[A+7]=0,e[A+8]=w,e[A+9]=v,e[A+10]=_,e[A+11]=0,e[A+12]=0,e[A+13]=0,e[A+14]=0,e[A+15]=1}var Oe=1168,Ce=256,gt=176;function Hs(n,e,t=n.internalWidth,r=n.internalHeight,s=[],i=!0){e.fill(0),e.set(n.view,0),e.set(n.projection,16);let o=ye(n.fogColor);e.set([o[0],o[1],o[2],n.flags&Me.Fog?1:0],32),e.set([n.fogNear,Math.max(n.fogFar,n.fogNear+.001),n.shadowDistance,i&&n.haze>0?1:0],36);let a=ye(n.ambient);e.set([a[0],a[1],a[2],n.flags&Me.Lighting?1:0],40);let[c,u,l]=n.lightDir,d=Math.hypot(c,u,l)||1;e.set([-c/d,-u/d,-l/d,0],44);let f=ye(n.lightColor);if(e.set([f[0],f[1],f[2],0],48),e.set([n.snapPrecision*r/n.internalHeight,n.affine,n.colorBits,n.dither],52),e.set([n.ditherStrength,t,r,n.flags&Me.PixelLight?1:0],56),on(n)){let h=(n.flags&Me.SoftShadow)!==0,m=jc(n,e,bt);e.set([1,n.shadowStrength,h?1:0,m*(h?3:1.5)],60),e.set([.02/(rn+2*Ks*n.shadowDistance),1/n.shadowSize],64)}s.slice(0,16).forEach((h,m)=>{let y=84+m*12,w=Math.hypot(...h.direction)||1,b=ye(h.color);e.set([...h.position,h.range,h.direction[0]/w,h.direction[1]/w,h.direction[2]/w,h.cone],y),e.set([b[0]*h.intensity,b[1]*h.intensity,b[2]*h.intensity,0],y+8)}),e[66]=Math.min(s.length,16),e[67]=n.haze;let{wet:p,view:g}=n;e.set([p.height,p.strength,p.puddles,p.streaks,p.ripples],st),e.set([0,1,2].map(h=>-(g[h*4]*g[12]+g[h*4+1]*g[13]+g[h*4+2]*g[14])),st+8),e.set(ye(n.ground).slice(0,3),st+12)}var st=276,bt=68;function Xs(n,e,t){n[st+6]=e,n[st+7]=t?1:0}function nn(n,e,t,r,s){e.set(n),sn(n,t,e),e[52]=0,e[54]=0,e.set([r.width,r.height],57),s&&(e[60]=0),e[st+5]=1}function js(n,e){e.set(n);for(let t=0;t<4;t++)for(let r=0;r<4;r++){let s=0;for(let i=0;i<4;i++)s+=n[16+i*4+r]*n[t*4+i];e[bt+t*4+r]=s}}function sn(n,e,t=new Float32Array(16)){if(t!==n)for(let r=0;r<16;r++)t[r]=n[r];for(let r=0;r<4;r++){let s=n[4+r];t[12+r]=n[12+r]+2*e*s,t[4+r]=-s}return t}var on=n=>n.shadowSize>0&&n.shadowStrength>0&&(n.flags&Me.Lighting)!==0,Ks=.6,rn=100;function jc(n,e,t){let r=n.view,s=Ks*n.shadowDistance,i=[0,1,2].map(U=>{let F=U*4;return-(r[F]*r[12]+r[F+1]*r[13]+r[F+2]*r[14])-r[F+2]*n.shadowDistance*.5}),o=Math.hypot(...n.lightDir)||1,[a,c,u]=n.lightDir.map(U=>U/o),[l,d,f]=Math.abs(c)>.9?[0,0,1]:[0,1,0],p=c*f-u*d,g=u*l-a*f,h=a*d-c*l,m=Math.hypot(p,g,h);p/=m,g/=m,h/=m;let y=g*u-h*c,w=h*a-p*u,b=p*c-g*a,x=2*s/n.shadowSize,v=U=>Math.round(U/x)*x,E=v(p*i[0]+g*i[1]+h*i[2]),R=v(y*i[0]+w*i[1]+b*i[2]),_=a*i[0]+c*i[1]+u*i[2],A=rn+2*s;return e.set([p/s,y/s,a/A,0,g/s,w/s,c/A,0,h/s,b/s,u/A,0,-E/s,-R/s,(rn+s-_)/A,1],t),x}function qs(n,e,t=0,r=0){e.set(n.model,t),zs(n.model,e,t+16);let s=ye(n.tint);e.set(s,t+32);let i=(n.flags&me.Unlit?1:0)+(n.flags&me.Window?2:0)+(n.flags&me.Clear?4:0);e.set([i,Ps(n.flags),r,n.glowId?n.glow:0],t+36),e.set(ye(n.skin),t+40)}var Fe=12;function Ys(n,e,t,r,s){for(let i=0;i<t.length/16;i++)for(let o=0;o<3;o++){let a=(e+i)*Fe+o*4,[c,u,l,d]=[n[a],n[a+1],n[a+2],n[a+3]];for(let f=0;f<4;f++){let p=i*16+f*4;r[s+i*Fe+o*4+f]=c*t[p]+u*t[p+1]+l*t[p+2]+(f===3?d:0)}}}var Zs=`uniform sampler2D uTex;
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
`;var Js=`// Pictures in a 3D scene that look at the camera: their corners are worked out beforehand, in the world.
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
`;var an=`#version 300 es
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
`;var Qs=`#version 300 es
precision highp float;
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = texture(uSrc, vUv);
}
`;var ei=`#version 300 es
// Upscales a low-resolution pass target onto the output with nearest sampling.
uniform vec4 uRect; // x0, y0, x1, y1 in NDC
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(mix(uRect.xy, uRect.zw, corner), 0.0, 1.0);
  // GL render targets store the top of the image at v = 1.
  vUv = corner;
}
`;var ti=`#version 300 es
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
`;var Qt=`#version 300 es
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
  vUv = corner;
}
`;var ri=`// The numbers of a 3D pass and of one draw (\`renderer-3d/uniforms.ts\`), and how a texture in true size is laid on. Put in front of the 3D shaders.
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

// What the lamps add: (reach) x (cone) x (how much a side is turned to them).
vec3 lampLight(vec3 at, vec3 n) {
  vec3 sum = vec3(0.0);
  int count = int(shadow2.z);
  for (int i = 0; i < count; i++) {
    vec4 place = lamps[i * 3];
    vec4 cone = lamps[i * 3 + 1];
    vec3 to = place.xyz - at;
    float d = length(to);
    float near = clamp(1.0 - (d * d) / (place.w * place.w), 0.0, 1.0);
    vec3 l = to / max(d, 1e-4);
    float inside = cone.w <= -1.0 ? 1.0 : smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
    sum += lamps[i * 3 + 2].rgb * (near * near * inside * max(dot(n, l), 0.0));
  }
  return sum;
}
`;var ni=`#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vColor;
out vec4 outColor;
void main() {
  float near = clamp(1.0 - dot(vAt, vAt), 0.0, 1.0);
  outColor = vec4(vColor * near * near, 0.0);
}
`;var si=`#version 300 es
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
`;var er=`uniform sampler2D uTex;
in vec2 vUvp;
in vec4 vColor;
#ifdef SHADOW
void main() {
  if (texture(uTex, vUvp).a * vColor.a < 0.5) discard;
}
#else
uniform highp sampler2DShadow uShadow;
uniform sampler2D uGlow;
uniform sampler2D uMirror;
uniform sampler2D uBeyond;
uniform highp sampler2D uFar;
in vec3 vUvw;
in vec3 vLit;
in vec3 vSun;
in float vFog;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vShadow;
// 1 it is lit, 2 it is a window; and how strongly it shines by itself.
flat in vec2 vLook;
// Relief, gloss, metal; the wind has done its part.
flat in vec4 vSkin;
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

// How much of the sun gets through the air between the eye and here: a few looks at its picture, not at the same places in neighbouring pixels.
float sunBetween(vec3 way, float far) {
  float reach = min(far, fogParams.z);
  float open = 0.0;
  float first = fract(52.9829189 * fract(dot(vec2(pixel()), vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 16; i++) {
    vec4 at = shadowMat * vec4(eye.xyz + way * (reach * (float(i) + first) / 16.0), 1.0);
    bool inside = max(abs(at.x), abs(at.y)) < 1.0 && at.z < 1.0;
    open += inside ? textureLod(uShadow, vec3(at.xy * 0.5 + 0.5, at.z), 0.0) : 1.0;
  }
  return open / 16.0;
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
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) free += texture(uShadow, vec3(at.xy + vec2(float(x), float(y)) * shadow2.y, at.z));
    free /= 9.0;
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
  float jitter = bayer4(pixel()) - 0.5;
  vec4 seen = vec4(0.0);
  float sum = 0.0;
  for (int i = -6; i <= 6; i++) {
    float k = (float(i) + jitter) / 6.0;
    float much = 1.0 - abs(k) * 0.85;
    vec4 m = textureLod(uMirror, at + vec2(0.0, k * spread), 0.0);
    float bright = max(m.r, max(m.g, m.b));
    seen += vec4(m.rgb * (1.0 + 1.5 * bright * bright * (1.0 - pool)), m.a) * much;
    sum += much;
  }
  seen = mix(seen / sum, textureLod(uBeyond, at, 0.0), through);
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

// How much of the light from all around reaches a place. What stands close to it takes some away: it is looked for in a picture of how far away everything is.
float openHere(vec3 n) {
  if (lightDir.w < 0.5) return 1.0;
  float far = -(view * vec4(vWorld, 1.0)).z;
  float reach = clamp(far * 0.06, 0.5, 5.0);
  float turn = 6.2832 * fract(52.9829189 * fract(dot(vec2(pixel()), vec2(0.06711056, 0.00583715))));
  vec3 a = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0)));
  vec3 b = cross(n, a);
  float closed = 0.0;
  for (int i = 0; i < 12; i++) {
    float k = (float(i) + 0.5) / 12.0;
    float w = float(i) * 2.39996 + turn;
    vec3 to = (a * cos(w) + b * sin(w)) * sqrt(k) + n * sqrt(1.0 - k);
    vec4 at = proj * view * vec4(vWorld + to * reach * (0.2 + 0.8 * fract(k * 7.0 + 0.3)), 1.0);
    vec2 uv = at.xy / at.w * 0.5 + 0.5;
    if (at.w <= 0.0 || min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) >= 1.0) continue;
    float gap = at.w - proj[3].z / (texelFetch(uFar, ivec2(uv * style2.yz), 0).r + proj[2].z);
    if (gap > 0.02 + far * 0.004) closed += 1.0 - smoothstep(reach, reach * 2.0, gap);
  }
  return 1.0 - closed / 12.0;
}

// All the light on a surface with depth and gloss: what it scatters in its own colour, and what it throws back.
vec3 surface(vec3 own, vec3 n, float bright, float sunny) {
  vec3 v = normalize(eye.xyz - vWorld);
  float wetness = wet.y * 0.3 * clamp(n.y * 0.5 + 0.7, 0.0, 1.0);
  float gloss = clamp(vSkin.y * mix(0.7, 1.1, bright) + (vSkin.y > 0.0 ? wetness : 0.0), 0.0, 0.92);
  float dull = 1.0 - gloss;
  vec3 back = mix(vec3(0.04), own, vSkin.z);
  vec3 soft = own * (1.0 - vSkin.z * 0.85);
  float open = openHere(n);
  vec3 sum = soft * (shade(n) * open + lampLight(vWorld, n) * (0.4 + 0.6 * open)) + lightColor.rgb * sunny * (soft * max(dot(n, lightDir.xyz), 0.0) + (gloss > 0.0 ? spark(n, v, lightDir.xyz, dull, back) : vec3(0.0)));
  if (gloss <= 0.0) return sum;
  int count = int(shadow2.z);
  for (int i = 0; i < count; i++) {
    vec4 place = lamps[i * 3];
    vec4 cone = lamps[i * 3 + 1];
    vec3 to = place.xyz - vWorld;
    float d = length(to);
    float near = clamp(1.0 - (d * d) / (place.w * place.w), 0.0, 1.0);
    vec3 l = to / max(d, 1e-4);
    float inside = cone.w <= -1.0 ? 1.0 : smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
    if (near * inside > 0.0) sum += lamps[i * 3 + 2].rgb * near * near * inside * spark(n, v, l, dull, back);
  }
  // The sky and the ground in it, more of them where it is seen aslant.
  float edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
  return sum + shade(reflect(-v, n)) * (back + (max(vec3(gloss), back) - back) * edge) * gloss * bright * 1.6 * open;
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
    float off = sqrt(max(dot(l, l) - along * along, 0.0) + 0.04);
    float near = clamp(1.0 - (off * off) / (place.w * place.w), 0.0, 1.0);
    sum += lamps[i * 3 + 2].rgb * (near * near * near * (atan((far - along) / off) + atan(along / off)) / (off + 0.5) * 0.13);
  }
  return sum * shadow2.w;
}

void main() {
  // A mirrored picture has only what stands above the ground.
  if (wet2.y > 0.5 && vWorld.y < wet.x + 0.02) discard;
  vec2 uvAffine = vUvw.xy / vUvw.z;
  vec2 uv = mix(vUvp, uvAffine, style.y);
  vec4 t = texture(uTex, uv);
  float a = t.a * vColor.a;
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  vec3 px = dFdx(vWorld), py = dFdy(vWorld);
  if (a < 0.5) discard;
  bool worked = false;
  vec3 lit = vLit + vSun * sunHere();
  if (style2.w > 0.5 && mod(vLook.x, 2.0) > 0.5) {
    vec3 n = normalize(vNormal);
    if (vSkin.x + vSkin.y > 0.0 && wet2.y < 0.5) {
      if (dot(n, eye.xyz - vWorld) < 0.0) n = -n;
      float bright = dot(t.rgb, vec3(0.3, 0.59, 0.11));
      if (vSkin.x > 0.0) n = rough(n, uv, bright, vec2(textureSize(uTex, 0)), ux, uy, px, py);
      lit = surface(t.rgb * vColor.rgb, n, bright, sunHere());
      worked = true;
    } else {
      float sun = max(dot(n, lightDir.xyz), 0.0);
      lit = vColor.rgb * (shade(n) + lampLight(vWorld, n) + lightColor.rgb * sun * sunHere());
    }
  }
  vec3 c = wetted(worked ? lit : t.rgb * lit, t.rgb, a) + texture(uGlow, uv).rgb * vLook.y;
  c = mix(c, fogColor.rgb, clamp(vFog, 0.0, 1.0));
  if (shadow2.w > 0.0 && wet2.y < 0.5) c += air();
  float bits = style.z;
  if (bits > 0.5) {
    float levels = exp2(bits) - 1.0;
    float d = 0.0;
    if (style.w > 0.5) {
      d = (bayer4(pixel()) - 0.5) * style2.x;
    }
    c = clamp(floor(clamp(c, 0.0, 1.0) * levels + 0.5 + d) / levels, 0.0, 1.0);
  }
  outColor = vec4(c, 1.0);
}
#endif
`;var tr=`// Retro 3D scene pass (GLSL ES 3.00 port of scene3d.wgsl). GLSL ES has no
// noperspective qualifier, so affine UVs are reconstructed from uv*w and w.
layout(std140) uniform Draw {
  mat4 model;
  mat4 normalMat;
  vec4 tint;
  vec4 drawFlags;
  vec4 skin;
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
  if (skin.w > 0.0) world.xyz = blown(world.xyz, aPos.y * length(model[1].xyz));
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
  vSkin = skin;
  int kind = int(drawFlags.x);
  bool window = (kind & 2) != 0;
  bool lit = ambient.w > 0.5 && (kind & 1) == 0;
  vLook = vec2((lit ? 1.0 : 0.0) + (window ? 2.0 : 0.0), drawFlags.w);
  if (lit) {
    if (style2.w < 0.5) {
      vLit = vColor.rgb * (shade(n) + lampLight(world.xyz, n));
      vSun = vColor.rgb * lightColor.rgb * max(dot(n, lightDir.xyz), 0.0);
    }
    if (shadow.x > 0.0) vShadow = (shadowMat * vec4(world.xyz + n * shadow.w, 1.0)).xyz;
  }
  vUvw = vec3(uv * clip.w, clip.w);
  vFog = fogColor.w > 0.5 && (kind & 4) == 0 ? (-viewPos.z - fogParams.x) / (fogParams.y - fogParams.x) : 0.0;
  // The core emits WebGPU clip space (z in [0, w]); GL expects [-w, w].
  clip.z = clip.z * 2.0 - clip.w;
  gl_Position = clip;
#endif
}
`;var ii=`#version 300 es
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
`;var oi=`#version 300 es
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
`;var ai=`#version 300 es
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
`;var ci=`#version 300 es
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
`;var rr=(n,e)=>n==="beyond"?e.beyond&&e.seen.mirror:!e.beyond&&e.seen[n==="far"?"here":n]&&(n!=="sun"&&n!=="far"||e.casts);function nr(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}function sr(n){let e=[],t=n;for(;t.width>1||t.height>1;){let r=Math.max(1,t.width>>1),s=Math.max(1,t.height>>1),i=new Uint8Array(r*s*4),o=t.data;for(let a=0;a<s;a++){let c=a*2*t.width,u=Math.min(a*2+1,t.height-1)*t.width;for(let l=0;l<r;l++){let d=l*2,f=Math.min(d+1,t.width-1),p=[(c+d)*4,(c+f)*4,(u+d)*4,(u+f)*4],g=0,h=0,m=0,y=0;for(let b of p){let x=o[b+3];g+=o[b]*x,h+=o[b+1]*x,m+=o[b+2]*x,y+=x}let w=(a*r+l)*4;i[w]=y?Math.round(g/y):0,i[w+1]=y?Math.round(h/y):0,i[w+2]=y?Math.round(m/y):0,i[w+3]=Math.round(y/4)}}t={width:r,height:s,data:i},e.push(t)}return e}var K=class extends Error{},ui=4096;function cn(n){let{width:e,height:t,data:r}=n;if(!Number.isInteger(e)||!Number.isInteger(t)||e<1||t<1||e>ui||t>ui)throw new K(`image size ${e}x${t} out of range`);if(r.byteLength!==e*t*4)throw new K("image data length does not match its size")}function li(n){if(n.vertices.length===0||n.vertices.length%9!==0)throw new K("mesh vertex data has a bad length");if(n.indices.length===0||n.indices.length%3!==0)throw new K("mesh index count must be a positive multiple of 3");let t=n.vertices.length/9;for(let r of n.indices)if(r>=t)throw new K(`mesh index ${r} out of range (${t} vertices)`);n.skin&&lu(n.skin,t)}function lu({bends:n,rest:e},t){let r=e.length/16;if(!Number.isInteger(r)||r<1||r>128)throw new K("a mesh bends with 1 to 128 bones");if(!e.every(Number.isFinite))throw new K("the rest of a bone has a number that is none");if(n.length!==t*8)throw new K("mesh skin data has a bad length");for(let s=0;s<n.length;s+=8)for(let i=0;i<4;i++)if(n[s+i]>=r)throw new K(`mesh bone ${n[s+i]} out of range (${r} bones)`)}function di(n,e){let{originX:t,originY:r,cellWidth:s,cellHeight:i,columns:o,frames:a}=n;if([t,r,s,i,o,a].some(u=>!Number.isInteger(u)||u<0))throw new K("atlas grid values must be integers >= 0");if(s===0||i===0||o===0||a===0)throw new K("atlas grid must have non-zero cells, columns and frames");let c=Math.ceil(a/o);if(t+Math.min(o,a)*s>e.width||r+c*i>e.height)throw new K("atlas grid exceeds the image")}function fi(n,e){if(!(!Number.isInteger(e)||e<0||e>=n.frames))return[n.originX+e%n.columns*n.cellWidth,n.originY+Math.floor(e/n.columns)*n.cellHeight,n.cellWidth,n.cellHeight]}var ir=class n{live=new Map;retired=new Set;nextHandle=1;generation=0;static key(e,t){return`${e}:${t}`}prepare(e,t,r,s){if(!Number.isInteger(t)||t<1||t>4294967295)throw new K(`${e} id ${t} must be an integer in 1..2^32-1`);let i=n.key(e,t);if(this.live.has(i))throw new K(`${e} ${t} already exists`);if(this.retired.has(i))throw new K(`${e} ${t} was destroyed and may not be reused this session`);return{kind:e,id:t,handle:this.nextHandle++,width:r,height:s,used:performance.now()}}commit(e){let t=n.key(e.kind,e.id);if(this.live.has(t)||this.retired.has(t))throw new K(`${e.kind} ${e.id} cannot be committed twice`);return this.live.set(t,e),this.generation++,e}create(e,t,r,s){return this.commit(this.prepare(e,t,r,s))}destroy(e,t){let r=n.key(e,t),s=this.live.get(r);if(!s)throw new K(`${e} ${t} does not exist`);return this.live.delete(r),this.retired.add(r),this.generation++,s}letGo(e,t){let r=this.destroy(e,t);return this.retired.delete(n.key(e,t)),r}get(e,t){return this.live.get(n.key(e,t))}has(e,t){return this.live.has(n.key(e,t))}get size(){return this.live.size}entries(){return[...this.live.values()]}resetSession(){this.live.clear(),this.retired.clear(),this.generation++}};var du=4,un=256;function mi(n,e,t,r){let s=n.createShader(e);if(!s)throw new Error(`createShader failed for ${r}`);if(n.shaderSource(s,t),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS))throw new Error(`${r}: ${n.getShaderInfoLog(s)}`);return s}function Pe(n,e,t,r){let s=n.createProgram();if(!s)throw new Error(`createProgram failed for ${r}`);if(n.attachShader(s,mi(n,n.VERTEX_SHADER,e,`${r}.vert`)),n.attachShader(s,mi(n,n.FRAGMENT_SHADER,t,`${r}.frag`)),n.linkProgram(s),!n.getProgramParameter(s,n.LINK_STATUS))throw new Error(`${r}: ${n.getProgramInfoLog(s)}`);return s}var fu=`#version 300 es
precision highp float;
precision highp int;
`,We=(n,e="")=>`${fu}${e}${ri}${n}`;function z(n,e){if(n===null)throw new Error(`WebGL2: failed to create ${e}`);return n}var or=class n{name="webgl2";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;spriteProg;sceneProg;smoothProg;shadowProg;bent;boardProg;lightsProg;lightsSizeLoc;brightProg;blurProg;finishProg;compositeProg;compositeRectLoc;finishUbo;rectVbo;rectSize=0;boardVao;lightVao;looseVbo;samplers;linear;shadowMap;farMap;noShadow;picture;side="picture";frame=0;spriteUbo;frameUbo;drawUbo;spriteVao;spriteVbo;spriteIbo;emptyVao;spriteVboSize=0;spriteIboSize=0;outputCleared=!1;outW=0;outH=0;static create(e,t,r){let s=e.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,...r&&{powerPreference:r}});if(!s)throw new Error("WebGL2 is not available in this browser");let i=new n(s);return e.addEventListener("webglcontextlost",()=>{i.lostReason||i.destroyed||(i.lostReason="WebGL2 context lost",t.onLost(i.lostReason))}),i}lostReason;destroyed=!1;gl;constructor(e){this.gl=e;let t=e.getExtension("WEBGL_debug_renderer_info");this.notes.push(`renderer: ${t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER)}`),this.spriteProg=Pe(e,oi,ii,"sprite"),this.smoothProg=Pe(e,ci,ai,"sprite-smooth"),this.sceneProg=Pe(e,We(tr),We(er),"scene3d"),this.shadowProg=Pe(e,We(tr,`#define SHADOW
`),We(er,`#define SHADOW
`),"shadow"),this.boardProg=Pe(e,We(Js),We(Zs),"billboard"),this.lightsProg=Pe(e,si,ni,"lights2d"),this.lightsSizeLoc=e.getUniformLocation(this.lightsProg,"uSize"),this.brightProg=Pe(e,Qt,an.replace("precision",`#define BRIGHT
precision`),"bright"),this.blurProg=Pe(e,Qt,an,"blur"),this.finishProg=Pe(e,Qt,ti,"finish"),this.compositeProg=Pe(e,ei,Qs,"composite"),this.compositeRectLoc=e.getUniformLocation(this.compositeProg,"uRect");let r=[[this.spriteProg,"SpriteUniforms",0],[this.smoothProg,"SpriteUniforms",0],[this.sceneProg,"Frame",1],[this.shadowProg,"Frame",1],[this.boardProg,"Frame",1],[this.sceneProg,"Draw",2],[this.shadowProg,"Draw",2],[this.finishProg,"Finish",3]];for(let[a,c,u]of r)e.uniformBlockBinding(a,e.getUniformBlockIndex(a,c),u);let s=[[this.spriteProg,"uAtlas",0],[this.smoothProg,"uAtlas",0],[this.sceneProg,"uTex",0],[this.sceneProg,"uShadow",1],[this.sceneProg,"uMirror",3],[this.sceneProg,"uBeyond",4],[this.sceneProg,"uGlow",5],[this.sceneProg,"uFar",6],[this.shadowProg,"uTex",0],[this.boardProg,"uTex",0],[this.compositeProg,"uSrc",0],[this.brightProg,"uSrc",0],[this.blurProg,"uSrc",0],[this.finishProg,"uSrc",0],[this.finishProg,"uGlow",1]];for(let[a,c,u]of s)e.useProgram(a),e.uniform1i(e.getUniformLocation(a,c),u);this.spriteUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.spriteUbo),e.bufferData(e.UNIFORM_BUFFER,16,e.DYNAMIC_DRAW),this.frameUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.frameUbo),e.bufferData(e.UNIFORM_BUFFER,Oe,e.DYNAMIC_DRAW),this.drawUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.drawUbo),e.bufferData(e.UNIFORM_BUFFER,gt,e.DYNAMIC_DRAW),this.finishUbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.finishUbo),e.bufferData(e.UNIFORM_BUFFER,576,e.DYNAMIC_DRAW),this.spriteVao=z(e.createVertexArray(),"vao"),this.spriteVbo=z(e.createBuffer(),"buffer"),this.spriteIbo=z(e.createBuffer(),"buffer"),e.bindVertexArray(this.spriteVao),e.bindBuffer(e.ARRAY_BUFFER,this.spriteVbo),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,this.spriteIbo),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,Ae,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,Ae,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Ae,16),this.rectVbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.rectVbo),e.vertexAttribIPointer(3,4,e.UNSIGNED_SHORT,nt,0),e.bindVertexArray(null),this.emptyVao=z(e.createVertexArray(),"vao"),this.looseVbo=z(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.looseVbo),this.boardVao=z(e.createVertexArray(),"vao"),e.bindVertexArray(this.boardVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,3,e.FLOAT,!1,Ue,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,Ue,12),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Ue,20),this.lightVao=z(e.createVertexArray(),"vao"),e.bindVertexArray(this.lightVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,2,e.FLOAT,!1,28,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,28,8),e.vertexAttribPointer(2,3,e.FLOAT,!1,28,16),e.bindVertexArray(null);let i=e.getExtension("EXT_texture_filter_anisotropic"),o=(a,c,u)=>{let l=z(e.createSampler(),"sampler");e.samplerParameteri(l,e.TEXTURE_MAG_FILTER,a?e.LINEAR:e.NEAREST),e.samplerParameteri(l,e.TEXTURE_MIN_FILTER,a?u?e.LINEAR_MIPMAP_LINEAR:e.LINEAR:e.NEAREST);let d=c?e.REPEAT:e.CLAMP_TO_EDGE;return e.samplerParameteri(l,e.TEXTURE_WRAP_S,d),e.samplerParameteri(l,e.TEXTURE_WRAP_T,d),u&&i&&e.samplerParameterf(l,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,e.getParameter(i.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),l};this.samplers=[o(!1,!1,!1),o(!1,!0,!1),o(!0,!1,!0),o(!0,!0,!0)],this.linear=o(!0,!1,!1),this.noShadow=this.depthTexture(1,1,!0),this.black=this.uploadTexture({width:1,height:1,data:new Uint8Array(4)},!1,!1),this.white={texture:this.uploadTexture({width:1,height:1,data:new Uint8Array([255,255,255,255])},!1,!1),repeat:!1}}bending(){if(this.bent)return this.bent;let e=this.gl,t=(s,i)=>{let o=Pe(e,We(tr,`#define BENT
${i}`),We(er,i),s);e.uniformBlockBinding(o,e.getUniformBlockIndex(o,"Frame"),1),e.uniformBlockBinding(o,e.getUniformBlockIndex(o,"Draw"),2),e.useProgram(o);for(let[a,c]of[["uTex",0],["uShadow",1],["uBones",2],["uMirror",3],["uBeyond",4],["uGlow",5],["uFar",6]])e.uniform1i(e.getUniformLocation(o,a),c);return o},r=z(e.createTexture(),"texture");return e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAX_LEVEL,0),this.bent={scene:t("scene3d-bent",""),shadow:t("shadow-bent",`#define SHADOW
`),bones:r},this.bent}writeBones(e,t){let r=this.gl,s=Math.ceil(t/un),i=s*un*Fe,o=e;o.length<i&&(o=new Float32Array(i),o.set(e)),this.source(2,this.bending().bones,null),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.texImage2D(r.TEXTURE_2D,0,r.RGBA32F,un*3,s,0,r.RGBA,r.FLOAT,o),r.activeTexture(r.TEXTURE0)}uploadTexture(e,t,r){let s=this.gl,i=z(s.createTexture(),"texture");s.bindTexture(s.TEXTURE_2D,i),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,e.width,e.height,0,s.RGBA,s.UNSIGNED_BYTE,e.data),r?sr(e).forEach((a,c)=>{s.texImage2D(s.TEXTURE_2D,c+1,s.RGBA8,a.width,a.height,0,s.RGBA,s.UNSIGNED_BYTE,a.data)}):s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAX_LEVEL,0),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.NEAREST);let o=t?s.REPEAT:s.CLAMP_TO_EDGE;return s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,o),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,o),i}depthTexture(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0);let i=z(s.createTexture(),"texture");return s.bindTexture(s.TEXTURE_2D,i),s.texStorage2D(s.TEXTURE_2D,1,s.DEPTH_COMPONENT24,e,t),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),r&&(s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_FUNC,s.LEQUAL)),i}createTexture(e,t,r,s){this.textures.set(e,{texture:this.uploadTexture(t,r,s),repeat:r})}destroyTexture(e){let t=this.textures.get(e);t&&this.gl.deleteTexture(t.texture),this.textures.delete(e)}createMesh(e,t){let r=this.gl,s=z(r.createVertexArray(),"vao"),i=z(r.createBuffer(),"buffer"),o=z(r.createBuffer(),"buffer");r.bindVertexArray(s),r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferData(r.ARRAY_BUFFER,t.vertices,r.STATIC_DRAW),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,o),r.bufferData(r.ELEMENT_ARRAY_BUFFER,t.indices,r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,3,r.FLOAT,!1,36,0),r.enableVertexAttribArray(1),r.vertexAttribPointer(1,3,r.FLOAT,!1,36,12),r.enableVertexAttribArray(2),r.vertexAttribPointer(2,2,r.FLOAT,!1,36,24),r.enableVertexAttribArray(3),r.vertexAttribPointer(3,4,r.UNSIGNED_BYTE,!0,36,32);let a;t.skin&&(this.bending(),a=z(r.createBuffer(),"buffer"),r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferData(r.ARRAY_BUFFER,t.skin.bends,r.STATIC_DRAW),r.enableVertexAttribArray(4),r.vertexAttribIPointer(4,4,r.UNSIGNED_BYTE,8,0),r.enableVertexAttribArray(5),r.vertexAttribPointer(5,4,r.UNSIGNED_BYTE,!0,8,4)),r.bindVertexArray(null);let c=t.indices instanceof Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT;this.meshes.set(e,{vao:s,vbo:i,ibo:o,skin:a,indexType:c,indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t&&(this.gl.deleteVertexArray(t.vao),this.gl.deleteBuffer(t.vbo),this.gl.deleteBuffer(t.ibo),t.skin&&this.gl.deleteBuffer(t.skin)),this.meshes.delete(e)}shadows(e){return this.shadowMap?.width!==e&&(this.shadowMap=this.depthPicture(this.shadowMap,e,e,!0)),this.shadowMap}depthPicture(e,t,r,s){let i=this.gl;e&&(i.deleteFramebuffer(e.fbo),i.deleteTexture(e.depth));let o=this.depthTexture(t,r,s),a=z(i.createFramebuffer(),"framebuffer");if(i.bindFramebuffer(i.FRAMEBUFFER,a),i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,o,0),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer for shadows");return{fbo:a,depth:o,width:t,height:r}}target(e,t,r){let s=`${e}${t}x${r}`,i=this.targets.get(s);if(i)return this.targets.delete(s),this.targets.set(s,i),i.used=this.frame,i;let o=this.gl;o.activeTexture(o.TEXTURE0);let a=e==="many"?Math.min(4,o.getParameter(o.MAX_SAMPLES)):0,c=z(o.createFramebuffer(),"framebuffer");o.bindFramebuffer(o.FRAMEBUFFER,c);let u=(f,p)=>{let g=z(o.createRenderbuffer(),"renderbuffer");return o.bindRenderbuffer(o.RENDERBUFFER,g),a?o.renderbufferStorageMultisample(o.RENDERBUFFER,a,f,t,r):o.renderbufferStorage(o.RENDERBUFFER,f,t,r),o.framebufferRenderbuffer(o.FRAMEBUFFER,p,o.RENDERBUFFER,g),g},l=[],d;if(a?l.push(u(o.RGBA8,o.COLOR_ATTACHMENT0)):(d=z(o.createTexture(),"texture"),o.bindTexture(o.TEXTURE_2D,d),o.texStorage2D(o.TEXTURE_2D,1,o.RGBA8,t,r),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,d,0)),(a||e==="scene"||e==="mirror"||e==="beyond")&&l.push(u(o.DEPTH_COMPONENT24,o.DEPTH_ATTACHMENT)),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer");o.bindFramebuffer(o.FRAMEBUFFER,null),i={fbo:c,color:d,buffers:l,width:t,height:r,used:this.frame},this.targets.set(s,i);for(let[f,p]of this.targets){if(this.targets.size<=du)break;if(p.used!==this.frame){o.deleteFramebuffer(p.fbo),p.color&&o.deleteTexture(p.color);for(let g of p.buffers)o.deleteRenderbuffer(g);this.targets.delete(f)}}return i}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){this.outW=e,this.outH=t,this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++}bindTarget(e,t,r){let s=this.gl;s.bindFramebuffer(s.FRAMEBUFFER,e.fbo),s.viewport(0,0,e.width,e.height);let[i,o,a,c]=t===void 0?[0,0,0,0]:nr(t);s.clearColor(i*c,o*c,a*c,c),s.clearDepth(1),s.depthMask(!0),s.clear(s.COLOR_BUFFER_BIT|(r?s.DEPTH_BUFFER_BIT:0))}composite(e,t,r="over"){let s=this.gl,i=this.picture;if(i){let o=this.target(this.side,i.width,i.height);s.bindFramebuffer(s.FRAMEBUFFER,o.fbo),s.viewport(0,0,o.width,o.height),this.lay(e,[-1,-1,1,1],r,i.smooth&&e.height!==o.height)}else s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,this.outW,this.outH),this.lay(e,t,r,!1)}lay(e,t,r,s){let i=this.gl;if(!e.color)throw new Error("WebGL2: a target that cannot be read");this.outputCleared||(i.clearColor(0,0,0,1),i.clear(i.COLOR_BUFFER_BIT),this.outputCleared=!0),i.disable(i.DEPTH_TEST),i.disable(i.CULL_FACE),i.enable(i.BLEND),r==="light"?i.blendFuncSeparate(i.DST_COLOR,i.ZERO,i.ZERO,i.ONE):i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA),i.useProgram(this.compositeProg),i.uniform4f(this.compositeRectLoc,t[0],t[1],t[2],t[3]),this.source(0,e.color,s?this.linear:null),this.four()}source(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,t),s.bindSampler(e,r)}four(){let e=this.gl;e.bindVertexArray(this.emptyVao),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null),e.bindSampler(0,null),e.bindSampler(1,null)}blend(e){let t=this.gl;e===1?t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ZERO,t.ONE):t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA)}spritePass({batch:e,width:t,height:r,filter:s,clear:i,textureFor:o,rect:a}){let c=this.gl,{header:u}=e,l=this.target("pass",t,r);if(this.bindTarget(l,i,!1),c.disable(c.DEPTH_TEST),c.disable(c.CULL_FACE),e.indexCount>0){c.useProgram(s==="none"?this.spriteProg:this.smoothProg),c.bindBuffer(c.UNIFORM_BUFFER,this.spriteUbo),c.bufferSubData(c.UNIFORM_BUFFER,0,new Float32Array([u.virtualWidth,u.virtualHeight,s==="smooth"?1:0,0])),c.bindBufferBase(c.UNIFORM_BUFFER,0,this.spriteUbo),c.bindVertexArray(this.spriteVao),this.giveRects(s==="none"?void 0:e);let d=e.vertexCount*Ae;c.bindBuffer(c.ARRAY_BUFFER,this.spriteVbo),d>this.spriteVboSize&&(this.spriteVboSize=2**Math.ceil(Math.log2(d)),c.bufferData(c.ARRAY_BUFFER,this.spriteVboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ARRAY_BUFFER,0,e.vertices,0,e.vertexCount*(Ae/4));let f=e.indexCount*4;f>this.spriteIboSize&&(this.spriteIboSize=2**Math.ceil(Math.log2(f)),c.bufferData(c.ELEMENT_ARRAY_BUFFER,this.spriteIboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ELEMENT_ARRAY_BUFFER,0,e.indices,0,e.indexCount),c.enable(c.BLEND),c.activeTexture(c.TEXTURE0);for(let p of e.batches){let g=this.textures.get(o(p.atlasId));g&&(this.blend(p.blend),c.bindTexture(c.TEXTURE_2D,g.texture),c.drawElements(c.TRIANGLES,p.indexCount,c.UNSIGNED_INT,p.firstIndex*4))}c.bindVertexArray(null)}this.composite(l,a)}giveRects(e){let t=this.gl;if(!e?.rects){t.disableVertexAttribArray(3);return}t.enableVertexAttribArray(3),t.bindBuffer(t.ARRAY_BUFFER,this.rectVbo);let r=e.vertexCount*nt;r>this.rectSize&&(this.rectSize=2**Math.ceil(Math.log2(r)),t.bufferData(t.ARRAY_BUFFER,this.rectSize,t.DYNAMIC_DRAW)),t.bufferSubData(t.ARRAY_BUFFER,0,e.rects,0,e.vertexCount*4)}scenePass(e){let t=this.gl;t.enable(t.DEPTH_TEST),t.depthFunc(t.LESS),t.depthMask(!0),t.disable(t.BLEND),t.frontFace(t.CCW),t.cullFace(t.BACK),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms),t.bindBufferBase(t.UNIFORM_BUFFER,1,this.frameUbo),this.source(3,this.black,null),this.source(4,this.black,null),t.bindBufferBase(t.UNIFORM_BUFFER,2,this.drawUbo),e.boneCount>0&&this.writeBones(e.bones,e.boneCount);let r=this.noShadow;if(e.shadowSize>0){let o=this.shadows(e.shadowSize);this.source(1,this.noShadow,null),this.drawDepth(o,e,"sun"),r=o.depth}if(this.source(6,this.black,null),e.far&&((this.farMap?.width!==e.width||this.farMap.height!==e.height)&&(this.farMap=this.depthPicture(this.farMap,e.width,e.height,!1)),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.far),this.drawDepth(this.farMap,e,"far"),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms),this.source(6,this.farMap.depth,null)),e.mirrored){let{width:o,height:a,here:c,beyond:u}=e.mirrored;this.source(1,r,null),[this.drawMirrored("mirror",o,a,c,e),u&&this.drawMirrored("beyond",o,a,u,e)].forEach((d,f)=>{d?.color&&this.source(3+f,d.color,this.linear)}),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms)}let s=this.target("scene",e.width,e.height),i=e.antialias?this.target("many",e.width,e.height):s;this.bindTarget(i,e.clear,!0),this.source(1,r,null),this.drawMeshes(e,"here"),e.billboards&&this.drawBillboards(e.billboards,e),t.bindVertexArray(null);for(let o of[0,3,4,5,6])t.bindSampler(o,null);i!==s&&(t.bindFramebuffer(t.READ_FRAMEBUFFER,i.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,s.fbo),t.blitFramebuffer(0,0,s.width,s.height,0,0,s.width,s.height,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null)),this.composite(s,e.rect)}drawDepth(e,t,r){let s=this.gl;s.bindFramebuffer(s.FRAMEBUFFER,e.fbo),s.viewport(0,0,e.width,e.height),s.clearDepth(1),s.clear(s.DEPTH_BUFFER_BIT),this.drawMeshes(t,r)}drawMirrored(e,t,r,s,i){let o=this.gl,a=this.target(e,t,r);return this.bindTarget(a,i.clear,!0),o.bindBuffer(o.UNIFORM_BUFFER,this.frameUbo),o.bufferSubData(o.UNIFORM_BUFFER,0,s),this.drawMeshes(i,e,!0),i.billboards&&e==="mirror"&&this.drawBillboards(i.billboards,i),a}drawMeshes(e,t,r=t==="sun"){let s=this.gl,i=t==="sun"||t==="far",o=i?this.shadowProg:this.sceneProg,a=this.bent&&(i?this.bent.shadow:this.bent.scene),c,u=Ce/4;e.draws.forEach((l,d)=>{let f=this.meshes.get(l.meshHandle);if(!f||!rr(t,l))return;let p=l.bent&&a?a:o;p!==c&&s.useProgram(p),c=p;let g=l.textureHandle&&this.textures.get(l.textureHandle)||this.white;l.doubleSided||r?s.disable(s.CULL_FACE):s.enable(s.CULL_FACE),s.bindBuffer(s.UNIFORM_BUFFER,this.drawUbo),s.bufferSubData(s.UNIFORM_BUFFER,0,e.drawUniforms,d*u,gt/4);let h=e.smooth&&g!==this.white,m=this.samplers[(h?2:0)+(g.repeat?1:0)]??null,y=l.glowHandle&&this.textures.get(l.glowHandle)?.texture||this.black;i||this.source(5,y,m),this.source(0,g.texture,m),s.bindVertexArray(f.vao),s.drawElements(s.TRIANGLES,f.indexCount,f.indexType,0)})}drawBillboards(e,t){let r=this.gl;r.useProgram(this.boardProg),r.bindVertexArray(this.boardVao),r.bindBuffer(r.ARRAY_BUFFER,this.looseVbo),r.bufferData(r.ARRAY_BUFFER,e.vertices,r.STREAM_DRAW,0,e.vertexCount*(Ue/4)),r.disable(r.CULL_FACE),r.enable(r.BLEND),r.depthMask(!1);for(let s of e.batches){let i=s.atlasId===0?this.white:this.textures.get(t.textureFor(s.atlasId));i&&(this.blend(s.blend),this.source(0,i.texture,t.smooth?this.linear:null),r.drawArrays(r.TRIANGLES,s.firstIndex,s.indexCount))}r.depthMask(!0),r.disable(r.BLEND)}lightsPass(e){let t=this.gl,r=this.target("pass",e.width,e.height);this.bindTarget(r,(e.ambient|4278190080)>>>0,!1),t.disable(t.DEPTH_TEST),t.disable(t.CULL_FACE),e.vertexCount>0&&(t.useProgram(this.lightsProg),t.uniform2f(this.lightsSizeLoc,e.virtualWidth,e.virtualHeight),t.bindVertexArray(this.lightVao),t.bindBuffer(t.ARRAY_BUFFER,this.looseVbo),t.bufferData(t.ARRAY_BUFFER,e.vertices,t.STREAM_DRAW,0,e.vertexCount*(28/4)),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),t.drawArrays(t.TRIANGLES,0,e.vertexCount),t.bindVertexArray(null)),this.composite(r,e.rect,"light")}finishPass({uniforms:e,glow:t}){let r=this.gl,s=this.picture;if(!s)throw new Error("a finish needs a picture");let i=this.target(this.side,s.width,s.height);if(!i.color)return;this.outputCleared||(this.bindTarget(i,4278190080,!1),this.outputCleared=!0),r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.BLEND);let o=i.color;if(t){let c=this.target("glow",t.width,t.height),u=this.target("blur",t.width,t.height),l=(d,f,p,g,h,m)=>{r.bindFramebuffer(r.FRAMEBUFFER,p.fbo),r.viewport(0,0,p.width,p.height),r.useProgram(d),r.uniform4f(r.getUniformLocation(d,"uStep"),g,h,m,0),f.color&&this.source(0,f.color,this.linear),this.four()};l(this.brightProg,i,c,1/t.width,1/t.height,t.threshold),l(this.blurProg,c,u,t.stride/t.width,0,0),l(this.blurProg,u,c,0,t.stride/t.height,0),c.color&&(o=c.color)}this.side=this.side==="picture"?"other":"picture";let a=this.target(this.side,s.width,s.height);r.bindFramebuffer(r.FRAMEBUFFER,a.fbo),r.viewport(0,0,a.width,a.height),r.useProgram(this.finishProg),r.bindBuffer(r.UNIFORM_BUFFER,this.finishUbo),r.bufferSubData(r.UNIFORM_BUFFER,0,e),r.bindBufferBase(r.UNIFORM_BUFFER,3,this.finishUbo),this.source(0,i.color,null),this.source(1,o,this.linear),this.four()}async endFrame(e){let t=this.gl,r=this.picture;if(r&&this.outputCleared){let u=this.target(this.side,r.width,r.height);this.picture=void 0,this.outputCleared=!1,t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),this.lay(u,r.rect,"over",r.smooth)}if(this.outputCleared||(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)),!e)return;let s=t.getError();if(s!==t.NO_ERROR)throw new Error(`WebGL2 error 0x${s.toString(16)} during the frame`);let i=this.outW,o=this.outH,a=new Uint8Array(i*o*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,i,o,t.RGBA,t.UNSIGNED_BYTE,a);let c=new Uint8Array(i*o*4);for(let u=0;u<o;u++)c.set(a.subarray((o-1-u)*i*4,(o-u)*i*4),u*i*4);for(let u=3;u<c.length;u+=4)c[u]=255;return{width:i,height:o,data:c}}isLost(){return Promise.resolve(this.gl.isContextLost())}destroy(){this.destroyed=!0,this.gl.isContextLost()||this.gl.getExtension("WEBGL_lose_context")?.loseContext()}};var pi=`// Upscales a low-resolution pass target onto the output with nearest sampling.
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
`;var gi=`// What changes a whole picture: the lights of a 2D picture, glow, vignette, grain, a fade, and the colours of a palette.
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
`;var bi=`// Retro 3D scene pass: vertex snapping, light for each corner or each pixel, shadows,
// affine/perspective texture blend, linear fog, colour quantisation and ordered dithering.
struct Frame {
  view: mat4x4f,
  proj: mat4x4f,
  fogColor: vec4f,
  fogParams: vec4f,
  ambient: vec4f,
  lightDir: vec4f,
  lightColor: vec4f,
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
  flags: vec4f, // 1 unlit + 2 a window + 4 without fog, repeats of the texture in a metre, first bone, how strongly it shines by itself
  skin: vec4f,  // relief, gloss, metal, how far the wind moves it
};
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var shadowTex: texture_depth_2d;
@group(0) @binding(2) var shadowSampler: sampler_comparison;
@group(0) @binding(3) var mirrorTex: texture_2d<f32>;
@group(0) @binding(4) var beyondTex: texture_2d<f32>;
@group(0) @binding(5) var mirrorSampler: sampler;
@group(0) @binding(6) var farTex: texture_depth_2d;
@group(1) @binding(0) var tex: texture_2d<f32>;
@group(1) @binding(1) var texSampler: sampler;
@group(1) @binding(2) var glowTex: texture_2d<f32>;
@group(2) @binding(0) var<uniform> draw: Draw;
@group(2) @binding(1) var<storage, read> bones: array<mat3x4f>;

struct VsOut {
  @builtin(position) pos: vec4f,
  @location(0) uvp: vec2f,
  @location(1) uvw: vec3f,
  @location(2) color: vec4f,
  @location(3) fog: f32,
  @location(4) lit: vec3f,
  @location(5) sun: vec3f,
  @location(6) world: vec3f,
  @location(7) normal: vec3f,
  @location(8) shadow: vec3f,
  // 1 it is lit, 2 it is a window; and how strongly it shines by itself.
  @location(9) @interpolate(flat) look: vec2f,
  // Relief, gloss, metal; the wind has done its part.
  @location(10) @interpolate(flat) skin: vec4f,
};

// The light in the shade: the colour of the sky for what looks up, that of the ground for what looks down.
fn shade(n: vec3f) -> vec3f {
  return mix(frame.ground.rgb, frame.ambient.rgb, n.y * 0.5 + 0.5);
}

// What the lamps add: (reach) x (cone) x (how much a side is turned to them).
fn lampLight(at: vec3f, n: vec3f) -> vec3f {
  var sum = vec3f(0.0);
  let count = i32(frame.shadow2.z);
  for (var i = 0; i < count; i++) {
    let place = frame.lamps[i * 3];
    let cone = frame.lamps[i * 3 + 1];
    let to = place.xyz - at;
    let d = length(to);
    let near = clamp(1.0 - (d * d) / (place.w * place.w), 0.0, 1.0);
    let l = to / max(d, 1e-4);
    var inside = 1.0;
    if (cone.w > -1.0) {
      inside = smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
    }
    sum += frame.lamps[i * 3 + 2].rgb * (near * near * inside * max(dot(n, l), 0.0));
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
  if (draw.skin.w <= 0.0) {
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

fn corner(position: vec3f, normal: vec3f, uv: vec2f, vcolor: vec4f, world: vec4f, facing: vec3f) -> VsOut {
  let viewPos = frame.view * world;
  var clip = frame.proj * viewPos;
  let res = frame.style2.yz;
  let snap = frame.style.x;
  if (snap > 0.0 && clip.w > 0.0) {
    let px = (clip.xy / clip.w * 0.5 + 0.5) * res;
    let snapped = floor(px / snap + 0.5) * snap;
    clip = vec4f((snapped / res * 2.0 - 1.0) * clip.w, clip.z, clip.w);
  }
  var o: VsOut;
  o.color = vec4f(vcolor.rgb * draw.tint.rgb, vcolor.a * draw.tint.a);
  o.world = world.xyz;
  let n = normalize(facing);
  o.normal = n;
  o.skin = draw.skin;
  let kind = u32(draw.flags.x);
  let window = select(0.0, 2.0, (kind & 2u) != 0u);
  let isLit = frame.ambient.w > 0.5 && (kind & 1u) == 0u;
  o.look = vec2f(select(0.0, 1.0, isLit) + window, draw.flags.w);
  o.lit = o.color.rgb;
  o.sun = vec3f(0.0);
  o.shadow = vec3f(0.0);
  if (isLit) {
    if (frame.style2.w < 0.5) {
      o.lit = o.color.rgb * (shade(n) + lampLight(world.xyz, n));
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
  o.fog = select(0.0, (-viewPos.z - frame.fogParams.x) / (frame.fogParams.y - frame.fogParams.x), foggy);
  return o;
}

fn bayer4(p: vec2u) -> f32 {
  var m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[(p.y % 4u) * 4u + (p.x % 4u)] + 0.5) / 16.0;
}

fn free(uv: vec2f, depth: f32) -> f32 {
  return textureSampleCompareLevel(shadowTex, shadowSampler, uv, depth);
}

// How much of the sun gets through the air between the eye and here: a few looks at its picture, not at the same places in neighbouring pixels.
fn sunBetween(way: vec3f, far: f32, pixel: vec2f) -> f32 {
  let reach = min(far, frame.fogParams.z);
  var open = 0.0;
  let first = fract(52.9829189 * fract(dot(pixel, vec2f(0.06711056, 0.00583715))));
  for (var i = 0; i < 16; i++) {
    let at = frame.shadowMat * vec4f(frame.eye.xyz + way * (reach * (f32(i) + first) / 16.0), 1.0);
    if (max(abs(at.x), abs(at.y)) < 1.0 && at.z < 1.0) {
      open += free(vec2f(at.x * 0.5 + 0.5, 0.5 - at.y * 0.5), at.z);
    } else {
      open += 1.0;
    }
  }
  return open / 16.0;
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
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        open += free(uv + vec2f(f32(x), f32(y)) * frame.shadow2.y, depth);
      }
    }
    open /= 9.0;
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
  let jitter = bayer4(vec2u(i.pos.xy)) - 0.5;
  var seen = vec4f(0.0);
  var sum = 0.0;
  for (var s = -6; s <= 6; s++) {
    let k = (f32(s) + jitter) / 6.0;
    let much = 1.0 - abs(k) * 0.85;
    let m = textureSampleLevel(mirrorTex, mirrorSampler, at - vec2f(0.0, k * spread), 0.0);
    let bright = max(m.r, max(m.g, m.b));
    seen += vec4f(m.rgb * (1.0 + 1.5 * bright * bright * (1.0 - pool)), m.a) * much;
    sum += much;
  }
  seen = mix(seen / sum, textureSampleLevel(beyondTex, mirrorSampler, at, 0.0), through);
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
  let far = -(frame.view * vec4f(world, 1.0)).z;
  let reach = clamp(far * 0.06, 0.5, 5.0);
  let turn = 6.2832 * fract(52.9829189 * fract(dot(pixel, vec2f(0.06711056, 0.00583715))));
  let a = normalize(select(cross(n, vec3f(1.0, 0.0, 0.0)), cross(n, vec3f(0.0, 1.0, 0.0)), abs(n.y) < 0.9));
  let b = cross(n, a);
  var closed = 0.0;
  for (var i = 0; i < 12; i++) {
    let k = (f32(i) + 0.5) / 12.0;
    let w = f32(i) * 2.39996 + turn;
    let to = (a * cos(w) + b * sin(w)) * sqrt(k) + n * sqrt(1.0 - k);
    let at = frame.proj * frame.view * vec4f(world + to * reach * (0.2 + 0.8 * fract(k * 7.0 + 0.3)), 1.0);
    let uv = vec2f(at.x / at.w * 0.5 + 0.5, 0.5 - at.y / at.w * 0.5);
    if (at.w <= 0.0 || min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) >= 1.0) {
      continue;
    }
    let gap = at.w - frame.proj[3].z / (textureLoad(farTex, vec2i(uv * frame.style2.yz), 0) + frame.proj[2].z);
    if (gap > 0.02 + far * 0.004) {
      closed += 1.0 - smoothstep(reach, reach * 2.0, gap);
    }
  }
  return 1.0 - closed / 12.0;
}

// All the light on a surface with depth and gloss: what it scatters in its own colour, and what it throws back.
fn surface(own: vec3f, n: vec3f, bright: f32, sunny: f32, world: vec3f, skin: vec4f, open: f32) -> vec3f {
  let v = normalize(frame.eye.xyz - world);
  let wetness = frame.wet.y * 0.3 * clamp(n.y * 0.5 + 0.7, 0.0, 1.0);
  let gloss = clamp(skin.y * mix(0.7, 1.1, bright) + select(0.0, wetness, skin.y > 0.0), 0.0, 0.92);
  let dull = 1.0 - gloss;
  let back = mix(vec3f(0.04), own, skin.z);
  let soft = own * (1.0 - skin.z * 0.85);
  var sum = soft * (shade(n) * open + lampLight(world, n) * (0.4 + 0.6 * open)) + frame.lightColor.rgb * sunny * (soft * max(dot(n, frame.lightDir.xyz), 0.0) + select(vec3f(0.0), spark(n, v, frame.lightDir.xyz, dull, back), gloss > 0.0));
  if (gloss <= 0.0) {
    return sum;
  }
  let count = i32(frame.shadow2.z);
  for (var i = 0; i < count; i++) {
    let place = frame.lamps[i * 3];
    let cone = frame.lamps[i * 3 + 1];
    let to = place.xyz - world;
    let d = length(to);
    let near = clamp(1.0 - (d * d) / (place.w * place.w), 0.0, 1.0);
    let l = to / max(d, 1e-4);
    var inside = 1.0;
    if (cone.w > -1.0) {
      inside = smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
    }
    if (near * inside > 0.0) {
      sum += frame.lamps[i * 3 + 2].rgb * near * near * inside * spark(n, v, l, dull, back);
    }
  }
  // The sky and the ground in it, more of them where it is seen aslant.
  let edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
  return sum + shade(reflect(-v, n)) * (back + (max(vec3f(gloss), back) - back) * edge) * gloss * bright * 1.6 * open;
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
    let off = sqrt(max(dot(l, l) - along * along, 0.0) + 0.04);
    let near = clamp(1.0 - (off * off) / (place.w * place.w), 0.0, 1.0);
    sum += frame.lamps[i * 3 + 2].rgb * (near * near * near * (atan((far - along) / off) + atan(along / off)) / (off + 0.5) * 0.13);
  }
  return sum * frame.shadow2.w;
}

@fragment
fn fs(i: VsOut) -> @location(0) vec4f {
  let uvAffine = i.uvw.xy / i.uvw.z;
  let uv = mix(i.uvp, uvAffine, frame.style.y);
  let t = textureSample(tex, texSampler, uv);
  let glow = textureSample(glowTex, texSampler, uv).rgb * i.look.y;
  let a = t.a * i.color.a;
  let ux = dpdx(uv);
  let uy = dpdy(uv);
  let px = dpdx(i.world);
  let py = dpdy(i.world);
  // A mirrored picture has only what stands above the ground.
  if (a < 0.5 || (frame.wet2.y > 0.5 && i.world.y < frame.wet.x + 0.02)) {
    discard;
  }
  var worked = false;
  var lit = i.lit + i.sun * sunHere(i.shadow);
  if (frame.style2.w > 0.5 && i.look.x % 2.0 > 0.5) {
    var n = normalize(i.normal);
    if (i.skin.x + i.skin.y > 0.0 && frame.wet2.y < 0.5) {
      if (dot(n, frame.eye.xyz - i.world) < 0.0) {
        n = -n;
      }
      let bright = dot(t.rgb, vec3f(0.3, 0.59, 0.11));
      if (i.skin.x > 0.0) {
        n = rough(n, uv, bright, vec2f(textureDimensions(tex)), ux, uy, px, py, i.skin.x);
      }
      lit = surface(t.rgb * i.color.rgb, n, bright, sunHere(i.shadow), i.world, i.skin, openHere(n, i.world, floor(i.pos.xy)));
      worked = true;
    } else {
      let sun = max(dot(n, frame.lightDir.xyz), 0.0);
      lit = i.color.rgb * (shade(n) + lampLight(i.world, n) + frame.lightColor.rgb * sun * sunHere(i.shadow));
    }
  }
  var c = wetted(select(t.rgb * lit, lit, worked), t.rgb, a, i) + glow;
  c = mix(c, frame.fogColor.rgb, clamp(i.fog, 0.0, 1.0));
  if (frame.shadow2.w > 0.0 && frame.wet2.y < 0.5) {
    c += air(i.world, floor(i.pos.xy));
  }
  let bits = frame.style.z;
  if (bits > 0.5) {
    let levels = exp2(bits) - 1.0;
    var d = 0.0;
    if (frame.style.w > 0.5) {
      d = (bayer4(vec2u(i.pos.xy)) - 0.5) * frame.style2.x;
    }
    c = clamp(floor(clamp(c, vec3f(0.0), vec3f(1.0)) * levels + 0.5 + d) / levels, vec3f(0.0), vec3f(1.0));
  }
  return vec4f(c, 1.0);
}

// The picture that the sun takes, and the one that the camera takes beforehand: only how far away everything is.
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
`;var yi=`// 2D sprite pass: vertices arrive in virtual pixels (y down).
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
`;var bu=4,wi=5e3,yu=100;function vi(n){return new Promise((e,t)=>{let r=setTimeout(()=>t(new Error(`the browser gave no answer about WebGPU in ${wi/1e3} seconds`)),wi);n.then(e,t).finally(()=>clearTimeout(r))})}var ke="rgba8unorm",xi=4,Ze="depth24plus",Ve=class{buffer;device;usage;label;constructor(e,t,r){this.device=e,this.usage=t,this.label=r}ensure(e){if(!this.buffer||this.buffer.size<e){this.buffer?.destroy();let t=Math.max(1024,2**Math.ceil(Math.log2(e)));this.buffer=this.device.createBuffer({size:t,usage:this.usage|GPUBufferUsage.COPY_DST,label:this.label})}return this.buffer}},cr=class n{name="webgpu";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;nearestClamp;nearestRepeat;spritePipelines;smoothPipelines;scenePipelines=new Map;makeScenePipelines;shadowPipeline;bentPipelines=new Map;makeBentPipelines;bentShadow;makeShadowPipeline;bones;lightsPipeline;brightPipeline;blurPipeline;finishPipeline;compositePipelines;linearClamp;filteredClamp;filteredRepeat;shadowSampler;shadowMap;noShadow;farMap;compositeLayout;sourceLayout;frameLayout;finishLayout;stepGroups;finishUniforms;lightsUniforms;lightsGroup;rects;loose;picture;side="picture";frame=0;spriteUniforms;spriteUniformGroup;frameUniforms;frameGroup;drawUniforms;drawGroup;drawGroupBuffers=[];compositeUniforms;spriteVertices;spriteIndices;outputTexture;outputCleared=!1;outW=0;outH=0;static async create(e,t,r){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not available in this browser");let s=await vi(navigator.gpu.requestAdapter(r?{powerPreference:r}:void 0));if(!s)throw new Error("no WebGPU adapter");let i=await vi(s.requestDevice()),o=navigator.gpu.getPreferredCanvasFormat();i.pushErrorScope("out-of-memory"),i.pushErrorScope("internal"),i.pushErrorScope("validation");let a;try{a=new n(i,o,t)}catch(f){throw i.destroy(),f}let c=[await i.popErrorScope(),await i.popErrorScope(),await i.popErrorScope()].filter(f=>f!==null),u=[];for(let f of a.modules){let p=await f.getCompilationInfo();for(let g of p.messages)g.type==="error"&&u.push(`${f.label}:${g.lineNum}:${g.linePos} ${g.message}`)}if(c.length>0||u.length>0)throw i.destroy(),new Error(`WebGPU pipeline setup failed: ${[...u,...c.map(f=>f.message)].join("; ")}`);let l=e.getContext("webgpu");if(!l)throw i.destroy(),new Error("could not create a WebGPU canvas context");l.configure({device:i,format:o,alphaMode:"opaque",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC}),a.ctx=l;let d=s.info;return a.notes.push(`adapter: ${d?.vendor||"unknown"} ${d?.architecture||""} ${d?.description||""}`.trim()),d?.isFallbackAdapter&&a.notes.push("WebGPU is running on a software fallback adapter"),i.lost.then(({reason:f,message:p})=>{a.destroyed||(a.lostReason=`WebGPU device lost (${f}: ${p})`,t.onLost(a.lostReason))}),a}lostReason;destroyed=!1;modules=[];device;ctx;format;constructor(e,t,r){this.device=e,this.format=t,e.addEventListener("uncapturederror",T=>{r.onError(`WebGPU error: ${T.error.message}`)}),this.nearestClamp=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.nearestRepeat=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"repeat",addressModeV:"repeat"}),this.linearClamp=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"});let s={magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4};this.filteredClamp=e.createSampler({...s,addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.filteredRepeat=e.createSampler({...s,addressModeU:"repeat",addressModeV:"repeat"}),this.shadowSampler=e.createSampler({magFilter:"linear",minFilter:"linear",compare:"less-equal"});let i=e.createShaderModule({code:yi,label:"sprite.wgsl"}),o=e.createShaderModule({code:bi,label:"scene3d.wgsl"}),a=e.createShaderModule({code:pi,label:"composite.wgsl"}),c=e.createShaderModule({code:gi,label:"finish.wgsl"});this.modules=[i,o,a,c];let u={module:i,entryPoint:"vs",buffers:[{arrayStride:Ae,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"unorm8x4"}]}]},l={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}},d={color:{srcFactor:"src-alpha",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}},f=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),p=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]}),g=e.createPipelineLayout({bindGroupLayouts:[f,p]});this.spritePipelines=[l,d].map((T,P)=>e.createRenderPipeline({label:`sprite-${P}`,layout:g,vertex:u,fragment:{module:i,entryPoint:"fs",targets:[{format:ke,blend:T}]},primitive:{topology:"triangle-list"}}));let h={arrayStride:nt,attributes:[{shaderLocation:3,offset:0,format:"uint16x4"}]};this.smoothPipelines=[l,d].map((T,P)=>e.createRenderPipeline({label:`sprite-smooth-${P}`,layout:g,vertex:{module:i,entryPoint:"smoothVs",buffers:[...u.buffers??[],h]},fragment:{module:i,entryPoint:"smoothFs",targets:[{format:ke,blend:T}]},primitive:{topology:"triangle-list"}}));let m=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"comparison"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth"}}]});this.frameLayout=m;let y=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}}]}),w=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});this.boardTexLayout=w,this.meshTexLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{}}]}),this.drawLayout=y;let b=e.createPipelineLayout({bindGroupLayouts:[m,this.meshTexLayout,y]}),x=e.createPipelineLayout({bindGroupLayouts:[m,w]}),v=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"},{shaderLocation:3,offset:32,format:"unorm8x4"}]}],E=[...v,{arrayStride:8,attributes:[{shaderLocation:4,offset:0,format:"uint8x4"},{shaderLocation:5,offset:4,format:"unorm8x4"}]}],R=(T,P,I)=>e.createRenderPipeline({label:`scene3d-${T}-${P}${I?"-bent":""}`,layout:b,vertex:{module:o,entryPoint:I?"bentVs":"vs",buffers:I?E:v},fragment:{module:o,entryPoint:"fs",targets:[{format:ke}]},primitive:{topology:"triangle-list",cullMode:T,frontFace:"ccw"},depthStencil:{format:Ze,depthWriteEnabled:!0,depthCompare:"less"},multisample:{count:P}});this.makeBentPipelines=T=>[R("back",T,!0),R("none",T,!0)],this.makeScenePipelines=T=>{let P=I=>e.createRenderPipeline({label:`billboard-${T}`,layout:x,vertex:{module:o,entryPoint:"boardVs",buffers:[{arrayStride:Ue,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"unorm8x4"}]}]},fragment:{module:o,entryPoint:"boardFs",targets:[{format:ke,blend:I}]},primitive:{topology:"triangle-list"},depthStencil:{format:Ze,depthWriteEnabled:!1,depthCompare:"less"},multisample:{count:T}});return[R("back",T,!1),R("none",T,!1),P(l),P(d)]},this.scenePipelines.set(1,this.makeScenePipelines(1)),this.makeShadowPipeline=T=>e.createRenderPipeline({label:T?"shadow-bent":"shadow",layout:b,vertex:{module:o,entryPoint:T?"bentSeen":"seen",buffers:T?E:v},fragment:{module:o,entryPoint:"cut",targets:[]},primitive:{topology:"triangle-list"},depthStencil:{format:Ze,depthWriteEnabled:!0,depthCompare:"less"}}),this.shadowPipeline=this.makeShadowPipeline(!1),this.compositeLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});let _=e.createPipelineLayout({bindGroupLayouts:[this.compositeLayout]}),A={srcFactor:"one",dstFactor:"one-minus-src-alpha"},U=(T,P)=>e.createRenderPipeline({label:`composite-${P}`,layout:_,vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:T,blend:P==="over"?{color:A,alpha:A}:{color:{srcFactor:"dst",dstFactor:"zero"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},primitive:{topology:"triangle-strip"}}),F=T=>({over:U(T,"over"),light:U(T,"light")});this.compositePipelines={picture:F(ke),canvas:F(t)},this.sourceLayout=w;let B=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});this.finishLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}}]});let G=(T,P)=>e.createRenderPipeline({label:T,layout:e.createPipelineLayout({bindGroupLayouts:[this.sourceLayout,P]}),vertex:{module:c,entryPoint:"corner"},fragment:{module:c,entryPoint:T,targets:[{format:ke}]},primitive:{topology:"triangle-strip"}});this.brightPipeline=G("bright",B),this.blurPipeline=G("blur",B),this.finishPipeline=G("finish",this.finishLayout);let re=GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST;this.stepGroups=[0,1,2].map(()=>{let T=e.createBuffer({size:16,usage:re});return{buffer:T,group:e.createBindGroup({layout:B,entries:[{binding:0,resource:{buffer:T}}]})}}),this.finishUniforms=e.createBuffer({size:576,usage:re}),this.lightsUniforms=e.createBuffer({size:16,usage:re}),this.lightsGroup=e.createBindGroup({layout:f,entries:[{binding:0,resource:{buffer:this.lightsUniforms}}]}),this.lightsPipeline=e.createRenderPipeline({label:"lights2d",layout:e.createPipelineLayout({bindGroupLayouts:[f]}),vertex:{module:c,entryPoint:"lightVs",buffers:[{arrayStride:28,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"float32x3"}]}]},fragment:{module:c,entryPoint:"lightFs",targets:[{format:ke,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-list"}}),this.rects=new Ve(e,GPUBufferUsage.VERTEX,"sprite-rects"),this.loose=new Ve(e,GPUBufferUsage.VERTEX,"billboards-and-lights"),this.noShadow=e.createTexture({size:[1,1],format:Ze,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),this.spriteUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteUniformGroup=e.createBindGroup({layout:f,entries:[{binding:0,resource:{buffer:this.spriteUniforms}}]}),this.spriteTexLayout=p,this.drawUniforms=new Ve(e,GPUBufferUsage.UNIFORM,"draw-uniforms"),this.bones=new Ve(e,GPUBufferUsage.STORAGE,"bones"),this.compositeUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteVertices=new Ve(e,GPUBufferUsage.VERTEX,"sprite-vertices"),this.spriteIndices=new Ve(e,GPUBufferUsage.INDEX,"sprite-indices");let j=e.createTexture({size:[1,1],format:ke,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});e.queue.writeTexture({texture:j},new Uint8Array([255,255,255,255]),{bytesPerRow:4},[1,1]),this.white={texture:j,repeat:!1,sceneGroups:new Map,boardGroups:[]},this.black=e.createTexture({size:[1,1],format:ke,usage:GPUTextureUsage.TEXTURE_BINDING}),this.frameUniforms=[0,1,2,3].map(()=>e.createBuffer({size:Oe,usage:re})),this.frameGroup=this.frameWith(this.noShadow)}spriteTexLayout;boardTexLayout;meshTexLayout;drawLayout;frameWith(e,t=0,r,s,i=this.noShadow){return this.device.createBindGroup({layout:this.frameLayout,entries:[{binding:0,resource:{buffer:this.frameUniforms[t]}},{binding:1,resource:e.createView()},{binding:2,resource:this.shadowSampler},{binding:3,resource:r?.view??this.black.createView()},{binding:4,resource:s?.view??this.black.createView()},{binding:5,resource:this.linearClamp},{binding:6,resource:i.createView()}]})}createTexture(e,t,r,s){let i=s?[t,...sr(t)]:[t],o=this.device.createTexture({size:[t.width,t.height],mipLevelCount:i.length,format:ke,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});i.forEach((a,c)=>{this.device.queue.writeTexture({texture:o,mipLevel:c},a.data,{bytesPerRow:a.width*4},[a.width,a.height])}),this.textures.set(e,{texture:o,repeat:r,sceneGroups:new Map,boardGroups:[]})}destroyTexture(e){this.textures.get(e)?.texture.destroy(),this.textures.delete(e)}createMesh(e,t){let r=this.device.createBuffer({size:t.vertices.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});this.device.queue.writeBuffer(r,0,t.vertices);let s=t.indices instanceof Uint16Array,i=Math.ceil(t.indices.byteLength/4)*4,o=this.device.createBuffer({size:i,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),a=new Uint8Array(i);a.set(new Uint8Array(t.indices.buffer,t.indices.byteOffset,t.indices.byteLength)),this.device.queue.writeBuffer(o,0,a);let c;t.skin&&(c=this.device.createBuffer({size:t.skin.bends.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(c,0,t.skin.bends)),this.meshes.set(e,{vertices:r,indices:o,skin:c,indexFormat:s?"uint16":"uint32",indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t?.vertices.destroy(),t?.indices.destroy(),t?.skin?.destroy(),this.meshes.delete(e)}target(e,t,r){let s=`${e}${t}x${r}`,i=this.targets.get(s);if(i)return this.targets.delete(s),this.targets.set(s,i),i.used=this.frame,i;let{device:o}=this,a=e==="many"?xi:1,{RENDER_ATTACHMENT:c,TEXTURE_BINDING:u}=GPUTextureUsage,l=e==="many"?c:c|u,d=o.createTexture({size:[t,r],format:ke,sampleCount:a,usage:l}),p=e==="many"||e==="scene"||e==="mirror"||e==="beyond"?o.createTexture({size:[t,r],format:Ze,sampleCount:a,usage:c}):void 0,g=d.createView(),h=w=>o.createBindGroup({layout:this.compositeLayout,entries:[{binding:0,resource:{buffer:this.compositeUniforms}},{binding:1,resource:g},{binding:2,resource:w}]}),m=()=>o.createBindGroup({layout:this.sourceLayout,entries:[{binding:0,resource:g},{binding:1,resource:this.linearClamp}]}),y=e==="many"?void 0:{composite:[h(this.nearestClamp),h(this.linearClamp)],finish:m()};i={view:g,color:d,depth:p,groups:y,used:this.frame},this.targets.set(s,i);for(let[w,b]of this.targets){if(this.targets.size<=bu)break;b.used!==this.frame&&(b.color.destroy(),b.depth?.destroy(),this.targets.delete(w))}return i}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){if(!this.ctx)throw new Error("WebGPU backend has no canvas context");this.outW=e,this.outH=t,this.outputTexture=this.ctx.getCurrentTexture(),this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++,this.device.pushErrorScope("validation")}composite(e,t,r,s="over"){let{picture:i}=this;if(i){let o=this.target(this.side,i.width,i.height),a=i.smooth&&t.color.height!==o.color.height;this.lay(e,t,o.view,this.compositePipelines.picture[s],[-1,-1,1,1],a)}else this.lay(e,t,this.canvasView(),this.compositePipelines.canvas[s],r,!1)}canvasView(){if(!this.outputTexture)throw new Error("beginFrame was not called");return this.outputTexture.createView()}lay(e,t,r,s,i,o){this.device.queue.writeBuffer(this.compositeUniforms,0,new Float32Array(i));let a=e.beginRenderPass({colorAttachments:[{view:r,loadOp:this.outputCleared?"load":"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});this.outputCleared=!0,a.setPipeline(s),a.setBindGroup(0,t.groups?.composite[o?1:0]),a.draw(4),a.end()}clearValue(e){if(e===void 0)return{r:0,g:0,b:0,a:0};let[t,r,s,i]=nr(e);return{r:t*i,g:r*i,b:s*i,a:i}}spritePass({batch:e,width:t,height:r,filter:s,clear:i,textureFor:o,rect:a}){let{header:c}=e,u=this.target("pass",t,r),l=this.device.queue;l.writeBuffer(this.spriteUniforms,0,new Float32Array([c.virtualWidth,c.virtualHeight,s==="smooth"?1:0,0]));let d=this.device.createCommandEncoder({label:"sprites"}),f=d.beginRenderPass({colorAttachments:[{view:u.view,loadOp:"clear",clearValue:this.clearValue(i),storeOp:"store"}]});if(e.indexCount>0){let p=e.vertexCount*Ae,g=this.spriteVertices.ensure(p),h=this.spriteIndices.ensure(e.indexCount*4);l.writeBuffer(g,0,e.vertices.buffer,0,p),l.writeBuffer(h,0,e.indices.buffer,0,e.indexCount*4),f.setVertexBuffer(0,g),f.setIndexBuffer(h,"uint32");let m=s!=="none"&&e.rects?this.smoothPipelines:this.spritePipelines;if(s!=="none"&&e.rects){let y=e.vertexCount*nt,w=this.rects.ensure(y);l.writeBuffer(w,0,e.rects.buffer,0,y),f.setVertexBuffer(1,w)}f.setBindGroup(0,this.spriteUniformGroup);for(let y of e.batches){let w=this.textures.get(o(y.atlasId));w&&(w.spriteGroup??=this.device.createBindGroup({layout:this.spriteTexLayout,entries:[{binding:0,resource:w.texture.createView()},{binding:1,resource:this.nearestClamp}]}),f.setPipeline(m[y.blend]??m[0]),f.setBindGroup(1,w.spriteGroup),f.drawIndexed(y.indexCount,1,y.firstIndex))}}f.end(),this.composite(d,u,a),l.submit([d.finish()])}scenePass(e){let t=this.target("scene",e.width,e.height),r=e.antialias?this.target("many",e.width,e.height):void 0,s=r?xi:1,i=this.scenePipelines.get(s);i||(i=this.makeScenePipelines(s),this.scenePipelines.set(s,i));let o=this.device.queue;o.writeBuffer(this.frameUniforms[0],0,e.frameUniforms);let a=Math.max(Ce,e.draws.length*Ce),c=this.drawUniforms.ensure(a),u=e.boneCount*Fe*4,l=this.bones.ensure(u);u>0&&o.writeBuffer(l,0,e.bones.buffer,e.bones.byteOffset,u),(this.drawGroupBuffers[0]!==c||this.drawGroupBuffers[1]!==l)&&(this.drawGroup=this.device.createBindGroup({layout:this.drawLayout,entries:[{binding:0,resource:{buffer:c,size:gt}},{binding:1,resource:{buffer:l}}]}),this.drawGroupBuffers=[c,l]);let d=e.draws.some(A=>A.bent);d&&!this.bentPipelines.has(s)&&this.bentPipelines.set(s,this.makeBentPipelines(s)),d&&e.mirrored&&!this.bentPipelines.has(1)&&this.bentPipelines.set(1,this.makeBentPipelines(1));let[f,p]=this.bentPipelines.get(s)??[];e.draws.length>0&&o.writeBuffer(c,0,e.drawUniforms.buffer,e.drawUniforms.byteOffset,e.draws.length*Ce);let g=this.device.createCommandEncoder({label:"scene3d"}),h=this.frameGroup,m=(A,U,F)=>{let B=g.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:A.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});B.setBindGroup(0,U),d&&(this.bentShadow??=this.makeShadowPipeline(!0)),this.drawMeshes(B,e,G=>G.bent&&this.bentShadow?this.bentShadow:this.shadowPipeline,F),B.end()};if(e.shadowSize>0){let A=this.shadows(e.shadowSize);m(A.texture,this.frameGroup,"sun"),h=A.group}let y=e.shadowSize>0?this.shadows(e.shadowSize).texture:this.noShadow,w=this.noShadow;e.far&&((this.farMap?.width!==e.width||this.farMap.height!==e.height)&&(this.farMap?.destroy(),this.farMap=this.device.createTexture({size:[e.width,e.height],format:Ze,usage:this.noShadow.usage})),w=this.farMap,o.writeBuffer(this.frameUniforms[3],0,e.far),m(w,this.frameWith(this.noShadow,3),"far"),h=this.frameWith(y,0,void 0,void 0,w));let b=this.clearValue(e.clear);if(e.mirrored){let{width:A,height:U,here:F,beyond:B}=e.mirrored,[,G,...re]=this.scenePipelines.get(1),[,j]=this.bentPipelines.get(1)??[],T=(P,I,N)=>{let $=this.target(P,A,U);o.writeBuffer(this.frameUniforms[I],0,N);let ae=g.beginRenderPass({colorAttachments:[{view:$.view,loadOp:"clear",clearValue:b,storeOp:"store"}],depthStencilAttachment:{view:$.depth.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});ae.setBindGroup(0,this.frameWith(y,I));let $e=Ke=>Ke.bent&&j||G;return this.drawMeshes(ae,e,$e,P),e.billboards&&P==="mirror"&&this.drawBillboards(ae,e.billboards,e,re),ae.end(),$};h=this.frameWith(y,0,T("mirror",1,F),B&&T("beyond",2,B),w)}let x=g.beginRenderPass({colorAttachments:[r?{view:r.view,resolveTarget:t.view,loadOp:"clear",clearValue:b,storeOp:"discard"}:{view:t.view,loadOp:"clear",clearValue:b,storeOp:"store"}],depthStencilAttachment:{view:(r??t).depth.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});x.setBindGroup(0,h);let[v,E,...R]=i,_=A=>A.bent&&f&&p?A.doubleSided?p:f:A.doubleSided?E:v;this.drawMeshes(x,e,_,"here"),e.billboards&&this.drawBillboards(x,e.billboards,e,R),x.end(),this.composite(g,t,e.rect),o.submit([g.finish()])}shadows(e){if(this.shadowMap?.texture.width===e)return this.shadowMap;this.shadowMap?.texture.destroy();let t=this.device.createTexture({size:[e,e],format:Ze,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return this.shadowMap={texture:t,group:this.frameWith(t)},this.shadowMap}drawMeshes(e,t,r,s){t.draws.forEach((i,o)=>{let a=this.meshes.get(i.meshHandle);if(!a||!rr(s,i))return;let c=i.textureHandle&&this.textures.get(i.textureHandle)||this.white,u=t.smooth&&c!==this.white,l=i.glowHandle?this.textures.get(i.glowHandle):void 0,d=(l?i.glowHandle*2:0)+(u?1:0),f=c.sceneGroups.get(d);f||(f=this.device.createBindGroup({layout:this.meshTexLayout,entries:[{binding:0,resource:c.texture.createView()},{binding:1,resource:u?c.repeat?this.filteredRepeat:this.filteredClamp:c.repeat?this.nearestRepeat:this.nearestClamp},{binding:2,resource:(l?.texture??this.black).createView()}]}),c.sceneGroups.set(d,f)),e.setPipeline(r(i)),e.setBindGroup(1,f),e.setBindGroup(2,this.drawGroup,[o*Ce]),e.setVertexBuffer(0,a.vertices),i.bent&&a.skin&&e.setVertexBuffer(1,a.skin),e.setIndexBuffer(a.indices,a.indexFormat),e.drawIndexed(a.indexCount)})}drawBillboards(e,t,r,s){let i=t.vertexCount*Ue,o=this.loose.ensure(i);this.device.queue.writeBuffer(o,0,t.vertices.buffer,0,i),e.setVertexBuffer(0,o);let a=r.smooth?1:0;for(let c of t.batches){let u=c.atlasId===0?this.white:this.textures.get(r.textureFor(c.atlasId));u&&(u.boardGroups[a]??=this.device.createBindGroup({layout:this.boardTexLayout,entries:[{binding:0,resource:u.texture.createView()},{binding:1,resource:a?this.linearClamp:this.nearestClamp}]}),e.setPipeline(s[c.blend]??s[0]),e.setBindGroup(1,u.boardGroups[a]),e.draw(c.indexCount,1,c.firstIndex))}}lightsPass(e){let t=this.target("pass",e.width,e.height),r=this.device.queue;r.writeBuffer(this.lightsUniforms,0,new Float32Array([e.virtualWidth,e.virtualHeight,0,0]));let s=this.device.createCommandEncoder({label:"lights2d"}),i=s.beginRenderPass({colorAttachments:[{view:t.view,loadOp:"clear",clearValue:this.clearValue((e.ambient|4278190080)>>>0),storeOp:"store"}]});if(e.vertexCount>0){let o=e.vertexCount*28,a=this.spriteVertices.ensure(o);r.writeBuffer(a,0,e.vertices.buffer,0,o),i.setPipeline(this.lightsPipeline),i.setBindGroup(0,this.lightsGroup),i.setVertexBuffer(0,a),i.draw(e.vertexCount)}i.end(),this.composite(s,t,e.rect,"light"),r.submit([s.finish()])}finishPass({uniforms:e,glow:t}){let{picture:r,device:s}=this;if(!r)throw new Error("a finish needs a picture");let i=s.queue,o=s.createCommandEncoder({label:"finish"}),a=this.target(this.side,r.width,r.height),c=(f,p,g,h)=>{let m=o.beginRenderPass({colorAttachments:[{view:f.view,loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});m.setPipeline(p),m.setBindGroup(0,g.groups?.finish),m.setBindGroup(1,h),m.draw(4),m.end()};if(!this.outputCleared){let f={r:0,g:0,b:0,a:1};o.beginRenderPass({colorAttachments:[{view:a.view,loadOp:"clear",clearValue:f,storeOp:"store"}]}).end(),this.outputCleared=!0}let u=a;if(t){let f=this.target("glow",t.width,t.height),p=this.target("blur",t.width,t.height),g=(h,m,y,w)=>{let b=this.stepGroups[h];return i.writeBuffer(b.buffer,0,new Float32Array([m,y,w,0])),b.group};c(f,this.brightPipeline,a,g(0,1/t.width,1/t.height,t.threshold)),c(p,this.blurPipeline,f,g(1,t.stride/t.width,0,0)),c(f,this.blurPipeline,p,g(2,0,t.stride/t.height,0)),u=f}this.side=this.side==="picture"?"other":"picture";let l=this.target(this.side,r.width,r.height);i.writeBuffer(this.finishUniforms,0,e);let d=s.createBindGroup({layout:this.finishLayout,entries:[{binding:0,resource:{buffer:this.finishUniforms}},{binding:1,resource:u.view}]});c(l,this.finishPipeline,a,d),i.submit([o.finish()])}async endFrame(e){let t=this.outputTexture;if(!t){await this.device.popErrorScope();return}let r=this.device.createCommandEncoder({label:"end-frame"}),{picture:s}=this;if(s&&this.outputCleared){let p=this.target(this.side,s.width,s.height);this.outputCleared=!1,this.lay(r,p,this.canvasView(),this.compositePipelines.canvas.over,s.rect,s.smooth)}this.outputCleared||r.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]}).end();let i,o=this.outW,a=this.outH,c=Math.ceil(o*4/256)*256;e&&(i=this.device.createBuffer({size:c*a,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),r.copyTextureToBuffer({texture:t},{buffer:i,bytesPerRow:c},[o,a])),this.device.queue.submit([r.finish()]),this.outputTexture=void 0;let u=await this.device.popErrorScope();if(u)throw i?.destroy(),new Error(`WebGPU validation error during the frame: ${u.message}`);if(!i)return;await i.mapAsync(GPUMapMode.READ);let l=new Uint8Array(i.getMappedRange()),d=new Uint8Array(o*a*4),f=this.format==="bgra8unorm";for(let p=0;p<a;p++)for(let g=0;g<o;g++){let h=p*c+g*4,m=(p*o+g)*4;d[m]=l[h+(f?2:0)],d[m+1]=l[h+1],d[m+2]=l[h+(f?0:2)],d[m+3]=255}return i.unmap(),i.destroy(),{width:o,height:a,data:d}}async isLost(){return this.lostReason||await new Promise(e=>setTimeout(e,yu)),this.lostReason!==void 0}destroy(){this.destroyed=!0,this.device.destroy()}};function Si(n){if(n.length===0)return[0,0,0,0];let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let a=0;a<n.length;a+=9)for(let c=0;c<3;c++){let u=n[a+c];u<e[c]&&(e[c]=u),u>t[c]&&(t[c]=u)}let[r,s,i]=e.map((a,c)=>(a+t[c])/2),o=0;for(let a=0;a<n.length;a+=9)o=Math.max(o,(n[a]-r)**2+(n[a+1]-s)**2+(n[a+2]-i)**2);return[r,s,i,Math.sqrt(o)]}var wu=1.05;function ur(n,e,t=new Float32Array(24)){let r=i=>[0,1,2,3].map(o=>[0,1,2,3].reduce((a,c)=>a+n[c*4+i]*e[o*4+c],0)),s=r(3);for(let i=0;i<3;i++){let o=r(i);for(let[a,c]of[1,-1].entries()){let u=s.map((d,f)=>d*(i<2?wu:1)+c*o[f]),l=Math.hypot(u[0],u[1],u[2])||1;t.set(u.map(d=>d/l),(i*2+a)*4)}}return t}function Ei(n,e,t){let[r,s,i,o]=e,a=t[0]*r+t[4]*s+t[8]*i+t[12],c=t[1]*r+t[5]*s+t[9]*i+t[13],u=t[2]*r+t[6]*s+t[10]*i+t[14],l=0;for(let f=0;f<12;f+=4){let p=0;for(let g=0;g<12;g+=4)p+=Math.abs(t[f]*t[g]+t[f+1]*t[g+1]+t[f+2]*t[g+2]);l=Math.max(l,p)}let d=o*Math.sqrt(l);for(let f=0;f<24;f+=4)if(n[f]*a+n[f+1]*c+n[f+2]*u+n[f+3]<-d)return!1;return!0}var vu=/swiftshader|llvmpipe|softpipe|basic render|software/i,dn=n=>vu.test(n);function Ai(n){let e=n.trim().replace(/, or similar$/,""),t=/^ANGLE \((.*)\)$/s.exec(e)?.[1],s=(t===void 0?e:t.split(", ")[1]??t).replace(/^ANGLE Metal Renderer: /,"").replace(/\s*\(0x[\da-f]+\)/gi,"").replace(/\s+Direct3D.*$/,"").replace(/\/PCIe.*$/,"").replace(/\((R|TM)\)/g,"").replace(/\s+/g," ").trim();return/[a-z]{2}/i.test(s)&&!/^(WebKit WebGL|Mozilla|Generic Renderer)$/i.test(s)?s:void 0}var it=n=>!/Windows/.test(n);function fn(n){try{let e=document.createElement("canvas").getContext("webgl2",n?{powerPreference:n}:{});if(!e)return;let t=e.getExtension("WEBGL_debug_renderer_info"),r=String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER));return e.getExtension("WEBGL_lose_context")?.loseContext(),Ai(r)}catch{return}}function Pi(n,e,t,r,s,i=!1){let o=s[0]>0&&s[1]>0?s[0]/s[1]:t/r,a=Math.min(e/r,n/(r*o))+1e-9,c=a>=1&&!i,u=c?Math.floor(a):a-1e-9,l=Math.round(r*u),d=Math.round(r*u*o);return{x:Math.floor((n-d)/2),y:Math.floor((e-l)/2),width:d,height:l,scale:u,integer:c}}var lr={light:{maxLines:1080,shadows:!0,glow:!0,antialias:!0,mirrorLines:360,rays:!1,contact:!1,finer:1,lamps:8},full:{maxLines:1440,shadows:!0,glow:!0,antialias:!0,mirrorLines:540,rays:!0,contact:!0,finer:1,lamps:16},top:{maxLines:2160,shadows:!0,glow:!0,antialias:!0,mirrorLines:1080,rays:!0,contact:!0,finer:2,lamps:16}},Su=4096,Eu=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];function ki(n){return n.kind===fe.Scene3D?n.offset+128:n.kind===fe.Sprites2D||n.kind===fe.Lights2D?n.offset:void 0}var Au=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],yt=class n{resources=new ir;limits;atlasGrids=new Map;batcher=new Zt;frameUniforms=new Float32Array(Oe/4);farUniforms=new Float32Array(Oe/4);mirrorUniforms=[new Float32Array(Oe/4),new Float32Array(Oe/4)];drawUniforms=new Float32Array(0);draw=Ds();rests=new Map;balls=new Map;bones=new Float32Array(0);boards=new Jt;finishUniforms=new Float32Array(576/4);sceneDraws=[];warnedKinds=new Set;drawn=0;backend;diagnostics;canvas;onWarning;shown;fit=!1;quality={...lr.full};constructor(e,t,r,s,i){this.backend=e,this.diagnostics=t,this.canvas=r,this.onWarning=s,this.limits=i}static async create(e,t={}){let r=t.backend??"auto",s=[],i=d=>{s.push(d),(t.onWarning??(f=>console.warn(`retro32: ${f}`)))(d)},o={onError:i,onLost:d=>{i(d),t.onLost?.(d)}},a=t.card&&it(navigator.userAgent)?t.card:void 0,c,u;if(r!=="webgl2")try{c=await cr.create(e,o,a)}catch(d){if(u=d instanceof Error?d.message:String(d),r==="webgpu")throw new Error(`WebGPU was requested but failed: ${u}`);i(`WebGPU unavailable (${u}); falling back to WebGL2`)}c||(c=or.create(e,o,a));let l={requested:r,backend:c.name,notes:c.notes,warnings:s};return u!==void 0&&(l.fallbackReason=u),new n(c,l,e,i,t.limits??{})}get lost(){return this.backend.lostReason}isLost(){return this.backend.isLost()}hasResource(e,t){return this.resources.has(e,t)}idle(e,t){return Math.max(0,this.drawn-(this.resources.get(e,t)?.used??0))}get resourceCount(){return this.resources.size}get cachedTargets(){return this.backend.cachedTargets}createAtlas(e,t){cn(t.image),t.grid&&di(t.grid,t.image);let r=this.resources.prepare("atlas",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,!1,!1),this.resources.commit(r),this.atlasGrids.set(e,t.grid)}destroyAtlas(e){let t=this.resources.destroy("atlas",e);this.backend.destroyTexture(t.handle),this.atlasGrids.delete(e)}atlasFrame(e,t){let r=this.atlasGrids.get(e);if(!r)throw new K(`atlas ${e} has no grid`);let s=fi(r,t);if(!s)throw new K(`atlas ${e} has no frame ${t}`);return s}createTexture(e,t){cn(t.image);let r=this.resources.prepare("texture",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,t.repeat,!0),this.resources.commit(r)}destroyTexture(e){this.backend.destroyTexture(this.resources.destroy("texture",e).handle)}createMesh(e,t){li(t);let r=this.resources.prepare("mesh",e,0,0);this.backend.createMesh(r.handle,t),this.resources.commit(r),t.skin?this.rests.set(e,t.skin.rest.slice()):this.balls.set(e,Si(t.vertices))}destroyMesh(e){this.backend.destroyMesh(this.resources.destroy("mesh",e).handle),this.rests.delete(e),this.balls.delete(e)}letGo(e,t){let{handle:r}=this.resources.letGo(e,t);if(e==="mesh"){this.backend.destroyMesh(r),this.rests.delete(t),this.balls.delete(t);return}this.backend.destroyTexture(r),e==="atlas"&&this.atlasGrids.delete(t)}resetSession(){for(let e of this.resources.entries())e.kind==="mesh"?this.backend.destroyMesh(e.handle):this.backend.destroyTexture(e.handle);this.atlasGrids.clear(),this.rests.clear(),this.balls.clear(),this.fit=!1,this.resources.resetSession()}get picture(){return this.shown}plan(e,t,r){let s,i={width:0,height:0},o=!1,a=!1;for(let w of e.passes){w.kind===fe.Finish&&(a=!0);let b=ki(w);if(b===void 0)continue;s??=w,w.flags&qe.Window&&(o=!0);let x={width:e.view.getUint16(b,!0),height:e.view.getUint16(b+2,!0)};x.width*x.height>i.width*i.height&&(i=x)}let c=s&&ki(s);if(c===void 0)return{rect:[-1,-1,1,1],window:{width:t,height:r},picture:void 0};let[u,l,d,f]=[0,2,4,6].map(w=>e.view.getUint16(c+w,!0)),p=Pi(t,r,u,l,[d,f],this.fit||o);this.shown=p;let g=[p.x/t*2-1,1-(p.y+p.height)/r*2,(p.x+p.width)/t*2-1,1-p.y/r*2],h=Math.min(1,this.quality.maxLines/Math.max(1,p.height),4096/Math.max(1,p.width)),m={width:Math.max(1,Math.round(p.width*h)),height:Math.max(1,Math.round(p.height*h))},y=a||o&&h<1?{...o?m:i,rect:g,smooth:o}:void 0;return{rect:g,window:m,picture:y}}drawScene(e,t,r,s,i){let o=this.resources,a=(t.flags&qe.Smooth)!==0,c=Array.from({length:Math.min(r.lightCount,this.quality.lamps)},(b,x)=>Is(e,t,x));r.shadowSize=this.quality.shadows?Math.max(r.shadowSize,Math.min(r.shadowSize*this.quality.finer,Su)):0,Hs(r,this.frameUniforms,s.width,s.height,c,this.quality.rays);let u=on(r),l={here:ur(r.projection,r.view),sun:u?ur(Au,this.frameUniforms.subarray(bt,bt+16)):void 0,mirror:ur(r.projection,sn(r.view,r.wet.height))},d=0,f=Ce/4;this.drawUniforms.length<r.count*f&&(this.drawUniforms=new Float32Array(Math.max(16,r.count)*f)),this.sceneDraws.length=0;let p=!1,g=!1,h=!1,m=Cs(e,t),y=0;for(let b=0;b<r.count;b++){Bs(e,t,b,this.draw);let x=Jr(this.draw.flags),v=x===void 0?void 0:this.rests.get(this.draw.meshId);if(qs(this.draw,this.drawUniforms,b*f,y),x!==void 0&&v){let U=y+v.length/16;if(this.bones.length<U*Fe){let F=new Float32Array(Math.max(64,U*2)*Fe);F.set(this.bones),this.bones=F}Ys(m,x,v,this.bones,y*Fe),y=U}let E=(this.draw.flags&me.OtherSide)!==0;E?g=!0:this.draw.skin&255&&(h=!0),this.draw.flags&me.Window&&(p=!0);let R=this.balls.get(this.draw.meshId),_=U=>!R||!U||Ei(U,R,this.draw.model),A={here:_(l.here),sun:_(l.sun),mirror:_(l.mirror)};!E&&!A.here&&d++,this.sceneDraws.push({meshHandle:o.get("mesh",this.draw.meshId)?.handle??0,textureHandle:this.draw.textureId?o.get("texture",this.draw.textureId)?.handle??0:0,bent:v!==void 0,doubleSided:(this.draw.flags&me.DoubleSided)!==0,casts:(this.draw.flags&me.Unlit)===0,glowHandle:this.draw.glowId?o.get("texture",this.draw.glowId)?.handle??0:0,beyond:E,seen:A})}Xs(this.frameUniforms,e.frame%216e3/60,p&&g);let w=this.quality.contact&&h&&(r.flags&Me.PixelLight)!==0&&(r.flags&Me.Lighting)!==0;return this.frameUniforms[47]=w?1:0,w&&js(this.frameUniforms,this.farUniforms),this.backend.scenePass({...s,clear:t.flags&qe.ClearColor?t.clearRgba:void 0,frameUniforms:this.frameUniforms,drawUniforms:this.drawUniforms,draws:this.sceneDraws,bones:this.bones,boneCount:y,billboards:this.boards.build(e,t,r,b=>o.get("atlas",b),a),textureFor:b=>o.get("atlas",b)?.handle??0,smooth:a,antialias:this.quality.antialias&&(r.flags&Me.Antialias)!==0,shadowSize:u?r.shadowSize:0,far:w?this.farUniforms:void 0,mirrored:r.wet.strength>0||p?this.mirrored(r.wet.height,s,p&&g):void 0,rect:i}),d}mirrored(e,t,r){let s=Math.min(t.height,Math.max(t.height/2,270),this.quality.mirrorLines),i={width:Math.max(1,Math.round(t.width*s/t.height)),height:Math.max(1,Math.round(s))},[o,a]=this.mirrorUniforms;return nn(this.frameUniforms,o,e,i,!1),r&&nn(this.frameUniforms,a,e,i,!0),{...i,here:o,beyond:r?a:void 0}}drawLights(e,t,r,s){let i=Ns(e,t),o=new Float32Array(i.count*6*7),a=Math.cos(-i.rotation),c=Math.sin(-i.rotation),u=0;for(let p=0;p<i.count;p++){let g=$s(e,t,p),h=(g.x-i.cameraX)*i.zoom,m=(g.y-i.cameraY)*i.zoom,y=h*a-m*c+i.virtualWidth/2,w=h*c+m*a+i.virtualHeight/2,b=g.radius*i.zoom,[x,v,E]=ye(g.color);for(let[R,_]of Eu)o.set([y+R*b,w+_*b,R,_,x*g.intensity,v*g.intensity,E*g.intensity],u),u+=7}let{virtualWidth:l,virtualHeight:d,ambient:f}=i;return this.backend.lightsPass({...r,virtualWidth:l,virtualHeight:d,ambient:f,vertices:o,vertexCount:i.count*6,rect:s}),i.count}drawFinish(e,t,{width:r,height:s,smooth:i}){let o=Ws(e,t),a=this.quality.glow&&o.glow>0,c=this.finishUniforms.fill(0);c.set([a?o.glow:0,o.vignette,o.grain,o.fade]),c.set([o.palette.length,o.paletteMode,o.paletteDither,o.seed&65535],4),c.set(ye(o.fadeColor),8),c.set([r,s,i?Math.max(1,Math.round(s/360)):1,o.bars],12),o.palette.forEach((l,d)=>{c.set(ye(l),16+d*4)});let u;if(a){let l=Math.max(1,Math.min(Math.ceil(s/2),270,Math.ceil(8/Math.max(.01,o.glowSize))));u={width:Math.max(1,Math.round(r*l/s)),height:l,stride:o.glowSize*l/8,threshold:o.glowThreshold}}this.backend.finishPass({uniforms:c,glow:u})}async render(e,t={}){let r=performance.now();if(this.drawn=r,this.backend.lostReason)return{ok:!1,error:this.backend.lostReason,lost:!0};let s=this.resources,i,o=ks(e,{hasResource:(m,y)=>{let w=s.get(m,y);return w?(w.used=r,!0):(i={kind:m,id:y},!1)},atlasSize:m=>s.get("atlas",m),meshBones:m=>(this.rests.get(m)?.length??0)/16,limits:this.limits});if(!o.ok)return{ok:!1,error:o.error,...i?{missing:i}:{}};let a=o.packet,c=this.canvas.width,u=this.canvas.height,l={passes:0,skippedPasses:0,sprites:0,spriteBatches:0,spritesCulled:0,draws3d:0,culled3d:0,billboards:0,lights:0,cpuMs:0},d,{rect:f,window:p,picture:g}=this.plan(a,c,u);this.backend.beginFrame(c,u,g);try{for(let m of a.passes){let y=(m.flags&qe.Window)!==0,w=(b,x)=>y?p:{width:b,height:x};if(m.kind===fe.Sprites2D){let x=(m.flags&qe.Smooth)!==0?"smooth":y?"sharp":"none",v=this.batcher.build(a,m,R=>s.get("atlas",R),x!=="none"),E=v.header;this.backend.spritePass({batch:v,...w(E.virtualWidth,E.virtualHeight),filter:x,clear:m.flags&qe.ClearColor?m.clearRgba:void 0,textureFor:R=>s.get("atlas",R)?.handle??0,rect:f}),l.sprites+=E.count,l.spriteBatches+=v.batches.length,l.spritesCulled+=v.culled,l.passes++}else if(m.kind===fe.Scene3D){let b=Fs(a,m);l.culled3d+=this.drawScene(a,m,b,w(b.internalWidth,b.internalHeight),f),l.draws3d+=b.count,l.billboards+=b.billboardCount,l.lights+=b.lightCount,l.passes++}else if(m.kind===fe.Lights2D){let b=m.offset;l.lights+=this.drawLights(a,m,w(a.view.getUint16(b,!0),a.view.getUint16(b+2,!0)),f),l.passes++}else m.kind===fe.Finish?(g&&this.drawFinish(a,m,g),l.passes++):(l.skippedPasses++,this.warnedKinds.has(m.kind)||(this.warnedKinds.add(m.kind),this.onWarning(`${Es[m.kind]} is not implemented yet; pass skipped`)))}}catch(m){d=m}l.cpuMs=performance.now()-r;let h;try{h=await this.backend.endFrame(t.capture===!0&&d===void 0)}catch(m){d??=m}if(d!==void 0){let m=d instanceof Error?d.message:String(d);return await this.isLost()?{ok:!1,error:m,lost:!0}:(this.onWarning(`frame ${a.frame} failed: ${m}`),{ok:!1,error:m})}return h?{ok:!0,stats:l,pixels:h}:{ok:!0,stats:l}}destroy(){this.backend.destroy()}};var Ri=4294967295,Pu=36/4;function Ti(n,e){let t=new ArrayBuffer(n.length*36),r=new Float32Array(t),s=new Uint32Array(t);return n.forEach((i,o)=>{let a=o*Pu;r.set([i.p[0],i.p[1],i.p[2],i.n[0],i.n[1],i.n[2],i.uv[0],i.uv[1]],a),s[a+8]=i.color>>>0}),{vertices:r,indices:n.length>65535?new Uint32Array(e):new Uint16Array(e)}}function _i(n=[]){let e=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]],t=[],r=[];return e.forEach(([s,i,o],a)=>{let c=n[a]??Ri,u=(d,f)=>[0,1,2].map(p=>(s[p]+i[p]*d+o[p]*f)*.5),l=t.length;t.push({p:u(-1,-1),n:s,uv:[0,1],color:c},{p:u(1,-1),n:s,uv:[1,1],color:c},{p:u(1,1),n:s,uv:[1,0],color:c},{p:u(-1,1),n:s,uv:[0,0],color:c}),r.push(l,l+1,l+2,l,l+2,l+3)}),Ti(t,r)}function Mi(n=8,e=8){let t=[],r=[],s=n+1;for(let i=0;i<=n;i++)for(let o=0;o<=n;o++)t.push({p:[o/n-.5,0,i/n-.5],n:[0,1,0],uv:[o/n*e,i/n*e],color:Ri});for(let i=0;i<n;i++)for(let o=0;o<n;o++){let a=i*s+o;r.push(a,a+s,a+s+1,a,a+s+1,a+1)}return Ti(t,r)}var we=class{data;width;height;constructor(e,t){this.width=e,this.height=t,this.data=new Uint8Array(e*t*4)}set(e,t,r){e<0||t<0||e>=this.width||t>=this.height||this.data.set(r,(t*this.width+e)*4)}rect(e,t,r,s,i){let o=Math.round(e),a=Math.round(t);for(let c=0;c<s;c++)for(let u=0;u<r;u++)this.set(o+u,a+c,i)}ellipse(e,t,r,s,i){for(let o=Math.floor(t-s);o<=Math.ceil(t+s);o++)for(let a=Math.floor(e-r);a<=Math.ceil(e+r);a++){let c=(a+.5-e)/r,u=(o+.5-t)/s;c*c+u*u<=1&&this.set(a,o,i)}}get(e,t){return this.data[(t*this.width+e)*4+3]}outline(e,t,r,s,i){let o=[];for(let a=t;a<t+s;a++)for(let c=e;c<e+r;c++){if(this.get(c,a)!==0)continue;[[1,0],[-1,0],[0,1],[0,-1]].some(([l,d])=>{let f=c+l,p=a+d;return f>=e&&p>=t&&f<e+r&&p<t+s&&this.get(f,p)!==0})&&o.push([c,a])}for(let[a,c]of o)this.set(a,c,i)}},Ui=[24,16,40,255],hn=[248,196,144,255],Fi=[64,40,120,255],Di=[228,52,60,255],Bi=[160,28,52,255],ku=[40,40,56,255],Ii=[56,96,200,255],Li=[72,48,32,255],ge=[255,255,255,255];function Ci(){let n=new we(128,32),e=[[-3,3],[0,0],[3,-3],[0,0]],t=[0,-1,0,-1];for(let r=0;r<4;r++){let s=r*32,i=t[r],[o,a]=e[r];n.rect(s+12+o,21+i,3,7,Ii),n.rect(s+17+a,21+i,3,7,Ii),n.rect(s+11+o,28,4,3,Li),n.rect(s+17+a,28,4,3,Li),n.rect(s+11,12+i,10,9,Di),n.rect(s+11,12+i,2,9,Bi),n.rect(s+11,19+i,10,2,ku),n.rect(s+8-o/1.5,13+i,3,7,Di),n.rect(s+21+a/1.5,13+i,3,7,Bi),n.rect(s+8-o/1.5,20+i,3,2,hn),n.rect(s+21+a/1.5,20+i,3,2,hn),n.rect(s+12,4+i,8,8,hn),n.rect(s+11,2+i,10,4,Fi),n.rect(s+11,5+i,2,3,Fi),n.set(s+18,7+i,Ui),n.rect(s+13,3+i,6,1,ge),n.outline(s,0,32,32,Ui)}return n}function Gi(){let n=new we(64,16),e=[72,200,88,255],t=[40,140,72,255],r=[148,92,52,255],s=[108,64,40,255];n.rect(0,0,16,16,r),n.rect(0,0,16,4,e);for(let i=0;i<16;i+=3)n.set(i,4,t);for(let[i,o]of[[3,8],[10,11],[6,13],[13,7]])n.rect(i,o,2,1,s);n.rect(16,0,16,16,r);for(let[i,o]of[[18,2],[26,5],[21,9],[29,12],[17,14]])n.rect(i,o,2,1,s);for(let i=0;i<16;i++){let o=Math.round(8+6*Math.sin(i/16*Math.PI));n.rect(32+i,16-o,1,o,ge)}for(let i=0;i<8;i++)n.set(55,4+i,ge),n.set(52+i,7,ge);return n.rect(54,6,3,3,ge),n.set(55,2,[255,255,255,160]),n.set(55,13,[255,255,255,160]),n.set(50,7,[255,255,255,160]),n.set(61,7,[255,255,255,160]),n}function Ni(){let n=new we(32,32),e=[196,136,64,255],t=[132,84,40,255],r=[92,56,28,255];n.rect(0,0,32,32,e);for(let s=0;s<32;s+=8)n.rect(0,s,32,1,t);n.rect(0,0,32,3,r),n.rect(0,29,32,3,r),n.rect(0,0,3,32,r),n.rect(29,0,3,32,r);for(let s=3;s<29;s++)n.set(s,s,r),n.set(s+1,s,r);for(let[s,i]of[[1,1],[30,1],[1,30],[30,30]])n.set(s,i,[220,220,220,255]);return n}function $i(){let n=new we(16,16),e=[90,160,110,255],t=[60,110,90,255];for(let r=0;r<16;r++)for(let s=0;s<16;s++)n.set(s,r,s>>3^r>>3?e:t);for(let r=0;r<16;r++)n.set(r,0,[120,190,130,255]);return n}var Wi=[24,16,40,255],Vi=[248,200,56,255],Oi=[200,136,32,255],pn=[255,240,160,255];function zi(){let n=new we(160,32),e=[72,200,88,255],t=[136,232,112,255],r=[40,140,72,255],s=[148,92,52,255],i=[108,64,40,255],o=[180,120,72,255];n.rect(0,0,32,32,s);for(let g of[15,23,31])n.rect(0,g,32,1,i);for(let[g,h]of[[16,9],[8,16],[24,16],[0,24],[16,24]])n.rect(g,h,1,7,i);for(let[g,h]of[[4,12],[21,11],[12,19],[28,20],[5,27],[22,28]])n.rect(g,h,2,1,o);n.rect(0,0,32,6,e),n.rect(0,0,32,1,t);let a=[2,1,3,1,2,0,1,2];for(let g=0;g<32;g++){let h=a[g%8];n.rect(g,6,1,h,e),n.set(g,6+h,r)}let c=[150,150,170,255];n.rect(32,0,32,32,c),n.rect(32,0,32,2,[200,200,215,255]),n.rect(32,0,2,32,[200,200,215,255]),n.rect(32,30,32,2,[90,90,110,255]),n.rect(62,0,2,32,[90,90,110,255]);for(let g=0;g<6;g++)n.set(44+g,10+(g>>1),[110,110,130,255]);let u=[164,104,56,255],l=[120,72,36,255];n.rect(64,3,32,8,u),n.rect(64,7,32,1,l),n.rect(64,3,1,8,l),n.rect(80,3,1,8,l),n.rect(64,11,32,1,[92,56,28,255]),n.rect(64,0,32,3,e),n.rect(64,0,32,1,t);for(let g=64;g<96;g+=2)n.set(g,3,r);let d=[40,140,72,255],f=[72,184,88,255];n.ellipse(106,25,8,7,d),n.ellipse(118,25,8,7,d),n.ellipse(112,21,9,8,d),n.rect(99,26,26,6,d),n.ellipse(110,19,4,3,f),n.ellipse(104,24,3,2,f),n.ellipse(119,23,3,2,f),n.outline(96,0,32,32,Wi);let p=[200,220,248,255];return n.ellipse(144,21,12,3,p),n.ellipse(138,18,7,5,ge),n.ellipse(150,18,7,5,ge),n.ellipse(144,13,8,7,ge),n.outline(128,0,32,32,[112,144,216,255]),n}function Hi(){let n=new we(64,16),e=[6.5,4.5,1.5,4.5];for(let t=0;t<4;t++){let r=t*16+8,s=e[t];n.ellipse(r,8,s,7,Oi),s>2&&n.ellipse(r,8,s-1.25,5.75,Vi),t===0&&n.rect(r-1,5,2,6,Oi),(t===0||t===1)&&n.rect(Math.round(r-s/2),4,1,4,pn),t===3&&n.rect(Math.round(r+s/2)-1,4,1,4,pn),n.outline(t*16,0,16,16,[88,48,0,255])}return n}function Xi(){let n=new we(64,48),e=[232,56,56,255],t=[255,128,112,255],r=[176,32,48,255];for(let s=0;s<2;s++){let i=s*32;n.rect(i+3,6,2,42,[232,232,240,255]),n.rect(i+4,6,1,42,[150,150,170,255]),n.ellipse(i+4,4,2.5,2.5,Vi),n.set(i+3,3,pn);let o=a=>Math.round(1.5*Math.sin(a/21*Math.PI*2+s*Math.PI)*(a/21));for(let a=0;a<22;a++){let c=7+o(a);n.rect(i+5+a,c,1,14,e),n.set(i+5+a,c,t),n.set(i+5+a,c+13,r)}n.ellipse(i+16,14+o(11),3,3,ge),n.outline(i,0,32,48,Wi)}return n}var Ru="0123456789/!-: ABCDEFGHIJKLMNOPQRSTUVWXYZ",Tu={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],"/":[0,1,2,4,8,16,0],"!":[4,4,4,4,4,0,4],"-":[0,0,0,31,0,0,0],":":[0,12,12,0,12,12,0]," ":[0,0,0,0,0,0,0],A:[14,17,17,17,31,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[28,18,17,17,17,18,28],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,17,10,4,4,4],Z:[31,1,2,4,8,16,31]},ji=[32,32,56,255];function gn(n,e,t,r,s,i,o){let a=Tu[e];if(!a)throw new Error(`no glyph for ${JSON.stringify(e)}`);for(let[c,u]of[[s,()=>o],[0,i]])a.forEach((l,d)=>{for(let f=0;f<5;f++)l>>4-f&1&&n.rect(t+f*s+c,r+d*s+c,s,s,u(d))})}function mn(n,e,t,r,s,i){[...e].forEach((o,a)=>{gn(n,o,t+(a*8+1)*s,r,s,i,ji)})}function Ki(){let n=new we(128,24);return[...Ru].forEach((e,t)=>{gn(n,e,t%16*8+1,Math.floor(t/16)*8,1,()=>ge,ji)}),n}function qi(){let n=new we(96,64),e=t=>t<4?[255,232,120,255]:[255,176,32,255];return[..."CLEAR!"].forEach((t,r)=>{gn(n,t,r*16+2,0,2,e,[64,32,16,255])}),mn(n,"PRESS ENTER",-1,16,1,()=>ge),mn(n,"GEMS",-1,32,1,()=>ge),mn(n,"COINS",-1,48,1,()=>ge),n}function Yi(){let n=new we(128,16),e=r=>{let s=Math.min(1,Math.max(0,r));return s*s*(3-2*s)};return[(r,s)=>e(1-Math.hypot(r,s)),(r,s)=>Math.max(Math.abs(r),Math.abs(s))<.5?1:0,(r,s)=>e(1.4*(1-5*Math.abs(r*s)-.9*Math.hypot(r,s))),(r,s)=>.75*Math.max(...[[-.3,.2],[.35,.15],[0,-.3]].map(([i,o])=>e(1.5*(1-Math.hypot(r-i,s-o)/.65)))),(r,s)=>Math.abs(r)<.13&&Math.abs(s)<.8?1-.5*Math.max(0,-s):0,(r,s)=>Math.hypot(r*1.9-s*.5,s)<.75?Math.abs(r-s*.25)<.07?.6:1:0,(r,s)=>Math.hypot(r,s)<.8&&[0,1,2].some(i=>Math.abs(r*Math.sin(i*Math.PI/3)-s*Math.cos(i*Math.PI/3))<.1)?1:0,(r,s)=>e(1-Math.abs(Math.hypot(r,s)-.7)/.25)].forEach((r,s)=>{for(let i=0;i<16;i++)for(let o=0;o<16;o++)n.set(s*16+o,i,[255,255,255,Math.round(255*r((o-7.5)/8,(i-7.5)/8))])}),n}var Ji=[7,12],wt=16,_u=[["ABCDEFGHIJKLM",`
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
....... ..... ..... ..... .... ....... .... ..... #... ..... .. ....... ....... . ..... .... ...... .....`]],Mu={grave:["#.",".#"],acute:[".#","#."],circumflex:[".#.","#.#"],tilde:[".#.#","#.#."],dots:["#.#"],ring:[".#.","#.#",".#."],caron:["#.#",".#."],breve:["#..#",".##."],double:["#.#","#.#"],dot:["#"]},Zi={cedilla:[".#","#."],ogonek:["#.",".#"],comma:["#","#"]},Uu=[["grave","\xC0A\xC8E\xCCI\xD2O\xD9U\xE0a\xE8e\xEC\u0131\xF2o\xF9u"],["acute","\xC1A\xC9E\xCDI\xD3O\xDAU\xDDY\xE1a\xE9e\xED\u0131\xF3o\xFAu\xFDy\u0106C\u0107c\u0143N\u0144n\u015AS\u015Bs\u0179Z\u017Az"],["circumflex","\xC2A\xCAE\xCEI\xD4O\xDBU\xE2a\xEAe\xEE\u0131\xF4o\xFBu"],["tilde","\xC3A\xD1N\xD5O\xE3a\xF1n\xF5o"],["dots","\xC4A\xCBE\xCFI\xD6O\xDCU\xE4a\xEBe\xEF\u0131\xF6o\xFCu\xFFy"],["ring","\xC5A\xE5a\u016EU\u016Fu"],["cedilla","\xC7C\xE7c\u015ES\u015Fs"],["ogonek","\u0104A\u0105a\u0118E\u0119e"],["caron","\u010CC\u010Dc\u010ED\u011AE\u011Be\u0147N\u0148n\u0158R\u0159r\u0160S\u0161s\u0164T\u017DZ\u017Ez"],["breve","\u011EG\u011Fg"],["double","\u0150O\u0151o\u0170U\u0171u"],["dot","\u0130I\u017BZ\u017Cz"],["comma","\u0218S\u0219s\u021AT\u021Bt"]];function Fu(){let n=new Map([[" ",{width:3,pixels:[]}]]);for(let[e,t]of _u){let s=t.trim().split(`
`).map(i=>i.split(" "));[...e].forEach((i,o)=>{let a=[];s.forEach((c,u)=>{[...c[o]??""].forEach((l,d)=>{l==="#"&&a.push([d,u])})}),n.set(i,{width:s[0]?.[o]?.length??0,pixels:a})})}for(let[e,t]of Uu){let r=[...t];for(let s=0;s<r.length;s+=2){let[i,o]=[r[s],r[s+1]],a=n.get(o);if(!a)throw new Error(`no letter "${o}" to make "${i}" from`);let c=Object.hasOwn(Zi,e),u=c?Zi[e]:Mu[e],l=u[0]?.length??0,d=Math.min(...a.pixels.map(y=>y[1])),f=Math.max(a.width,l),p=Math.floor((f-a.width)/2),g=e==="ogonek"?f-l:Math.floor((f-l+(e==="acute"||e==="cedilla"?1:0))/2),h=c?7:Math.max(-3,d-1-u.length),m=a.pixels.map(([y,w])=>[y+p,w]);u.forEach((y,w)=>{[...y].forEach((b,x)=>{b==="#"&&m.push([x+Math.min(g,f-l),w+h])})}),n.set(i,{width:f,pixels:m})}}return n}var bn=Fu(),vt=[...bn.keys()].sort((n,e)=>n.codePointAt(0)-e.codePointAt(0)),hh={cell:Ji,columns:wt,frames:vt.length},mh={chars:vt.join(""),widths:vt.map(n=>bn.get(n).width),spacing:1,lineHeight:12};function Qi(){let[n,e]=Ji,[t,r]=[wt*n,Math.ceil(vt.length/wt)*e],s=new Uint8Array(t*r*4);return vt.forEach((i,o)=>{let[a,c]=[o%wt*n,Math.floor(o/wt)*e+3];for(let[u,l]of bn.get(i).pixels){let d=((c+l)*t+a+u)*4;s.fill(255,d,d+4)}}),{width:t,height:r,data:s}}var Du=4294967295,eo=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],Bu=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],Iu=(n,e)=>n[0]*e[0]+n[1]*e[1]+n[2]*e[2],Lu=n=>{let e=Math.hypot(n[0],n[1],n[2]);return[n[0]/e,n[1]/e,n[2]/e]};function to(n,e,t){return Lu(Bu(eo(e,n),eo(t,n)))}function ro(n){let e=36/4,t=new ArrayBuffer(n.length*3*36),r=new Float32Array(t),s=new Uint32Array(t);n.forEach((o,a)=>{let c=to(o.p[0],o.p[1],o.p[2]);for(let u=0;u<3;u++){let l=(a*3+u)*e,d=o.p[u],f=o.uv?.[u]??[0,0];r.set([d[0],d[1],d[2],c[0],c[1],c[2],f[0],f[1]],l),s[l+8]=Du}});let i=new Uint16Array(n.length*3);for(let o=0;o<i.length;o++)i[o]=o;return{vertices:r,indices:i}}function no(){let n=[0,1,0],e=[0,-1,0],t=[0,1,2,3].map(s=>[.6*Math.cos(s*Math.PI/2),0,.6*Math.sin(s*Math.PI/2)]),r=[];for(let s=0;s<4;s++){let i=t[s],o=t[(s+1)%4];for(let a of[n,e]){let c=[a,i,o],u=[(a[0]+i[0]+o[0])/3,(a[1]+i[1]+o[1])/3,(a[2]+i[2]+o[2])/3];Iu(to(...c),u)<0&&(c=[a,o,i]),r.push({p:c})}}return ro(r)}function so(n=16){let e=[0,0,0],t=i=>{let o=i/n*Math.PI*2;return[.5*Math.cos(o),0,.5*Math.sin(o)]},r=i=>[.5+i[0],.5+i[2]],s=[];for(let i=0;i<n;i++){let o=[e,t(i+1),t(i)];s.push({p:o,uv:[r(o[0]),r(o[1]),r(o[2])]})}return ro(s)}var fr=class extends Error{name="ModelFileError"},ot={bytes:16777216,vertices:2e5,triangles:2e5,bones:128},Ou=1179937895,Cu=1313821514,Gu=5130562,Nu=1048576,io=5126,$u=5121,dr=5123,oo=5125,Ge=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),C=n=>new fr(`this is not a model file of retro32 (${n}): bring in the glTF file again, which writes it as it has to be`);function Wu(n){if(n.length<20)throw C("it is too short");let e=new DataView(n.buffer,n.byteOffset,n.byteLength);if(e.getUint32(0,!0)!==Ou)throw C("it does not begin like a GLB file");if(e.getUint32(4,!0)!==2)throw C("it is not version 2");if(e.getUint32(8,!0)!==n.length)throw C("its length is not what it says");let t=e.getUint32(12,!0);if(e.getUint32(16,!0)!==Cu||t%4!==0||t>n.length-20)throw C("its first part is damaged");let r;try{r=new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,20+t))}catch{throw C("its first part is not text")}let s=20+t;if(s===n.length)return{text:r,numbers:new Uint8Array(0)};if(n.length-s<8)throw C("its second part is damaged");let i=e.getUint32(s,!0);if(e.getUint32(s+4,!0)!==Gu||i>n.length-s-8)throw C("its second part is damaged");return{text:r,numbers:n.subarray(s+8,s+8+i)}}var yn=class{accessors;views;numbers;constructor(e,t){this.accessors=Array.isArray(e.accessors)?e.accessors:[],this.views=Array.isArray(e.bufferViews)?e.bufferViews:[],this.numbers=t}count(e){let t=typeof e=="number"?this.accessors[e]:void 0,r=Ge(t)?t.count:void 0;if(typeof r!="number"||!Number.isInteger(r)||r<1||r>ot.triangles*3)throw C("a list has no proper length");return r}bytes(e,t,r,s,i){let o=this.count(e),a=this.accessors[e],c=a.componentType;if(!t.includes(c)||a.type!==r||(a.normalized??!1)!==i||a.sparse!==void 0||(a.byteOffset??0)!==0)throw C("a list is of another kind");let u=typeof a.bufferView=="number"?this.views[a.bufferView]:void 0;if(!Ge(u)||(u.buffer??0)!==0||u.byteStride!==void 0)throw C("a list is not where it has to be");let[l,d]=[u.byteOffset??0,u.byteLength],f=o*s*(c===io||c===oo?4:c===dr?2:1);if(typeof l!="number"||!Number.isInteger(l)||l<0||d!==f||l+f>this.numbers.length)throw C("a list goes beyond the end of the file");return{kind:c,data:new DataView(this.numbers.buffer,this.numbers.byteOffset+l,f)}}floats(e,t,r){let{data:s}=this.bytes(e,[io],t,r,!1),i=new Float32Array(s.byteLength/4);for(let o=0;o<i.length;o++){let a=s.getFloat32(o*4,!0);if(!Number.isFinite(a))throw C("it has a number that is none");i[o]=a}return i}small(e,t){let{data:r}=this.bytes(e,[$u],"VEC4",4,t);return new Uint8Array(r.buffer,r.byteOffset,r.byteLength)}};function ao(n){if(n.length>ot.bytes)throw new fr(`a model file has at most ${ot.bytes/1048576} MB`);let{text:e,numbers:t}=Wu(n);if(e.length>Nu)throw C("its first part is too long");let r;try{r=JSON.parse(e)}catch{throw C("its first part cannot be read")}if(!Ge(r)||!Ge(r.asset)||r.asset.version!=="2.0")throw C("it is not glTF 2.0");if(r.extensionsRequired!==void 0)throw C("it needs an extension");let s=r.meshes,[i]=Array.isArray(s)?s:[],[o,...a]=Ge(i)&&Array.isArray(i.primitives)?i.primitives:[];if(!Array.isArray(s)||s.length!==1||!Ge(o)||a.length>0||(o.mode??4)!==4||!Ge(o.attributes))throw C("it does not have one mesh of triangles");let c=new yn(r,t),{POSITION:u,NORMAL:l,TEXCOORD_0:d,COLOR_0:f,JOINTS_0:p,WEIGHTS_0:g}=o.attributes,h=c.count(u);if(h>ot.vertices)throw C(`it has more than ${ot.vertices} corners`);if([l,d,f,...p===void 0?[]:[p,g]].some(P=>c.count(P)!==h))throw C("its lists are not equally long");let[m,y,w]=[c.floats(u,"VEC3",3),c.floats(l,"VEC3",3),c.floats(d,"VEC2",2)],b=c.small(f,!0),x=36/4,v=new Float32Array(h*x),E=new Uint8Array(v.buffer);for(let P=0;P<h;P++)v.set(m.subarray(P*3,P*3+3),P*x),v.set(y.subarray(P*3,P*3+3),P*x+3),v.set(w.subarray(P*2,P*2+2),P*x+6),E.set(b.subarray(P*4,P*4+4),P*36+32);let R=c.bytes(o.indices,[dr,oo],"SCALAR",1,!1),_=c.count(o.indices);if(_%3!==0)throw C("its last triangle is not whole");let A=R.kind===dr?new Uint16Array(_):new Uint32Array(_);for(let P=0;P<_;P++){let I=R.kind===dr?R.data.getUint16(P*2,!0):R.data.getUint32(P*4,!0);if(I>=h)throw C("a triangle has a corner that is not there");A[P]=I}if(p===void 0)return{mesh:{vertices:v,indices:A},bones:[]};let U=Array.isArray(r.skins)?r.skins[0]:void 0,F=Array.isArray(r.nodes)?r.nodes:[];if(!Ge(U)||!Array.isArray(U.joints)||U.joints.length<1||U.joints.length>ot.bones)throw C("it bends, and has no bones");let B=U.joints.map(P=>{let I=typeof P=="number"?F[P]:void 0;if(!Ge(I)||typeof I.name!="string"||I.name===""||I.name.length>128)throw C("a bone has no name");return I.name});if(new Set(B).size!==B.length)throw C("two bones have one name");if(c.count(U.inverseBindMatrices)!==B.length)throw C("its bones have no place");let G=c.floats(U.inverseBindMatrices,"MAT4",16),[re,j]=[c.small(p,!1),c.small(g,!0)],T=new Uint8Array(h*8);for(let P=0;P<h;P++){let I=0;for(let N=0;N<4;N++){let[$,ae]=[re[P*4+N],j[P*4+N]];if($>=B.length)throw C("a corner hangs from a bone that is not there");T[P*8+N]=$,T[P*8+4+N]=ae,I+=ae}if(I!==255)throw C("a corner does not hang from its bones as a whole")}return{mesh:{vertices:v,indices:A,skin:{bends:T,rest:G}},bones:B}}var wn=[137,80,78,71,13,10,26,10],co={0:1,2:3,3:1,4:2,6:4},Vu=new Uint32Array(256).map((n,e)=>{let t=e;for(let r=0;r<8;r++)t=t&1?3988292384^t>>>1:t>>>1;return t>>>0});function uo(n,e,t){let r=4294967295;for(let s=e;s<t;s++)r=Vu[(r^n[s])&255]^r>>>8;return(r^4294967295)>>>0}var lo=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],fo=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],ho=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],mo=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];function po(n,e,t){let r=Math.abs(e-t),s=Math.abs(n-t),i=Math.abs(n+e-2*t);return r<=s&&r<=i?n:s<=i?e:t}function go(n){let e=1,t=0;for(let r=0;r<n.length;){for(let s=Math.min(r+3800,n.length);r<s;r++)e+=n[r],t+=e;e%=65521,t%=65521}return(t<<16|e)>>>0}function zu(){return new Promise(n=>{let{port1:e,port2:t}=new MessageChannel;e.onmessage=()=>{e.close(),n()},t.postMessage(0)})}async function hr(n,e){let t=performance.now();for(;;){let r=n.next();if(r.done)return r.value;if(!(performance.now()-t<=5)){if(await zu(),!e())throw new Error("the game was closed");t=performance.now()}}}var H=class extends Error{name="PngError"},vo={side:2048,bytes:17825792},Hu={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]},Xu=[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]],St=(n,e)=>(n[e]<<24|n[e+1]<<16|n[e+2]<<8|n[e+3])>>>0,ju=n=>wn.every((e,t)=>n[t]===e);function xo(n,e){if(e+12>n.length)throw new H("The picture file ends too early; it is damaged or was not copied completely.");let t=St(n,e),r=e+12+t;if(r>n.length)throw new H("The picture file ends too early; it is damaged or was not copied completely.");let s=String.fromCharCode(...n.subarray(e+4,e+8));if(!/^[A-Za-z]{4}$/.test(s)||uo(n,e+4,r-4)!==St(n,r-4))throw new H("The picture file is damaged (a checksum does not match).");return{type:s,start:e,end:r,data:n.subarray(e+8,r-4)}}function So(n,e){if(!ju(n))throw new H("This is not a PNG picture.");if(n.length>e.bytes)throw new H(`The picture file is ${n.length} bytes; the most is ${e.bytes} (${Math.floor(e.bytes/1024)} KB).`);let t=xo(n,wn.length),r=t.data;if(t.type!=="IHDR"||r.length!==13)throw new H("The picture file does not start with its size, as a PNG has to.");let[s,i]=[St(r,0),St(r,4)],[o,a,c,u,l]=r.subarray(8);if(s<1||i<1)throw new H("The picture has no size.");if(s>e.side||i>e.side)throw new H(`The picture is ${s}x${i} pixels; the most is ${e.side}x${e.side}.`);if(!Hu[a]?.includes(o)||c!==0||u!==0||l>1)throw new H("The picture file says it is of a kind that PNG does not have.");return{chunk:t,header:{width:s,height:i,depth:o,colour:a,interlaced:l===1}}}function Eo(n){let{width:e,height:t}=So(n,vo).header;return{width:e,height:t}}function Ku(n,e){let{chunk:t,header:r}=So(n,e),s=[t],i=[],o,a;for(let l=t.end,d=t.type;;){let f=xo(n,l),p=f.type==="PLTE"||f.type==="tRNS"||f.type==="IDAT"||f.type==="IEND";if(!p&&(f.type.charCodeAt(0)&32)===0)throw new H(`The picture file needs something this editor does not know ("${f.type}").`);if(f.type==="IDAT"){if(i.length>0&&d!=="IDAT")throw new H("The picture file is damaged (its data is in pieces).");i.push(f.data)}else if(f.type==="PLTE"){if(o||i.length>0||f.data.length===0||f.data.length%3!==0||f.data.length>768)throw new H("The picture file is damaged (its palette is wrong).");o=f.data}else if(f.type==="tRNS"){if(a||i.length>0)throw new H("The picture file is damaged (its transparency is wrong).");a=f.data}if(p&&s.push(f),f.type==="IEND")break;d=f.type,l=f.end}let{colour:c}=r;if(i.length===0)throw new H("The picture file has no picture in it.");if(c===3&&!o)throw new H("The picture file is damaged (its palette is missing).");if(a&&(c===0?a.length!==2:c===2?a.length!==6:c!==3||a.length*3>(o?.length??0)))throw new H("The picture file is damaged (its transparency is wrong).");let u=i[0];if(i.length>1){u=new Uint8Array(i.reduce((d,f)=>d+f.length,0));let l=0;for(let d of i)u.set(d,l),l+=d.length}return{...r,palette:o,alpha:a,packed:u,keep:s}}function*Ao(n,e=vo){let t=Ku(n,e),{width:r,height:s,depth:i,colour:o}=t,a=i*co[o],c=(t.interlaced?Xu:[[0,0,1,1]]).map(([g,h,m,y])=>({x:g,y:h,dx:m,dy:y,w:Math.ceil((r-g)/m),h:Math.ceil((s-h)/y)})).filter(g=>g.w>0&&g.h>0),u=c.reduce((g,h)=>g+h.h*(1+Math.ceil(h.w*a/8)),0),l=yield*Qu(t.packed,u),d=new Uint8Array(r*s*4),f=Math.max(1,a>>3),p=0;for(let g of c){let h=Math.ceil(g.w*a/8),m=new Uint8Array(h);for(let y=0;y<g.h;y++){y%bo===bo-1&&(yield),m=qu(l,p+y*(h+1),m,f);let w=p+y*(h+1)+1;Yu(t,l,w,g.w,d,((g.y+y*g.dy)*r+g.x)*4,g.dx*4)}p+=g.h*(h+1)}return{width:r,height:s,data:d}}var bo=64,yo=65536;function qu(n,e,t,r){let s=t.length,i=n.subarray(e+1,e+1+s),o=n[e];if(o===1)for(let a=r;a<s;a++)i[a]=i[a]+i[a-r];else if(o===2)for(let a=0;a<s;a++)i[a]=i[a]+t[a];else if(o===3)for(let a=0;a<s;a++)i[a]=i[a]+((a<r?0:i[a-r])+t[a]>>1);else if(o===4)for(let a=0;a<s;a++){let c=a<r?0:i[a-r],u=t[a];i[a]=i[a]+po(c,u,a<r?0:t[a-r])}else if(o!==0)throw new H("The picture file is damaged (a line has an unknown filter).");return i}function Yu(n,e,t,r,s,i,o){let{depth:a,colour:c,palette:u,alpha:l}=n,d=a===16,f=c===0||c===2?l:void 0,p=t,g=i,h=(y,w,b,x)=>{s[g]=y,s[g+1]=w,s[g+2]=b,s[g+3]=x,g+=o};if(c===0||c===3){if(!d){let y=(1<<a)-1,w=f?(f[0]<<8|f[1])&65535:-1;for(let b=0;b<r;b++){let x=b*a,v=e[t+(x>>3)]>>8-a-(x&7)&y;if(c===0){let E=v*255/y;h(E,E,E,v===w?0:255)}else{let E=v*3;if(!u||E>=u.length)throw new H("The picture file is damaged (it uses a colour that is not in its palette).");h(u[E],u[E+1],u[E+2],l&&v<l.length?l[v]:255)}}return}for(let y=0;y<r;y++,p+=2){let w=e[p];h(w,w,w,f&&w===f[0]&&e[p+1]===f[1]?0:255)}return}let m=d?2:1;if(c===4){for(let y=0;y<r;y++,p+=2*m){let w=e[p];h(w,w,w,e[p+m])}return}if(c===6){for(let y=0;y<r;y++,p+=4*m)h(e[p],e[p+m],e[p+2*m],e[p+3*m]);return}for(let y=0;y<r;y++,p+=3*m){let w=f!==void 0;for(let b=0;f&&w&&b<3;b++)w=d?e[p+2*b]===f[2*b]&&e[p+2*b+1]===f[2*b+1]:f[2*b]===0&&e[p+b]===f[2*b+1];h(e[p],e[p+m],e[p+2*m],w?0:255)}}var ue=()=>new H("The picture file is damaged (its data cannot be unpacked)."),mr=9,Zu=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];function xt(n){let e=new Uint16Array(16);for(let c of n)e[c]=e[c]+1;e[0]=0;let t=new Uint16Array(16),r=new Uint16Array(16),s=1,i=0;for(let c=1,u=0,l=0;c<16;c++){if(s=s*2-e[c],s<0)throw ue();u=u+e[c-1]<<1,t[c]=u,r[c]=l,l+=e[c],i=l}if(s>0&&i>1)throw ue();let o=new Uint16Array(i),a=new Uint16Array(1<<mr);for(let c=0;c<n.length;c++){let u=n[c];if(u===0)continue;let l=t[u];if(t[u]=l+1,o[r[u]]=c,r[u]=r[u]+1,u>mr)continue;let d=0;for(let f=0;f<u;f++)d|=(l>>f&1)<<u-1-f;for(;d<1<<mr;d+=1<<u)a[d]=c<<4|u}return{fast:a,count:e,symbols:o}}var wo;function Ju(){return wo??={lengths:xt(new Uint8Array(288).map((n,e)=>e<144?8:e<256?9:e<280?7:8)),distances:xt(new Uint8Array(32).fill(5))},wo}var xn=class{bytes;at;hold=0;have=0;constructor(e,t){this.bytes=e,this.at=t}fill(){for(;this.have<=16;)this.hold|=(this.at<this.bytes.length?this.bytes[this.at]:0)<<this.have,this.at++,this.have+=8}drop(e){if(this.hold>>>=e,this.have-=e,this.at-(this.have>>3)>this.bytes.length)throw ue()}take(e){this.fill();let t=this.hold&(1<<e)-1;return this.drop(e),t}symbol(e){this.fill();let t=e.fast[this.hold&(1<<mr)-1];if(t!==0)return this.drop(t&15),t>>4;for(let r=1,s=0,i=0,o=0;r<16;r++){s|=this.hold>>r-1&1;let a=e.count[r];if(s-i<a)return this.drop(r),e.symbols[o+s-i];o+=a,i=i+a<<1,s<<=1}throw ue()}bytesOf(e){let t=this.wholeByte();if(t+e>this.bytes.length)throw ue();return this.at=t+e,this.bytes.subarray(t,t+e)}wholeByte(){return this.at-=this.have>>3,this.hold=0,this.have=0,this.at}};function*Qu(n,e){let[t=0,r=0]=n;if(n.length<6||(t&15)!==8||t>>4>7||(t*256+r)%31!==0||(r&32)!==0)throw ue();let s=new Uint8Array(e),i=new xn(n,2),o=0,a=yo;for(let c=!1;!c;){o>=a&&(yield,a=o+yo),c=i.take(1)===1;let u=i.take(2);if(u===0){let[d,f,p,g]=i.bytesOf(4),h=d|f<<8;if((h^65535)!==(p|g<<8))throw ue();if(o+h>e)throw vn();s.set(i.bytesOf(h),o),o+=h;continue}if(u===3)throw ue();let l=u===1?Ju():el(i);for(;;){let d=i.symbol(l.lengths);if(d<256){if(o>=e)throw vn();s[o++]=d;continue}if(d===256)break;let f=fo[d-257];if(f===void 0)throw ue();let p=lo[d-257]+i.take(f),g=i.symbol(l.distances),h=mo[g];if(h===void 0)throw ue();let m=ho[g]+i.take(h);if(m>o)throw ue();if(o+p>e)throw vn();for(let y=o+p;o<y;o++)s[o]=s[o-m]}}if(o!==e)throw new H("The picture file is damaged (part of the picture is missing).");if(go(s)!==St(i.bytesOf(4),0))throw ue();return s}var vn=()=>new H("The picture file is damaged (it holds more than the size of the picture says).");function el(n){let[e,t,r]=[n.take(5)+257,n.take(5)+1,n.take(4)+4];if(e>286||t>30)throw ue();let s=new Uint8Array(19);for(let a=0;a<r;a++)s[Zu[a]]=n.take(3);let i=xt(s),o=new Uint8Array(e+t);for(let a=0;a<e+t;){let c=n.symbol(i);if(c<16){o[a++]=c;continue}if(c===16&&a===0)throw ue();let u=c===16?o[a-1]:0,l=c===16?3+n.take(2):c===17?3+n.take(3):11+n.take(7);if(a+l>e+t)throw ue();o.fill(u,a,a+l),a+=l}if(o[256]===0)throw ue();return{lengths:xt(o.subarray(0,e)),distances:xt(o.subarray(e))}}var gr=["cube","sphere","cylinder","cone","capsule"],tl=8,Sn=(n,e,t)=>n+(e-n)*t,at=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],Po=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],pr=n=>Math.hypot(n[0],n[1],n[2]),Ro=n=>{let e=pr(n);return e>0?[n[0]/e,n[1]/e,n[2]/e]:[0,1,0]};function ko(n){let e=t=>Number.parseInt(n.slice(t,t+2),16);return[e(1),e(3),e(5),n.length>7?e(7):255]}var En=class{corners=[];indices=[];add(e){let t=e.filter((i,o)=>pr(at(i.p,e[(o+1)%e.length].p))>1e-9);if(t.length<3)return;let r=To(t);if(pr(r)<1e-12)return;let s=this.corners.length;for(let i of t)this.corners.push({p:i.p,uv:i.uv,n:i.n??Ro(r)});for(let i=2;i<t.length;i++)this.indices.push(s,s+i-1,s+i)}pack(e,t=[]){let r=ko(t[0]??"#ffffff"),s=t[1]===void 0?r:ko(t[1]),i=36/4,o=new ArrayBuffer(this.corners.length*36),a=new Float32Array(o),c=new Uint8Array(o);return this.corners.forEach(({p:u,n:l,uv:d},f)=>{a.set([...u,...l,...d],f*i);let p=Math.min(Math.max(u[1]/e+.5,0),1);for(let g=0;g<4;g++)c[f*36+32+g]=Math.round(Sn(s[g],r[g],p))}),{vertices:a,indices:new Uint16Array(this.indices)}}};function To([n,e,t,r]){return!n||!e||!t?[0,0,0]:r?Po(at(t.p,n.p),at(r.p,e.p)):Po(at(e.p,n.p),at(t.p,n.p))}function An(n,e={}){let{size:t=[1,1,1],segments:r=tl,smooth:s=!1,colors:i}=e,o=e.taper??(n==="cone"?[0,0]:[1,1]),[,a]=t,c=(l,d,f)=>{let p=d+.5;return[l*t[0]*Sn(1,o[0],p),d*a,f*t[2]*Sn(1,o[1],p)]},u=new En;return n==="cube"?rl(u,c):il(u,c,nl(n,t,r),r,s),u.pack(a,i)}function rl(n,e){let t=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];for(let[r,s,i]of t){let o=(a,c)=>{let[u,l,d]=[0,1,2].map(f=>(r[f]+s[f]*a+i[f]*c)/2);return{p:e(u,l,d),uv:[(a+1)/2,(1-c)/2]}};n.add([o(-1,-1),o(1,-1),o(1,1),o(-1,1)])}}function nl(n,[e,t,r],s){if(n==="cylinder"||n==="cone")return[{y:-.5,width:0},{y:-.5,width:1,edge:!0},{y:.5,width:1,edge:!0},{y:.5,width:0}];let i=Math.max(1,Math.round(s/4)),o=n==="sphere"?.5:Math.min(Math.min(e,r)/2/t,.5),a=[];for(let u=0;u<=i;u++){let l=u/i*(Math.PI/2);a.push({y:-.5+o*(u===i?1:1-Math.cos(l)),width:u===0?0:Math.sin(l)})}let c=a.map(({y:u,width:l})=>({y:-u,width:l})).reverse();return[...a,...o<.5?c:c.slice(1)]}function sl(n){let e=Array.from({length:n},(o,a)=>{let c=(a-.5)/n*Math.PI*2;return[Math.sin(c),-Math.cos(c)]}),t=o=>{let a=e.map(l=>l[o]),[c,u]=[Math.min(...a),Math.max(...a)];return l=>(l-c)/(u-c)-.5},[r,s]=[t(0),t(1)],i=e.map(o=>[r(o[0]),s(o[1])]);return[...i,i[0]]}function il(n,e,t,r,s){let i=sl(r),o=t.map(({y:h,width:m})=>i.map(([y,w])=>e(y*m,h,w*m))),a=h=>t[h].y===t[h+1].y,c=o.slice(1).map((h,m)=>a(m)?0:pr(at(h[0],o[m][0]))),u=c.reduce((h,m)=>h+m,0),l=o.map((h,m)=>1-c.slice(0,m).reduce((y,w)=>y+w,0)/u),d=(h,m)=>{let y=(w,b)=>{let x=o[w][b],[v,E]=i[b],{width:R}=t[w];return{p:x,uv:a(h)?[.5+v*R,.5+E*R*(h===0?-1:1)]:[1-b/r,l[w]]}};return[y(h,m+1),y(h,m),y(h+1,m),y(h+1,m+1)]},f=t.length-1,p=Array.from({length:f},(h,m)=>Array.from({length:r},(y,w)=>To(d(m,w)))),g=(h,m,y)=>{let w=t[h].edge?[y]:[h-1,h].filter(v=>v>=0&&v<f),b=[0,0,0],x=t[h].width===0;for(let v of w)for(let E of x?i.slice(1).keys():[(m+r-1)%r,m%r]){let R=p[v][E];for(let _=0;_<3;_++)b[_]=b[_]+R[_]}return Ro(b)};for(let h=0;h<f;h++)for(let m=0;m<r;m++){let y=d(h,m);if(s)for(let[w,[b,x]]of[[h,m+1],[h,m],[h+1,m],[h+1,m+1]].entries())y[w].n=g(b,x,h);n.add(y)}}var _o=n=>n.grid?.frames??n.rects?.length??0;function Mo(n,e){if(n.grid){let{cell:a,columns:c,frames:u}=n.grid,[l,d]=n.grid.origin??[0,0],f=l+Math.min(c,u)*a[0],p=d+Math.ceil(u/c)*a[1];return f<=e.width&&p<=e.height?void 0:`${u} frames of ${a[0]}x${a[1]}, ${c} to a row, starting at ${l},${d}, need ${f}x${p} pixels`}let t=(n.rects??[]).findIndex(([a,c,u,l])=>a+u>e.width||c+l>e.height);if(t<0)return;let[r,s,i,o]=n.rects[t];return`frame ${t} (${i}x${o} at ${r},${s}) reaches ${r+i}x${s+o}`}function Uo(n,e){let t=new Map(Object.entries(e).map(([s,i])=>[Number.parseInt(s.slice(1),16),Number.parseInt(i.slice(1),16)])),r=n.data.slice();for(let s=0;s<r.length;s+=4){let i=t.get(r[s]<<16|r[s+1]<<8|r[s+2]);i!==void 0&&(r[s]=i>>16,r[s+1]=i>>8&255,r[s+2]=i&255)}return{...n,data:r}}var ve=n=>({type:"image",create:n}),ct=n=>({type:"mesh",create:n}),Pn=new Map([["builtin:hero",ve(Ci)],["builtin:tiles",ve(Gi)],["builtin:level",ve(zi)],["builtin:coin",ve(Hi)],["builtin:flag",ve(Xi)],["builtin:font",ve(Ki)],["builtin:letters",ve(Qi)],["builtin:banner",ve(qi)],["builtin:particles",ve(Yi)],["builtin:crate",ve(Ni)],["builtin:checker",ve($i)],["builtin:cube",ct(()=>_i())],["builtin:plane",ct(()=>Mi(16,16))],["builtin:gem",ct(no)],["builtin:disc",ct(()=>so(16))],...gr.filter(n=>n!=="cube").map(n=>[`builtin:${n}`,ct(()=>An(n))])]);function ol(n){return gr.find(e=>n===`builtin:${e}`)}function al({source:n,shape:e}){let t=Pn.get(n);if(t?.type!=="mesh")throw new Error(t?"is an image, not a mesh":`there is no mesh "${n}"`);if(!e)return t.create();let r=ol(n);if(!r)throw new Error(`${n} has no shape to change; these have: ${gr.map(s=>`builtin:${s}`).join(", ")}`);return An(r,e)}function cl(n,{bones:e}){let t=n.joints??[];if(!(t.length===e.length&&t.every((r,s)=>r===e[s])))return`the model bends with ${e.length} bones, and the project names ${t.length===e.length?"others":t.length}: bring the figure in again`}function Fo(n){let e=n.length+1;return n.map((t,r)=>[r+1,...t.kind==="atlas"?Object.keys(t.palettes??{}).map(()=>e++):[]])}function Do(n,e,[t=0,...r],{picture:s,model:i}){let o=`asset "${e.id}" (${e.source})`,a=s?ve(()=>s):i?ct(()=>i.mesh):Pn.get(e.source);if(!a&&e.source.startsWith("assets/"))throw new Error(`${o}: the ${e.kind==="mesh"?"model":"picture"} is not there`);if(!a)throw new Error(`${o}: unknown source; built-in sources are ${[...Pn.keys()].join(", ")}`);try{if(e.kind==="mesh"){let d=i&&cl(e,i);if(d)throw new Error(d);let f=i?i.mesh:al(e);return n.createMesh(t,f),f.vertices.byteLength+f.indices.byteLength+(f.skin?.bends.byteLength??0)}if(a.type!=="image")throw new Error(`is a mesh, not an image for a ${e.kind}`);if(e.kind!=="atlas"){let d=a.create();return n.createTexture(t,{image:d,repeat:e.repeat??!0}),Math.ceil(d.data.byteLength*4/3)}if(_o(e)===0)throw new Error("atlas has no frames (a grid or a list of rects)");let c=a.create(),u=Mo(e,c);if(u)throw new Error(`${u}, and the picture is ${c.width}x${c.height}`);n.createAtlas(t,{image:c});let l=Object.keys(e.palettes??{}).sort();return l.forEach((d,f)=>{n.createAtlas(r[f],{image:Uo(c,e.palettes?.[d]??{})})}),c.data.byteLength*(1+l.length)}catch(c){throw new Error(`${o}: ${c instanceof Error?c.message:String(c)}`)}}function Bo(n){if(n.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(n))return;let e=atob(n),t=new Uint8Array(e.length);for(let r=0;r<e.length;r++)t[r]=e.charCodeAt(r);return t}var br=class{stepMs;maxStepsPerFrame;paused=!1;timeScale=1;droppedMs=0;accumulator=0;last;pendingSingle=0;constructor(e){if(!(e.stepHz>0))throw new RangeError(`stepHz must be positive, got ${e.stepHz}`);if(!(e.maxStepsPerFrame>=1))throw new RangeError(`maxStepsPerFrame must be at least 1, got ${e.maxStepsPerFrame}`);this.stepMs=1e3/e.stepHz,this.maxStepsPerFrame=Math.floor(e.maxStepsPerFrame)}advance(e){let t=this.last;if(this.last=e,t===void 0)return{steps:0,alpha:1};if(this.paused){let i=this.pendingSingle;return this.pendingSingle=0,{steps:i,alpha:1}}let r=Math.max(0,e-t)*Math.max(0,this.timeScale);this.accumulator+=r;let s=Math.floor((this.accumulator+1e-6)/this.stepMs);return this.accumulator=Math.max(0,this.accumulator-s*this.stepMs),s>this.maxStepsPerFrame&&(this.droppedMs+=(s-this.maxStepsPerFrame)*this.stepMs,s=this.maxStepsPerFrame),{steps:s,alpha:Math.min(1,this.accumulator/this.stepMs)}}stepOnce(){this.paused&&this.pendingSingle++}resetTiming(){this.last=void 0,this.accumulator=0}};var Q={gone:0,there:1,pressed:2},ul=8,Oo=127,Co=.2,ll=.5,ut={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,Select:8,Start:9,LS:10,RS:11,DPadUp:12,DPadDown:13,DPadLeft:14,DPadRight:15,Home:16},dl={LeftStick:[0,1],RightStick:[2,3]};function Rn(n,e){return Object.hasOwn(n,e)?n[e]:void 0}var Tn={move:{axis:{left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],up:["ArrowUp","KeyW"],down:["ArrowDown","KeyS"]},gamepad:["LeftStick","DPad"]},look:{axis:{left:["KeyJ"],right:["KeyL"],up:["KeyI"],down:["KeyK"]},gamepad:["RightStick"]},jump:{keys:["Space","KeyZ"],gamepad:["A"]},attack:{keys:["KeyX"],gamepad:["X"]},interact:{keys:["KeyE"],gamepad:["Y"]},confirm:{keys:["Enter"],gamepad:["Start"]},cancel:{keys:["Backspace"],gamepad:["B"]},pause:{keys:["KeyP","Escape"],gamepad:["Select"]}},fl=/^(Key[A-Z]|Digit\d|Arrow(Left|Right|Up|Down)|F\d{1,2}|Numpad\w+|(Shift|Control|Alt|Meta)(Left|Right)|Space|Enter|Escape|Tab|Backspace|Delete|Insert|Home|End|Page(Up|Down)|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|ContextMenu|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl\w+|Lang\d|Convert|NonConvert|KanaMode)$/,Go=n=>n==="move"||n==="look";function No(n){return Object.keys(n?.actions??Tn).filter(e=>!Go(e))}function _n(n){return n?.pointer===!0||Object.entries(n?.actions??{}).some(([e,t])=>!Go(e)&&t.pointer===!0)}function Mn(n){return _n(n.settings?.input)?"game":[...(n.scenes??[]).flatMap(t=>t.entities??[]),...n.prefabs??[]].some(t=>t.components?.DialoguePlayer!==void 0)&&"dialogue"}function $o(n,e,t){for(let r of e)fl.test(r)||t.push(`${n}: "${r}" is not the name of a key, so it does nothing (names are like KeyW, ArrowUp, Space)`)}function Io(n,e,t){let r={left:[],right:[],up:[],down:[]};if(e?.keys&&e.keys.length>0)if(e.keys.length===4){let[o,a,c,u]=e.keys;r.left.push(o),r.right.push(a),r.up.push(c),r.down.push(u)}else t.push(`${n}: "keys" needs exactly four entries (left, right, up, down) and was ignored; use "axis" for per-direction keys`);for(let o of["left","right","up","down"])r[o].push(...e?.axis?.[o]??[]);$o(n,Object.values(r).flat(),t);let s=[],i=!1;for(let o of e?.gamepad??[]){let a=Rn(dl,o);a?s.push(a):o==="DPad"?i=!0:t.push(`${n}: gamepad "${o}" is not LeftStick, RightStick or DPad and was ignored`)}return{left:new Set(r.left),right:new Set(r.right),up:new Set(r.up),down:new Set(r.down),sticks:s,dpad:i}}function Wo(n,e=_n(n)&&"game"){let t=n?.actions??Tn,r=[],s=[];for(let a of No(n)){let c=t[a]??{},u=[];for(let l of c.gamepad??[]){let d=Rn(ut,l);d===void 0?r.push(`${a}: gamepad "${l}" is not a standard gamepad button and was ignored`):u.push(d)}$o(a,c.keys??[],r),s.push({name:a,bit:s.length,keys:new Set(c.keys??[]),pads:u,pointer:c.pointer===!0})}if(s.length>32)throw new Error(`${s.length} button actions; at most 32 fit the step input`);let[i,o]=[Io("move",t.move,r),Io("look",t.look,r)];return{buttons:s,move:i,look:o,pointer:e,warnings:r}}function kn(n){return Number.isFinite(n)?Math.round(Math.max(-1,Math.min(1,n))*Oo):0}function Vo(n,e,t=Co){let r=Math.hypot(n,e);if(!(r>t))return[0,0];let s=Math.min(1,(r-t)/(1-t))/r;return[n*s,e*s]}function yr(){try{return navigator.getGamepads?.()??[]}catch{return[]}}var Lo=(n,e,t)=>{let r=0;for(let s of t)e.has(s)?r=1:n.has(s)&&(r=-1);return r},Et=class{bindings;onPress;held=new Set;keyBits=new Map;axisKeys=new Set;latched=0;padButtons=0;padMove=[0,0];padLook=[0,0];padDpad=[0,0];touchButtons=0;touchMove=[0,0];pointer=[0,0,Q.gone];pointerEdges=[];pointerBits=0;gamepads;constructor(e,t={}){this.bindings=Wo(e,t.pointer),this.gamepads=t.gamepads??yr;for(let r of this.bindings.buttons){for(let s of r.keys)this.keyBits.set(s,(this.keyBits.get(s)??0)|1<<r.bit);r.pointer&&(this.pointerBits|=1<<r.bit)}for(let r of[this.bindings.move,this.bindings.look])for(let s of[r.left,r.right,r.up,r.down])for(let i of s)this.axisKeys.add(i)}isBound(e){return this.keyBits.has(e)||this.axisKeys.has(e)}keyDown(e){if(!this.held.has(e)){this.held.add(e);let t=this.keyBits.get(e)??0;this.latched|=t,this.notify(t)}return this.isBound(e)}keyUp(e){return this.held.delete(e),this.isBound(e)}clearLatched(){this.latched=0,this.pointerEdges=[]}releaseKeys(){this.held.clear()}releaseAll(){this.releaseKeys(),this.latched=0,this.touchButtons=0,this.touchMove=[0,0],this.pointer=[this.pointer[0],this.pointer[1],Q.gone],this.pointerEdges=[]}setTouchButton(e,t){let r=1<<e;t&&!(this.touchButtons&r)&&(this.latched|=r,this.notify(r)),this.touchButtons=t?this.touchButtons|r:this.touchButtons&~r}setPointer(e,t,r){let s=this.pointer[2]===Q.pressed!=(r===Q.pressed);this.pointer=[e,t,r],!(!s||!this.bindings.pointer)&&(this.pointerEdges.push(this.pointer),this.pointerEdges.length>ul&&this.pointerEdges.splice(0,2),r===Q.pressed&&this.notify(this.pointerBits))}setTouchMove(e,t){this.touchMove=[e,t]}poll(){let e=this.gamepads().find(o=>o?.connected===!0);if(!e){this.padButtons=0,this.padMove=[0,0],this.padLook=[0,0],this.padDpad=[0,0];return}let t=o=>{let a=e.buttons[o];return a!==void 0&&(a.pressed||a.value>ll)},r=0;for(let o of this.bindings.buttons)o.pads.some(t)&&(r|=1<<o.bit);let s=r&~this.padButtons;this.latched|=s,this.padButtons=r,this.notify(s);let i=o=>{let a=0,c=0;for(let[u,l]of o.sticks){let[d,f]=Vo(e.axes[u]??0,-(e.axes[l]??0));a+=d,c+=f}return[a,c]};this.padMove=i(this.bindings.move),this.padLook=i(this.bindings.look),this.padDpad=[(t(ut.DPadRight)?1:0)-(t(ut.DPadLeft)?1:0),(t(ut.DPadUp)?1:0)-(t(ut.DPadDown)?1:0)]}sample(){let e=this.padButtons|this.touchButtons,t=this.pointerEdges.shift()??this.pointer;for(let o of this.held)e|=this.keyBits.get(o)??0;let r=(e|this.latched)>>>0;this.latched=0;let[s,i]=[this.axis(this.bindings.move,this.padMove,this.touchMove),this.axis(this.bindings.look,this.padLook,[0,0])];return this.bindings.pointer?{buttons:r,move:s,look:i,pointer:t}:{buttons:r,move:s,look:i}}axis(e,t,r){let s=this.held,i=Lo(e.left,e.right,s)+t[0]+r[0],o=Lo(e.down,e.up,s)+t[1]+r[1];return e.dpad&&(i+=this.padDpad[0],o+=this.padDpad[1]),[kn(i),kn(o)]}notify(e){if(!(!e||!this.onPress))for(let t of this.bindings.buttons)e&1<<t.bit&&this.onPress(t.name)}},hl={ArrowLeft:"\u2190",ArrowRight:"\u2192",ArrowUp:"\u2191",ArrowDown:"\u2193"},Un=n=>Rn(hl,n)??n.replace(/^Key/,"").replace(/^Digit/,"");function zo(n){let e=n.settings.render2d;return[e?.virtualWidth??320,e?.virtualHeight??240]}function Ho(n,e,t){let r=n.getBoundingClientRect(),s=e.picture()??{x:0,y:0,width:n.width,height:n.height},i=((t.clientX-r.left)/(r.width||1)*n.width-s.x)/(s.width||1),o=((t.clientY-r.top)/(r.height||1)*n.height-s.y)/(s.height||1),a=(c,u)=>Math.min(u-1,Math.max(0,Math.floor(c*u)));return{x:a(i,e.size[0]),y:a(o,e.size[1]),inside:i>=0&&i<1&&o>=0&&o<1}}function Xo(n,e,t,r){let{x:s,y:i}=Ho(n,t,r);e.setPointer(s,i,Q.pressed),e.setPointer(s,i,Q.gone)}function jo(n,e,t){let r,s=[0,0],i=m=>{let y=Ho(n,t,m);return s=[y.x,y.y],y},o=m=>{r!==void 0&&e.setPointer(s[0],s[1],Q.gone);let{x:y,y:w}=i(m);r=m.pointerId;try{n.setPointerCapture(m.pointerId)}catch{}e.setPointer(y,w,Q.pressed)},a=m=>{let{x:y,y:w,inside:b}=i(m);r=void 0,e.setPointer(y,w,m.pointerType==="mouse"&&b&&m.type!=="pointercancel"?Q.there:Q.gone)},c=m=>{m.button===0&&(n.focus({preventScroll:!0}),o(m))},u=m=>{if(m.pointerType==="mouse"&&m.button===0){m.buttons&1?o(m):m.pointerId===r&&a(m);return}if(r!==void 0&&m.pointerId!==r||r===void 0&&m.pointerType!=="mouse")return;let{x:y,y:w,inside:b}=i(m);r!==void 0?e.setPointer(y,w,Q.pressed):e.setPointer(y,w,b?Q.there:Q.gone)},l=m=>{m.pointerId===r&&a(m)},d=m=>{r===void 0&&m.pointerType==="mouse"&&e.setPointer(s[0],s[1],Q.gone)},f=()=>{r=void 0},p=m=>{m.pointerType!=="mouse"&&m.preventDefault()},g=n.style.touchAction;n.style.touchAction="none";let h=[["pointerdown",c],["pointermove",u],["pointerup",l],["pointercancel",l],["pointerleave",d],["contextmenu",p]];for(let[m,y]of h)n.addEventListener(m,y);return window.addEventListener("blur",f),()=>{for(let[m,y]of h)n.removeEventListener(m,y);window.removeEventListener("blur",f),n.style.touchAction=g,e.setPointer(s[0],s[1],Q.gone)}}function Ko(n){let[e,t,r]=n.pointer??[0,0,Q.gone];return[n.buttons|0,n.move[0],n.move[1],n.look[0],n.look[1],e,t,r]}var qo={time:350,way:10};function wr(n,e){return Object.assign(n.style,e),n}function Yo(n,e,t={}){let r=t.radius??56,s=t.actions??e.bindings.buttons.filter(h=>h.name!=="pause").map(h=>h.name),i=e.bindings.buttons.filter(h=>s.includes(h.name)).slice(0,3),o=wr(document.createElement("div"),{position:"absolute",inset:"0",pointerEvents:"none",userSelect:"none",touchAction:"none"});o.className="r32-touch";let a=wr(document.createElement("div"),{position:"absolute",left:"0",top:"0",bottom:"0",width:"50%",pointerEvents:"auto",touchAction:"none"}),c=wr(document.createElement("div"),{position:"absolute",width:"48px",height:"48px",margin:"-24px 0 0 -24px",borderRadius:"50%",background:"rgba(255,255,255,0.35)",border:"2px solid rgba(255,255,255,0.7)",display:"none"});a.appendChild(c);let u=-1,l=[0,0],d=0,f=!1,p=(h,m)=>{c.style.left=`${h}px`,c.style.top=`${m}px`};a.addEventListener("pointerdown",h=>{if(u!==-1)return;u=h.pointerId,a.setPointerCapture(h.pointerId);let m=a.getBoundingClientRect();l=[h.clientX-m.left,h.clientY-m.top],d=h.timeStamp,f=!0,c.style.display="block",p(l[0],l[1]),h.preventDefault()}),a.addEventListener("pointermove",h=>{if(h.pointerId!==u)return;let m=a.getBoundingClientRect(),y=(h.clientX-m.left-l[0])/r,w=(h.clientY-m.top-l[1])/r,b=Math.hypot(y,w);b*r>qo.way&&(f=!1),b>1&&(y/=b,w/=b),p(l[0]+y*r,l[1]+w*r),e.setTouchMove(y,-w)});let g=h=>{h.pointerId===u&&(u=-1,c.style.display="none",e.setTouchMove(0,0),f&&h.type==="pointerup"&&h.timeStamp-d<qo.time&&t.onTap?.(h))};return a.addEventListener("pointerup",g),a.addEventListener("pointercancel",g),o.appendChild(a),i.forEach((h,m)=>{let y=wr(document.createElement("div"),{position:"absolute",right:`${16+m%2*72}px`,bottom:`${16+m*44}px`,width:"64px",height:"64px",borderRadius:"50%",background:"rgba(255,255,255,0.3)",border:"2px solid rgba(255,255,255,0.7)",color:"#fff",font:"12px system-ui, sans-serif",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",touchAction:"none"});y.textContent=t.label?.(h.name)??h.name;let w=()=>e.setTouchButton(h.bit,!1);y.addEventListener("pointerdown",b=>{y.setPointerCapture(b.pointerId),e.setTouchButton(h.bit,!0),b.preventDefault()}),y.addEventListener("pointerup",w),y.addEventListener("pointercancel",w),o.appendChild(y)}),n.appendChild(o),()=>{e.setTouchMove(0,0);for(let h of i)e.setTouchButton(h.bit,!1);o.remove()}}var Je=()=>matchMedia("(pointer: coarse)").matches;function Fn(n,e,t,r,s={}){let{canvas:i}=e,{pointer:o}=t.bindings,a={size:zo(r),picture:()=>e.picture},c=[];return o&&c.push(jo(i,t,a)),o!=="game"&&(s.always||Je())&&c.push(Yo(n,t,{...s.actions&&{actions:s.actions.filter(u=>u!=="pause")},...s.label&&{label:s.label},...o&&{onTap:u=>Xo(i,t,a,u)}})),()=>{for(let u of c.splice(0))u()}}var ml=["Space","Enter","NumpadEnter"];function Zo(n,e=window){let t=i=>{let o=i.target;return o===null?!1:o.tagName==="BUTTON"||o.tagName==="SUMMARY"?ml.includes(i.code):o.tagName==="INPUT"||o.tagName==="SELECT"||o.tagName==="TEXTAREA"||o.isContentEditable===!0},r=i=>{i.metaKey&&n.releaseKeys(),!(t(i)||i.ctrlKey||i.metaKey||i.altKey)&&n.keyDown(i.code)&&i.preventDefault()},s=i=>{n.keyUp(i.code)&&!t(i)&&i.preventDefault()};return e.addEventListener("keydown",r),e.addEventListener("keyup",s),()=>{e.removeEventListener("keydown",r),e.removeEventListener("keyup",s)}}var At=class{clock;port;screen;input;opts;running=!1;generation=0;settled=Promise.resolve();raf=0;dirty=!0;held=!1;detach=[];constructor(e,t,r,s={}){this.port=e,this.screen=t,this.input=r,this.opts=s,this.clock=new br({stepHz:e.stepHz,maxStepsPerFrame:e.maxStepsPerFrame});let i=s.pauseAction===void 0?"pause":s.pauseAction;r.onPress=i?o=>{o===i&&this.setPaused(!this.clock.paused)}:void 0}get paused(){return this.clock.paused}setPaused(e){this.clock.paused!==e&&(this.clock.paused=e,this.input.clearLatched(),this.quiet(),this.opts.onPauseChange?.(e))}hold(e){this.held!==e&&(this.held=e,this.input.clearLatched(),this.clock.resetTiming(),this.dirty=!0,this.quiet())}quiet(){this.opts.sound?.setPaused(!this.running||this.clock.paused||this.held||document.visibilityState==="hidden")}stepOnce(){this.clock.stepOnce()}requestRedraw(){this.dirty=!0}async frame(e){this.input.poll();let{steps:t,alpha:r}=this.clock.advance(e),s=[];for(let u=0;u<t;u++)s.push(this.input.sample());let i=t===0&&this.clock.paused&&!this.dirty,o=await this.port.advance(s,i?void 0:r);o.scene!==void 0&&(this.screen.enter?.(o.scene),this.opts.sound?.enter?.(o.scene)),o.heard&&this.opts.sound?.hear(o.heard),o.record!==void 0&&this.opts.onRecord?.(o.record);let a={steps:t,alpha:r,tick:o.tick,packetBytes:0,stats:void 0,stepMs:o.stepMs,packetMs:o.packetMs};if(o.finished&&this.opts.onFinished?.()||!o.packet)return a;a.packetBytes=o.packet.byteLength;let c=await this.screen.render(o.packet);if(c.ok)a.stats=c.stats,this.dirty=!1;else if(!c.lost)throw new Error(`frame rejected: ${c.error}`);return a}start(){if(this.running)return;this.running=!0;let e=++this.generation,t=()=>this.running&&this.generation===e;this.clock.resetTiming(),this.quiet(),this.dirty=!0;let r=async o=>{if(!t()||(await this.settled,!t()))return;if(this.held){this.raf=requestAnimationFrame(r);return}let a=this.frame(o);this.settled=a.then(()=>{},()=>{});try{let c=await a;if(!t())return;this.opts.onFrame?.(c)}catch(c){if(!t())return;this.stop(),this.opts.onError?.(c instanceof Error?c:new Error(String(c)));return}t()&&(this.raf=requestAnimationFrame(r))};this.raf=requestAnimationFrame(r);let s=()=>{this.input.releaseAll(),this.clock.resetTiming(),this.quiet()},i=()=>this.input.releaseAll();document.addEventListener("visibilitychange",s),window.addEventListener("blur",i),this.detach.push(Zo(this.input),()=>document.removeEventListener("visibilitychange",s),()=>window.removeEventListener("blur",i))}stop(){this.running=!1,this.generation++,this.quiet(),cancelAnimationFrame(this.raf);for(let e of this.detach.splice(0))e();this.input.releaseAll()}};var xe={from:440,at:0,attack:.005,hold:0,fall:.2,volume:.5,duty:.5};var lt=600;var pl=6,gl=4,Dn=n=>n.loop??(n.group==="music"||n.group==="ambience");var Bn=n=>60/(n.tempo*(n.steps??gl)),In=n=>n.flatMap(e=>e.split(" ").filter(t=>t!==""&&t!=="|")),Jo=n=>Math.max(...n.tracks.map(e=>In(e.notes).length))*Bn(n),bl={C:0,D:2,E:4,F:5,G:7,A:9,B:11},yl={"":0,"#":1,b:-1,t:.5,d:-.5},wl=/^(?:x|([A-G])([#btd]?)([0-8]))([!?]?)$/;function vl(n){let e=wl.exec(n);if(!e)return;let t=e[4]==="!"?1.3:e[4]==="?"?.6:1;return e[1]===void 0?{loudness:t}:{pitch:(bl[e[1]]??0)+(yl[e[2]??""]??0)+(Number(e[3])-4)*12,loudness:t}}function Qo(n){if(n==="-"||n===".")return[];let e=n.split(",").map(vl);return e.length<=pl&&e.every(t=>t!==void 0)?e:void 0}var ne=class extends Error{name="SoundFileError"},vr=n=>new DataView(n.buffer,n.byteOffset,n.byteLength),le=(n,e,t)=>[...t].every((r,s)=>n[e+s]===r.charCodeAt(0)),sa=(...n)=>{let e=new Uint8Array(n.reduce((r,s)=>r+s.length,0)),t=0;for(let r of n)e.set(r,t),t+=r.length;return e},ea=64,xr=class{format="wav";kind=0;channels=0;rate=0;bits=0;from=0;to=0;size=0;at=12;about=[0,0];get width(){return this.bits/8*this.channels}get samples(){return this.from?Math.floor((this.to-this.from)/this.width):0}get seconds(){return this.from?this.samples/this.rate:0}read(e,t){let r=vr(e);for(;!this.from&&this.at+8<=e.length;){let s=r.getUint32(this.at+4,!0),i=this.at+8;if(le(e,this.at,"data"))this.check(),this.from=i,this.size=s;else{if(i+s>e.length&&!t)return;if(le(e,this.at,"fmt ")&&s>=16&&i+16<=e.length){let o=r.getUint16(i,!0);this.kind=o===65534&&s>=26&&i+26<=e.length?r.getUint16(i+24,!0):o,this.channels=r.getUint16(i+2,!0),this.rate=r.getUint32(i+4,!0),this.bits=r.getUint16(i+14,!0),this.about=[this.at,Math.min(e.length,i+s)]}this.at=i+s+s%2}}if(this.from)this.to=Math.min(e.length,this.from+this.size);else if(t)throw new ne("There is no sound in the WAV file.")}check(){let{kind:e,bits:t,channels:r,rate:s}=this;if(!this.about[1])throw new ne("The WAV file does not say what is in it.");if(!(e===1&&[8,16,24,32].includes(t))&&!(e===3&&[32,64].includes(t)))throw new ne("This kind of WAV file cannot be read. Save it with 16 bits (PCM).");if(r<1||r>8||s<1e3||s>384e3)throw new ne("The WAV file is damaged.")}cut(e,t,r){let s=Math.max(0,Math.floor(t*this.rate)-ea),i=Math.min(this.samples,Math.ceil(r*this.rate)+ea),o=e.subarray(this.from+s*this.width,this.from+i*this.width),a=e.subarray(...this.about),c=sa(new Uint8Array(12),a,new Uint8Array(8),o),u=vr(c),l=(d,f,p)=>{[...f].forEach((g,h)=>{u.setUint8(d+h,g.charCodeAt(0))}),u.setUint32(d+4,p,!0)};return l(0,"RIFF",c.length-8),[..."WAVE"].forEach((d,f)=>{u.setUint8(8+f,d.charCodeAt(0))}),l(12+a.length,"data",o.length),{file:c,begins:s/this.rate,ends:i/this.rate}}},xl=[44100,48e3,32e3],ta={first:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],later:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]},ra=529,na={frames:10,bytes:1024};function Pt(n,e){let[t=0,r=0,s=0,i=0]=n.subarray(e,e+4);if(t!==255||(r&224)!==224)return;let o=r>>3&3,a=xl[s>>2&3],c=(o===3?ta.first:ta.later)[s>>4];if(o===1||(r>>1&3)!==1||!a||!c)return;let u=o===3,l=u?a:o===2?a/2:a/4,d=i>>6===3;return{bytes:Math.floor((u?144:72)*c*1e3/l)+(s>>1&1),samples:u?1152:576,rate:l,channels:d?1:2,side:u?d?17:32:d?9:17}}function Sl(n,e){let t=0;for(;le(n,t,"ID3")&&t+10<=n.length;){let r=n.subarray(t+6,t+10).reduce((s,i)=>s*128+(i&127),0);t+=10+r+((n[t+5]??0)&16?10:0)}for(let r=t+65536;t<r;t++){if(t+4>n.length&&!e)return;if(t>=n.length)break;let s=Pt(n,t);if(s){if(t+s.bytes+4>n.length&&!e)return;if(t+s.bytes>=n.length||Pt(n,t+s.bytes))return t}}return-1}var Sr=class{format="mp3";from=0;to=0;head;frames=[];samples=0;before=0;around=0;even=!0;over=!1;get rate(){return this.head?.rate??0}get channels(){return this.head?.channels??0}get seconds(){return this.head?Math.max(0,this.samples-(this.over?this.around:this.before))/this.head.rate:0}read(e,t){if(!this.head){let s=Sl(e,t);if(s===void 0)return;if(this.head=s<0?void 0:Pt(e,s),!this.head)throw new ne("This is not an MP3 file, or it is damaged.");this.from=s,this.to=s+this.note(e,s,this.head)}let{head:r}=this;for(;this.to<e.length&&(t||this.to+9<=e.length);){let s=Pt(e,this.to);if(s){if(this.to+s.bytes>e.length&&!t||this.to+s.bytes>e.length+1)break;this.frames.push(this.to),this.even&&=s.rate===r.rate&&s.samples===r.samples,this.samples+=s.samples*(r.rate/s.rate),this.to=Math.min(e.length,this.to+s.bytes)}else{if(le(e,this.to,"TAG")||le(e,this.to,"APETAGEX")||le(e,this.to,"LYRICS"))break;this.to++}}this.over=t}note(e,t,r){let s=t+4+r.side;if(le(e,t+36,"VBRI"))return r.bytes;if(!le(e,s,"Xing")&&!le(e,s,"Info"))return 0;let i=e[s+7]??0,o=s+8+(i&1?4:0)+(i&2?4:0)+(i&4?100:0)+(i&8?4:0),[a=0,c=0,u=0]=e.subarray(o+21,o+24);if(e[o]){let l=a*16+(c>>4);this.before=l+ra,this.around=l+Math.max(ra,(c&15)*256+u)}return r.bytes}cut(e,t,r){let{head:s,frames:i,before:o}=this;if(!s||!this.even)throw new ne("The frames of this MP3 file are of different kinds.");let a=f=>(f*s.rate+o)/s.samples,c=Math.min(i.length,Math.ceil(a(r))),u=Math.min(c-1,Math.max(0,Math.floor(a(t)))),[l,d]=[u,i[u]??0];for(;u>0&&(l-u<na.frames||d-i[u]<na.bytes);)u--;return{file:e.slice(i[u],i[c]??this.to),begins:(u*s.samples-o)/s.rate,ends:(c*s.samples-o)/s.rate}}},El=.3,Al=120;function Pl(n,e){let t=n>>3,r=t<12?[10,20,40,60][t%4]:t<16?[10,20][t%2]:[2.5,5,10,20][t%4],s=[1,2,2,e&63][n&3];return(r??20)*s/1e3}var Ln=class{format="ogg";codec;channels=0;rate=0;most=0;serial;skip=0;longest=0;packets=0;whole=0;begins=!0;at=0;head=0;pages=[];get ends(){return this.pages.at(-1)?.ends??0}get seconds(){return this.rate?Math.max(0,this.ends-this.skip)/this.rate:0}read(e,t){let r="The OGG file is damaged.",s=vr(e);for(;this.at<e.length;){let{at:i}=this,o=i+27<=e.length&&i+27+e[i+26]<=e.length;if(!o&&!t)break;if(!o||!le(e,i,"OggS")){if(this.packets>2)break;throw new ne(r)}let a=e.subarray(i+27,i+27+e[i+26]),c=i+27+a.length+a.reduce((d,f)=>d+f,0);if(c>e.length)break;let u=s.getUint32(i+14,!0);if(this.serial!==void 0&&u!==this.serial)throw new ne("The OGG file holds more than one piece of sound. Save it as one.");this.serial=u;let l=i+27+a.length;for(let d of a)this.begins&&d>0&&(this.packets===0?this.identify(e,l):this.most+=this.codec==="opus"?Pl(e[l],e[l+1]??0):this.longest/2/this.rate,this.packets++),this.begins=d<255,this.begins&&this.whole++,l+=d;if(!this.head)this.whole>=(this.codec==="opus"?2:3)&&(this.head=c);else{let d=s.getInt32(i+10,!0),f=d>=0?d*2**32+s.getUint32(i+6,!0):0;this.pages.push({at:i,ends:Math.max(this.ends,f),most:this.most})}this.at=c}if(t&&!this.codec)throw new ne(r);if(this.most>3*Math.max(this.seconds,lt))throw new ne(`The OGG file unpacks to more than ${lt/60} minutes.`)}identify(e,t){let r=vr(e);if(le(e,t,"OpusHead"))this.codec="opus",this.channels=e[t+9]??0,this.rate=48e3,this.skip=t+12<=e.length?r.getUint16(t+10,!0):0;else if(le(e,t+1,"vorbis")&&e[t]===1&&t+30<=e.length)this.codec="vorbis",this.channels=e[t+11]??0,this.rate=r.getUint32(t+12,!0),this.longest=2**(e[t+28]>>4);else throw new ne("This OGG file holds something else than Vorbis or Opus sound.");if(this.channels<1||this.channels>8||this.rate<8e3||this.rate>192e3)throw new ne("The OGG file is damaged.")}cut(e,t,r){let{pages:s,rate:i,skip:o}=this,a=h=>h*i+o,c=a(t-El),u=0;for(;u+1<s.length&&s[u].ends<=c;)u++;let l=u;for(;l+1<s.length&&s[l].ends<a(r);)l++;let[d,f]=[s[l],s[u-1]];if(!d||d.most-(f?.most??0)>Al)throw new ne("A page of this OGG file holds too much.");let p=sa(e.subarray(0,this.head),e.subarray(s[u]?.at,s[l+1]?.at??this.at)),g=(d.ends-o)/i;return u===0?{file:p,begins:0,ends:g}:{file:p,ends:g}}};function kl(n){return le(n,0,"RIFF")&&le(n,8,"WAVE")?"wav":le(n,0,"OggS")?"ogg":le(n,0,"ID3")||Pt(n,0)?"mp3":void 0}var ia=12;function Er(n){let e=kl(n);if(!e)throw new ne("This is not a WAV, MP3 or OGG file.");return e==="wav"?new xr:e==="mp3"?new Sr:new Ln}var kt=(n,e,t)=>n<t?n:e+(n-e)%Math.max(.001,t-e),Ar=class{context;source;seconds;from;since;speed;constructor(e,t,r,{at:s,place:i,pitch:o,loopFrom:a,onOver:c}){this.context=e,this.seconds=t.duration,this.from=i,this.since=s,this.speed=o;let u=e.createBufferSource();u.buffer=t,u.playbackRate.value=o,a!==void 0&&(u.loop=!0,u.loopStart=a,u.loopEnd=t.duration),u.connect(r),u.onended=()=>{u.disconnect(),c()},u.start(s,a===void 0?i:kt(i,a,t.duration)),this.source=u}place(e){return this.from+(e-this.since)*this.speed}left(){return this.source.loop?Number.POSITIVE_INFINITY:(this.seconds-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){let t=this.context.currentTime;this.from=this.place(t),this.since=t,this.speed=e,this.source.playbackRate.cancelScheduledValues(t),this.source.playbackRate.setTargetAtTime(e,t,.012)}stop(e){this.source.stop(e)}};var aa=20,ca=2,Rl=[0,1.5,4.5],ua=6,Rt=.01,Tl=8,_l=4,Ml=3,dt=.03,Pr=n=>Rt/Math.max(1,n),oa=(n,e)=>Math.ceil(n*e-.001),On=n=>Rl[n]??4.5+(n-2)*ua,Ul=n=>n<1.5?0:n<4.5?1:2+Math.floor((n-4.5)/ua),kr=class{voices=new Set;loaded;context;events;abort=new AbortController;file=new Uint8Array(0);length=0;parts;complete=!1;over=!1;pieces=new Map;wanted=new Set;working=new Set;constructor(e,t,r){this.context=e,this.events=r,this.loaded=this.load(t)}get bytes(){let e=this.file.length;for(let{buffer:t}of this.pieces.values())e+=t.length*t.numberOfChannels*4;return e}get ready(){return this.pieces.size>0}get unpacking(){return this.working.size>0}get end(){return this.complete?Math.round((this.parts?.seconds??0)*this.context.sampleRate):void 0}piece(e){let{sampleRate:t}=this.context,r=Ul(e/t+2*Rt),s=this.pieces.get(r);if(!s){this.wanted.add(r),this.unpack(r);return}return this.pieces.delete(r),this.pieces.set(r,s),{...s,until:Math.round(On(r+1)*t)}}get closed(){return this.over}close(){this.over=!0,this.abort.abort(),this.pieces.clear(),this.wanted.clear(),this.file=new Uint8Array(0)}async load(e){try{let t=await e(r=>this.take(r),this.abort.signal);if(this.closed)return;this.length===0&&t&&this.take(new Uint8Array(t)),this.file=this.file.slice(0,this.length),this.look(!0)}catch(t){this.fail(t)}}take(e){if(this.closed||this.complete)return;let t=this.length+e.length;if(t>this.file.length){let r=new Uint8Array(Math.max(t,2*this.file.length));r.set(this.file),this.file=r}this.file.set(e,this.length),this.length=t,this.look(!1)}look(e){let t=this.file.subarray(0,this.length);if((e||t.length>=ia)&&(this.parts??=Er(t)),this.parts?.read(t,e),this.complete=e,e&&this.end===0)throw new Error("there is no sound in the file");for(let r of this.wanted)this.unpack(r);if(e)for(let r of this.voices)r.fill();this.events.onGrow()}fail(e){if(!this.closed){this.close();for(let t of[...this.voices])t.stop(this.context.currentTime+dt);this.events.onFail(e instanceof Error?e:new Error(String(e)))}}async unpack(e){let{parts:t,complete:r,context:s}=this,i=Math.max(0,On(e)-2*Rt),o=On(e+1)+Rt;if(!(!t?.rate||this.closed||this.working.has(e)||t.seconds<o&&!r)&&(this.wanted.delete(e),!(i>=t.seconds))){this.working.add(e);try{let a=t.cut(this.file.subarray(0,this.length),i,Math.min(o,t.seconds)),c=await s.decodeAudioData(a.file.buffer);if(this.closed)return;let{sampleRate:u}=s,{begins:l,ends:d}=a,f=l!==void 0&&Math.abs((d-l)*u-c.length)<2,p=Math.round(f?l*u:d*u-c.length);if(p>i*u+2)throw new Error("this browser leaves something out when it unpacks a part of the file");this.pieces.set(e,{buffer:c,first:p});let g=1+Ml*Math.max(1,this.voices.size);for(let h of this.pieces.keys()){if(this.pieces.size<=g)break;h!==0&&this.pieces.delete(h)}}catch(a){this.fail(a);return}finally{this.working.delete(e)}for(let a of this.voices)a.fill();this.events.onGrow(),this.events.onReady()}}},Rr=class{context;sound;out;loopFrom;onOver;parts=[];from;when;far;soft;speed;constructor(e,t,r,{at:s,place:i,pitch:o,loopFrom:a,onOver:c}){let{sampleRate:u}=e;this.context=e,this.sound=t,this.out=r,this.loopFrom=a===void 0?void 0:Math.round(a*u),this.onOver=c,this.far=Math.round(i*u),this.from=this.far,this.when=Math.round(s*u),this.soft=this.far>0,this.speed=o,t.voices.add(this),this.fill()}place(e){let{sampleRate:t}=this.context,r=e*t,s=this.parts[0]?.place??this.far;for(let i of this.parts)i.when<=r&&(s=i.place+(Math.min(r,i.until)-i.when)*i.pitch);return s/t}left(){let{end:e}=this.sound;return this.loopFrom!==void 0||e===void 0?Number.POSITIVE_INFINITY:(e/this.context.sampleRate-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){this.speed=e;let{sampleRate:t,currentTime:r}=this.context,s=oa(r+dt,t),i=this.parts.find(c=>c.until>s);if(!i)return;let o=Math.max(s,Math.ceil(i.when)),a=i.from+(o-i.when)*i.pitch;this.from=e===1?Math.round(a):a,this.far=i.place+this.from-i.from,this.when=o,this.soft=i.soft||o>i.when;for(let c of[...this.parts])c.when>=o?this.drop(c):c===i&&this.leave(c,o);this.fill()}stop(e){this.from=void 0;let{sampleRate:t}=this.context;for(let r of[...this.parts])r.when>=e*t?this.drop(r):r.source.stop(e);this.parts.length===0&&this.finish()}fill(){let{context:e,sound:t,parts:r,loopFrom:s}=this,{sampleRate:i,currentTime:o}=e;for(;this.from!==void 0&&(r.length<2||r.length<_l&&this.when<(o+Tl)*i);){let{end:a}=t;if(a!==void 0&&this.from>=a&&(this.from=s===void 0?void 0:Math.round(kt(this.from,s<a?s:0,a)),this.from===void 0))break;let c=this.from,u=t.piece(c);if(!u)break;let l=a!==void 0&&a<=u.until+Rt*i,d=l?a:u.until;this.when<(o+dt/4)*i&&(this.when=oa(o+dt,i));let f=(d-c)/this.speed;this.begin({when:this.when,until:this.when+f,from:c,place:this.far,pitch:this.speed,soft:this.soft},u,l),this.when+=f,this.far+=d-c,this.soft=!l,this.from=d}this.from===void 0&&r.length===0&&this.finish()}begin(e,t,r){let{context:s}=this,{sampleRate:i}=s,o=s.createBufferSource();o.buffer=t.buffer,o.playbackRate.value=e.pitch;let a=s.createGain(),[c,u,l]=[e.when/i,e.until/i,Pr(e.pitch)];e.soft&&(a.gain.setValueAtTime(0,c),a.gain.linearRampToValueAtTime(1,c+l)),r||(a.gain.setValueAtTime(1,u),a.gain.linearRampToValueAtTime(0,u+l)),o.connect(a).connect(this.out),o.start(c,Math.max(0,e.from-t.first)/i),o.stop(r?u:u+l);let d={...e,source:o,loudness:a};o.onended=()=>{this.drop(d),this.fill()},this.parts.push(d)}drop(e){e.source.onended=null,e.source.stop(),e.source.disconnect(),e.loudness.disconnect();let t=this.parts.indexOf(e);t>=0&&this.parts.splice(t,1)}leave(e,t){let{sampleRate:r}=this.context,s=Pr(this.speed),{gain:i}=e.loudness,o=e.soft?Math.min(1,(t-e.when)/r/Pr(e.pitch)):1;i.cancelScheduledValues(e.when/r+(o<1?0:Pr(e.pitch))+1e-6),o<1?i.linearRampToValueAtTime(o,t/r):i.setValueAtTime(1,t/r),i.linearRampToValueAtTime(0,t/r+s),e.until=t,e.source.stop(t/r+s)}finish(){this.sound.voices.delete(this)&&this.onOver(this.sound.closed)}};var q=32e3,Fl=16,Dl=.02;function Bl(n){let e=n*2654435769>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/2147483648-1)}function Cn(n,e){if(n<e){let t=n/e;return t+t-t*t-1}if(n>1-e){let t=(n-1)/e;return t*t+t+t+1}return 0}var Tr=class{a=0;b=0;g=0;d=0;highPass;constructor(e){this.highPass=e}tune(e){this.g=Math.tan(Math.PI*Math.min(e,q*.49)/q),this.d=1/(1+this.g*(this.g+Math.SQRT2))}run(e){let t=(e-(this.g+Math.SQRT2)*this.a-this.b)*this.d,r=this.g*t+this.a,s=this.g*r+this.b;return this.a=this.g*t+r,this.b=this.g*r+s,this.highPass?t:s}},Gn=class{line;at=0;ring;constructor(e,t,r){let s=Math.ceil(q/e)+3;this.line=new Float32Array(s),this.ring=t;let i=0,o=0;for(let a=0;a<s;a++){let c=r();this.line[a]=(c+i)/2,i=c,o+=this.line[a]}for(let a=0;a<s;a++)this.line[a]=this.line[a]-o/s}run(e){let{line:t}=this,r=q/e,s=r-.5,i=Math.floor(s),o=s-i,a=f=>t[(this.at-f+2*t.length)%t.length],c=a(i)*(1-o)+a(i+1)*o,u=a(i+1)*(1-o)+a(i+2)*o,l=10**(-3*r/(q*this.ring)),d=(c+u)/2*l;return t[this.at]=d,this.at=(this.at+1)%t.length,d}};function Il(n,e,t,r,s){let i=e.at??xe.at,o=e.attack??xe.attack,a=e.fall??xe.fall,c=s&&r.held!==void 0?Math.max(0,r.held-i-o):e.hold??xe.hold,u=e.volume??xe.volume,l=e.duty??xe.duty,d=o+c+a,f=Math.round(d*q);if(f===0)return;let p=Math.round(i*q),g=e.wave==="noise"?1:2**((r.semitones??0)/12),h=q/2,m=Math.min(h,Math.max(1,(e.from??xe.from)*g)),y=Math.min(h,Math.max(1,e.to===void 0?m:e.to*g)),w=(y/m)**(1/f),[b,x]=e.vibrato??[0,0],v=Bl(t),E=e.low===void 0&&e.lowTo===void 0?void 0:new Tr(!1),R=e.low??h,_=e.lowTo??R,A=e.high===void 0?void 0:new Tr(!0);A?.tune(e.high??10);let U=e.wave==="string"?new Gn(Math.min(m,y)*2**(-(x??0)/12),Math.max(.01,c+a),v):void 0,F=m,B=1,G=0,re=0,j=v();for(let T=0;T<f;T++){let P=T/q;T%Fl===0&&(x&&(B=2**(x*Math.sin(2*Math.PI*(b??0)*P)/12)),E?.tune(R*(_/R)**(T/f)));let I=Math.min(h,F*B);F*=w;let N=I/q,$;switch(e.wave){case"sine":$=Math.sin(2*Math.PI*G);break;case"triangle":$=1-4*Math.abs((G+.25)%1-.5);break;case"saw":$=2*G-1-Cn(G,N);break;case"square":$=(G<l?1:-1)+Cn(G,N)-Cn((G+1-l)%1,N)-(2*l-1);break;case"string":$=U.run(I);break;case"noise":$=re+(j-re)*G;break}G+=N,G>=1&&(G-=Math.floor(G),re=j,j=v()),E&&($=E.run($)),A&&($=A.run($));let ae=P<o?P/o:1;if(U)ae=Math.min(ae,(d-P)/Dl,1);else if(P>o+c){let Ke=Math.max(0,(d-P)/a);ae=Ke*Ke}let $e=p+T;$e<n.length&&(n[$e]=n[$e]+$*ae*u)}}function Ll(n){let e=0;for(let t of n)e=Math.max(e,Math.abs(t));return e}function la(n){let e=Math.max(...n.map(Ll));if(!(e<=1))for(let t of n)for(let r=0;r<t.length;r++)t[r]=t[r]/e}function da(n,e={}){let t=n.sustain===!0,r=Math.max(...n.layers.map(i=>{let o=i.at??xe.at,a=i.attack??xe.attack,c=t&&e.held!==void 0?Math.max(0,e.held-o-a):i.hold??xe.hold;return o+a+c+(i.fall??xe.fall)})),s=new Float32Array(Math.max(1,Math.ceil(r*q)));return n.layers.forEach((i,o)=>{Il(s,i,o+1,e,t)}),Ol(s,n),la([s]),s}function Ol(n,{rate:e=q,bits:t=16}){if(e<q){let r=0,s=0;for(let i=0;i<n.length;i++)i>=s&&(r=n[i],s+=q/e),n[i]=r}if(t<16){let r=2**(t-1);for(let s=0;s<n.length;s++)n[s]=Math.round(n[s]*r)/r}}function*Cl(n,e){let t=Math.max(1,Math.round(Jo(n)*q)),r=Bn(n)*q,s=new Float32Array(t),i=new Float32Array(t),o=e===void 0?0:t-Math.min(t-1,Math.round(e*q)),a=new Map,c=n.tracks.map(l=>({...l,words:In(l.notes)})),u=Math.max(...c.map(l=>l.words.length));for(let{instrument:l,words:d,volume:f=1,pan:p=0}of c){let g=n.instruments[l];if(!g||d.length===0)continue;let h=Math.cos((p+1)*Math.PI/4)*f,m=Math.sin((p+1)*Math.PI/4)*f;for(let y=0;y<u;y++){let w=Qo(d[y%d.length])??[];if(w.length===0)continue;let b=1;for(;y+b<u&&d[(y+b)%d.length]==="-";)b++;let x=Math.round((y+y%2*(n.swing??0))*r);for(let{pitch:v=0,loudness:E}of w){let R=`${l} ${v}${g.sustain?` ${b}`:""}`,_=a.get(R);_||(_=da(g,{semitones:v,held:b*r/q}),a.set(R,_));let A=h*E,U=m*E,F=x;for(let B of _){if(F>=t){if(o===0)break;F-=o}s[F]=s[F]+B*A,i[F]=i[F]+B*U,F++}yield}}}return la([s,i]),[s,i]}function*fa(n,e){return n.tone?[da(n.tone)]:n.tune?yield*Cl(n.tune,e?n.loopFrom??0:void 0):[]}function ha(n){let e=Er(n);e.read(n,!0);let{format:t,seconds:r,channels:s,rate:i,codec:o}=e;if(!(r>=.01))throw new ne("There is no sound in the file.");if(r>lt)throw new ne(`A sound may take ${lt/60} minutes at most, and this one takes ${Math.ceil(r/60)}.`);return{format:t,seconds:r,channels:t==="wav"?Math.min(2,s):s,rate:i,...o?{codec:o}:{}}}var Gl=64*1024*1024,ma=n=>n?.kind==="sound",pa=n=>(n.seconds??0)>=aa&&(n.seconds??0)-(n.loopFrom??0)>=ca,_r=class{context;assets;opts;ready=new Map;longs=new Map;inOne=new Map;broken=new Set;wanted=[];maybe=[];next=[];named=new Set;working=!1;closed=!1;waiting=new Map;onReady;constructor(e,t,r){this.context=e,this.assets=t,this.opts=r}asset(e){let t=this.assets[e-1];return ma(t)?t:void 0}get bytes(){let e=0;for(let t of this.ready.values())e+=t.length*t.numberOfChannels*4;for(let t of this.longs.values())e+=t.bytes;return e}get size(){return this.ready.size+[...this.longs.values()].filter(e=>e.ready).length}long(e){let t=this.asset(e);if(!t||!pa(t)||this.closed||this.inOne.has(e))return;let r=this.longs.get(e);return r?this.longs.delete(e):r=new kr(this.context,(s,i)=>this.opts.read(t.source,s,i),{onGrow:()=>this.makeRoom(),onReady:()=>this.onReady?.(),onFail:s=>{this.inOne.set(e,s.message),this.longs.delete(e),this.onReady?.()}}),this.longs.set(e,r),r}get(e){this.expect(this.asset(e));let t=this.ready.get(e);return t?(this.ready.delete(e),this.ready.set(e,t)):this.asset(e)&&!this.broken.has(e)&&!this.wanted.includes(e)&&(this.wanted.push(e),this.work()),t}expect(e){let t=e&&this.opts.lines?.after(e.id);if(!t||t.length===0)return;let r=t.map(s=>this.assets.findIndex(i=>i.id===s)+1).filter(s=>s>0&&!this.ready.has(s)&&!this.broken.has(s));r.length===0||r.every((s,i)=>s===this.next[i])||(this.next=r,this.work())}load(e){let t=this.get(e);return t||!this.asset(e)||this.broken.has(e)||this.closed?Promise.resolve(t):new Promise(r=>{this.waiting.set(e,[...this.waiting.get(e)??[],r])})}prepare(e=[],t=[]){let r=new Map(t.map((l,d)=>[l,d])),s=l=>{let d=e.indexOf(l.id);return d>=0?d-e.length:Dn(l)||l.tune?1:0},i=this.assets.flatMap((l,d)=>ma(l)?[{sound:d+1,rank:s(l),place:r.get(l.id)??t.length,long:pa(l)}]:[]).sort((l,d)=>l.rank-d.rank||l.place-d.place||l.sound-d.sound);t.length>0&&this.forget(i.filter(l=>l.rank>=0).map(l=>l.sound)),this.named=new Set(i.filter(l=>l.rank<0).map(l=>l.sound));let{lines:o}=this.opts,a=({id:l,group:d})=>o!==void 0&&d==="voice"&&(!r.has(l)||o.has(l)&&!o.openings.has(l)),c=i.filter(l=>!this.ready.has(l.sound)&&!a(this.asset(l.sound)));this.maybe=c.filter(l=>!l.long).map(l=>l.sound),this.work();let u=c.filter(l=>l.long&&l.rank<1);for(let l of u)l.rank<0&&this.long(l.sound)?.piece(0);this.readAhead(u.map(l=>l.sound))}forget(e){for(let t of[...e].reverse()){if(this.bytes<this.memory/2)return;let r=this.longs.get(t);r?.voices.size===0&&(r.close(),this.longs.delete(t)),this.ready.delete(t)}}async readAhead(e){for(let t of e){if(this.closed||this.bytes>=this.memory/2)break;let r=this.long(t);r?.piece(0),await r?.loaded}}close(){this.closed=!0,this.wanted=[],this.maybe=[],this.next=[],this.ready.clear();for(let e of this.longs.values())e.close();this.longs.clear();for(let[e]of this.waiting)this.answer(e,void 0)}get memory(){return this.opts.memory??Gl}makeRoom(e){let[t]=[...this.longs.keys()].slice(-1);for(let[r,s]of this.longs){if(this.bytes<=this.memory)return;r===t||s.voices.size>0||(s.close(),this.longs.delete(r))}for(let[r]of this.ready){if(this.bytes<=this.memory||r===e)break;this.ready.delete(r)}}answer(e,t){let r=this.waiting.get(e)??[];this.waiting.delete(e);for(let s of r)s(t)}async work(){if(!this.working){for(this.working=!0;!this.closed;){let e=this.wanted.length>0,t=!e&&this.next.length>0,r=this.wanted.shift()??this.next.shift()??this.maybe.shift();if(r===void 0)break;let s=this.asset(r);if(!(!s||this.ready.has(r)||this.broken.has(r))){if(!e&&!t&&this.bytes>=this.memory/2){this.maybe=[];continue}try{let i=await this.make(s);if(this.closed)break;this.ready.set(r,i),!e&&!t&&!this.named.has(r)&&!this.wanted.includes(r)&&this.bytes>this.memory&&this.ready.delete(r),this.makeRoom(r);let o=this.inOne.get(r);o&&this.opts.onProblem?.(`the sound "${s.id}" is played as a whole, which takes more memory: ${o}`),this.answer(r,i);let a=this.wanted.indexOf(r);a>=0&&this.wanted.splice(a,1),(e||a>=0)&&this.onReady?.()}catch(i){this.broken.add(r),this.opts.onProblem?.(`the sound "${s.id}" cannot be played: ${i instanceof Error?i.message:String(i)}`),this.answer(r,void 0)}}}this.working=!1}}async make(e){if(!e.tone&&!e.tune){let s=await this.opts.read(e.source);if(!s)throw new Error("there is no file");return ha(new Uint8Array(s)),await this.context.decodeAudioData(s)}let t=await hr(fa(e,Dn(e)),()=>!this.closed),r=this.context.createBuffer(t.length,t[0]?.length??1,q);return t.forEach((s,i)=>{r.copyToChannel(s,i)}),r}};var ze=(n,e,t)=>Math.min(t,Math.max(e,n||0));function ga(n){let e=[];for(let t=2;t+7<=n.length&&e.length<32;t+=7){let[r,s,i,o,a,c,u]=n.slice(t,t+7);e.push({id:ze(r,0,4294967295),sound:ze(s,0,65535),time:ze(i,0,86400),loudness:ze(o,0,4),side:ze(a,-1,1),pitch:ze(c,.05,16),loops:((u||0)&1)!==0,inRoom:((u||0)&2)!==0})}return{echo:{seconds:ze(n[0],0,10),amount:ze(n[1],0,1)},voices:e}}var Nl=.012,Nn=.02,$l=.06,Wl=.25,Vl=3,zl=.15,Hl=.005,ya=4,ba=n=>Math.min(1,Math.max(0,n));function Xl(){let e=new Float32Array(4097);for(let t=0;t<4097;t++){let r=(t/4096*2-1)*ya,s=Math.abs(r);e[t]=s<=.7?r:Math.sign(r)*(.7+.3*Math.tanh((s-.7)/.3))}return e}function jl(n,e){let t=n.sampleRate,r=Math.max(1,Math.round(e*t)),s=n.createBuffer(2,r,t),i=Math.min(r-1,Math.round(.012*t)),o=324508639;for(let a=0;a<2;a++){let c=s.getChannelData(a),u=0;for(let l=i;l<r;l++){o^=o<<13,o^=o>>>17,o^=o<<5;let d=l/r,f=.75-.65*d;u+=(o/2147483648-u)*f,c[l]=u*10**(-3*d)}}return s}var Mr=class{context;live;bank;running;clock;voices=new Map;heard={echo:{seconds:0,amount:0},voices:[]};since=0;began=new Map;stood=0;stoodSince;together;out;room;level=1;wishes={};closed=!1;onScene;constructor(e,t,r={}){this.context=e,this.live=typeof AudioContext<"u"&&e instanceof AudioContext?e:void 0,this.bank=t,this.running=r.running??(()=>e.state==="running"),this.clock=r.now??(()=>performance.now()/1e3),this.together=e.createGain(),this.together.gain.value=1/ya;let s=e.createWaveShaper();s.curve=Xl(),this.out=e.createGain(),this.together.connect(s).connect(this.out).connect(e.destination),t.onReady=()=>this.follow()}get volume(){return this.level}set volume(e){this.level=ba(e),this.stoodSince===void 0&&this.soft(this.out.gain,this.level)}get levels(){return this.wishes}set levels(e){this.wishes=e;for(let t of this.heard.voices){let r=this.voices.get(t.id);r&&this.adjust(r,t)}}get playing(){return[...this.voices].filter(([,e])=>!e.over).map(([e])=>e)}tap(e){this.out.connect(e)}enter(e){this.onScene?.(e)}hear(e){if(this.closed)return;this.heard=ga(e),this.since=this.time();let{voices:t}=this.heard;for(let r of t)this.began.has(r.id)||this.began.set(r.id,this.since-r.time/r.pitch);for(let r of this.began.keys())t.some(s=>s.id===r)||this.began.delete(r);this.follow()}setPaused(e){if(this.closed||e===(this.stoodSince!==void 0))return;let{live:t}=this;e?(this.stoodSince=this.clock(),this.soft(this.out.gain,0),t&&setTimeout(()=>{this.stoodSince!==void 0&&!this.closed&&t.suspend()},Nn*2e3)):(this.stood+=this.clock()-(this.stoodSince??0),this.stoodSince=void 0,this.soft(this.out.gain,this.level),this.wake())}wake(){this.closed||this.stoodSince!==void 0||(this.running()||!this.live?this.follow():this.live.resume().then(()=>this.follow(),()=>{}))}close(){this.closed=!0,this.onScene=void 0,this.bank.onReady=void 0;for(let t of this.voices.values())this.end(t);this.voices.clear(),this.soft(this.out.gain,0);let{out:e}=this;setTimeout(()=>e.disconnect(),200)}time(){return(this.stoodSince??this.clock())-this.stood}loudnessOf(e){return e.loudness*ba(this.wishes[this.bank.asset(e.sound)?.group??"effects"]??1)}soft(e,t){let r=this.context.currentTime;e.cancelScheduledValues(r),e.setTargetAtTime(t,r,Nl)}follow(){if(this.closed||!this.running())return;this.setRoom(this.heard.echo);let e=new Set;for(let t of this.heard.voices){e.add(t.id);let r=this.voices.get(t.id);r?this.adjust(r,t):this.start(t)}for(let[t,r]of this.voices)e.has(t)||(this.voices.delete(t),r.over||this.leave(r))}start(e){let{bank:t,context:r}=this,s=t.asset(e.sound),i=t.long(e.sound),o=i?void 0:t.get(e.sound);if(!s||!i&&!o)return;let a=o?.duration??s.seconds??0,c=e.loops?Math.min(s.loopFrom??0,a):void 0,u=this.began.get(e.id)??this.since,l=this.time()-u,d=r.currentTime,f=e.loops||i?d+dt:d,p=e.loops?this.joined(e,u,f):l<=$l?0:e.time+(this.time()-this.since)*e.pitch;if(!e.loops&&(p>=a||l>Wl&&a<Vl)||(p<1e-4&&(p=0),i&&!i.piece(Math.round((c===void 0?p:kt(p,c,a))*r.sampleRate))))return;let g=r.createGain(),h=r.createStereoPanner();h.pan.value=e.side,g.gain.value=p>0?0:this.loudnessOf(e),p>0&&this.soft(g.gain,this.loudnessOf(e)),g.connect(h).connect(this.together);let m;e.inRoom&&(m=r.createGain(),h.connect(m),this.room&&m.connect(this.room.echo));let y={at:f,place:p,pitch:e.pitch,loopFrom:c,onOver:b=>{w.over=!0,g.disconnect(),h.disconnect(),m?.disconnect(),!(!b||this.voices.get(e.id)!==w)&&(this.voices.delete(e.id),this.follow())}},w={loudness:g,side:h,toRoom:m,loops:e.loops,began:u,over:!1};w.voice=i?new Rr(r,i,g,y):new Ar(r,o,g,y),this.voices.set(e.id,w)}joined(e,t,r){for(let s of this.voices.values())if(s.loops&&!s.over&&s.voice.pitch===e.pitch&&Math.abs(s.began-t)<Hl)return s.voice.place(r);return 0}adjust(e,t){e.over||(this.soft(e.loudness.gain,this.loudnessOf(t)),this.soft(e.side.pan,t.side),e.voice.pitch!==t.pitch&&(e.voice.pitch=t.pitch))}leave(e){e.voice.left()>zl&&this.end(e)}end(e){if(e.over)return;let t=this.context.currentTime;e.loudness.gain.cancelScheduledValues(t),e.loudness.gain.setTargetAtTime(0,t,Nn/4),e.voice.stop(t+Nn*1.5)}setRoom({seconds:e,amount:t}){let{context:r,room:s}=this,i=Math.round(e*10)/10;if(s&&(t<=0||i!==s.seconds)){let c=r.currentTime;s.loudness.gain.cancelScheduledValues(c),s.loudness.gain.setTargetAtTime(0,c,.1);for(let u of this.voices.values())u.over||u.toRoom?.disconnect();setTimeout(()=>{s.echo.disconnect(),s.loudness.disconnect()},1e3),this.room=void 0}if(t<=0||i<=0)return;if(this.room){this.soft(this.room.loudness.gain,t);return}let o=r.createConvolver();o.buffer=jl(r,i);let a=r.createGain();a.gain.value=t,o.connect(a).connect(this.together);for(let c of this.voices.values())c.over||c.toRoom?.connect(o);this.room={echo:o,loudness:a,seconds:i}}};var Kl=["equals","notEquals","gt","gte","lt","lte"];var hm=Kl.map(n=>`"${n}"`).join(", ");function*Tt(n,e=""){for(let[t,r]of n.entries()){let s=`${e}/${t}`;if(yield{step:r,pointer:s},r.type==="choose")for(let[i,o]of r.choices.entries())yield*Tt(o.steps??[],`${s}/choices/${i}/steps`);r.type==="if"&&(yield*Tt(r.then,`${s}/then`),yield*Tt(r.else??[],`${s}/else`))}}var wa=3,Ur=class{openings;next=new Map;constructor(e){let t=new Set,r=new Map;for(let s of e?.dialogues??[]){for(let o of s.passages){let a={voices:[],goes:[]},c=u=>{u!==void 0&&a.goes.push(u.includes("/")?u:`${s.id}/${u}`)};for(let{step:u}of Tt(o.steps))if(u.type==="say"&&u.voice!==void 0&&a.voices.push(u.voice),u.type==="go"&&c(u.to),u.type==="choose")for(let l of u.choices)c(l.go);r.set(`${s.id}/${o.id}`,a)}let i=r.get(`${s.id}/${s.passages[0]?.id}`)?.voices[0];i!==void 0&&t.add(i)}for(let{voices:s,goes:i}of r.values()){let o=i.flatMap(a=>r.get(a)?.voices[0]??[]);s.forEach((a,c)=>{let u=s.slice(c+1,c+1+wa),l=u.length<wa?o:[];this.next.set(a,[...new Set([...this.next.get(a)??[],...u,...l])])})}this.openings=t}after(e){return this.next.get(e)??[]}has(e){return this.next.has(e)}};var va=n=>n.assets?.some(e=>e.kind==="sound")??!1;function Fr(n){return new Set((n.assets??[]).flatMap(e=>e.kind==="sound"?[e.group??"effects"]:[]))}var _t=class{context;player;bank;project;map;scene;onProblem;loudness=1;wishes={};constructor(e){this.onProblem=e}get volume(){return this.loudness}set volume(e){this.loudness=e,this.player&&(this.player.volume=e)}get levels(){return this.wishes}set levels(e){this.wishes=e,this.player&&(this.player.levels=e)}open(e,t,r,s=e.entryScene){this.project!==e&&this.close(),this.player?.close(),this.player=void 0,this.project=e,this.map=r;let i=va(e)?this.start():void 0;if(i)return this.bank||(this.bank=new _r(i,e.assets??[],{read:t,onProblem:this.onProblem,lines:new Ur(e.story)})),this.enter(s),this.player=new Mr(i,this.bank),this.player.onScene=o=>this.enter(o),this.player.volume=this.loudness,this.player.levels=this.wishes,this.player}enter(e){if(!this.bank||e===this.scene)return;this.scene=e;let t=this.project?.scenes?.find(s=>s.id===e),r=[t?.sound?.music,t?.sound?.ambience].filter(s=>s!==void 0);this.bank.prepare(r,this.map?[...this.map.needs(e),...this.map.after(e)]:[])}wake(){this.player?.wake()}close(){this.player?.close(),this.bank?.close(),this.player=void 0,this.bank=void 0,this.scene=void 0,this.project=void 0}start(){if(this.context)return this.context;try{this.context=new AudioContext({sampleRate:q,latencyHint:"interactive"})}catch(t){this.onProblem(`this browser plays no sound: ${t instanceof Error?t.message:String(t)}`);return}let e=()=>this.wake();for(let t of["pointerdown","pointerup","keydown","touchend"])window.addEventListener(t,e,{capture:!0,passive:!0});return this.context.addEventListener("statechange",e),this.context}};function $n(n){let e=JSON.parse(n);if(typeof e!="object"||e===null||typeof e.id!="string"||typeof e.settings!="object"||e.settings===null)throw new Error("not a retro32 project file");return e}var ql=64*1024*1024,Yl=192*1024*1024,xa=5e3,Sa=4,Ea=n=>n instanceof Error?n.message:String(n),Mt=class{assets;handles;places;map;opts;fit;renderer;here=new Set;files=new Map;order=[];needed=0;asked=new Set;failed=new Map;sizes=new Map;full=!1;working=!1;later;waiting=[];scene;constructor(e,t,r,s){this.assets=e.assets??[],this.handles=Fo(this.assets),this.places=new Map(this.assets.map((i,o)=>[i.id,o])),this.fit=e.settings.render2d?.scaling==="fit",this.map=t,this.opts=s,this.scene=r,this.plan()}static filesOf(e,t,r){let s=t.needs(r);return[...new Set((e.assets??[]).flatMap(i=>s.has(i.id)&&i.kind!=="sound"&&Aa(i)?[i.source]:[]))]}get bytes(){return[...this.here].reduce((e,t)=>e+this.size(t),0)}get held(){return[...this.here].map(e=>this.assets[e].id)}async into(e){this.renderer=e,this.here.clear(),this.failed.clear(),this.full=!1,e.fit=this.fit,await this.wait(this.order.slice(0,this.needed))}enter(e){e!==this.scene&&(this.scene=e,this.plan(),this.failed.clear(),this.full=!1,this.makeRoom(0,this.needed),this.work())}close(){clearTimeout(this.later),this.renderer=void 0,this.here.clear(),this.files.clear();for(let{fail:e}of this.waiting.splice(0))e(new Error("the game was closed"))}async fetch(e){let t=this.handles.findIndex(s=>s.includes(e.id));if(!this.assets[t])throw new Error(`the picture has ${e.kind} ${e.id}, which is no asset of the project`);this.asked.add(t),this.failed.delete(t),await this.wait([t])}plan(){let e=r=>[...r].flatMap(s=>{let i=this.places.get(s),o=i===void 0?void 0:this.assets[i]?.kind;return i===void 0||o==="script"||o==="sound"?[]:[i]}),t=e(this.map.needs(this.scene));this.needed=t.length,this.order=[...t,...e(this.map.after(this.scene))],this.asked.clear()}wait(e){return new Promise((t,r)=>{this.waiting.push({places:e,ok:t,fail:r}),this.answer(),this.work()})}answer(){this.waiting=this.waiting.filter(({places:e,ok:t,fail:r})=>{let s=e.map(i=>this.failed.get(i)).find(i=>i!==void 0);if(s)r(s);else if(e.every(i=>this.here.has(i)||this.full&&!this.isUrgent(i)))t();else return!0;return!1})}next(e,t=this.full){let r=[],s=c=>{!this.here.has(c)&&!this.failed.has(c)&&!r.includes(c)&&r.push(c)};for(let c of[...this.asked,...this.order.slice(0,this.needed)])s(c);let i=t?0:this.most,o=[...this.sizes.values()],a=o.reduce((c,u)=>c+u,0)/Math.max(1,o.length);for(let c=this.needed;c<this.order.length&&r.length<e&&i>0;c++){let u=this.order[c];i-=this.sizes.get(u)??a,i>=0&&s(u)}return r.slice(0,e)}get most(){return this.opts.ahead??ql}isUrgent(e){return this.asked.has(e)||this.order.indexOf(e)<this.needed}async work(){if(!this.working){for(this.working=!0;;){let e=this.next(Sa),[t]=e,{renderer:r}=this;if(t===void 0||!r)break;for(let s of e)this.file(this.assets[s])?.catch(()=>{});try{await this.make(r,t)}catch(s){if(r!==this.renderer)continue;let i=s instanceof Error?s:new Error(String(s));this.failed.set(t,i),this.isUrgent(t)||this.opts.onProblem?.(Ea(s))}this.answer()}this.working=!1,this.forgetFiles()}}file(e){if(!Aa(e))return;let t=this.files.get(e.source);return t||(t=this.opts.read(e.source),this.files.set(e.source,t),t.catch(()=>this.files.delete(e.source))),t}async make(e,t){let r=this.assets[t],s=await this.file(r),i=()=>e===this.renderer&&!this.here.has(t);if(!i())return;let o=s&&this.opts.unpack?.(r.source,s),a=s?Zl(r,s,o):0;this.sizes.set(t,a);let c=this.order.indexOf(t);if(c<this.needed&&!this.asked.has(t)&&this.sum(0,this.needed)+a>Yl&&(this.needed=c),!this.makeRoom(a,c)&&!this.isUrgent(t)){this.full=this.later!==void 0;return}let u=s&&await this.unpack(r,s,i,o);if(!i())return;let l=Do(e,r,this.handles[t],u??{});this.sizes.set(t,l+(s?.length??0)),this.here.add(t)}async unpack(e,t,r,s){try{return s?{picture:await s.picture()}:e.source.endsWith(".glb")?{model:ao(t)}:{picture:await hr(Ao(t),r)}}catch(i){throw new Error(`${e.source}: ${Ea(i)}`)}}sum(e,t){return this.order.slice(e,t).reduce((r,s)=>r+this.size(s),0)}size(e){return this.here.has(e)?this.sizes.get(e)??0:0}makeRoom(e,t){let{most:r}=this,s=this.sum(this.needed)+(t<this.needed?0:e);for(let i=this.order.length-1;s>r&&i>=Math.max(t+1,this.needed);i--){let o=this.order[i];if(this.here.has(o)){if(this.idle(o)<xa){this.lookAgain();continue}s-=this.size(o),this.letGo(o)}}return s<=r}lookAgain(){this.later??=setTimeout(()=>{this.later=void 0,this.full=!1,this.makeRoom(0,this.needed),this.work()},xa+100)}idle(e){let{kind:t}=this.assets[e];return Math.min(...this.handles[e].map(r=>this.renderer?.idle(t,r)??0))}letGo(e){let{kind:t}=this.assets[e];for(let r of this.handles[e])this.renderer?.letGo(t,r);this.here.delete(e),this.forgetFiles()}forgetFiles(){if(this.working)return;let e=new Set([...this.here,...this.next(Sa,!1)].map(t=>this.assets[t].source));for(let t of this.files.keys())e.has(t)||this.files.delete(t)}},Aa=n=>n.source.startsWith("assets/");function Zl(n,e,t){if(n.source.endsWith(".glb"))return e.length*2;let{width:r,height:s}=t??Eo(e),i=r*s*4;return e.length+(n.kind==="atlas"?i*(1+Object.keys(n.palettes??{}).length):Math.ceil(i*4/3))}var Wn=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),Ut=n=>Array.isArray(n)?n.filter(Wn):[],Ft=class{scenes;project;scripts;names=new Map;found=new Map;words=new Map;art;constructor(e,t=new Map){this.project=e,this.scripts=t;let r=(a,c)=>{typeof a=="string"&&this.names.set(a,[...this.names.get(a)??[],c])},s=Ut(this.project.assets);for(let a of s){let c=String(a.id);r(c,{kind:a.kind==="script"?"script":"asset",id:c,data:a})}let i=Wn(this.project.story)?this.project.story:{};for(let a of[this.project.prefabs,i.characters,i.dialogues,this.project.cinematics])for(let c of Ut(a))r(c.id,{kind:"part",data:c});let o=Ut(this.project.scenes).map(a=>String(a.id));for(let a of o)r(a,{kind:"scene",id:a});this.scenes=o,this.art=s.filter(a=>a.kind!=="script"&&a.group!=="voice").map(a=>String(a.id))}needs(e){return this.read(e).assets}next(e){return[...this.read(e).scenes]}after(e){let t=this.needs(e),r=new Set([e]),s=[e];for(let o=0;o<s.length;o++)for(let a of this.next(s[o]))r.has(a)||(r.add(a),s.push(a));let i=new Set;for(let o of[...s.slice(1),...this.scenes.filter(a=>!r.has(a))])for(let a of this.needs(o))t.has(a)||i.add(a);for(let o of this.art)t.has(o)||i.add(o);return[...i]}read(e){let t=this.found.get(e);if(t)return t;t={assets:new Set,scenes:new Set},this.found.set(e,t);let r=new Set,s=o=>{if(typeof o=="string")i(o);else if(Array.isArray(o)){if(typeof o[0]=="number"&&typeof o[o.length-1]=="number")return;for(let a of o)s(a)}else if(Wn(o))for(let a of Object.values(o))s(a)},i=o=>{for(let a of this.names.get(o)??[])if(!r.has(a)){if(r.add(a),a.kind==="scene"){a.id!==e&&t.scenes.add(a.id);continue}if(a.kind==="script")for(let c of this.wordsOf(a.id))i(c);a.kind==="asset"&&t.assets.add(a.id),s(a.data)}};s(Ut(this.project.scenes).find(o=>o.id===e));for(let o of Ut(this.project.cinematics))o.scene===e&&s(o);return t}wordsOf(e){let t=this.words.get(e);return t||(t=[...new Set((this.scripts.get(e)??"").split(/["'`]/))].filter(r=>this.names.has(r)),this.words.set(e,t)),t}};var zn="The browser took the graphics away and does not give them back. The game waits where it is. Close other tabs or programs that draw a lot, then try again.";var Jl=[0,250,500,1e3,2e3,4e3],Pa=1e4,Vn={within:6e4,webgpu:2,any:5},ka=n=>n instanceof Error?n.message:String(n);function Ql(){return new Promise(n=>{let e=()=>{document.visibilityState!=="hidden"&&(document.removeEventListener("visibilitychange",e),n())};document.addEventListener("visibilitychange",e),e()})}function Ta(n){let e=window.devicePixelRatio||1,{width:t,height:r}=n.getBoundingClientRect(),s=[t,r].map(i=>Math.max(1,Math.round(i*e)));n.width!==s[0]&&(n.width=s[0]),n.height!==s[1]&&(n.height=s[1])}var Dt=class n{canvas;renderer;state="shown";why="";opts;backend;art;closed=!1;losses=[];wanted;drawing=new Set;waiting=[];constructor(e,t,r){this.canvas=e,this.renderer=t,this.opts=r,this.backend=r.backend??"auto"}static async create(e,t){let r,s=await Ra(e,t.backend??"auto",t,(i,o)=>{r&&r.renderer===i&&r.lose(o)});return r=new n(e,s,t),s.lost&&r.lose(s.lost),r}set quality(e){this.wanted=e,this.renderer.quality={...e}}async show(e){if(e!==this.art&&this.art?.close?.(),this.art=e,this.state==="shown"){let{renderer:t}=this;try{t.resetSession(),await e.into(t);return}catch(r){if(this.state==="shown"&&!await t.isLost())throw r;t===this.renderer&&this.lose(ka(r))}}this.state==="gone"&&this.retry(),await this.back()}enter(e){this.art?.enter?.(e)}async render(e,t){let r=!1,s;try{for(;;){let{art:i}=this,o=await this.draw(e,t);if(o.ok||!o.missing||!i?.fetch)return o;s??=setTimeout(()=>{r=!0,this.opts.onWait?.(!0)},150);try{await i.fetch(o.missing)}catch(a){if(this.closed||i!==this.art)return o;let c=a instanceof Error?a:new Error(String(a));if(!this.opts.onMissing)return{ok:!1,error:c.message};await this.opts.onMissing(c)}}}finally{clearTimeout(s),r&&this.opts.onWait?.(!1)}}async draw(e,t){if(this.state!=="shown")return{ok:!1,error:this.why,lost:!0};let{renderer:r}=this,s;try{let i=await new Promise((o,a)=>{s=o,this.drawing.add(o),r.render(e,t).then(o,a)});return!i.ok&&i.lost&&r===this.renderer&&this.lose(i.error),i}finally{s&&this.drawing.delete(s)}}async capture(e){for(;;){let t=await this.render(e,{capture:!0});if(t.ok&&t.pixels)return{pixels:t.pixels,stats:t.stats};if(t.ok||!t.lost)throw new Error(t.ok?"the renderer returned no pixels":t.error);await this.back()}}back(){return this.state==="shown"?Promise.resolve():this.state==="gone"?Promise.reject(new Error(this.why)):new Promise((e,t)=>this.waiting.push({ok:e,fail:t}))}retry(){this.state!=="gone"||this.closed||(this.losses=[],this.again())}fit(){Ta(this.canvas)}get picture(){return this.renderer.picture}destroy(){this.closed=!0,this.state="gone",this.why="the screen was closed";for(let{fail:e}of this.waiting.splice(0))e(new Error(this.why));this.renderer.destroy()}set(e,t){if(this.state=e,this.why=t,e!=="shown")for(let r of this.drawing)r({ok:!1,error:t,lost:!0});if(e==="shown")for(let{ok:r}of this.waiting.splice(0))r();if(e==="gone")for(let{fail:r}of this.waiting.splice(0))r(new Error(t));this.opts.onState?.(e,t)}lose(e){if(this.state!=="shown"||this.closed)return;let t=performance.now();this.losses=[...this.losses.filter(r=>t-r<Vn.within),t],this.renderer.diagnostics.backend==="webgpu"&&this.backend==="auto"&&this.losses.length>=Vn.webgpu&&(this.backend="webgl2",this.opts.onWarning?.(`WebGPU was lost ${this.losses.length} times within a minute; WebGL2 takes its place`)),this.losses.length>Vn.any?this.set("gone",e):this.again(e)}async again(e=this.why){let t=e;this.set("away",t);for(let r of Jl){if(await new Promise(s=>setTimeout(s,r)),await Ql(),this.closed)return;try{await this.renew(),this.closed||this.set("shown","");return}catch(s){t=ka(s),this.opts.onWarning?.(`the graphics did not come back: ${t}`)}}this.closed||this.set("gone",t)}async renew(){let e=this.canvas,t=document.activeElement===e,r=e.cloneNode(!1);e.replaceWith(r),this.renderer.destroy(),this.canvas=r,t&&r.focus({preventScroll:!0}),this.opts.onCanvas?.(r);let s=await Ra(r,this.backend,this.opts,(i,o)=>{this.renderer===i&&this.lose(o)});if(this.closed){s.destroy();return}this.renderer=s,this.wanted&&(s.quality={...this.wanted});for(let i;i!==this.art;)i=this.art,s.resetSession(),await i?.into(s);if(s.lost)throw new Error(s.lost)}};function Ra(n,e,t,r){let s;return new Promise((i,o)=>{let a=!1,c=setTimeout(()=>{a=!0,o(new Error(`the browser did not make the graphics in ${Pa/1e3} seconds`))},Pa),u=l=>{s&&r(s,l)};t.make(n,{backend:e,card:t.card,...t.onWarning?{onWarning:t.onWarning}:{},onLost:u}).then(l=>{clearTimeout(c),s=l,a?l.destroy():i(l)},l=>{clearTimeout(c),o(l)})})}var _a=n=>typeof n=="object"&&n!==null?n:{};function Bt(n){let e;try{e=JSON.parse(n)}catch{return}let{scene:t,point:r,steps:s}=_a(_a(e).saved);if(!(typeof t!="string"||t===""))return{scene:t,point:typeof r=="string"?r:"",steps:typeof s=="number"?s:0}}var W={callsPerStep:2e4,stepBudgetMs:250,slowCallbackMs:40,watchdogMs:1500,initWatchdogMs:1e4,logLinesPerSecond:200,logLineChars:500,logLinesPerFrame:100,messagesPerSecond:600,packetBytes:8*1024*1024,textChars:64*1024,statusChars:4096,scriptBytes:256*1024,totalScriptBytes:1024*1024,stepsPerFrame:16,scripts:256,editProjectChars:16777216,recordChars:262144,editMapChars:2*1024*1024,editMapsTotalChars:8*1024*1024,editPictures:600,editPictureBytes:17*1024*1024,editSounds:600,editSoundBytes:8388608,editAssetsTotalBytes:256*1024*1024};var Hn=["Transform2D","Transform3D","SpriteRenderer","SpriteAnimator","Camera2D","Collider2D","CharacterController2D","MeshRenderer","Camera3D","Light","Collider3D","CharacterController3D","AnimationPlayer","Script","Tilemap2D","Parallax2D","Text2D","DialoguePlayer","Bone","SoundSource"];var Xn=class extends Error{name="ProtocolError"};function de(n,e){throw new Xn(`${n||"message"}: ${e}`)}var Ba=n=>{if(typeof n!="object"||n===null||Array.isArray(n))return!1;let e=Object.getPrototypeOf(n);return e===Object.prototype||e===null},te=(n=W.textChars)=>(e,t)=>typeof e!="string"?de(t,`must be a string, found ${typeof e}`):e.length>n?de(t,`must be at most ${n} characters`):e;var L=(n,e)=>(t,r)=>typeof t!="number"||!Number.isInteger(t)?de(r,"must be an integer"):t<n||t>e?de(r,`must be between ${n} and ${e}`):t,Dr=(n,e)=>(t,r)=>typeof t!="number"||!Number.isFinite(t)?de(r,"must be a finite number"):t<n||t>e?de(r,`must be between ${n} and ${e}`):t,He=(n,e)=>typeof n=="boolean"?n:de(e,"must be true or false"),ee=(...n)=>(e,t)=>typeof e=="string"&&n.includes(e)?e:de(t,`must be one of ${n.join(", ")}`),De=(n,e)=>(t,r)=>{if(!Array.isArray(t))return de(r,"must be an array");if(t.length>e)return de(r,`must have at most ${e} items`);let s=[];for(let i=0;i<t.length;i++)s.push(n(t[i],`${r}/${i}`));return s},Ia=n=>(e,t)=>e instanceof ArrayBuffer?e.byteLength>n?de(t,`must be at most ${n} bytes`):e:de(t,"must be an ArrayBuffer"),D=n=>(e,t)=>e===void 0?void 0:n(e,t),Ma=n=>(e,t)=>e===null?null:n(e,t);function X(n){let e=Object.keys(n);return Object.assign((r,s)=>{if(!Ba(r))return de(s,"must be an object");for(let o of Object.keys(r))if(!e.includes(o))return de(`${s}/${o}`,"is not an allowed property");let i={};for(let o of e){let a=n[o],c=Object.hasOwn(r,o)?r[o]:void 0,u=a(c,`${s}/${o}`);u!==void 0&&(i[o]=u)}return i},{fields:e})}function La(n){return Object.assign((t,r)=>{if(!Ba(t))return de(r,"must be an object");let s=Object.hasOwn(t,"type")?t.type:void 0;return typeof s!="string"||!Object.hasOwn(n,s)?de(`${r}/type`,`must be one of ${Object.keys(n).join(", ")}`):n[s](t,r)},{variants:n})}var jn=te(128),ed=X({kind:ee("script","api","limit","load","timeout","worker"),message:te(2e3),script:D(jn),file:D(te(256)),line:D(L(0,1e7)),column:D(L(0,1e7)),callback:D(jn),entity:D(L(0,4294967295)),stack:D(te(4e3))}),Ua=X({level:ee("info","warn","error"),text:te(W.logLineChars+8),tick:D(L(0,4294967295))}),Fa=X({id:te(64),url:D(te(300)),code:D(te(W.scriptBytes)),map:D(te(2*1024*1024))}),Oa=te(W.recordChars),td=X({saved:Ma(X({scene:te(128),point:te(128),steps:L(0,Number.MAX_SAFE_INTEGER)})),problem:Ma(X({id:ee("damaged","newer","foreign","gone"),message:te(500)})),notes:De(te(300),20)}),rd=ee("new","saved","wait"),Da=ee(...Hn),Kn=X({entities:D(He),ids:D(De(L(1,4294967295),64)),name:D(te(128)),tag:D(te(128)),has:D(Da),fields:D(De(Da,Hn.length)),after:D(L(0,4294967295)),limit:D(L(1,500)),vars:D(He),status:D(He),sounds:D(He),events:D(X({since:L(0,4294967295),limit:D(L(1,200))}))}),nd=8,qm=La({init:X({type:ee("init"),wasm:Ia(16*1024*1024),project:te(W.editProjectChars),scripts:De(Fa,W.scripts),limits:D(X({watchdogMs:D(L(1,6e5)),stepBudgetMs:D(L(1,6e5)),callsPerStep:D(L(1,1e7))})),record:D(Oa),begin:D(rd),goesOver:D(He)}),begin:X({type:ee("begin"),seq:L(1,2147483647),goOn:He}),frame:X({type:ee("frame"),seq:L(1,2147483647),inputs:De(L(-2147483648,4294967295),W.stepsPerFrame*nd),alpha:D(Dr(0,1))}),query:X({type:ee("query"),seq:L(1,2147483647),what:ee("hash","worldHash","status")}),inspect:X({type:ee("inspect"),seq:L(1,2147483647),query:Kn}),reload:X({type:ee("reload"),seq:L(1,2147483647),scripts:De(Fa,W.scripts)}),shutdown:X({type:ee("shutdown")})}),Ca=La({ready:X({type:ee("ready"),stepHz:L(1,1e3),maxSteps:L(1,100),abi:L(0,1e3),packetVersion:te(16),scripts:L(0,W.scripts),warnings:De(te(500),50),record:D(td)}),begun:X({type:ee("begun"),seq:L(1,2147483647),goesOn:He}),frame:X({type:ee("frame"),seq:L(1,2147483647),tick:L(0,4294967295),stepMs:Dr(0,1e9),packetMs:Dr(0,1e9),packet:D(Ia(W.packetBytes)),scene:D(jn),heard:D(De(Dr(-1e9,1e9),226)),record:D(Oa),finished:D(He),logs:De(Ua,W.logLinesPerFrame),droppedLogs:L(0,2147483647)}),answer:X({type:ee("answer"),seq:L(1,2147483647),value:te()}),reloaded:X({type:ee("reloaded"),seq:L(1,2147483647),scripts:L(0,W.scripts)}),error:X({type:ee("error"),seq:L(0,2147483647),diagnostic:ed}),log:X({type:ee("log"),logs:De(Ua,W.logLinesPerFrame),droppedLogs:L(0,2147483647)})});function qn(n,e){try{return{ok:!0,value:n(e,"")}}catch(t){return{ok:!1,error:t instanceof Error?t.message:String(t)}}}var It=class{stamps=[];perSecond;now;constructor(e,t){this.perSecond=e,this.now=t}allow(){let e=this.now();for(;this.stamps.length>0&&this.stamps[0]<e-1e3;)this.stamps.shift();return this.stamps.length>=this.perSecond?!1:(this.stamps.push(e),!0)}};var ie=class extends Error{name="WorkerFailure";diagnostic;constructor(e){super(e.message),this.diagnostic=e}},sd=3,Ga=4,Br=class n{stepHz=60;maxStepsPerFrame=5;tick=0;info;terminated;failure;worker;opts;pending=new Map;seq=0;limiter;stray=0;logLimiter;now;constructor(e){this.opts=e,this.now=e.now??(()=>performance.now()),this.limiter=new It(W.messagesPerSecond,this.now),this.logLimiter=new It(W.logLinesPerSecond,this.now),this.worker=e.spawn(),this.worker.onmessage=t=>this.receive(t.data),this.worker.onerror=t=>{t.preventDefault(),this.terminate({kind:"worker",message:`the script Worker failed${t.message?`: ${t.message}`:""}`})},this.worker.onmessageerror=()=>this.terminate({kind:"worker",message:"the script Worker sent a message that could not be read"})}static async create(e){let t=new n(e);try{let s=await t.request(0,"init",e.initWatchdogMs??W.initWatchdogMs,()=>{let{wasm:a,project:c,scripts:u,limits:l,record:d,begin:f,goesOver:p}=e,g={type:"init",wasm:a,project:c,scripts:u,limits:l,record:d,begin:f,goesOver:p};t.worker.postMessage(g,[e.wasm])});if(s.type!=="ready")throw new ie({kind:"worker",message:`the Worker answered init with "${s.type}"`});let{type:i,...o}=s;return t.info=o,t.stepHz=s.stepHz,t.maxStepsPerFrame=s.maxSteps,t}catch(r){throw t.dispose(),r}}request(e,t,r,s){return this.terminated?Promise.reject(new ie(this.terminated)):new Promise((i,o)=>{let a=Ga,c=()=>setTimeout(()=>{let l=this.pending.get(e);if(l&&--a>0){l.timer=c();return}this.terminate({kind:"timeout",message:`the scripts did not answer within ${r} ms (an endless loop?); the Worker was ended`})},r/Ga),u=c();this.pending.set(e,{type:t,resolve:i,reject:o,timer:u});try{s()}catch(l){clearTimeout(u),this.pending.delete(e),o(new ie({kind:"worker",message:`could not send to the Worker: ${l instanceof Error?l.message:String(l)}`}))}})}next(){return this.seq=this.seq>=2147483646?1:this.seq+1,this.seq}async advance(e,t){if(this.failure)throw new ie(this.failure);if(e.length>W.stepsPerFrame)throw new ie({kind:"limit",message:`a frame asked for ${e.length} steps; the limit is ${W.stepsPerFrame}`});let r=this.next(),s=[];for(let p of e)s.push(...Ko(p));let i=await this.request(r,"frame",this.opts.watchdogMs??W.watchdogMs,()=>{let p={type:"frame",seq:r,inputs:s,alpha:t};this.worker.postMessage(p)});if(i.type!=="frame")throw new ie({kind:"worker",message:`the Worker answered a frame with "${i.type}"`});this.tick=i.tick,(i.logs.length>0||i.droppedLogs>0)&&this.opts.onLog?.(i.logs,i.droppedLogs);let{tick:o,scene:a,heard:c,record:u,finished:l,stepMs:d,packetMs:f}=i;return{tick:o,packet:i.packet?new Uint8Array(i.packet):void 0,scene:a,heard:c,record:u,finished:l,stepMs:d,packetMs:f}}async begin(e){let t=this.next(),r=await this.request(t,"begin",this.opts.initWatchdogMs??W.initWatchdogMs,()=>{let s={type:"begin",seq:t,goOn:e};this.worker.postMessage(s)});if(r.type!=="begun")throw new ie({kind:"worker",message:`the Worker answered begin with "${r.type}"`});return r.goesOn}async query(e){let t=this.next(),r=await this.request(t,"query",this.opts.watchdogMs??W.watchdogMs,()=>{let s={type:"query",seq:t,what:e};this.worker.postMessage(s)});if(r.type!=="answer")throw new ie({kind:"worker",message:`the Worker answered a query with "${r.type}"`});return r.value}async inspect(e){let t=qn(Kn,e);if(!t.ok)throw new ie({kind:"api",message:`inspect: ${t.error}`});let r=this.next(),s=await this.request(r,"inspect",this.opts.watchdogMs??W.watchdogMs,()=>{let i={type:"inspect",seq:r,query:e};this.worker.postMessage(i)});if(s.type!=="answer")throw new ie({kind:"worker",message:`the Worker answered an inspect request with "${s.type}"`});return s.value}async reload(e){let t=this.next(),r=await this.request(t,"reload",this.opts.initWatchdogMs??W.initWatchdogMs,()=>{let s={type:"reload",seq:t,scripts:e};this.worker.postMessage(s)});if(r.type!=="reloaded")throw new ie({kind:"worker",message:`the Worker answered a reload with "${r.type}"`});return this.failure=void 0,r.scripts}dispose(){this.terminated||this.terminate({kind:"worker",message:"the game was closed"},!1)}receive(e){if(this.terminated)return;let t=qn(Ca,e);if(!t.ok){this.terminate({kind:"worker",message:`the script Worker sent an invalid message and was ended (${t.error})`});return}let r=t.value;switch(r.type){case"log":if(this.flooding())return;this.acceptLogs(r.logs,r.droppedLogs);return;case"error":{let s=this.pending.get(r.seq)?.type;r.diagnostic.kind==="load"&&s==="reload"||r.diagnostic.kind==="api"&&s==="inspect"||(this.failure=r.diagnostic);let o=r.seq===0&&!this.pending.has(0)?[...this.pending.keys()]:[r.seq],a=!1;for(let c of o)a=this.settle(c,r)||a;if(!a){if(this.flooding())return;this.opts.onFailure?.(r.diagnostic,!1)}return}case"ready":!this.settle(0,r)&&!this.flooding()&&this.strayMessage("ready");return;case"frame":case"answer":case"reloaded":case"begun":!this.settle(r.seq,r)&&!this.flooding()&&this.strayMessage(r.type);return}}flooding(){return this.limiter.allow()?!1:(this.terminate({kind:"limit",message:`the script Worker sent more than ${W.messagesPerSecond} messages in a second that nobody asked for; it was ended`}),!0)}settle(e,t){let r=this.pending.get(e);if(!r)return!1;let s={frame:"frame",query:"answer",inspect:"answer",reload:"reloaded",init:"ready",begin:"begun"}[r.type];return t.type!=="error"&&t.type!==s?(this.terminate({kind:"worker",message:`the script Worker answered ${r.type==="inspect"||r.type==="init"?"an":"a"} ${r.type} request with "${t.type}" and was ended`}),!0):(this.pending.delete(e),clearTimeout(r.timer),t.type==="error"?r.reject(new ie(t.diagnostic)):r.resolve(t),!0)}strayMessage(e){++this.stray>sd&&this.terminate({kind:"worker",message:`the script Worker sent unrequested "${e}" messages and was ended`})}acceptLogs(e,t){let r=[],s=t;for(let i of e)this.logLimiter.allow()?r.push(i):s++;this.opts.onLog?.(r,s)}terminate(e,t=!0){if(this.terminated)return;this.terminated=e,this.worker.onmessage=null,this.worker.onerror=null,this.worker.onmessageerror=null,this.worker.terminate();let r=new ie(e);for(let[s,i]of this.pending)clearTimeout(i.timer),i.reject(r),this.pending.delete(s);t&&this.opts.onFailure?.(e,!0)}};var Se=n=>{let e=document.getElementById(n);if(!e)throw new Error(`the page has no element "${n}"`);return e};function M(n,e,...t){let r=document.createElement(n);return e!==""&&(r.className=e),r.append(...t.filter(s=>s!==void 0&&s!==!1)),r}function Y(n,e,t){let r=M("button",e,n);return r.type="button",r.addEventListener("click",t),r}var Na="http://www.w3.org/2000/svg",id={menu:"M9 5v14M15 5v14",keys:"M3 7h18v10H3zM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8",picture:"M3.500 5h17v14h-17zM3.500 16l5-5 4 4 3-2.500 5 4M15.500 8.500h.01",sound:"M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",language:"M3.5 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c-5 4.500-5 12.500 0 17M12 3.500c5 4.500 5 12.500 0 17",full:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"};function Lt(n){let e=document.createElementNS(Na,"svg");e.setAttribute("viewBox","0 0 24 24"),e.setAttribute("aria-hidden","true");let t=document.createElementNS(Na,"path");return t.setAttribute("d",id[n]),e.append(t),e}var oe=class extends Error{name="FileTrouble";trouble;path;constructor(e,t,r){super(r),this.trouble=e,this.path=t}},od=[1e3,3e3,9e3],$a=n=>n instanceof Error?n.message:String(n),Ot=class{base;build;wait;constructor(e,t,r=s=>new Promise(i=>{setTimeout(i,s)})){this.base=e,this.build=t,this.wait=r}async read(e,t){for(let r=0;;r++){let s=0,i=[];try{await this.pour(e,c=>{i.push(c),s+=c.length,t?.(c.length)});let o=new Uint8Array(s),a=0;for(let c of i)o.set(c,a),a+=c.length;return o}catch(o){t?.(-s);let a=od[r];if(!(o instanceof oe)||o.trouble!=="connection"||a===void 0)throw o;await this.wait(a)}}}async pour(e,t,r){let s=await this.ask(e,r),i=s.body?.getReader();if(!i)return t(new Uint8Array(await s.arrayBuffer()));try{for(;;){let{done:o,value:a}=await i.read();if(o)return;t(a)}}catch(o){throw r?.aborted?o:new oe("connection",e,$a(o))}}async ask(e,t){let r;try{r=await fetch(new URL(`${e}?v=${this.build}`,this.base),t?{signal:t}:{})}catch(s){throw t?.aborted?s:new oe("connection",e,$a(s))}if(r.ok)return r;throw new oe(r.status>=500||r.status===429?"connection":"missing",e,`the website answered ${r.status}`)}},Ir=class{page;constructor(e){this.page=e}async read(e,t){let r=[...this.page.querySelectorAll("script[data-file]")].find(i=>i.dataset.file===e);if(!r)throw new oe("missing",e,"it is not in this file");let s=Bo(r.textContent??"");if(!s)throw new oe("damaged",e,"a part of it is missing");return t?.(s.length),s}async pour(e,t){t(await this.read(e))}};var Qe={core:"core.wasm",worker:"worker.js",game:"game.json"};var Wa=n=>`scripts/${n}.js`;var Yn=["light","full","top"],Or=["strong","saving"];var Va=n=>typeof n=="number"&&n>=0&&n<=1,Lr=class{trouble;record;wishes;store;finished;names;onTrouble;timer;due=!1;constructor(e,t,r){this.names={record:`retro32/${e}/record`,wishes:`retro32/${e}/wishes`,finished:`retro32/${e}/finished`},this.onTrouble=r,this.store=this.open(t),this.record=this.store?.getItem(this.names.record)??void 0,this.wishes=this.readWishes(),this.finished=this.store?.getItem(this.names.finished)==="yes"}finish(){this.finished=!0,this.put(this.names.finished,"yes")}keep(e){this.record=e,this.due=!0,this.timer===void 0&&this.write()}flush(){clearTimeout(this.timer),this.timer=void 0,this.due&&this.write()}setWishes(e){Object.assign(this.wishes,e),this.put(this.names.wishes,JSON.stringify(this.wishes))}open(e){try{let t=e(),r=`${this.names.record}/try`;t.setItem(r,"x");let s=t.getItem(r);if(t.removeItem(r),s==="x")return t}catch(t){if(za(t))return this.trouble="full",e()}this.trouble="refused"}write(){this.due=!1,this.timer=setTimeout(()=>{this.timer=void 0,this.due&&this.write()},400),this.record!==void 0&&this.put(this.names.record,this.record)}put(e,t){let r=this.trouble;if(this.store)try{this.store.setItem(e,t),this.trouble=void 0}catch(s){this.trouble=za(s)?"full":"refused"}this.trouble&&this.trouble!==r&&this.onTrouble?.(this.trouble)}readWishes(){let e;try{e=JSON.parse(this.store?.getItem(this.names.wishes)??"{}")}catch{return{}}let{volume:t,levels:r,language:s,picture:i,card:o}=typeof e=="object"&&e!==null?e:{},a={};Va(t)&&(a.volume=t);let c=Yn.find(l=>l===i);c&&(a.picture=c);let u=Or.find(l=>l===o);return u&&(a.card=u),typeof r=="object"&&r!==null&&(a.levels=Object.fromEntries(Object.entries(r).filter(([,l])=>Va(l)))),typeof s=="string"&&(a.language=s),a}},za=n=>n instanceof DOMException&&(n.name==="QuotaExceededError"||n.name==="NS_ERROR_DOM_QUOTA_REACHED");var Zn=[{name:"Music",groups:["music"]},{name:"Effects",groups:["effects","interface"]},{name:"Voices",groups:["voice"]},{name:"Surroundings",groups:["ambience"]}],Xe={words:{loading:"Loading",slow:"This takes longer than usual. The connection may be slow.",play:"Play",goOn:"Go on",newGame:"New game",keys:"Keys",sound:"Sound",picture:"Picture",language:"Language",full:"Full screen",notFull:"Leave full screen",paused:"Paused",title:"Back to the title",back:"Back",done:"Done",menu:"Menu",saved:"Saved",everything:"Everything",again:"Try again",details:"For whoever made this game",copy:"Copy",copied:"Copied",away:"The browser has lost the picture and is getting it back\u2026"},picture:{light:"Light, for phones",full:"Normal",top:"Top, for a strong graphics card"},card:{now:"Drawn by: {name}",none:"This browser draws without a graphics card, and that is slow. Its settings may have hardware acceleration switched off.",windows:"Does your computer have two graphics cards? Windows chooses. Open Settings, System, Display, Graphics. Add your browser there and set it to High performance. Then close the browser and open it again.",which:"Graphics card, if your computer has two",strong:"The strong one",saving:"The one that saves the battery",next:"This counts the next time you open the game."},loudness:{Music:"Music",Effects:"Effects",Voices:"Voices",Surroundings:"Surroundings"},ask:{newGame:{title:"Start a new game?",text:"It begins from the start. The game that you have saved is replaced as soon as the new one saves.",yes:"New game",no:"Keep my game"},leave:{title:"Back to the title?",text:"What you did since the game was saved last is lost.",yes:"Back to the title",no:"Stay"}},problem:{missing:{title:"A part of the game is missing",text:"The website does not have all files of this game. That is a mistake of the website or of whoever put the game there, not yours. Try again later."},connection:{title:"The game could not be loaded",text:"The connection broke off. Check that you are online, then try again."},damaged:{title:"A part of the game is damaged",text:"One of its files is not what it should be. Try again, and if that does not help, get the game anew from where you have it."},folder:{title:"This game needs a website",text:"You opened it from a folder, and there a browser does not let a page read the other files of the game. Ask whoever gave it to you for the single file, or for a link."},graphics:{title:"This browser cannot draw the game",text:"The game needs WebGL 2 or WebGPU. Use a current version of Chrome, Edge, Firefox or Safari, and check that hardware acceleration is switched on in its settings."},start:{title:"The game could not start",text:"Load the page again. If it happens again, try another browser and tell whoever made the game."},stopped:{title:"The game has stopped",text:"Something in the game went wrong. What it has saved is still there."},picture:{title:"The picture is gone",text:zn}},keep:{refused:"This browser keeps nothing for this page, as in a private window. A saved game is lost when you close it.",full:"This browser has no room left, so your game could not be saved. It is lost when you close this page."},record:{damaged:"Your saved game is damaged and cannot be used.",newer:"Your saved game is from a newer version of this game. Load the page again to get that version.",foreign:"The saved game here belongs to another game.",gone:"Your saved game is from an older version of this game, and the place where you saved is not in it any more."},time:{less:"less than a minute played",minute:["{n} minute","{n} minutes"],hour:["{n} hour","{n} hours"],both:"{h} and {m}",played:"{t} played"},keys:{Enter:"Enter \u21B5",Space:"Space",Shift:"Shift",Escape:"Esc",tap:"Click or tap",pointer:"Mouse or finger",or:"or",readOn:"Read on",play:"Play"},actions:{move:"Move",look:"Look",jump:"Jump",attack:"Attack",interact:"Interact",confirm:"Confirm",cancel:"Cancel",pause:"Pause"},by:"by {name}",old:"This game needs JavaScript and a current version of Chrome, Edge, Firefox or Safari. If you have opened it from a folder on your computer: it only runs on a website. Ask for the single file instead."};function Ha(n,{time:e}=Xe){let t=Math.round(n/60);if(t<1)return e.less;let r=([c,u],l)=>(l===1?c:u).replace("{n}",String(l)),[s,i]=[Math.floor(t/60),t%60],a=s>0&&i>0?e.both.replace("{h}",r(e.hour,s)).replace("{m}",r(e.minute,i)):s>0?r(e.hour,s):r(e.minute,i);return e.played.replace("{t}",a)}var ad=n=>{let e=n.replace(/([a-z])([A-Z0-9])/g,"$1 $2").toLowerCase();return e.charAt(0).toUpperCase()+e.slice(1)},Jn=(n,{actions:e}=Xe)=>Object.hasOwn(e,n)?e[n]:ad(n);function Xa(n,e,t=Xe){let{keys:r}=t,s={Enter:r.Enter,Space:r.Space,ShiftLeft:r.Shift,ShiftRight:r.Shift,Escape:r.Escape},i=u=>s[u]??Un(u),o=u=>Jn(u,t),a=u=>e?.includes(u)??!0,c=[];for(let u of["move","look"]){if(!a(u))continue;let l=[n[u].left,n[u].up,n[u].down,n[u].right].map(p=>[...p]),d=Math.max(...l.map(p=>p.length)),f=Array.from({length:d},(p,g)=>l.flatMap(h=>h[g]===void 0?[]:[i(h[g])]));f.length>0&&c.push({what:o(u),ways:f})}for(let u of n.buttons){if(!a(u.name))continue;let l=[...new Set([...u.keys].map(i))].map(d=>[d]);u.pointer&&l.push([r.tap]),l.length>0&&c.push({what:o(u.name),ways:l})}return n.pointer==="dialogue"?c.push({what:r.readOn,ways:[[r.tap]]}):n.pointer&&!n.buttons.some(u=>u.pointer)&&c.push({what:r.play,ways:[[r.pointer]]}),c}var ja=n=>n.toLowerCase().split("-")[0];function Ka(n,e,t){let r=n.find(s=>s.id===e);if(r)return r;for(let s of t){let i=n.find(o=>o.id===s.toLowerCase())??n.find(o=>ja(o.id)===ja(s));if(i)return i}return n[0]}function Cr(n){try{let e=new Intl.DisplayNames([n],{type:"language",languageDisplay:"standard",fallback:"none"}).of(n);return e===void 0?n:e.charAt(0).toLocaleUpperCase(n)+e.slice(1)}catch{return n}}var qa=16,Ya=n=>n.replace(/\.png$/,".webp"),cd=n=>Math.ceil(n/qa)*qa;function ud({width:n,height:e,data:t},[r,s,i]){let o=cd(s);if(n!==r||e!==(i?o+s:s))throw new Error("it is not the picture that belongs here");if(!i)return{width:r,height:s,data:t};let a=r*4,c=t.slice(0,s*a);for(let u=0;u<c.length;u+=4){let l=t[o*a+u+1];c[u+3]=l<8?0:l>247?255:l}return{width:r,height:s,data:c}}async function Za(n,e){let t=await createImageBitmap(new Blob([n],{type:"image/webp"}),{colorSpaceConversion:"none"}),{width:r,height:s}=t,i=document.createElement("canvas");i.width=r,i.height=s;let o=i.getContext("2d",{willReadFrequently:!0});if(!o)throw new Error("the browser gives no place to unpack it");o.drawImage(t,0,0),t.close();let{data:a}=o.getImageData(0,0,r,s);return i.width=0,ud({width:r,height:s,data:new Uint8Array(a.buffer)},e)}var Ja={begin:6e4,frame:1e4},Qa={loading:15e3,nothing:2e4},ld=400,V=JSON.parse(Se("game").textContent??""),et=V.inPage?new Ir(document):new Ot(document.baseURI,V.build),is=Se("stage"),dd=Se("fingers"),Ee=Se("title"),Re=Se("start"),Le=Se("pause"),Be=Se("over"),Gt=Se("note"),k=Xe,ht,je,Te,se,ft,es=n=>new Lr(n,()=>localStorage,e=>Hr(k.keep[e],8e3)),O=es(V.key),mt=new _t(n=>console.warn(n)),ec;function Hr(n,e){clearTimeout(ec),Gt.textContent=n,Gt.hidden=!1,ec=setTimeout(()=>{Gt.hidden=!0},e)}var Ie=n=>n instanceof ie?lc(n.diagnostic):n instanceof Error?`${n.name}: ${n.message}`:String(n),lc=n=>[`${n.kind}: ${n.message}`,n.script&&`script ${n.script}`,n.stack].filter(Boolean).join(`
`);function os({title:n,text:e},t){let r=`${document.title}, ${V.build}
${t}
${navigator.userAgent}`;return[M("h2","",n),M("p","",e),...t===""?[]:[M("details","",M("summary","",k.words.details),M("pre","",r))]]}var Wr=class extends Error{name="NoGraphics"};function dc(n){return n instanceof oe?k.problem[n.trouble]:n instanceof Wr?k.problem.graphics:k.problem.start}var ts,Vr;function Ne(n,e){Be.hidden&&(ts=document.activeElement instanceof HTMLElement?document.activeElement:void 0),Be.replaceChildren(M("div","panel",...n)),Be.hidden=!1,Vr=e;for(let t of[is,Ee,Le])t.inert=!0;(Be.querySelector(".first")??Be.querySelector("button"))?.focus()}function _e(){if(!Be.hidden){Be.hidden=!0,Vr=void 0;for(let n of[is,Ee,Le])n.inert=!1;ts?.isConnected&&ts.focus({preventScroll:!0})}}function fc(n,e){let t=()=>se?.begun?Xr():_e();Ne([M("h2","",n.title),M("p","",n.text),M("div","column",Y(n.no,"first",t),Y(n.yes,"second",e))],t)}function fd(n){let e=se?.mapper;if(!e)return;let t=Xa(e.bindings,V.actions,k).flatMap(({what:r,ways:s})=>[M("dt","",r),M("dd","",...s.flatMap((i,o)=>[o>0&&M("span","or",k.keys.or),M("span","way",...i.map(a=>M("kbd","",a)))]))]);Ne([M("h2","",k.words.keys),M("dl","keys",...t),M("div","column",Y(k.words.back,"first",n))],n)}var tc=n=>n*n,hd={strong:"high-performance",saving:"low-power"},hc=O.wishes.card&&it(navigator.userAgent)?hd[O.wishes.card]:void 0,rc,mc=()=>O.wishes.picture??(Je()?"light":"full");function as(){Te.quality=lr[mc()],mt.volume=tc(O.wishes.volume??1);let n=O.wishes.levels??{};mt.levels=Object.fromEntries(Zn.flatMap(({name:e,groups:t})=>t.map(r=>[r,tc(n[e]??1)])))}function nc(n,e,t){let r=M("input","");return Object.assign(r,{type:"range",min:"0",max:"100",step:"5",value:String(Math.round(e*100))}),r.addEventListener("input",()=>{t(Number(r.value)/100),as()}),M("label","",M("span","",n),r)}function md(n){let e=mc(),t=r=>Y(k.picture[r],r===e?"first":"second",()=>{O.setWishes({picture:r}),as(),n()});Ne([M("h2","",k.words.picture),M("div","column",...Yn.map(t)),...pd()],n)}function pd(){rc??={name:fn(hc)};let{name:n}=rc,e=n===void 0?[]:[M("p","place",dn(n)?k.card.none:k.card.now.replace("{name}",n))];if(Je())return e;if(!it(navigator.userAgent))return[...e,M("p","place",k.card.windows)];let t=M("p","place","");t.setAttribute("role","status");let r=i=>{let o=Y(k.card[i],"second",()=>{O.setWishes({card:i});for(let[a,c]of Or.entries())s[a]?.setAttribute("aria-pressed",String(c===i));t.textContent=k.card.next});return o.setAttribute("aria-pressed",String(O.wishes.card===i)),o},s=Or.map(r);return[...e,M("p","place",k.card.which),M("div","column",...s),t]}function gd(n){let e=Fr(je.project),t=Zn.filter(s=>s.groups.some(i=>e.has(i))),r=O.wishes.levels??{};Ne([M("h2","",k.words.sound),M("div","sliders",nc(k.words.everything,O.wishes.volume??1,s=>O.setWishes({volume:s})),...t.length>1?t.map(({name:s})=>nc(k.loudness[s],r[s]??1,i=>O.setWishes({levels:{...O.wishes.levels,[s]:i}}))):[]),M("div","column",Y(k.words.back,"first",n))],n)}var cs=document,sc=document.documentElement,us=()=>(document.fullscreenElement??cs.webkitFullscreenElement??null)!==null,bd=()=>document.fullscreenEnabled||cs.webkitFullscreenEnabled===!0,zr=!1;async function yd(){zr=!us();try{if(!zr)await(document.exitFullscreen?.()??cs.webkitExitFullscreen?.());else{await(sc.requestFullscreen?.({navigationUI:"hide"})??sc.webkitRequestFullscreen?.());let{render2d:n}=je.project.settings,e=(n?.virtualWidth??4)>(n?.virtualHeight??3),{orientation:t}=window.screen;Je()&&await t?.lock?.(e?"landscape":"portrait")}}catch{}}function wd(){let n=Y("","tool",()=>{yd()}),e=()=>n.replaceChildren(Lt("full"),us()?k.words.notFull:k.words.full);return e(),document.addEventListener("fullscreenchange",e),document.addEventListener("webkitfullscreenchange",e),n}function vd(){let n=t=>{_e(),t!==ht?.id&&(O.setWishes({language:t}),jr(),qr())},e=({id:t})=>{let r=Y(Cr(t),t===ht?.id?"first":"second",()=>n(t));return r.lang=t,r};Ne([M("h2","",k.words.language),M("div","column",...(V.languages??[]).map(e))],_e)}function xd({id:n}){let e=Y(Cr(n),"tool",vd);return e.prepend(Lt("language")),e.setAttribute("aria-label",`${k.words.language}: ${Cr(n)}`),e}function pc(n,...e){let t=(r,s)=>{let i=Y(k.words[r],"tool",()=>s(n));return i.prepend(Lt(r)),i};return M("div","tools",!Je()&&t("keys",fd),Fr(je.project).size>0&&t("sound",gd),je.text.includes('"Camera3D"')&&t("picture",md),bd()&&wd(),...e)}function gc(){let{saved:n=null,problem:e=null}=se?.port.info?.record??{},t=[e&&k.record[e.id],O.trouble&&k.keep[O.trouble]].filter(a=>typeof a=="string"),r=()=>fc(k.ask.newGame,()=>{Gr(!1)}),s=n&&je.project.scenes?.find(a=>a.id===n.scene)?.name,i=se?.port.stepHz??60,o=O.finished&&!n?V.next:void 0;Re.replaceChildren(...t.map(a=>M("p","news",a)),M("div","row",o&&Y(k.words.goOn,"first",()=>{Sc(o,!0)}),n?Y(k.words.goOn,"first",()=>{Gr(!0)}):Y(o?k.words.newGame:k.words.play,o?"second":"first",e?.id==="newer"?r:()=>{Gr(!1)}),n!==null&&Y(k.words.newGame,"second",r)),...n?[M("p","place",[s,Ha(n.steps/i,k)].filter(Boolean).join(" \xB7 "))]:[],pc(_e,ht!==void 0&&(V.languages?.length??0)>1&&xd(ht))),Ee.hidden=!1,Le.hidden=!0,_e(),Re.querySelector(".first")?.focus({preventScroll:!0})}var Sd=n=>{for(let e of n)(e.level==="error"||e.level==="warn"?console.warn:console.debug)(`${e.level}: ${e.text}`)};function Ed(n){let e=O.record===void 0?void 0:Bt(O.record),t=Bt(n);O.keep(n),t&&(t.steps!==e?.steps||t.scene!==e.scene||t.point!==e.point)&&!O.trouble&&Hr(k.words.saved,1600)}function bc({scenes:n,entryScene:e}){let t=O.record===void 0?void 0:Bt(O.record)?.scene;return n?.some(r=>r.id===t)&&t?t:e}async function yc(){let{project:n,core:e,scripts:t,text:r,worker:s,map:i,art:o}=je,a=bc(n);o.enter(a);let c,u=await Br.create({spawn:()=>new Worker(s,{name:"game"}),wasm:e.slice(0),project:r,scripts:t,record:O.record,begin:"wait",goesOver:V.next!==void 0,initWatchdogMs:Ja.begin,watchdogMs:Ja.frame,onLog:Sd,onFailure:f=>rs(c,lc(f))}),l=new Et(n.settings.input,{pointer:Mn(n)}),d=new At(u,Te,l,{sound:mt.open(n,async(f,p,g)=>{if(!p)return(await et.read(f)).buffer;await et.pour(f,p,g)},i,a),onFrame:()=>{Ee.hidden||ic()},onPauseChange:f=>f?Xr():ic(),onRecord:Ed,onFinished:()=>V.next?(O.finish(),Sc(V.next,!1),!0):!1,onError:f=>rs(c,Ie(f))});c={port:u,host:d,mapper:l,begun:!1,over:!1},se=c}async function Gr(n){mt.wake();let e=se;if(!(!e||e.begun)){e.begun=!0,_e();for(let t of Re.querySelectorAll("button"))t.disabled=!0;try{await e.port.begin(n)}catch(t){rs(e,Ie(t));return}ft=wc(e.mapper),ls(),e.host.start()}}var wc=n=>Fn(dd,Te,n,je.project,{actions:V.actions,label:e=>Jn(e,k)});function ic(){Ee.hidden=!0,Le.hidden=!1,_e(),Te.canvas.focus({preventScroll:!0})}function Xr(){let n=()=>se?.host.setPaused(!1);Ne([M("h2","",k.words.paused),M("div","column",Y(k.words.goOn,"first",n),Y(k.words.title,"second",()=>fc(k.ask.leave,()=>{vc()}))),pc(Xr)],n)}async function vc(){jr(),xc();try{await yc(),gc()}catch(n){Kr(n)}}function xc(){Re.replaceChildren(M("p","wait",k.words.loading)),Ee.hidden=!1,Le.hidden=!0,_e()}async function oc(n){let e;try{let r=await fetch(n,{cache:"no-cache"});if(!r.ok)throw new oe(r.status>=500||r.status===429?"connection":"missing",n.pathname,`the website answered ${r.status}`);e=await r.text()}catch(r){throw r instanceof oe?r:new oe("connection",n.pathname,Ie(r))}let t=new DOMParser().parseFromString(e,"text/html");try{return{page:t,told:JSON.parse(t.getElementById("game")?.textContent??"")}}catch(r){throw $t(n.pathname,Ie(r))}}async function Sc(n,e){e&&mt.wake(),jr(),xc();try{let t=new URL(n,document.baseURI),{page:r,told:s}=await oc(t),i=es(s.key);for(let o=new Set([V.key]);e&&i.finished&&!Bt(i.record??"")&&s.next&&!o.has(s.key);)o.add(s.key),t=new URL(s.next,t),{page:r,told:s}=await oc(t),i=es(s.key);if(s.page!==V.page)return location.assign(t);i.setWishes(O.wishes),[V,et,O]=[s,new Ot(t.href,s.build),i],[Nt,ns,ht,k]=[new Map,0,void 0,Xe],$r.clear(),Wt&&URL.revokeObjectURL(Wt),Wt=void 0,history.replaceState(null,"",t),Ad(r),await qr(e?"where they were":"new")}catch(t){Kr(t)}}function Ad(n){document.title=n.title,Se("view").setAttribute("aria-label",n.title);let e=n.getElementById("words");e?.querySelector("#start")?.replaceWith(Re),Ee.replaceChildren(...[n.getElementById("cover"),e].filter(t=>t!==null).map(t=>document.adoptNode(t)))}function jr(){let n=se;se=void 0,n&&(n.over=!0,n.host.stop(),ft?.(),ft=void 0,mt.player?.close(),n.port.dispose(),O.flush())}function rs(n,e){if(!n||n.over||n!==se)return;console.error(e),jr(),Le.hidden=!0;let t=()=>{vc()};Ne([...os(k.problem.stopped,e),M("div","column",Y(k.words.title,"first",t))],t)}var ac,Qn=!1,Ec=!1;function ls(){se?.host.hold(Te.state!=="shown"||Ec)}function Pd(n){Ec=n,ls(),n?Hr(`${k.words.loading}\u2026`,6e4):Gt.hidden=!0}function kd(n){return console.warn(n),new Promise(e=>{let t=Y(k.words.again,"first",()=>{_e(),e()});Ne([...os(dc(n),Ie(n)),M("div","column",t)],()=>{})})}function Rd(n){if(ls(),clearTimeout(ac),n==="gone")Qn=!0,Ne([M("h2","",k.problem.picture.title),M("p","",k.problem.picture.text),M("div","column",Y(k.words.again,"first",()=>Te.retry()))],()=>{});else if(n==="away")ac=setTimeout(()=>Hr(k.words.away,2e4),ld);else{if(Gt.hidden=!0,!Qn)return;Qn=!1,se?.host.paused?Xr():_e()}}var Nt=new Map,Ac=n=>V.small&&Object.hasOwn(V.small,n)?V.small[n]:void 0;function Td(){let[n,e]=[Nt,et];return async t=>{let r=Ac(t)?Ya(t):t,s=n.get(r)??e.read(r);return n.delete(r),s}}function _d(n,e){let t=Ac(n);return t&&{width:t[0],height:t[1],picture:()=>Za(e,t)}}var Nr=n=>new TextDecoder().decode(n),$t=(n,e="something else is in it")=>new oe("damaged",n,e);async function Md(){let[n,...e]=V.languages??[];if(!n)return;let t=Ka([n,...e],O.wishes.language,navigator.languages),r;if(t.file!==void 0)try{r=JSON.parse(Nr(await et.read(t.file)))}catch(s){throw s instanceof oe?s:$t(t.file,Ie(s))}return ht=t,k=r?.page??Xe,Ud(t),r?.lines}function Ud({id:n,title:e,about:t}){document.documentElement.lang=n,document.title=e,Se("view").setAttribute("aria-label",e),Le.setAttribute("aria-label",k.words.menu);let r=(s,i)=>{let o=Ee.querySelector(s);o&&i!==void 0&&(o.textContent=i)};r("h1",e),r("#about",t),r("#by",V.by&&k.by.replace("{name}",V.by))}var $r=new Map,ns=0,Wt;async function Fd(n,e){let t=new Set(V.languages?.map(h=>h.file)),r=Object.keys(V.files).filter(h=>!h.startsWith("assets/")&&!t.has(h)),s=V.first??[],i=[...r,...s].reduce((h,m)=>h+(V.files[m]??0),0),o=h=>{ns+=h,n(Math.min(1,ns/Math.max(1,i)))},a=async h=>{let m=$r.get(h);return m||(m=et.read(h,o),$r.set(h,m),m.catch(()=>$r.delete(h))),[h,await m]};for(let h of s){if(Nt.has(h))continue;let m=et.read(h,o);Nt.set(h,m),m.catch(()=>Nt.delete(h))}let c=new Map(await Promise.all(r.map(a))),u=c.get(Qe.core);if(u?.[0]!==0||u[1]!==97)throw $t(Qe.core);let l=Nr(c.get(Qe.game)),d;try{d=$n(l)}catch(h){throw $t(Qe.game,Ie(h))}e&&(d=vs(d,e),l=JSON.stringify(d));let f=(d.assets??[]).filter(h=>h.kind==="script").map(({id:h})=>({id:h,code:Nr(c.get(Wa(h)))})),p=new Ft(d,new Map(f.map(h=>[h.id,h.code]))),g=new Mt(d,p,bc(d),{read:Td(),unpack:_d,onProblem:h=>console.warn(h)});try{await Te.show(g)}catch(h){throw h instanceof oe?h:$t(Qe.game,Ie(h))}return Wt??=URL.createObjectURL(new Blob([Nr(c.get(Qe.worker))],{type:"text/javascript"})),{core:u.buffer,worker:Wt,text:l,project:d,scripts:f,map:p,art:g}}function Dd(){let n=M("progress","");n.max=1,n.value=0;let e=M("p","wait",k.words.loading);e.setAttribute("role","status");let t=M("p","wait","");Re.replaceChildren(e,n,t);let r=performance.now(),s=r,i=setInterval(()=>{let o=performance.now();o-r>Qa.loading&&t.textContent===""&&(t.textContent=k.words.slow),o-s>Qa.nothing&&!Re.querySelector("button")&&Re.append(Y(k.words.again,"second",()=>location.reload()))},1e3);return{share(o){s=performance.now(),n.value=o,e.textContent=`${k.words.loading} ${Math.floor(o*100)} %`},end:()=>clearInterval(i)}}var Ct=!V.inPage&&location.protocol==="file:";function Kr(n){Ct||console.error(n);let e=Y(k.words.again,"first",()=>n instanceof oe?void qr():location.reload());Re.replaceChildren(M("div","problem",...os(Ct?k.problem.folder:dc(n),Ct?"":Ie(n))),...Ct?[]:[e]),Re.querySelector(".problem")?.setAttribute("role","alert"),Ee.hidden=!1,_e(),Re.querySelector("button")?.focus()}async function Bd(){try{let n=await Dt.create(Se("view"),{make:yt.create,card:hc,onWarning:e=>console.warn(e),onState:Rd,onWait:Pd,onMissing:kd,onCanvas:e=>{Te.fit(),!(!ft||!se)&&(ft(),ft=wc(se.mapper),Be.hidden&&e.focus({preventScroll:!0}))}});return n.fit(),n}catch(n){throw new Wr(Ie(n))}}async function qr(n){let e=Dd();try{let t=Md();t.then(()=>e.share(0),()=>{}),Te??=await Bd(),je=await Fd(e.share,await t),as(),await yc();let{saved:r=null,problem:s=null}=se?.port.info?.record??{};n&&!s&&(!r||n==="where they were")?await Gr(r!==null):gc()}catch(t){Kr(t)}finally{e.end()}}function Yr(){se?.begun&&Ee.hidden&&se.host.setPaused(!0)}Le.append(Lt("menu"));Le.setAttribute("aria-label",k.words.menu);Le.addEventListener("click",Yr);document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&(Yr(),O.flush())});window.addEventListener("pagehide",()=>O.flush());var Pc=()=>{us()||!zr||(zr=!1,Yr())};document.addEventListener("fullscreenchange",Pc);document.addEventListener("webkitfullscreenchange",Pc);new ResizeObserver(()=>{Te&&(Te.fit(),se?.host.requestRedraw())}).observe(is);var cc;window.addEventListener("pointermove",n=>{n.pointerType==="mouse"&&(document.body.classList.remove("still"),clearTimeout(cc),cc=setTimeout(()=>document.body.classList.add("still"),2500))});var uc=new Set,kc=()=>Be.hidden?Ee.hidden?void 0:Ee:Be;function Rc(){requestAnimationFrame(Rc);let n=kc(),e=new Set(yr().flatMap(s=>s?.buttons.flatMap((i,o)=>i.pressed?[o]:[])??[])),t=[...e].filter(s=>!uc.has(s));if(uc=e,!n||t.length===0)return;(t.includes(12)||t.includes(14))&&ss(n,-1),(t.includes(13)||t.includes(15))&&ss(n,1);let r=document.activeElement;(t.includes(0)||t.includes(9))&&r instanceof HTMLButtonElement&&r.click()}function ss(n,e){let t=[...n.querySelectorAll("button:enabled, input, summary")],r=t.indexOf(document.activeElement);t[(r+e+t.length)%t.length]?.focus()}window.addEventListener("keydown",n=>{let e=kc();if(!e){n.code==="Escape"&&!se?.mapper.isBound("Escape")&&Yr();return}if(n.code==="Escape"&&Vr)n.preventDefault(),n.stopImmediatePropagation(),Vr();else if(!(n.target instanceof HTMLInputElement)){let t={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[n.code];t!==void 0&&ss(e,t)}});Ct?Kr(void 0):(Rc(),qr());})();
