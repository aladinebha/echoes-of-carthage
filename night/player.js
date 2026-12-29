"use strict";(()=>{var _u=n=>/\p{L}/u.test(n.replace(/\{[^{}]*\}/g,"")),Mu=n=>typeof n=="string"&&/\p{L}\S*\s+\S*\p{L}/u.test(n);function Uu(n){let e=2166136261;for(let t of n)e=Math.imul(e^t.codePointAt(0),16777619)>>>0;return e.toString(36)}function Ee(n,e){let t;return n.forEach((r,s)=>{let o=e(r,s);o!==r&&(t??=[...n],t[s]=o)}),t??n}function se(n,e){return Object.keys(e).every(t=>e[t]===n[t])?n:{...n,...e}}function Fu(n,e){let t=(c,l)=>l?.text&&l.text.length<=c.most?l.text:c.text,r=c=>_u(c.text)?t(c,e(c)):c.text,s=(c,l)=>Ee(c,u=>{if(u.type==="say"){let{id:d,text:h,who:m,voice:g}=u;if(d===void 0)return u;let f={key:d,text:h,where:l,most:2e3,...m===void 0?{}:{who:m},...g===void 0?{}:{voice:g}},p=e(f);return se(u,{text:t(f,p),...p?.voice===void 0?{}:{voice:p.voice}})}return u.type==="choose"?se(u,{choices:Ee(u.choices,d=>se(d,{...d.id===void 0?{}:{text:r({key:d.id,text:d.text,where:l,most:200})},...d.steps?{steps:s(d.steps,l)}:{}}))}):u.type==="if"?se(u,{then:s(u.then,l),...u.else?{else:s(u.else,l)}:{}}):u}),o=(c,l,u)=>{let{Text2D:d,Script:h}=c.components,m={};if(d?.text!==void 0&&(m.Text2D=se(d,{text:r({key:l,text:d.text,where:u,most:2e3})})),h?.props){let g=(p,b)=>Mu(p)?r({key:`${l}/${b}`,text:p,where:u,most:128}):p,f=Object.fromEntries(Object.entries(h.props).map(([p,b])=>[p,Array.isArray(b)?Ee(b,(y,w)=>g(y,`${p}/${w}`)):g(b,p)]));m.Script=se(h,{props:se(h.props,f)})}return se(c,{components:se(c.components,m)})},i={};typeof n.name=="string"&&(i.name=r({key:"@game",text:n.name,where:"the game",most:128}));let a=n.publish?.about;if(a!==void 0&&(i.publish=se(n.publish,{about:r({key:"@game/about",text:a,where:"the game",most:300})})),n.story){let c=n.story,l={};c.characters&&(l.characters=Ee(c.characters,u=>se(u,{name:r({key:`@character/${u.id}`,text:u.name,where:"the characters",most:64})}))),c.dialogues&&(l.dialogues=Ee(c.dialogues,u=>se(u,{passages:Ee(u.passages,d=>se(d,{steps:s(d.steps,`dialogue "${u.id}"`)}))}))),i.story=se(c,l)}if(n.texts){let c=n.texts;i.texts=se(c,Object.fromEntries(Object.entries(c).map(([l,u])=>[l,r({key:`@text/${l}`,text:u,where:"the texts of the scripts",most:2e3})])))}return n.scenes&&(i.scenes=Ee(n.scenes,c=>{let l=`the scene "${c.name}"`;return se(c,{name:r({key:`@scene/${c.id}`,text:c.name,where:l,most:128}),entities:Ee(c.entities,u=>o(u,`@scene/${c.id}/${u.id}`,l))})})),n.prefabs&&(i.prefabs=Ee(n.prefabs,c=>o(c,`@prefab/${c.id}`,`the prefab "${c.id}"`))),n.cinematics&&(i.cinematics=Ee(n.cinematics,c=>se(c,{tracks:Ee(c.tracks,l=>l.type==="text"?se(l,{items:Ee(l.items,u=>se(u,{text:r({key:u.id??`@cinematic/${c.id}/${Uu(u.text)}`,text:u.text,where:`the cinematic "${c.name??c.id}"`,most:2e3,...u.who===void 0?{}:{who:u.who}})}))}):l)}))),se(n,i)}var Ys=(n,e)=>Fu(n,t=>Object.hasOwn(e,t.key)?e[t.key]:void 0);var te={Sprites2D:1,Tilemap2D:2,Lights2D:3,Finish:4,Scene3D:16,Effects3D:17,UiOverlay:32,Debug:48},Js={1:"PASS_2D_SPRITES",2:"PASS_2D_TILEMAP",3:"PASS_2D_LIGHTS",4:"PASS_FINISH",16:"PASS_3D_SCENE",17:"PASS_3D_EFFECTS",32:"PASS_UI_OVERLAY",48:"PASS_DEBUG"},ze={ClearColor:1,ClearDepth:2,Window:4,Smooth:8},Du=15,eo={PixelSnap:1},Lu=1,ae={FlipX:1,FlipY:2,BlendShift:4,BlendMask:240,BlendAlpha:0,BlendAdditive:1},Iu=243,to={Repeat:1},Me={Fog:1,Lighting:2,PixelLight:4,Antialias:8,SoftShadow:16},Bu=31,ue={Unlit:1,DoubleSided:2,Bent:4,OtherSide:8,Window:16,Clear:32,Glass:64,Light:128,Edged:192,RepeatShift:8};function Rt(n){let e=n&ue.Edged;return e===ue.Edged?"edged":e===ue.Glass?"glass":e===ue.Light?"light":"solid"}var ro=n=>n&ue.Bent?0:(n>>>ue.RepeatShift)/65536,kn=n=>n&ue.Bent?n>>>ue.RepeatShift:void 0,br={Begins:1,Additive:2},Ou=3,Zs={Brightness:1,Nearest:2},Qs=4096*2160,Cu=4,Gu={maxPacketBytes:8*1024*1024,maxPasses:16,maxSpritesPerPass:65536,maxDrawsPerPass:4096,maxBillboardsPerPass:16384,maxBonesPerPass:16384,maxEffectQuadsPerPass:16384,maxTargetDimension:4096,maxTargetPixels:Qs,maxTargetPixelsPerPacket:Cu*Qs},gr=class extends Error{};function E(n){throw new gr(n)}function ce(n,e){Number.isFinite(n)||E(`${e} is not finite`)}var Nu=new Set(Object.values(te));function no(n,e={}){let t=n instanceof Uint8Array?n:new Uint8Array(n);try{return{ok:!0,packet:$u(t,e)}}catch(r){if(r instanceof gr)return{ok:!1,error:r.message};throw r}}function $u(n,e){let t={...Gu,...e.limits},r={opts:e,limits:t,targetPixels:0},s=n.byteLength;s>t.maxPacketBytes&&E(`packet of ${s} bytes exceeds the ${t.maxPacketBytes}-byte budget`),s<32&&E(`packet too short: ${s} bytes`),s%4!==0&&E(`packet length ${s} is not a multiple of 4`),n.byteOffset%4!==0&&E("packet buffer is not 4-byte aligned");let o=new DataView(n.buffer,n.byteOffset,s);o.getUint32(0,!0)!==1177695058&&E("bad magic");let i=o.getUint16(4,!0),a=o.getUint16(6,!0);i!==5&&E(`unsupported major version ${i}`);let c=o.getUint32(8,!0),l=o.getUint32(12,!0);l!==0&&E(`unknown packet flags 0x${l.toString(16)}`);let u=o.getUint32(16,!0),d=o.getUint32(20,!0),h=o.getUint32(24,!0);h!==s&&E(`total_length ${h} != buffer length ${s}`),o.getUint16(28,!0)!==32&&E("unexpected header_size"),o.getUint16(30,!0)!==32&&E("unexpected pass_desc_size"),u>64&&E(`pass_count ${u} exceeds 64`),u>t.maxPasses&&E(`pass_count ${u} exceeds the budget of ${t.maxPasses}`);let m=32+u*32;m>s&&E("pass table exceeds packet");let g=[],f=m;for(let p=0;p<u;p++){let b=32+p*32,y=o.getUint16(b,!0);Nu.has(y)||E(`pass ${p}: unknown kind ${y}`);let w=o.getUint16(b+2,!0);w&~Du&&E(`pass ${p}: unknown flags`);let v=o.getUint32(b+4,!0);v!==0&&E(`pass ${p}: target ${v} is reserved`);let S=[o.getUint16(b+8,!0),o.getUint16(b+10,!0),o.getUint16(b+12,!0),o.getUint16(b+14,!0)];S.some(U=>U!==0)&&E(`pass ${p}: viewport must be zero (full output)`);let k=o.getUint32(b+16,!0);o.getUint32(b+20,!0)!==0&&E(`pass ${p}: reserved field is not zero`);let x=o.getUint32(b+24,!0),A=o.getUint32(b+28,!0);(x%4!==0||A%4!==0)&&E(`pass ${p}: payload is not 4-byte aligned`),x<f&&E(`pass ${p}: payload overlaps the table or a previous payload`),x>f&&E(`pass ${p}: gap of ${x-f} bytes before the payload`),A>s-x&&E(`pass ${p}: payload exceeds packet`),f=x+A;let P={index:p,kind:y,flags:w,target:v,viewport:S,clearRgba:k,offset:x,length:A};y===te.Sprites2D?zu(o,P,r):y===te.Scene3D?Wu(o,P,r):y===te.Effects3D?Vu(o,P,r):y===te.Lights2D?Hu(o,P,r):y===te.Finish&&Xu(o,P),g.push(P)}return f!==s&&E("trailing bytes after the last payload"),{bytes:n,view:o,versionMajor:i,versionMinor:a,frame:c,flags:l,resourceGeneration:d,passes:g}}function An(n,e,t,r){(e===0||t===0||e>4096||t>4096)&&E(`${r} ${e}x${t} out of range`),(e>n.limits.maxTargetDimension||t>n.limits.maxTargetDimension)&&E(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetDimension}`),e*t>n.limits.maxTargetPixels&&E(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetPixels} pixels`),n.targetPixels+=e*t,n.targetPixels>n.limits.maxTargetPixelsPerPacket&&E(`${r}: pass targets exceed the budget of ${n.limits.maxTargetPixelsPerPacket} pixels per packet`)}function Pn(n,e,t){n===0!=(e===0)&&E(`${t} display aspect ${n}:${e} is invalid`)}function zu(n,e,t){let r=t.opts,s=e.offset,o=`pass ${e.index} (sprites)`;e.length<32&&E(`${o}: payload too short`),An(t,n.getUint16(s,!0),n.getUint16(s+2,!0),`${o}: virtual resolution`),Pn(n.getUint16(s+4,!0),n.getUint16(s+6,!0),o);for(let a=8;a<24;a+=4)ce(n.getFloat32(s+a,!0),`${o}: camera`);n.getFloat32(s+16,!0)>0||E(`${o}: zoom must be > 0`);let i=n.getUint32(s+24,!0);n.getUint32(s+28,!0)&~Lu&&E(`${o}: unknown flags`),e.length!==32+i*56&&E(`${o}: length does not match sprite_count ${i}`),i>t.limits.maxSpritesPerPass&&E(`${o}: ${i} sprites exceed the budget of ${t.limits.maxSpritesPerPass}`);for(let a=0;a<i;a++){let c=s+32+a*56;so(n,c,r,`${o}: sprite ${a}`);for(let d=12;d<40;d+=4)ce(n.getFloat32(c+d,!0),`${o}: sprite ${a} field @${d}`);let l=n.getUint32(c+48,!0);l&~Iu&&E(`${o}: sprite ${a} unknown flags`);let u=(l&ae.BlendMask)>>>ae.BlendShift;u>ae.BlendAdditive&&E(`${o}: sprite ${a} unknown blend mode ${u}`),n.getUint16(c+52,!0)!==0&&E(`${o}: sprite ${a} effect ids are reserved`),n.getUint16(c+54,!0)!==0&&E(`${o}: sprite ${a} reserved field is not zero`)}}function Wu(n,e,t){let r=t.opts,s=e.offset,o=`pass ${e.index} (scene3d)`;e.length<232&&E(`${o}: payload too short`);for(let w=0;w<128;w+=4)ce(n.getFloat32(s+w,!0),`${o}: matrix`);An(t,n.getUint16(s+128,!0),n.getUint16(s+130,!0),`${o}: internal resolution`),Pn(n.getUint16(s+132,!0),n.getUint16(s+134,!0),o);for(let w of[140,144,152,156,160,168,172,180])ce(n.getFloat32(s+w,!0),`${o}: field @${w}`);n.getFloat32(s+168,!0)<0&&E(`${o}: snap precision must be >= 0`);let i=n.getFloat32(s+172,!0);(i<0||i>1)&&E(`${o}: affine must be within [0, 1]`),n.getUint8(s+176)>8&&E(`${o}: color_bits > 8`),n.getUint8(s+177)>1&&E(`${o}: unknown dither mode`),ce(n.getFloat32(s+216,!0),`${o}: wet ground`),n.getUint16(s+178,!0)!==0&&E(`${o}: reserved field is not zero`),n.getFloat32(s+228,!0)>=0&&n.getFloat32(s+228,!0)<=1||E(`${o}: haze must be within [0, 1]`);let a=n.getUint32(s+184,!0);n.getUint32(s+188,!0)&~Bu&&E(`${o}: unknown flags`);let c=n.getUint32(s+192,!0),l=n.getUint32(s+196,!0),u=n.getFloat32(s+200,!0),d=n.getFloat32(s+204,!0);ce(u,`${o}: shadow strength`),ce(d,`${o}: shadow distance`),(u<0||u>1)&&E(`${o}: shadow strength must be within [0, 1]`);let h=n.getUint16(s+208,!0);h>4096&&E(`${o}: shadow size ${h} exceeds 4096`),h>0&&!(d>0)&&E(`${o}: shadow distance must be > 0`);let m=n.getUint32(s+212,!0),g=n.getUint16(s+210,!0);c>16&&E(`${o}: ${c} lights exceed 16`);let f=s+232+a*92,p=f+c*48,b=p+l*48,y=b+m*48;e.length!==y-s+g*40&&E(`${o}: length does not match draw_count ${a}, light_count ${c}, billboard_count ${l}, bone_count ${m}, trail_count ${g}`),m>t.limits.maxBonesPerPass&&E(`${o}: ${m} bones exceed the budget of ${t.limits.maxBonesPerPass}`),l>t.limits.maxBillboardsPerPass&&E(`${o}: ${l} billboards exceed the budget of ${t.limits.maxBillboardsPerPass}`),a>t.limits.maxDrawsPerPass&&E(`${o}: ${a} draws exceed the budget of ${t.limits.maxDrawsPerPass}`);for(let w=0;w<a;w++){let v=s+232+w*92,S=n.getUint32(v,!0),k=n.getUint32(v+4,!0);S===0&&E(`${o}: draw ${w} has mesh id 0`),r.hasResource&&!r.hasResource("mesh",S)&&E(`${o}: draw ${w} references missing mesh ${S}`),k!==0&&r.hasResource&&!r.hasResource("texture",k)&&E(`${o}: draw ${w} references missing texture ${k}`);for(let _=8;_<72;_+=4)ce(n.getFloat32(v+_,!0),`${o}: draw ${w} model matrix`);let x=n.getUint32(v+76,!0),A=n.getUint32(v+80,!0);A!==0&&r.hasResource&&!r.hasResource("texture",A)&&E(`${o}: draw ${w} references missing texture ${A}`),n.getFloat32(v+84,!0)>=0||E(`${o}: draw ${w} glow must be >= 0`),ce(n.getFloat32(v+84,!0),`${o}: draw ${w} glow`);let P=kn(x);if(P===void 0)continue;let U=r.meshBones?.(S)??1;U===0&&E(`${o}: draw ${w} bends mesh ${S}, which has no bones`),P+U>m&&E(`${o}: draw ${w} needs bones ${P} to ${P+U-1} of ${m}`)}for(let w=b;w<b+m*48;w+=4)ce(n.getFloat32(w,!0),`${o}: bone`);for(let w=0;w<g;w++){let v=y+w*40;for(let k=0;k<24;k+=4)ce(n.getFloat32(v+k,!0),`${o}: trail edge ${w}`);let S=n.getUint32(v+32,!0);S&~Ou&&E(`${o}: trail edge ${w} unknown flags`),w===0&&!(S&br.Begins)&&E(`${o}: the first trail edge does not begin a ribbon`),n.getUint32(v+36,!0)!==0&&E(`${o}: trail edge ${w} reserved field is not zero`)}for(let w=0;w<c;w++){let v=f+w*48;for(let S of[0,4,8,12,16,20,24,28,36])ce(n.getFloat32(v+S,!0),`${o}: light ${w} field @${S}`);n.getFloat32(v+12,!0)>0||E(`${o}: light ${w} range must be > 0`),Math.abs(n.getFloat32(v+28,!0))>1&&E(`${o}: light ${w} cone must be within [-1, 1]`),n.getFloat32(v+36,!0)<0&&E(`${o}: light ${w} intensity must be >= 0`),(n.getUint32(v+40,!0)||n.getUint32(v+44,!0))&&E(`${o}: light ${w} reserved field is not zero`)}for(let w=0;w<l;w++){let v=p+w*48;so(n,v,r,`${o}: billboard ${w}`);for(let k=12;k<36;k+=4)ce(n.getFloat32(v+k,!0),`${o}: billboard ${w} field @${k}`);let S=n.getUint32(v+40,!0);S&~ae.BlendMask&&E(`${o}: billboard ${w} unknown flags`),S>>>ae.BlendShift>ae.BlendAdditive&&E(`${o}: billboard ${w} unknown blend mode`),n.getUint32(v+44,!0)!==0&&E(`${o}: billboard ${w} reserved field is not zero`)}}function Vu(n,e,t){let r=e.offset,s=`pass ${e.index} (effects3d)`;e.flags!==0&&E(`${s}: unknown flags`),e.length<16&&E(`${s}: payload too short`);let o=n.getUint32(r,!0),i=n.getUint32(r+4,!0);(n.getUint32(r+8,!0)||n.getUint32(r+12,!0))&&E(`${s}: reserved field is not zero`),o>t.limits.maxEffectQuadsPerPass&&E(`${s}: ${o} quads exceed the budget of ${t.limits.maxEffectQuadsPerPass}`),i>o&&E(`${s}: ${i} draws of ${o} quads`);let a=r+16+i*16;e.length!==a-r+o*4*24&&E(`${s}: length does not match quad_count ${o}, draw_count ${i}`);let c=0;for(let l=0;l<i;l++){let u=r+16+l*16,d=n.getUint32(u,!0),h=n.getUint32(u+4,!0),m=n.getUint32(u+12,!0);d!==0&&t.opts.hasResource&&!t.opts.hasResource("atlas",d)&&E(`${s}: draw ${l} references missing atlas ${d}`),h&~(to.Repeat|ae.BlendMask)&&E(`${s}: draw ${l} unknown flags`),h>>>ae.BlendShift>ae.BlendAdditive&&E(`${s}: draw ${l} unknown blend mode`),(n.getUint32(u+8,!0)!==c||m===0)&&E(`${s}: draw ${l} does not go on where the one before it ends`),c+=m}c!==o&&E(`${s}: the draws have ${c} of ${o} quads`);for(let l=a;l<r+e.length;l+=24)for(let u=0;u<20;u+=4)ce(n.getFloat32(l+u,!0),`${s}: corner`)}function so(n,e,t,r){let s=n.getUint32(e,!0);t.hasResource&&!t.hasResource("atlas",s)&&E(`${r} references missing atlas ${s}`);let o=t.atlasSize?.(s);if(!o)return;let i=n.getUint16(e+4,!0)+n.getUint16(e+8,!0),a=n.getUint16(e+6,!0)+n.getUint16(e+10,!0);(i>o.width||a>o.height)&&E(`${r} source rect exceeds atlas ${s} (${o.width}x${o.height})`)}function Hu(n,e,t){let r=e.offset,s=`pass ${e.index} (lights2d)`;e.length<32&&E(`${s}: payload too short`),An(t,n.getUint16(r,!0),n.getUint16(r+2,!0),`${s}: virtual resolution`),Pn(n.getUint16(r+4,!0),n.getUint16(r+6,!0),s);for(let i=8;i<24;i+=4)ce(n.getFloat32(r+i,!0),`${s}: camera`);n.getFloat32(r+16,!0)>0||E(`${s}: zoom must be > 0`);let o=n.getUint32(r+28,!0);o>256&&E(`${s}: ${o} lights exceed 256`),e.length!==32+o*24&&E(`${s}: length does not match light_count ${o}`);for(let i=0;i<o;i++){let a=r+32+i*24;for(let c of[0,4,8,16])ce(n.getFloat32(a+c,!0),`${s}: light ${i} field @${c}`);n.getFloat32(a+8,!0)>0||E(`${s}: light ${i} radius must be > 0`),n.getFloat32(a+16,!0)<0&&E(`${s}: light ${i} intensity must be >= 0`),n.getUint32(a+20,!0)!==0&&E(`${s}: light ${i} reserved field is not zero`)}}function Xu(n,e){let t=e.offset,r=`pass ${e.index} (finish)`;e.length<48&&E(`${r}: payload too short`),e.flags!==0&&E(`${r}: unknown flags`);let s=(a,c,l)=>{let u=n.getFloat32(t+a,!0);ce(u,`${r}: ${l}`),(u<0||u>c)&&E(`${r}: ${l} must be within [0, ${c}]`)};s(0,4,"glow"),s(4,1,"glow threshold"),s(8,.25,"glow size"),s(12,1,"grain"),s(16,1,"vignette"),s(20,1,"fade"),s(32,4,"palette dither");let o=n.getUint8(t+36);o!==Zs.Brightness&&o!==Zs.Nearest&&E(`${r}: unknown palette mode ${o}`);let i=n.getUint8(t+37);(i===1||i>32)&&E(`${r}: a palette of ${i} colours`),s(40,1,"bars"),(n.getUint16(t+38,!0)||n.getUint32(t+44,!0))&&E(`${r}: reserved field is not zero`),e.length!==48+i*4&&E(`${r}: length does not match ${i} colours`)}function oo(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),count:t.getUint32(r+24,!0),flags:t.getUint32(r+28,!0)}}function io(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,scaleX:1,scaleY:1,rotation:0,pivotX:0,pivotY:0,tint:4294967295,layer:0,order:0,flags:0}}function ao(n,e,t){let r=e.offset+32+t*56;return n.view.getUint16(r+44,!0)*65536+n.view.getUint16(r+46,!0)}function co(n,e,t,r){let s=n.view,o=e.offset+32+t*56;return r.atlasId=s.getUint32(o,!0),r.srcX=s.getUint16(o+4,!0),r.srcY=s.getUint16(o+6,!0),r.srcW=s.getUint16(o+8,!0),r.srcH=s.getUint16(o+10,!0),r.x=s.getFloat32(o+12,!0),r.y=s.getFloat32(o+16,!0),r.scaleX=s.getFloat32(o+20,!0),r.scaleY=s.getFloat32(o+24,!0),r.rotation=s.getFloat32(o+28,!0),r.pivotX=s.getFloat32(o+32,!0),r.pivotY=s.getFloat32(o+36,!0),r.tint=s.getUint32(o+40,!0),r.layer=s.getUint16(o+44,!0),r.order=s.getUint16(o+46,!0),r.flags=s.getUint32(o+48,!0),r}function En(n,e,t){for(let r=0;r<16;r++)t[r]=n.getFloat32(e+r*4,!0);return t}function uo(n,e){let t=n.view,r=e.offset;return{view:En(t,r,new Float32Array(16)),projection:En(t,r+64,new Float32Array(16)),internalWidth:t.getUint16(r+128,!0),internalHeight:t.getUint16(r+130,!0),displayAspect:[t.getUint16(r+132,!0),t.getUint16(r+134,!0)],fogColor:t.getUint32(r+136,!0),fogNear:t.getFloat32(r+140,!0),fogFar:t.getFloat32(r+144,!0),ambient:t.getUint32(r+148,!0),lightDir:[t.getFloat32(r+152,!0),t.getFloat32(r+156,!0),t.getFloat32(r+160,!0)],lightColor:t.getUint32(r+164,!0),snapPrecision:t.getFloat32(r+168,!0),affine:t.getFloat32(r+172,!0),colorBits:t.getUint8(r+176),dither:t.getUint8(r+177),ditherStrength:t.getFloat32(r+180,!0),count:t.getUint32(r+184,!0),flags:t.getUint32(r+188,!0),lightCount:t.getUint32(r+192,!0),billboardCount:t.getUint32(r+196,!0),shadowStrength:t.getFloat32(r+200,!0),shadowDistance:t.getFloat32(r+204,!0),shadowSize:t.getUint16(r+208,!0),boneCount:t.getUint32(r+212,!0),trailCount:t.getUint16(r+210,!0),wet:{height:t.getFloat32(r+216,!0),strength:t.getUint8(r+220)/255,puddles:t.getUint8(r+221)/255,streaks:t.getUint8(r+222)/255,ripples:t.getUint8(r+223)/255},ground:t.getUint32(r+224,!0),haze:t.getFloat32(r+228,!0)}}function lo(){return{meshId:0,textureId:0,model:new Float32Array(16),tint:4294967295,flags:0,glowId:0,glow:0,skin:0}}function ho(n,e,t,r){let s=n.view,o=e.offset+232+t*92;return r.meshId=s.getUint32(o,!0),r.textureId=s.getUint32(o+4,!0),En(s,o+8,r.model),r.tint=s.getUint32(o+72,!0),r.flags=s.getUint32(o+76,!0),r.glowId=s.getUint32(o+80,!0),r.glow=s.getFloat32(o+84,!0),r.skin=s.getUint32(o+88,!0),r}function fo(n,e,t){let r=n.view,s=e.offset+232+r.getUint32(e.offset+184,!0)*92+t*48,o=i=>r.getFloat32(s+i,!0);return{position:[o(0),o(4),o(8)],range:o(12),direction:[o(16),o(20),o(24)],cone:o(28),color:r.getUint32(s+32,!0),intensity:o(36)}}function mo(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,z:0,width:1,height:1,rotation:0,tint:4294967295,flags:0}}function po(n,e,t,r){let s=n.view,o=e.offset,a=o+232+s.getUint32(o+184,!0)*92+s.getUint32(o+192,!0)*48+t*48;return r.atlasId=s.getUint32(a,!0),r.srcX=s.getUint16(a+4,!0),r.srcY=s.getUint16(a+6,!0),r.srcW=s.getUint16(a+8,!0),r.srcH=s.getUint16(a+10,!0),r.x=s.getFloat32(a+12,!0),r.y=s.getFloat32(a+16,!0),r.z=s.getFloat32(a+20,!0),r.width=s.getFloat32(a+24,!0),r.height=s.getFloat32(a+28,!0),r.rotation=s.getFloat32(a+32,!0),r.tint=s.getUint32(a+36,!0),r.flags=s.getUint32(a+40,!0),r}function go(n,e){let t=n.view.getUint32(e.offset+212,!0),r=n.view.getUint16(e.offset+210,!0)*40,s=e.offset+e.length-r-t*48;return new Float32Array(n.bytes.buffer,n.bytes.byteOffset+s,t*(48/4))}function bo(n,e,t){let r=n.view,s=e.offset+e.length-(r.getUint16(e.offset+210,!0)-t)*40,o=i=>r.getFloat32(s+i,!0);return{from:[o(0),o(4),o(8)],to:[o(12),o(16),o(20)],colorFrom:r.getUint32(s+24,!0),colorTo:r.getUint32(s+28,!0),flags:r.getUint32(s+32,!0)}}function wo(n,e){let t=n.view,r=t.getUint32(e.offset+4,!0),s=Array.from({length:r},(a,c)=>{let l=e.offset+16+c*16,u=t.getUint32(l+4,!0);return{atlasId:t.getUint32(l,!0),blend:u>>>ae.BlendShift,repeat:(u&to.Repeat)!==0,quads:t.getUint32(l+12,!0)}}),o=t.byteOffset+e.offset+16+r*16,i=t.getUint32(e.offset,!0)*4*24/4;return{draws:s,corners:new Float32Array(t.buffer,o,i),words:new Uint32Array(t.buffer,o,i)}}function yo(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),ambient:t.getUint32(r+24,!0),count:t.getUint32(r+28,!0)}}function vo(n,e,t){let r=n.view,s=e.offset+32+t*24;return{x:r.getFloat32(s,!0),y:r.getFloat32(s+4,!0),radius:r.getFloat32(s+8,!0),color:r.getUint32(s+12,!0),intensity:r.getFloat32(s+16,!0)}}function _t(n,e){let t=n.view,r=e.offset;return{glow:t.getFloat32(r,!0),glowThreshold:t.getFloat32(r+4,!0),glowSize:t.getFloat32(r+8,!0),grain:t.getFloat32(r+12,!0),vignette:t.getFloat32(r+16,!0),fade:t.getFloat32(r+20,!0),fadeColor:t.getUint32(r+24,!0),seed:t.getUint32(r+28,!0),paletteDither:t.getFloat32(r+32,!0),paletteMode:t.getUint8(r+36),bars:t.getFloat32(r+40,!0),palette:Array.from({length:t.getUint8(r+37)},(s,o)=>t.getUint32(r+48+o*4,!0))}}function ke(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}var Ue=20,qu=Ue/4,lt=8,wr=class{vertexBuf=new ArrayBuffer(0);vertices=new Float32Array(0);vertexWords=new Uint32Array(0);indices=new Uint32Array(0);keys=new Float64Array(0);orderIdx=new Uint32Array(0);sprite=io();batches=[];rects=new Uint16Array(0);ensure(e){if(this.orderIdx.length>=e)return;let t=Math.max(64,1<<Math.ceil(Math.log2(e)));this.vertexBuf=new ArrayBuffer(t*4*Ue),this.vertices=new Float32Array(this.vertexBuf),this.vertexWords=new Uint32Array(this.vertexBuf),this.indices=new Uint32Array(t*6),this.keys=new Float64Array(t),this.orderIdx=new Uint32Array(t)}build(e,t,r,s=!1){let o=oo(e,t),i=o.count;this.ensure(i),s&&this.rects.length<i*16&&(this.rects=new Uint16Array(Math.max(64,i)*16));let a=s?this.rects:void 0,c=this.keys,l=this.orderIdx,u=this.sprite,d=!0,h=0;for(let _=0;_<i;_++){let B=ao(e,t,_);B<h&&(d=!1),h=B,c[_]=B*4294967296+_,l[_]=_}d||l.subarray(0,i).sort((_,B)=>c[_]-c[B]);let m=o.virtualWidth,g=o.virtualHeight,f=Math.cos(-o.rotation),p=Math.sin(-o.rotation),b=o.zoom,y=(o.flags&eo.PixelSnap)!==0,w=this.vertices,v=this.vertexWords,S=this.indices,k=this.batches;k.length=0;let x=0,A=0,P=0,U;for(let _=0;_<i;_++){co(e,t,l[_],u);let B=r(u.atlasId);if(!B||u.srcW===0||u.srcH===0||u.scaleX===0||u.scaleY===0){P++;continue}let G=(u.x-o.cameraX)*b,ee=(u.y-o.cameraY)*b,z=G*f-ee*p+m/2,O=G*p+ee*f+g/2;y&&(z=Math.round(z),O=Math.round(O));let F=u.rotation-o.rotation,N=F===0?1:Math.cos(F),R=F===0?0:Math.sin(F),D=u.scaleX*b*(u.flags&ae.FlipX?-1:1),H=u.scaleY*b*(u.flags&ae.FlipY?-1:1),be=-u.pivotX,_e=-u.pivotY,Se=u.srcW-u.pivotX,Ie=u.srcH-u.pivotY,Pt=u.srcX/B.width,ur=(u.srcX+u.srcW)/B.width,Ke=u.srcY/B.height,Tt=(u.srcY+u.srcH)/B.height,Sn=Math.max(Math.abs(be),Math.abs(Se))*Math.abs(D),js=Math.max(Math.abs(_e),Math.abs(Ie))*Math.abs(H),lr=Math.sqrt(Sn*Sn+js*js);if(z+lr<0||O+lr<0||z-lr>m||O-lr>g){P++;continue}let ct=x,dr=be*D,hr=Se*D,fr=_e*H,mr=Ie*H,pr=u.tint>>>0,ne=x*qu;if(w[ne]=z+dr*N-fr*R,w[ne+1]=O+dr*R+fr*N,w[ne+2]=Pt,w[ne+3]=Ke,v[ne+4]=pr,w[ne+5]=z+hr*N-fr*R,w[ne+6]=O+hr*R+fr*N,w[ne+7]=ur,w[ne+8]=Ke,v[ne+9]=pr,w[ne+10]=z+hr*N-mr*R,w[ne+11]=O+hr*R+mr*N,w[ne+12]=ur,w[ne+13]=Tt,v[ne+14]=pr,w[ne+15]=z+dr*N-mr*R,w[ne+16]=O+dr*R+mr*N,w[ne+17]=Pt,w[ne+18]=Tt,v[ne+19]=pr,a)for(let ut=x*4;ut<(x+4)*4;ut+=4)a[ut]=u.srcX,a[ut+1]=u.srcY,a[ut+2]=u.srcX+u.srcW,a[ut+3]=u.srcY+u.srcH;x+=4,S[A++]=ct,S[A++]=ct+1,S[A++]=ct+2,S[A++]=ct,S[A++]=ct+2,S[A++]=ct+3;let Ks=(u.flags&ae.BlendMask)>>>ae.BlendShift;U&&U.atlasId===u.atlasId&&U.blend===Ks?U.indexCount+=6:(U={atlasId:u.atlasId,blend:Ks,firstIndex:A-6,indexCount:6},k.push(U))}return{header:o,vertices:w,vertexWords:v,vertexCount:x,indices:S,indexCount:A,batches:k,culled:P,rects:a}}};var Be=24,We=Be/4,xo=[0,1,2,0,2,3],ju=[0,1,2,3,2,1],yr=class{vertices=new Float32Array(0);words=new Uint32Array(0);one=mo();build(e,t,r,s,o,i){let a=r.billboardCount,c=a+r.trailCount+(i?i.corners.length/We/4:0);if(c===0)return;if(this.vertices.length<c*6*We){let k=new ArrayBuffer(Math.max(64,c)*6*Be);this.vertices=new Float32Array(k),this.words=new Uint32Array(k)}let l=this.vertices,u=r.view,d=u[0],h=u[4],m=u[8],g=u[1],f=u[5],p=u[9],b=[],y=0,w=(k,x)=>{let A=b.at(-1);A&&A.atlasId===k&&A.blend===x?A.indexCount+=6:b.push({atlasId:k,blend:x,firstIndex:y/We-6,indexCount:6})};for(let k=0;k<a;k++){let x=po(e,t,k,this.one),A=s(x.atlasId);if(!A||x.srcW===0||x.srcH===0||x.width===0||x.height===0)continue;let P=Math.cos(x.rotation),U=Math.sin(x.rotation),_=o?.5:0,B=(x.srcX+_)/A.width,G=(x.srcX+x.srcW-_)/A.width,ee=(x.srcY+_)/A.height,z=(x.srcY+x.srcH-_)/A.height;for(let O of xo){let F=O===1||O===2,N=O>=2,R=(F?.5:-.5)*x.width,D=(N?-.5:.5)*x.height,H=R*P-D*U,be=R*U+D*P;l[y]=x.x+d*H+g*be,l[y+1]=x.y+h*H+f*be,l[y+2]=x.z+m*H+p*be,l[y+3]=F?G:B,l[y+4]=N?z:ee,this.words[y+5]=x.tint>>>0,y+=We}w(x.atlasId,x.flags>>>ae.BlendShift)}let v;for(let k=0;k<r.trailCount;k++){let x=bo(e,t,k);if(v&&!(x.flags&br.Begins)){let A=[[v.from,v.colorFrom],[v.to,v.colorTo],[x.to,x.colorTo],[x.from,x.colorFrom]];for(let P of xo){let[U,_]=A[P];l.set(U,y),l[y+3]=.5,l[y+4]=.5,this.words[y+5]=_>>>0,y+=We}w(0,x.flags&br.Additive?ae.BlendAdditive:0)}v=x}let S=0;for(let{atlasId:k,blend:x,repeat:A,quads:P}of i?.draws??[]){let{corners:U,words:_}=i;b.push({atlasId:k,blend:x,firstIndex:y/We,indexCount:P*6,repeat:A});for(let B=0;B<P;B++,S+=4)for(let G of ju){let ee=(S+G)*We;for(let z=0;z<5;z++)l[y+z]=U[ee+z];this.words[y+5]=_[ee+5],y+=We}}return b.length>0?{vertices:l,vertexCount:y/We,batches:b}:void 0}};var[Mt,dt,rt]=[1,2,4],Rn=[Mt,Mt|dt,dt,dt|rt,Mt|dt|rt,Mt|rt,rt],Eo=new Int8Array(8).fill(-1);Rn.forEach((n,e)=>{Eo[n]=e});var So=(n,e)=>n.meshHandle===e.meshHandle&&n.textureHandle===e.textureHandle&&n.glowHandle===e.glowHandle&&n.detailHandle===e.detailHandle&&n.doubleSided===e.doubleSided&&n.bent===e.bent&&n.casts===e.casts&&n.clear===e.clear&&n.holes===e.holes&&n.beyond===e.beyond;function Ku(n,e,t,r,s){for(let o=0;o<r;o+=64)n.push({kind:e,at:t+o,count:Math.min(64,r-o),near:s})}var Tn=n=>n.sort((e,t)=>Number(e.kind.holes)-Number(t.kind.holes)||e.near-t.near||e.at-t.at);function ko(n,{mirrored:e,beyond:t}){let r={sun:[],first:[],here:[],mirror:[],beyond:[],through:{here:[],mirror:[],beyond:[]}},s=[],o=[],i=new Map,a=[],c=({seen:l,casts:u,beyond:d})=>d?t&&l.mirror?rt:0:(l.sun&&u?Mt:0)|(l.here?dt:0)|(e&&l.mirror?rt:0);n.forEach((l,u)=>{let d=Eo[c(l)];if(d<0)return;if(l.clear){a.push(u);return}let h=l.meshHandle*2097152+l.textureHandle,m=i.get(h);m||(m=[],i.set(h,m));let g=m.find(p=>So(o[p].kind,l));g===void 0&&(g=o.push({kind:l,members:Rn.map(()=>[]),near:Rn.map(()=>Number.POSITIVE_INFINITY)})-1,m.push(g));let f=o[g];f.members[d].push(u),l.near<f.near[d]&&(f.near[d]=l.near)});for(let{kind:l,members:u,near:d}of o){let h=s.length,m=u.map(f=>{for(let p of f)s.push(p);return s.length}),g=(f,p,b)=>{let y=p===0?h:m[p-1],w=Number.POSITIVE_INFINITY;for(let v=p;v<=b;v++)w=Math.min(w,d[v]);Ku(f,l,y,m[b]-y,w)};if(l.beyond){g(r.beyond,6,6);continue}g(r.here,1,4),g(r.mirror,3,6),m[3]===m[1]?g(r.sun,0,5):(g(r.sun,0,1),g(r.sun,4,5))}r.first=Tn(r.here.slice()),Tn(r.mirror),Tn(r.beyond),a.sort((l,u)=>n[u].far-n[l].far||l-u);for(let l of a){let u=n[l],d=c(u),h=s.push(l)-1;for(let[m,g]of[["here",!u.beyond&&(d&dt)!==0],["mirror",!u.beyond&&(d&rt)!==0],["beyond",u.beyond]]){if(!g)continue;let f=r.through[m].at(-1);f&&f.at+f.count===h&&f.count<64&&So(f.kind,u)?f.count++:r.through[m].push({kind:u,at:h,count:1,near:u.near})}}return{order:s,runs:r}}function Ao(n,e,t=0){let r=n[0],s=n[1],o=n[2],i=n[4],a=n[5],c=n[6],l=n[8],u=n[9],d=n[10],h=d*a-c*u,m=-d*i+c*l,g=u*i-a*l,f=r*h+s*m+o*g;f=f===0?0:1/f;let p=h*f,b=(-d*s+o*u)*f,y=(c*s-o*a)*f,w=m*f,v=(d*r-o*l)*f,S=(-c*r+o*i)*f,k=g*f,x=(-u*r+s*l)*f,A=(a*r-s*i)*f,P=t;e[P+0]=p,e[P+1]=w,e[P+2]=k,e[P+3]=0,e[P+4]=b,e[P+5]=v,e[P+6]=x,e[P+7]=0,e[P+8]=y,e[P+9]=S,e[P+10]=A,e[P+11]=0,e[P+12]=0,e[P+13]=0,e[P+14]=0,e[P+15]=1}var Ye=1168,Ce=256;function Po(n,e,t=n.internalWidth,r=n.internalHeight,s=[],o=16){e.fill(0),e.set(n.view,0),e.set(n.projection,16);let i=ke(n.fogColor);e.set([i[0],i[1],i[2],n.flags&Me.Fog?1:0],32),e.set([n.fogNear,Math.max(n.fogFar,n.fogNear+.001),n.shadowDistance,o>0&&n.haze>0?1:0],36);let a=ke(n.ambient);e.set([a[0],a[1],a[2],n.flags&Me.Lighting?1:0],40);let[c,l,u]=n.lightDir,d=Math.hypot(c,l,u)||1;e.set([-c/d,-l/d,-u/d,0],44);let h=ke(n.lightColor);if(e.set([h[0],h[1],h[2],Math.max(1,o)],48),e.set([n.snapPrecision*r/n.internalHeight,n.affine,n.colorBits,n.dither],52),e.set([n.ditherStrength,t,r,n.flags&Me.PixelLight?1:0],56),Fn(n)){let f=(n.flags&Me.SoftShadow)!==0,p=Yu(n,e,xr);e.set([1,n.shadowStrength,f?1:0,p*(f?3:1.5)],60),e.set([.02/(_n+2*Ro*n.shadowDistance),1/n.shadowSize],64)}s.slice(0,16).forEach((f,p)=>{let b=84+p*12,y=Math.hypot(...f.direction)||1,w=ke(f.color);e.set([...f.position,f.range,f.direction[0]/y,f.direction[1]/y,f.direction[2]/y,f.cone],b),e.set([w[0]*f.intensity,w[1]*f.intensity,w[2]*f.intensity,0],b+8)}),e[66]=Math.min(s.length,16),e[67]=n.haze;let{wet:m,view:g}=n;e.set([m.height,m.strength,m.puddles,m.streaks,m.ripples],ht),e.set([0,1,2].map(f=>-(g[f*4]*g[12]+g[f*4+1]*g[13]+g[f*4+2]*g[14])),ht+8),e.set(ke(n.ground).slice(0,3),ht+12)}var ht=276,xr=68;function To(n,e,t){n[ht+6]=e,n[ht+7]=t?1:0}function Mn(n,e,t,r,s){e.set(n),Un(n,t,e),e[52]=0,e[54]=0,e.set([r.width,r.height],57),s&&(e[60]=0),e[ht+5]=1}function Un(n,e,t=new Float32Array(16)){if(t!==n)for(let r=0;r<16;r++)t[r]=n[r];for(let r=0;r<4;r++){let s=n[4+r];t[12+r]=n[12+r]+2*e*s,t[4+r]=-s}return t}var Fn=n=>n.shadowSize>0&&n.shadowStrength>0&&(n.flags&Me.Lighting)!==0,Ro=.6,_n=100;function Yu(n,e,t){let r=n.view,s=Ro*n.shadowDistance,o=[0,1,2].map(U=>{let _=U*4;return-(r[_]*r[12]+r[_+1]*r[13]+r[_+2]*r[14])-r[_+2]*n.shadowDistance*.5}),i=Math.hypot(...n.lightDir)||1,[a,c,l]=n.lightDir.map(U=>U/i),[u,d,h]=Math.abs(c)>.9?[0,0,1]:[0,1,0],m=c*h-l*d,g=l*u-a*h,f=a*d-c*u,p=Math.hypot(m,g,f);m/=p,g/=p,f/=p;let b=g*l-f*c,y=f*a-m*l,w=m*c-g*a,v=2*s/n.shadowSize,S=U=>Math.round(U/v)*v,k=S(m*o[0]+g*o[1]+f*o[2]),x=S(b*o[0]+y*o[1]+w*o[2]),A=a*o[0]+c*o[1]+l*o[2],P=_n+2*s;return e.set([m/s,b/s,a/P,0,g/s,y/s,c/P,0,f/s,w/s,l/P,0,-k/s,-x/s,(_n+s-A)/P,1],t),v}function _o(n,e){let t=[0,0,0],r=Math.min(e.length,16);for(let s=0;s<r;s++){let{position:o,range:i}=e[s];if(n&&(o[0]-n[0])**2+(o[1]-n[1])**2+(o[2]-n[2])**2>=(i+n[3])**2)continue;let a=t[0]<8?1:2;t[a]=(t[a]|s<<t[0]%8*4)>>>0,t[0]++}return t}function Mo(n,e,t=0,r=0,s=[0,0,0],o){e.set(n.model,t),Ao(n.model,e,t+16);let i=ke(n.tint);e.set(i,t+32);let a=Rt(n.flags),c=(n.flags&ue.Unlit?1:0)+(n.flags&ue.Window?2:0)+(n.flags&ue.Clear?4:0)+(a==="solid"?0:8)+(a==="light"?16:0);e.set([c,ro(n.flags),r,n.glowId?n.glow:0],t+36),e.set(ke(n.skin),t+40);let l=new Uint32Array(e.buffer,e.byteOffset+(t+44)*4,4);l.set(s),l[3]=Zu(o)}function Zu(n){return n?Math.min(16777215,Math.max(1,Math.round(4096/n.size)))*256+Math.round(Math.min(1,Math.max(0,n.strength))*255):0}var Oe=12;function Uo(n,e,t,r,s){for(let o=0;o<t.length/16;o++)for(let i=0;i<3;i++){let a=(e+o)*Oe+i*4,[c,l,u,d]=[n[a],n[a+1],n[a+2],n[a+3]];for(let h=0;h<4;h++){let m=o*16+h*4;r[s+o*Oe+i*4+h]=c*t[m]+l*t[m+1]+u*t[m+2]+(h===3?d:0)}}}var Fo=`uniform sampler2D uTex;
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
`;var Do=`// Pictures in a 3D scene that look at the camera: their corners are worked out beforehand, in the world.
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
`;var Dn=`#version 300 es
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
`;var Lo=`#version 300 es
precision highp float;
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = texture(uSrc, vUv);
}
`;var Io=`#version 300 es
// Upscales a low-resolution pass target onto the output with nearest sampling.
uniform vec4 uRect; // x0, y0, x1, y1 in NDC
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(mix(uRect.xy, uRect.zw, corner), 0.0, 1.0);
  // GL render targets store the top of the image at v = 1.
  vUv = corner;
}
`;var Bo=`#version 300 es
// A picture is shown larger along its edges and not across them: the same as \`enlarged\` in composite.wgsl, where it is explained.
precision highp float;
uniform highp sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
ivec2 size;
ivec2 first;
// Counted from the top left, as WebGPU does.
float green(int x, int y) {
  ivec2 at = clamp(first + ivec2(x, y), ivec2(0), size - 1);
  return texelFetch(uSrc, ivec2(at.x, size.y - 1 - at.y), 0).g;
}
vec4 counted(vec4 far, float lobe) {
  vec4 d = min(far, vec4(1.0 / lobe));
  vec4 wave = 0.4 * d - 1.0;
  vec4 window = lobe * d - 1.0;
  return (1.5625 * wave * wave - 0.5625) * window * window;
}
void main() {
  vec4 own = textureLod(uSrc, vUv, 0.0);
  size = textureSize(uSrc, 0);
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * vec2(size) - 0.5;
  first = ivec2(floor(p));
  vec2 f = p - floor(p);
  vec4 middle = vec4(green(0, 0), green(1, 0), green(0, 1), green(1, 1));
  float low = min(min(middle.x, middle.y), min(middle.z, middle.w));
  float high = max(max(middle.x, middle.y), max(middle.z, middle.w));
  if (high - low < 0.025) {
    outColor = own;
    return;
  }
  // Those of the first row, of the one that is above it, and so on: a, b, c, d.
  vec2 a = vec2(green(0, -1), green(1, -1));
  vec4 b = vec4(green(-1, 0), middle.xy, green(2, 0));
  vec4 c = vec4(green(-1, 1), middle.zw, green(2, 1));
  vec2 d = vec2(green(0, 2), green(1, 2));
  vec4 much = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
  vec2 slope = vec2(dot(vec4(b.zw, c.zw) - vec4(b.xy, c.xy), much), dot(vec4(c.yz, d) - vec4(a, b.yz), much));
  float steep = dot(slope, slope);
  vec2 way = steep < 1e-5 ? vec2(1.0, 0.0) : slope * inversesqrt(steep);
  float edge = 0.5 * min(steep / ((high - low) * (high - low)), 2.0);
  float sure = edge * edge;
  vec2 reach = vec2(1.0 + (1.0 / max(abs(way.x), abs(way.y)) - 1.0) * sure, 1.0 - 0.5 * sure);
  float lobe = 0.5 - 0.29 * sure;
  vec2 ww = way * way;
  vec2 rr = reach * reach;
  vec4 x = vec4(-1.0, 0.0, 1.0, 2.0) - f.x;
  vec4 y = vec4(-1.0, 0.0, 1.0, 2.0) - f.y;
  vec4 column = x * x * dot(ww, rr);
  vec4 row = y * y * dot(ww.yx, rr);
  vec4 both = y * (2.0 * way.x * way.y * (rr.x - rr.y));
  vec4 outer = counted(vec4(column.yz + row.x + x.yz * both.x, column.yz + row.w + x.yz * both.w), lobe);
  vec4 upper = counted(column + row.y + x * both.y, lobe);
  vec4 lower = counted(column + row.z + x * both.z, lobe);
  float sum = dot(outer, vec4(a, d)) + dot(upper, b) + dot(lower, c);
  outColor = vec4(own.rgb + (clamp(sum / dot(outer + upper + lower, vec4(1.0)), low, high) - own.g), 1.0);
}
`;var Oo=`#version 300 es
// Edges are smoothed in what is drawn already: the same as \`evened\` in composite.wgsl, where it is explained.
precision highp float;
uniform highp sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
float light(vec3 c) {
  return c.g + 0.5 * (c.r + c.b);
}
float lightAt(vec2 uv) {
  return light(textureLod(uSrc, uv, 0.0).rgb);
}
void main() {
  vec2 px = 1.0 / vec2(textureSize(uSrc, 0));
  vec4 own = textureLod(uSrc, vUv, 0.0);
  float here = light(own.rgb);
  // The first line of a picture is the lowest one here: up is where the place grows.
  float n = lightAt(vUv + vec2(0.0, px.y));
  float s = lightAt(vUv - vec2(0.0, px.y));
  float w = lightAt(vUv - vec2(px.x, 0.0));
  float e = lightAt(vUv + vec2(px.x, 0.0));
  float high = max(here, max(max(n, s), max(w, e)));
  float range = high - min(here, min(min(n, s), min(w, e)));
  if (range < max(0.06, high * 0.125)) {
    outColor = own;
    return;
  }
  float nw = lightAt(vUv + vec2(-px.x, px.y));
  float ne = lightAt(vUv + vec2(px.x, px.y));
  float sw = lightAt(vUv + vec2(-px.x, -px.y));
  float se = lightAt(vUv + vec2(px.x, -px.y));
  float alone = smoothstep(0.0, 1.0, abs((2.0 * (n + s + w + e) + nw + ne + sw + se) / 12.0 - here) / range);
  float lying = abs(nw + sw - 2.0 * w) + 2.0 * abs(n + s - 2.0 * here) + abs(ne + se - 2.0 * e);
  float standing = abs(nw + ne - 2.0 * n) + 2.0 * abs(w + e - 2.0 * here) + abs(sw + se - 2.0 * s);
  bool lies = lying >= standing;
  float before = lies ? n : w;
  float behind = lies ? s : e;
  bool first = abs(before - here) >= abs(behind - here);
  float other = first ? before : behind;
  vec2 across = lies ? vec2(0.0, first ? px.y : -px.y) : vec2(first ? -px.x : px.x, 0.0);
  vec2 along = lies ? vec2(px.x, 0.0) : vec2(0.0, -px.y);
  float middle = 0.5 * (here + other);
  float much = 0.25 * abs(other - here);
  vec2 from = vUv + 0.5 * across;
  float far = 1.0;
  float a = 0.0, b = 0.0, atA = 0.0, atB = 0.0;
  for (int k = 0; k < 6; k++) {
    bool goA = abs(atA) < much, goB = abs(atB) < much;
    if (!goA && !goB) break;
    if (goA) {
      a += far;
      atA = lightAt(from - along * a) - middle;
    }
    if (goB) {
      b += far;
      atB = lightAt(from + along * b) - middle;
    }
    far *= 1.5;
  }
  bool gives = (here < middle) != ((a < b ? atA : atB) < 0.0);
  float by = max(gives ? 0.5 - min(a, b) / max(a + b, 1.0) : 0.0, alone * alone * 0.75);
  outColor = textureLod(uSrc, vUv + across * by, 0.0);
}
`;var Co=`#version 300 es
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
`;var Sr=`#version 300 es
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
  vUv = corner;
}
`;var Go=`// The numbers of a 3D pass and of one draw (\`renderer-3d/uniforms.ts\`), and how a texture in true size is laid on. Put in front of the 3D shaders.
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
  float edge = 1.0 - max(dot(v, h), 0.0);
  vec3 f = own + (1.0 - own) * (edge * edge * edge * edge * edge);
  return f * min(a * a / (d * d) * nl / (4.0 * mix(max(dot(n, v), 0.0), 1.0, k) * mix(nl, 1.0, k)), 4.0);
}

// Whether a lamp is seen from a place: 1 it is. Only the shader of the colours looks.
#ifdef LAMP_RAYS
float lampFree(vec3 at, vec3 lamp, float much);
#else
float lampFree(vec3 at, vec3 lamp, float much) {
  return 1.0;
}
#endif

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
    vec3 thrown = smooth_ && much > 0.0 ? light * spark(n, v, l, dull, back) : vec3(0.0);
    vec3 both = light * turned + thrown;
    float open = lampFree(at, place.xyz, max(both.r, max(both.g, both.b)));
    soft += light * turned * open;
    shiny += thrown * open;
  }
  return soft;
}
`;var No=`#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vColor;
out vec4 outColor;
void main() {
  float near = clamp(1.0 - dot(vAt, vAt), 0.0, 1.0);
  outColor = vec4(vColor * near * near, 0.0);
}
`;var $o=`#version 300 es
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
`;var zo=`// NOTHING: only how far away it is. SHADOW and FIRST: the same for what has parts cut out. CUT, MIRRORED and THROUGH: the colours of what has such parts,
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
uniform sampler2D uDetail;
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
// The lamps that reach it, and the fine picture laid over its texture: 256 x (how often in 4096 metres) + how much of it.
flat in uvec4 vLamps;
// Where it is on the thing itself, in metres: a fine picture stays where it is when the thing moves.
in vec3 vPlace;
out vec4 outColor;

// Where a picture is on a surface, and how that changes to the right and down.
struct Laid {
  vec2 uv;
  vec2 ux;
  vec2 uy;
};

struct Texel {
  Laid at;
  vec4 colour;
  float height; // how bright the texture is there, before anything is laid over it
  vec3 px;
  vec3 py;
  Laid fine;
  float much;   // how much is seen of the fine picture that is laid over the texture
  float ridge;  // how bright that one is there
};

// How bright a colour is.
float brightness(vec3 c) {
  return dot(c, vec3(0.3, 0.59, 0.11));
}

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

// The slope of a surface whose picture has dark parts that lie lower. The last ones are how things change to the right and down, and how deep it is.
vec3 rough(sampler2D map, vec3 n, Laid at, float height, vec3 px, vec3 py, float deep) {
  vec2 size = vec2(textureSize(map, 0));
  vec2 ux = at.ux, uy = at.uy;
  vec3 a = cross(py, n);
  vec3 b = cross(n, px);
  float side = dot(px, a) < 0.0 ? -1.0 : 1.0;
  vec3 along = (a * ux.x + b * uy.x) * side;
  vec3 across = (a * ux.y + b * uy.y) * side;
  float longest = max(dot(along, along), dot(across, across));
  if (longest < 1e-20) return n;
  vec2 far = max(vec2(1.0), max(abs(ux), abs(uy)) * size) / size;
  float right = brightness(textureGrad(map, at.uv + vec2(far.x, 0.0), ux, uy).rgb) - height;
  float down = brightness(textureGrad(map, at.uv + vec2(0.0, far.y), ux, uy).rgb) - height;
  return normalize(n - (along * right + across * down) * (deep * 7.0 / sqrt(longest)));
}

// A place on a thing as its side sees it that looks there most. What lies exactly between two sides, as many walls and roofs do, goes to the same one
// at every pixel: \`way\` is never quite exact.
vec2 sideOf(vec3 p, vec3 way) {
  if (way.y > max(way.x, way.z) * 1.07) return p.xz;
  return way.x > way.z * 1.07 ? vec2(p.z, -p.y) : vec2(p.x, -p.y);
}

// The texture of a surface and the fine picture that is laid over it. That makes the texture brighter and darker by as much as it is brighter and
// darker than its own middle; from far away that is nothing.
Texel texel(vec2 uv, vec4 t) {
  vec3 ox = dFdx(vPlace), oy = dFdy(vPlace);
  Texel o;
  o.at = Laid(uv, dFdx(uv), dFdy(uv));
  o.colour = t;
  o.height = brightness(t.rgb);
  o.px = dFdx(vWorld);
  o.py = dFdy(vWorld);
  o.much = wet2.y > 0.5 ? 0.0 : float(vLamps.w & 255u) / 255.0;
  o.fine = o.at;
  o.ridge = 0.0;
  if (o.much > 0.0) {
    float often = float(vLamps.w >> 8) / 4096.0;
    vec3 way = abs(cross(ox, oy));
    o.fine = Laid(sideOf(vPlace, way) * often, sideOf(ox, way) * often, sideOf(oy, way) * often);
    vec3 fine = textureGrad(uDetail, o.fine.uv, o.fine.ux, o.fine.uy).rgb;
    vec3 middle = textureLod(uDetail, o.fine.uv, 16.0).rgb;
    o.ridge = brightness(fine);
    o.colour.rgb *= mix(vec3(1.0), min(fine / max(middle, vec3(0.04)), vec3(2.0)), o.much);
  }
  return o;
}

// How a surface with depth is turned. A texture that is seen larger than it is made has no depth to tell of, only soft humps; a fine one over it has.
vec3 turnedAs(Texel t, vec3 n) {
  if (t.much <= 0.0) return rough(uTex, n, t.at, t.height, t.px, t.py, vSkin.x);
  vec2 texels = max(abs(t.at.ux), abs(t.at.uy)) * vec2(textureSize(uTex, 0));
  float blurred = clamp(1.0 - 2.0 * max(texels.x, texels.y), 0.0, 1.0);
  vec3 coarse = rough(uTex, n, t.at, t.height, t.px, t.py, vSkin.x * (1.0 - 0.75 * blurred * t.much));
  return rough(uDetail, coarse, t.fine, t.ridge, t.px, t.py, vSkin.x * t.much);
}

// Whether a lamp is seen from a place: a ray goes there step by step through the picture of how far away everything is. What is not in the picture stops nothing.
float lampFree(vec3 at, vec3 lamp, float much) {
  float steps = lightDir.w - 1.0;
  if (steps < 1.0 || much <= 0.03 || wet2.y > 0.5) return 1.0;
  vec3 n = normalize(vNormal);
  vec3 start = at + (dot(n, eye.xyz - at) < 0.0 ? -n : n) * (0.03 + length(eye.xyz - at) * 0.006);
  vec3 to = lamp - start;
  float far = length(to);
  // What holds the lamp does not stand in its light.
  float reach = min(far - 0.6, 9.0);
  if (reach <= 0.1) return 1.0;
  vec4 first = proj * (view * vec4(start, 1.0));
  vec4 along = proj * (view * vec4(to / far, 0.0));
  // Along a wall that is seen from the side, one point of the picture is many centimetres deep.
  float turned = abs(dot(n, normalize(eye.xyz - at)));
  float least = (0.02 + first.w * 0.004) / clamp(turned * 2.0, 0.2, 1.0);
  float begin = grain();
  for (float i = 0.0; i < steps; i += 1.0) {
    float k = (i + begin) / steps;
    vec4 on = first + along * (reach * k * (0.35 + 0.65 * k));
    vec2 uv = on.xy / on.w * 0.5 + 0.5;
    if (on.w <= 0.05 || min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) >= 1.0) return 1.0;
    float gap = on.w - proj[3].z / (texelFetch(uFar, ivec2(uv * style2.yz), 0).r + proj[2].z);
    // Nobody knows how thick a thing is; about as thick as somebody who stands there.
    if (gap > least && gap < 0.7) return smoothstep(0.75, 1.0, k);
  }
  return 1.0;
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
  vec3 scattered = lampsOn(vWorld, n, v, dull, back, gloss > 0.0, vLamps.xyz, shiny);
  vec3 sum = soft * (shade(n) * open + scattered * (0.4 + 0.6 * open)) + shiny;
  if (sunny > 0.0) sum += lightColor.rgb * sunny * (soft * max(dot(n, lightDir.xyz), 0.0) + (gloss > 0.0 ? spark(n, v, lightDir.xyz, dull, back) : vec3(0.0)));
  if (gloss <= 0.0) return sum;
  // The sky and the ground in it, more of them where it is seen aslant.
  float edge = 1.0 - max(dot(n, v), 0.0);
  return sum + shade(reflect(-v, n)) * (back + (max(vec3(gloss), back) - back) * (edge * edge * edge * edge * edge)) * gloss * bright * 1.6 * open;
}

// A thin light along the edge of a figure, as if something shone behind it: more of it where it looks up.
vec3 rim(vec3 n, vec3 v) {
  float aslant = 1.0 - max(dot(n, v), 0.0);
  return (ambient.rgb * 2.0 + 0.12) * (aslant * aslant * aslant * vSkin.w * (0.45 + 0.55 * clamp(n.y + 0.5, 0.0, 1.0)));
}

// How wide the angle is that has the cosine \`c\`, to within a ten-thousandth.
float angle(float c) {
  float x = min(abs(c), 1.0);
  float a = sqrt(1.0 - x) * (1.5707288 + x * (-0.2121144 + x * (0.074261 - x * 0.0187293)));
  return c >= 0.0 ? a : 3.1415927 - a;
}

// What the air shows of the light between the eye and here: lamps with a glow around them, and a brighter side towards the sun.
vec3 air() {
  vec3 to = vWorld - eye.xyz;
  float far = length(to);
  vec3 way = to / max(far, 1e-4);
  float sunny = max(dot(way, lightDir.xyz), 0.0);
  float more = sunny * sunny * sunny;
  vec3 sum = lightColor.rgb * (more * more * (1.0 - exp(-far * 0.008)) * 0.6);
  if (fogParams.w > 0.5 && shadow.x > 0.5) {
    float open = sunBetween(way, far);
    float side = 0.12 + 0.88 * more;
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
    // The light that is scattered on the way is as much as the angle under which the lamp sees that way.
    float beyond = far - along;
    float wide = angle((aside - along * beyond) * inversesqrt((along * along + aside) * (beyond * beyond + aside)));
    sum += lamps[i * 3 + 2].rgb * (near * near * near * wide / (sqrt(aside) + 0.5) * 0.13);
  }
  return sum * shadow2.w;
}

// The colour of a surface with all the light that is on it, before the ground is wet and the air is between.
vec3 litAs(Texel it) {
  vec4 t = it.colour;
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
    vec3 light = shade(n) + lampsOn(vWorld, n, n, 1.0, n, false, vLamps.xyz, none) + lightColor.rgb * max(dot(n, lightDir.xyz), 0.0) * sun;
    if (vSkin.w <= 0.0 || wet2.y > 0.5) return own * light;
    return own * light + rim(n, normalize(eye.xyz - vWorld));
  }
  vec3 v = normalize(eye.xyz - vWorld);
  if (dot(n, v) < 0.0) n = -n;
  float bright = brightness(t.rgb);
  vec3 plain = n;
  if (vSkin.x > 0.0) n = turnedAs(it, n);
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
  vec3 glow = texture(uGlow, uv).rgb * vLook.y;
  Texel t = texel(uv, texture(uTex, uv));
  float a = t.colour.a * vColor.a;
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
  if (vLook.x > 3.5) outColor = vec4(t.colour.rgb * vColor.rgb + glow, a * (vSkin.w > 0.0 ? mix(1.0, edge, vSkin.w) : 1.0) * (1.0 - fog));
  else outColor = vec4(few(mix(litAs(t) + glow, fogColor.rgb, fog)), a + (1.0 - a) * edge * vSkin.w * t.colour.a);
#else
  vec3 c = wetted(litAs(t), t.colour.rgb, a) + glow;
  c = mix(c, fogColor.rgb, fog);
  if (shadow2.w > 0.0 && wet2.y < 0.5) c += air();
  outColor = vec4(few(c), 1.0);
#endif
}
#endif
#endif
#endif
`;var Wo=`// Retro 3D scene pass (GLSL ES 3.00 port of scene3d.wgsl). GLSL ES has no
// noperspective qualifier, so affine UVs are reconstructed from uv*w and w.
// SHADOW: the picture that the sun takes. FIRST: what is nearest in each pixel, before anything is coloured; a corner has to land where it lands later.
invariant gl_Position;
// Things that are alike are drawn with one order, so many at most (\`MOST_IN_RUN\`), and each takes 256 bytes.
struct Draw {
  mat4 model;
  mat4 normalMat;
  vec4 tint;
  vec4 flags;
  vec4 skin;
  uvec4 lamps;
  vec4 unused[4];
};
layout(std140) uniform Draws {
  Draw draws[64];
};
#define draw draws[gl_InstanceID]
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
  int at = int(draw.flags.z) + int(bone);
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
flat out uvec4 vLamps;
out vec3 vPlace;
// The place on a side of a thing in metres, seen from where the side looks. A block, which reaches from -0.5 to 0.5, begins with a whole picture at a corner.
vec2 metres() {
  vec3 p = (aPos + 0.5) * vec3(length(draw.model[0].xyz), length(draw.model[1].xyz), length(draw.model[2].xyz));
  vec3 n = abs(aNormal);
  if (n.y >= n.x && n.y >= n.z) return vec2(p.x, aNormal.y < 0.0 ? -p.z : p.z);
  if (n.x > n.z) return vec2(aNormal.x < 0.0 ? p.z : -p.z, -p.y);
  return vec2(aNormal.z < 0.0 ? -p.x : p.x, -p.y);
}
// The wind: the foot of a thing stands still, and the higher a part is, the more it moves. Leaves tremble a little on their own.
vec3 blown(vec3 at, float high) {
  float much = draw.skin.w * clamp(high, 0.0, 12.0) * 0.02;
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
  vec4 world = draw.model * vec4(aPos, 1.0);
  if (draw.skin.w > 0.0 && (int(draw.flags.x) & 8) == 0) world.xyz = blown(world.xyz, aPos.y * length(draw.model[1].xyz));
#endif
  vec2 uv = draw.flags.y > 0.0 ? metres() * draw.flags.y : aUv;
  vUvp = uv;
  vColor = vec4(aColor.rgb * draw.tint.rgb, aColor.a * draw.tint.a);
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
  vec3 n = normalize((draw.normalMat * vec4(aNormal, 0.0)).xyz);
#endif
  vNormal = n;
  int kind = int(draw.flags.x);
  vSkin = vec4(draw.skin.xyz, (kind & 8) != 0 ? draw.skin.w : 0.0);
  vLamps = draw.lamps;
  vPlace = aPos * vec3(length(draw.model[0].xyz), length(draw.model[1].xyz), length(draw.model[2].xyz));
  bool window = (kind & 2) != 0;
  bool lit = ambient.w > 0.5 && (kind & 1) == 0;
  vLook = vec2((lit ? 1.0 : 0.0) + (window ? 2.0 : 0.0) + ((kind & 16) != 0 ? 4.0 : 0.0), draw.flags.w);
  if (lit) {
    if (style2.w < 0.5) {
      vec3 none;
      vLit = vColor.rgb * (shade(n) + lampsOn(world.xyz, n, n, 1.0, n, false, draw.lamps.xyz, none));
      vSun = vColor.rgb * lightColor.rgb * max(dot(n, lightDir.xyz), 0.0);
    }
    if (shadow.x > 0.0) vShadow = (shadowMat * vec4(world.xyz + n * shadow.w, 1.0)).xyz;
  }
  vFog = fogColor.w > 0.5 && (kind & 4) == 0 ? (-viewPos.z - fogParams.x) / (fogParams.y - fogParams.x) : 0.0;
#endif
#endif
}
`;var Vo=`#version 300 es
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
`;var Ho=`#version 300 es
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
`;var Xo=`#version 300 es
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
`;var qo=`#version 300 es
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
`;function Er(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}function kr(n){let e=[],t=n;for(;t.width>1||t.height>1;){let r=Math.max(1,t.width>>1),s=Math.max(1,t.height>>1),o=new Uint8Array(r*s*4),i=t.data;for(let a=0;a<s;a++){let c=a*2*t.width,l=Math.min(a*2+1,t.height-1)*t.width;for(let u=0;u<r;u++){let d=u*2,h=Math.min(d+1,t.width-1),m=[(c+d)*4,(c+h)*4,(l+d)*4,(l+h)*4],g=0,f=0,p=0,b=0;for(let w of m){let v=i[w+3];g+=i[w]*v,f+=i[w+1]*v,p+=i[w+2]*v,b+=v}let y=(a*r+u)*4;o[y]=b?Math.round(g/b):0,o[y+1]=b?Math.round(f/b):0,o[y+2]=b?Math.round(p/b):0,o[y+3]=Math.round(b/4)}}t={width:r,height:s,data:o},e.push(t)}return e}var Z=class extends Error{},jo=4096;function Ln(n){let{width:e,height:t,data:r}=n;if(!Number.isInteger(e)||!Number.isInteger(t)||e<1||t<1||e>jo||t>jo)throw new Z(`image size ${e}x${t} out of range`);if(r.byteLength!==e*t*4)throw new Z("image data length does not match its size")}function Ko(n){if(n.vertices.length===0||n.vertices.length%9!==0)throw new Z("mesh vertex data has a bad length");if(n.indices.length===0||n.indices.length%3!==0)throw new Z("mesh index count must be a positive multiple of 3");let t=n.vertices.length/9;for(let r of n.indices)if(r>=t)throw new Z(`mesh index ${r} out of range (${t} vertices)`);n.skin&&gl(n.skin,t)}function gl({bends:n,rest:e},t){let r=e.length/16;if(!Number.isInteger(r)||r<1||r>128)throw new Z("a mesh bends with 1 to 128 bones");if(!e.every(Number.isFinite))throw new Z("the rest of a bone has a number that is none");if(n.length!==t*8)throw new Z("mesh skin data has a bad length");for(let s=0;s<n.length;s+=8)for(let o=0;o<4;o++)if(n[s+o]>=r)throw new Z(`mesh bone ${n[s+o]} out of range (${r} bones)`)}function Yo(n,e){let{originX:t,originY:r,cellWidth:s,cellHeight:o,columns:i,frames:a}=n;if([t,r,s,o,i,a].some(l=>!Number.isInteger(l)||l<0))throw new Z("atlas grid values must be integers >= 0");if(s===0||o===0||i===0||a===0)throw new Z("atlas grid must have non-zero cells, columns and frames");let c=Math.ceil(a/i);if(t+Math.min(i,a)*s>e.width||r+c*o>e.height)throw new Z("atlas grid exceeds the image")}function Zo(n,e){if(!(!Number.isInteger(e)||e<0||e>=n.frames))return[n.originX+e%n.columns*n.cellWidth,n.originY+Math.floor(e/n.columns)*n.cellHeight,n.cellWidth,n.cellHeight]}var Ar=class n{live=new Map;retired=new Set;nextHandle=1;generation=0;static key(e,t){return`${e}:${t}`}prepare(e,t,r,s){if(!Number.isInteger(t)||t<1||t>4294967295)throw new Z(`${e} id ${t} must be an integer in 1..2^32-1`);let o=n.key(e,t);if(this.live.has(o))throw new Z(`${e} ${t} already exists`);if(this.retired.has(o))throw new Z(`${e} ${t} was destroyed and may not be reused this session`);return{kind:e,id:t,handle:this.nextHandle++,width:r,height:s,used:performance.now()}}commit(e){let t=n.key(e.kind,e.id);if(this.live.has(t)||this.retired.has(t))throw new Z(`${e.kind} ${e.id} cannot be committed twice`);return this.live.set(t,e),this.generation++,e}create(e,t,r,s){return this.commit(this.prepare(e,t,r,s))}destroy(e,t){let r=n.key(e,t),s=this.live.get(r);if(!s)throw new Z(`${e} ${t} does not exist`);return this.live.delete(r),this.retired.add(r),this.generation++,s}letGo(e,t){let r=this.destroy(e,t);return this.retired.delete(n.key(e,t)),r}get(e,t){return this.live.get(n.key(e,t))}has(e,t){return this.live.has(n.key(e,t))}get size(){return this.live.size}entries(){return[...this.live.values()]}resetSession(){this.live.clear(),this.retired.clear(),this.generation++}};var wl=4,In=256;function Jo(n,e,t,r){let s=n.createShader(e);if(!s)throw new Error(`createShader failed for ${r}`);if(n.shaderSource(s,t),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS))throw new Error(`${r}: ${n.getShaderInfoLog(s)}`);return s}function Ze(n,e,t,r){let s=n.createProgram();if(!s)throw new Error(`createProgram failed for ${r}`);if(n.attachShader(s,Jo(n,n.VERTEX_SHADER,e,`${r}.vert`)),n.attachShader(s,Jo(n,n.FRAGMENT_SHADER,t,`${r}.frag`)),n.linkProgram(s),!n.getProgramParameter(s,n.LINK_STATUS))throw new Error(`${r}: ${n.getProgramInfoLog(s)}`);return s}function yl(n,e,t){let r={sun:"SHADOW",first:"FIRST",colour:"",mirrored:"MIRRORED",through:"THROUGH"}[n],s=n==="sun"||n==="first",o=(...i)=>i.filter(a=>a!=="").map(a=>`#define ${a}
`).join("");return{vert:o(e?"BENT":"",s?r:""),frag:o(s&&!t?"NOTHING":n==="colour"&&t?"CUT":r,s?"":"LAMP_RAYS")}}var vl={uTex:0,uShadow:1,uBones:2,uMirror:3,uBeyond:4,uGlow:5,uFar:6,uDetail:7},xl=`#version 300 es
precision highp float;
precision highp int;
`,Pr=(n,e="")=>`${xl}${e}${Go}${n}`;function X(n,e){if(n===null)throw new Error(`WebGL2: failed to create ${e}`);return n}var Tr=class n{name="webgl2";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;spriteProg;smoothProg;meshPrograms=new Map;bones;boardProg;lightsProg;lightsSizeLoc;brightProg;blurProg;finishProg;layPrograms=new Map;finishUbo;rectVbo;rectSize=0;boardVao;lightVao;looseVbo;samplers;linear;linearRepeat;shadowMap;farMap;noShadow;picture;side="picture";frame=0;spriteUbo;frameUbo;drawUbo;drawSize=0;spriteVao;spriteVbo;spriteIbo;emptyVao;spriteVboSize=0;spriteIboSize=0;outputCleared=!1;outW=0;outH=0;static create(e,t,r){let s=e.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,...r&&{powerPreference:r}});if(!s)throw new Error("WebGL2 is not available in this browser");let o=new n(s);return e.addEventListener("webglcontextlost",()=>{o.lostReason||o.destroyed||(o.lostReason="WebGL2 context lost",t.onLost(o.lostReason))}),o}lostReason;destroyed=!1;gl;constructor(e){this.gl=e;let t=e.getExtension("WEBGL_debug_renderer_info");this.notes.push(`renderer: ${t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER)}`),this.spriteProg=Ze(e,Ho,Vo,"sprite"),this.smoothProg=Ze(e,qo,Xo,"sprite-smooth"),this.meshProgram("colour",!1,!1),this.boardProg=Ze(e,Pr(Do),Pr(Fo),"billboard"),this.lightsProg=Ze(e,$o,No,"lights2d"),this.lightsSizeLoc=e.getUniformLocation(this.lightsProg,"uSize"),this.brightProg=Ze(e,Sr,Dn.replace("precision",`#define BRIGHT
precision`),"bright"),this.blurProg=Ze(e,Sr,Dn,"blur"),this.finishProg=Ze(e,Sr,Co,"finish"),this.layProgram("over");let r=[[this.spriteProg,"SpriteUniforms",0],[this.smoothProg,"SpriteUniforms",0],[this.boardProg,"Frame",1],[this.finishProg,"Finish",3]];for(let[a,c,l]of r)e.uniformBlockBinding(a,e.getUniformBlockIndex(a,c),l);let s=[[this.spriteProg,"uAtlas",0],[this.smoothProg,"uAtlas",0],[this.boardProg,"uTex",0],[this.brightProg,"uSrc",0],[this.blurProg,"uSrc",0],[this.finishProg,"uSrc",0],[this.finishProg,"uGlow",1]];for(let[a,c,l]of s)e.useProgram(a),e.uniform1i(e.getUniformLocation(a,c),l);this.spriteUbo=X(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.spriteUbo),e.bufferData(e.UNIFORM_BUFFER,16,e.DYNAMIC_DRAW),this.frameUbo=X(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.frameUbo),e.bufferData(e.UNIFORM_BUFFER,Ye,e.DYNAMIC_DRAW),this.drawUbo=X(e.createBuffer(),"buffer"),this.finishUbo=X(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.finishUbo),e.bufferData(e.UNIFORM_BUFFER,576,e.DYNAMIC_DRAW),this.spriteVao=X(e.createVertexArray(),"vao"),this.spriteVbo=X(e.createBuffer(),"buffer"),this.spriteIbo=X(e.createBuffer(),"buffer"),e.bindVertexArray(this.spriteVao),e.bindBuffer(e.ARRAY_BUFFER,this.spriteVbo),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,this.spriteIbo),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,Ue,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,Ue,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Ue,16),this.rectVbo=X(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.rectVbo),e.vertexAttribIPointer(3,4,e.UNSIGNED_SHORT,lt,0),e.bindVertexArray(null),this.emptyVao=X(e.createVertexArray(),"vao"),this.looseVbo=X(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.looseVbo),this.boardVao=X(e.createVertexArray(),"vao"),e.bindVertexArray(this.boardVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,3,e.FLOAT,!1,Be,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,Be,12),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Be,20),this.lightVao=X(e.createVertexArray(),"vao"),e.bindVertexArray(this.lightVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,2,e.FLOAT,!1,28,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,28,8),e.vertexAttribPointer(2,3,e.FLOAT,!1,28,16),e.bindVertexArray(null);let o=e.getExtension("EXT_texture_filter_anisotropic"),i=(a,c,l)=>{let u=X(e.createSampler(),"sampler");e.samplerParameteri(u,e.TEXTURE_MAG_FILTER,a?e.LINEAR:e.NEAREST),e.samplerParameteri(u,e.TEXTURE_MIN_FILTER,a?l?e.LINEAR_MIPMAP_LINEAR:e.LINEAR:e.NEAREST);let d=c?e.REPEAT:e.CLAMP_TO_EDGE;return e.samplerParameteri(u,e.TEXTURE_WRAP_S,d),e.samplerParameteri(u,e.TEXTURE_WRAP_T,d),l&&o&&e.samplerParameterf(u,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,e.getParameter(o.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),u};this.samplers=[i(!1,!1,!1),i(!1,!0,!1),i(!0,!1,!0),i(!0,!0,!0)],this.linear=i(!0,!1,!1),this.linearRepeat=i(!0,!0,!1),this.noShadow=this.depthTexture(1,1,!0),this.black=this.uploadTexture({width:1,height:1,data:new Uint8Array(4)},!1,!1),this.white={texture:this.uploadTexture({width:1,height:1,data:new Uint8Array([255,255,255,255])},!1,!1),repeat:!1}}startProgram(e,t,r){let s=this.gl,o=`${e}${t?"-bent":""}${r?"-holes":""}`,i=this.meshPrograms.get(o);if(!i){let{vert:a,frag:c}=yl(e,t,r),l=X(s.createProgram(),"program"),u=[[s.VERTEX_SHADER,Pr(Wo,a)],[s.FRAGMENT_SHADER,Pr(zo,c)]].map(([d,h])=>{let m=X(s.createShader(d),"shader");return s.shaderSource(m,h),s.compileShader(m),s.attachShader(l,m),m});s.linkProgram(l),i={program:l,shaders:u,ready:!1},this.meshPrograms.set(o,i)}return i}meshProgram(e,t,r){let s=this.gl,o=this.startProgram(e,t,r&&e!=="mirrored"&&e!=="through");if(o.ready)return o.program;if(!s.getProgramParameter(o.program,s.LINK_STATUS)){let i=o.shaders.map(a=>s.getShaderInfoLog(a)).find(a=>a)??s.getProgramInfoLog(o.program);throw new Error(`scene3d-${e}${t?"-bent":""}: ${i}`)}for(let i of o.shaders)s.deleteShader(i);for(let[i,a]of[["Frame",1],["Draws",2]]){let c=s.getUniformBlockIndex(o.program,i);c!==s.INVALID_INDEX&&s.uniformBlockBinding(o.program,c,a)}s.useProgram(o.program);for(let[i,a]of Object.entries(vl))s.uniform1i(s.getUniformLocation(o.program,i),a);return o.ready=!0,o.program}warm(e){for(let t of[!1,!0])for(let r of["sun","first","colour"])this.startProgram(r,e,t);this.startProgram("through",e,!1)}writeBones(e,t){let r=this.gl,s=Math.ceil(t/In),o=s*In*Oe,i=e;i.length<o&&(i=new Float32Array(o),i.set(e)),this.bones||(this.bones=X(r.createTexture(),"texture"),this.source(2,this.bones,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,0)),this.source(2,this.bones,null),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.texImage2D(r.TEXTURE_2D,0,r.RGBA32F,In*3,s,0,r.RGBA,r.FLOAT,i),r.activeTexture(r.TEXTURE0)}uploadTexture(e,t,r){let s=this.gl,o=X(s.createTexture(),"texture");s.bindTexture(s.TEXTURE_2D,o),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,e.width,e.height,0,s.RGBA,s.UNSIGNED_BYTE,e.data),r?kr(e).forEach((a,c)=>{s.texImage2D(s.TEXTURE_2D,c+1,s.RGBA8,a.width,a.height,0,s.RGBA,s.UNSIGNED_BYTE,a.data)}):s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAX_LEVEL,0),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.NEAREST);let i=t?s.REPEAT:s.CLAMP_TO_EDGE;return s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,i),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,i),o}depthTexture(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0);let o=X(s.createTexture(),"texture");return s.bindTexture(s.TEXTURE_2D,o),s.texStorage2D(s.TEXTURE_2D,1,s.DEPTH_COMPONENT24,e,t),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),r&&(s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_FUNC,s.LEQUAL)),o}createTexture(e,t,r,s){this.textures.set(e,{texture:this.uploadTexture(t,r,s),repeat:r})}destroyTexture(e){let t=this.textures.get(e);t&&this.gl.deleteTexture(t.texture),this.textures.delete(e)}createMesh(e,t){let r=this.gl,s=X(r.createVertexArray(),"vao"),o=X(r.createBuffer(),"buffer"),i=X(r.createBuffer(),"buffer");r.bindVertexArray(s),r.bindBuffer(r.ARRAY_BUFFER,o),r.bufferData(r.ARRAY_BUFFER,t.vertices,r.STATIC_DRAW),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,i),r.bufferData(r.ELEMENT_ARRAY_BUFFER,t.indices,r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,3,r.FLOAT,!1,36,0),r.enableVertexAttribArray(1),r.vertexAttribPointer(1,3,r.FLOAT,!1,36,12),r.enableVertexAttribArray(2),r.vertexAttribPointer(2,2,r.FLOAT,!1,36,24),r.enableVertexAttribArray(3),r.vertexAttribPointer(3,4,r.UNSIGNED_BYTE,!0,36,32);let a;this.warm(t.skin!==void 0),t.skin&&(a=X(r.createBuffer(),"buffer"),r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferData(r.ARRAY_BUFFER,t.skin.bends,r.STATIC_DRAW),r.enableVertexAttribArray(4),r.vertexAttribIPointer(4,4,r.UNSIGNED_BYTE,8,0),r.enableVertexAttribArray(5),r.vertexAttribPointer(5,4,r.UNSIGNED_BYTE,!0,8,4)),r.bindVertexArray(null);let c=t.indices instanceof Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT;this.meshes.set(e,{vao:s,vbo:o,ibo:i,skin:a,indexType:c,indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t&&(this.gl.deleteVertexArray(t.vao),this.gl.deleteBuffer(t.vbo),this.gl.deleteBuffer(t.ibo),t.skin&&this.gl.deleteBuffer(t.skin)),this.meshes.delete(e)}shadows(e){return this.shadowMap?.width!==e&&(this.shadowMap=this.depthPicture(this.shadowMap,e,e,!0)),this.shadowMap}depthPicture(e,t,r,s){let o=this.gl;e&&(o.deleteFramebuffer(e.fbo),o.deleteTexture(e.depth));let i=this.depthTexture(t,r,s),a=X(o.createFramebuffer(),"framebuffer");if(o.bindFramebuffer(o.FRAMEBUFFER,a),o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,i,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer for shadows");return{fbo:a,depth:i,width:t,height:r}}target(e,t,r){let s=`${e}${t}x${r}`,o=this.targets.get(s);if(o)return this.targets.delete(s),this.targets.set(s,o),o.used=this.frame,o;let i=this.gl;i.activeTexture(i.TEXTURE0);let a=e==="many"?Math.min(4,i.getParameter(i.MAX_SAMPLES)):0,c=X(i.createFramebuffer(),"framebuffer");i.bindFramebuffer(i.FRAMEBUFFER,c);let l=(h,m)=>{let g=X(i.createRenderbuffer(),"renderbuffer");return i.bindRenderbuffer(i.RENDERBUFFER,g),a?i.renderbufferStorageMultisample(i.RENDERBUFFER,a,h,t,r):i.renderbufferStorage(i.RENDERBUFFER,h,t,r),i.framebufferRenderbuffer(i.FRAMEBUFFER,m,i.RENDERBUFFER,g),g},u=[],d;if(a?u.push(l(i.RGBA8,i.COLOR_ATTACHMENT0)):(d=X(i.createTexture(),"texture"),i.bindTexture(i.TEXTURE_2D,d),i.texStorage2D(i.TEXTURE_2D,1,i.RGBA8,t,r),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,d,0)),(a||e==="scene"||e==="mirror"||e==="beyond")&&u.push(l(i.DEPTH_COMPONENT24,i.DEPTH_ATTACHMENT)),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer");i.bindFramebuffer(i.FRAMEBUFFER,null),o={fbo:c,color:d,buffers:u,width:t,height:r,used:this.frame},this.targets.set(s,o);for(let[h,m]of this.targets){if(this.targets.size<=wl)break;if(m.used!==this.frame){i.deleteFramebuffer(m.fbo),m.color&&i.deleteTexture(m.color);for(let g of m.buffers)i.deleteRenderbuffer(g);this.targets.delete(h)}}return o}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){this.outW=e,this.outH=t,this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++}bindTarget(e,t,r){let s=this.gl;s.bindFramebuffer(s.FRAMEBUFFER,e.fbo),s.viewport(0,0,e.width,e.height);let[o,i,a,c]=t===void 0?[0,0,0,0]:Er(t);s.clearColor(o*c,i*c,a*c,c),s.clearDepth(1),s.depthMask(!0),s.clear(s.COLOR_BUFFER_BIT|(r?s.DEPTH_BUFFER_BIT:0))}composite(e,t,r="over"){let s=this.gl,o=this.picture;if(o){let i=this.target(this.side,o.width,o.height);s.bindFramebuffer(s.FRAMEBUFFER,i.fbo),s.viewport(0,0,i.width,i.height),this.lay(e,[-1,-1,1,1],r,r==="evened"||o.smooth&&e.height!==i.height)}else s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,this.outW,this.outH),this.lay(e,t,r,r==="evened")}goOn(e){let{gl:t,picture:r,side:s,outputCleared:o}=this;if(this.picture=e,this.side="picture",this.outputCleared=!1,!r||!o)return;let i=this.target(s,r.width,r.height),a=e&&this.target("picture",e.width,e.height);t.bindFramebuffer(t.FRAMEBUFFER,a?.fbo??null),t.viewport(0,0,a?.width??this.outW,a?.height??this.outH),this.lay(i,e?[-1,-1,1,1]:r.rect,r.enlarged?"enlarged":"over",r.smooth)}layProgram(e){let t=this.gl,r=e==="evened"||e==="enlarged"?e:"plain",s=this.layPrograms.get(r);if(!s){let o=Ze(t,Io,{plain:Lo,evened:Oo,enlarged:Bo}[r],`composite-${r}`);t.useProgram(o),t.uniform1i(t.getUniformLocation(o,"uSrc"),0),s={program:o,rect:t.getUniformLocation(o,"uRect")},this.layPrograms.set(r,s)}return s}lay(e,t,r,s){let o=this.gl;if(!e.color)throw new Error("WebGL2: a target that cannot be read");this.outputCleared||(o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),this.outputCleared=!0),o.disable(o.DEPTH_TEST),o.disable(o.CULL_FACE),r==="enlarged"?o.disable(o.BLEND):o.enable(o.BLEND),r==="light"?o.blendFuncSeparate(o.DST_COLOR,o.ZERO,o.ZERO,o.ONE):o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);let i=this.layProgram(r);o.useProgram(i.program),o.uniform4f(i.rect,t[0],t[1],t[2],t[3]),this.source(0,e.color,s?this.linear:null),this.four()}source(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,t),s.bindSampler(e,r)}four(){let e=this.gl;e.bindVertexArray(this.emptyVao),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null),e.bindSampler(0,null),e.bindSampler(1,null)}blend(e){let t=this.gl;e===1?t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ZERO,t.ONE):t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA)}spritePass({batch:e,width:t,height:r,filter:s,clear:o,textureFor:i,rect:a}){let c=this.gl,{header:l}=e,u=this.target("pass",t,r);if(this.bindTarget(u,o,!1),c.disable(c.DEPTH_TEST),c.disable(c.CULL_FACE),e.indexCount>0){c.useProgram(s==="none"?this.spriteProg:this.smoothProg),c.bindBuffer(c.UNIFORM_BUFFER,this.spriteUbo),c.bufferSubData(c.UNIFORM_BUFFER,0,new Float32Array([l.virtualWidth,l.virtualHeight,s==="smooth"?1:0,0])),c.bindBufferBase(c.UNIFORM_BUFFER,0,this.spriteUbo),c.bindVertexArray(this.spriteVao),this.giveRects(s==="none"?void 0:e);let d=e.vertexCount*Ue;c.bindBuffer(c.ARRAY_BUFFER,this.spriteVbo),d>this.spriteVboSize&&(this.spriteVboSize=2**Math.ceil(Math.log2(d)),c.bufferData(c.ARRAY_BUFFER,this.spriteVboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ARRAY_BUFFER,0,e.vertices,0,e.vertexCount*(Ue/4));let h=e.indexCount*4;h>this.spriteIboSize&&(this.spriteIboSize=2**Math.ceil(Math.log2(h)),c.bufferData(c.ELEMENT_ARRAY_BUFFER,this.spriteIboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ELEMENT_ARRAY_BUFFER,0,e.indices,0,e.indexCount),c.enable(c.BLEND),c.activeTexture(c.TEXTURE0);for(let m of e.batches){let g=this.textures.get(i(m.atlasId));g&&(this.blend(m.blend),c.bindTexture(c.TEXTURE_2D,g.texture),c.drawElements(c.TRIANGLES,m.indexCount,c.UNSIGNED_INT,m.firstIndex*4))}c.bindVertexArray(null)}this.composite(u,a)}giveRects(e){let t=this.gl;if(!e?.rects){t.disableVertexAttribArray(3);return}t.enableVertexAttribArray(3),t.bindBuffer(t.ARRAY_BUFFER,this.rectVbo);let r=e.vertexCount*lt;r>this.rectSize&&(this.rectSize=2**Math.ceil(Math.log2(r)),t.bufferData(t.ARRAY_BUFFER,this.rectSize,t.DYNAMIC_DRAW)),t.bufferSubData(t.ARRAY_BUFFER,0,e.rects,0,e.vertexCount*4)}scenePass(e){let t=this.gl;t.enable(t.DEPTH_TEST),t.depthFunc(t.LESS),t.depthMask(!0),t.disable(t.BLEND),t.frontFace(t.CCW),t.cullFace(t.BACK),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms),t.bindBufferBase(t.UNIFORM_BUFFER,1,this.frameUbo),this.source(3,this.black,null),this.source(4,this.black,null),this.source(6,this.black,null),this.giveDraws(e),e.boneCount>0&&this.writeBones(e.bones,e.boneCount);let r=this.noShadow;if(e.shadowSize>0){let i=this.shadows(e.shadowSize);this.source(1,this.noShadow,null),t.bindFramebuffer(t.FRAMEBUFFER,i.fbo),t.viewport(0,0,i.width,i.height),t.clearDepth(1),t.clear(t.DEPTH_BUFFER_BIT),this.drawRuns(e,e.runs.sun,"sun",!0),r=i.depth}if(e.mirrored){let{width:i,height:a,here:c,beyond:l}=e.mirrored;this.source(1,r,null),[this.drawMirrored("mirror",i,a,c,e),l&&this.drawMirrored("beyond",i,a,l,e)].forEach((d,h)=>{d?.color&&this.source(3+h,d.color,this.linear)}),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms)}let s=this.target("scene",e.width,e.height),o=e.antialias?this.target("many",e.width,e.height):s;this.bindTarget(o,e.clear,!0),t.colorMask(!1,!1,!1,!1),t.enable(t.POLYGON_OFFSET_FILL),t.polygonOffset(.05,4),this.drawRuns(e,e.runs.first,"first"),t.disable(t.POLYGON_OFFSET_FILL),t.colorMask(!0,!0,!0,!0),e.contact&&this.source(6,this.farFrom(o),null),t.bindFramebuffer(t.FRAMEBUFFER,o.fbo),this.source(1,r,null),t.depthFunc(t.LEQUAL),this.drawRuns(e,e.runs.here,"colour"),this.drawThrough(e,"here"),e.billboards&&this.drawBillboards(e.billboards,e),t.bindVertexArray(null);for(let i of[0,3,4,5,6])t.bindSampler(i,null);o!==s&&(t.bindFramebuffer(t.READ_FRAMEBUFFER,o.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,s.fbo),t.blitFramebuffer(0,0,s.width,s.height,0,0,s.width,s.height,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null)),this.composite(s,e.rect,e.evened?"evened":"over")}farFrom(e){let t=this.gl,{width:r,height:s}=e;return(this.farMap?.width!==r||this.farMap.height!==s)&&(this.farMap=this.depthPicture(this.farMap,r,s,!1)),t.bindFramebuffer(t.READ_FRAMEBUFFER,e.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,this.farMap.fbo),t.blitFramebuffer(0,0,r,s,0,0,r,s,t.DEPTH_BUFFER_BIT,t.NEAREST),this.farMap.depth}drawMirrored(e,t,r,s,o){let i=this.gl,a=this.target(e,t,r);return this.bindTarget(a,o.clear,!0),i.bindBuffer(i.UNIFORM_BUFFER,this.frameUbo),i.bufferSubData(i.UNIFORM_BUFFER,0,s),this.drawRuns(o,o.runs[e],"mirrored",!0),this.drawThrough(o,e),o.billboards&&e==="mirror"&&this.drawBillboards(o.billboards,o),a}drawThrough(e,t){let r=this.gl,s=e.runs.through[t];s.length!==0&&(r.enable(r.BLEND),r.depthMask(!1),this.drawRuns(e,s,"through"),r.depthMask(!0),r.disable(r.BLEND))}drawRuns(e,t,r,s=!1){let o=this.gl,i=r!=="sun"&&r!=="first",a=this.samplers[3]??null,c={pictures:[]};for(let{kind:l,at:u,count:d}of t){let h=this.meshes.get(l.meshHandle);if(!h)continue;let m=this.meshProgram(r,l.bent,l.holes);m!==c.program&&o.useProgram(m);let g=s||l.doubleSided;g!==c.twoSides&&(g?o.disable(o.CULL_FACE):o.enable(o.CULL_FACE)),l.clear&&this.blend(l.clear==="light"?1:0);let f=l.textureHandle&&this.textures.get(l.textureHandle)||this.white,p=e.smooth&&f!==this.white,b=this.samplers[(p?2:0)+(f.repeat?1:0)]??null,y=b!==c.sampler,w=[f.texture];i&&(w.push(l.glowHandle&&this.textures.get(l.glowHandle)?.texture||this.black,l.detailHandle&&this.textures.get(l.detailHandle)?.texture||this.black),(y||w[1]!==c.pictures[1])&&this.source(5,w[1],b),w[2]!==c.pictures[2]&&this.source(7,w[2],a)),(y||w[0]!==c.pictures[0])&&this.source(0,w[0],b),h!==c.mesh&&o.bindVertexArray(h.vao),c={program:m,twoSides:g,mesh:h,pictures:w,sampler:b},o.bindBufferRange(o.UNIFORM_BUFFER,2,this.drawUbo,u*Ce,64*Ce),o.drawElementsInstanced(o.TRIANGLES,h.indexCount,h.indexType,0,d)}}giveDraws(e){let t=this.gl,r=(e.drawCount+64)*Ce;t.bindBuffer(t.UNIFORM_BUFFER,this.drawUbo),r>this.drawSize&&(this.drawSize=2**Math.ceil(Math.log2(r))),t.bufferData(t.UNIFORM_BUFFER,this.drawSize,t.DYNAMIC_DRAW),e.drawCount>0&&t.bufferSubData(t.UNIFORM_BUFFER,0,e.drawUniforms,0,e.drawCount*Ce/4)}drawBillboards(e,t){let r=this.gl;r.useProgram(this.boardProg),r.bindVertexArray(this.boardVao),r.bindBuffer(r.ARRAY_BUFFER,this.looseVbo),r.bufferData(r.ARRAY_BUFFER,e.vertices,r.STREAM_DRAW,0,e.vertexCount*(Be/4)),r.disable(r.CULL_FACE),r.enable(r.BLEND),r.depthMask(!1);for(let s of e.batches){let o=s.atlasId===0?this.white:this.textures.get(t.textureFor(s.atlasId));o&&(this.blend(s.blend),this.source(0,o.texture,t.smooth?s.repeat?this.linearRepeat:this.linear:s.repeat?this.samplers[1]:null),r.drawArrays(r.TRIANGLES,s.firstIndex,s.indexCount))}r.depthMask(!0),r.disable(r.BLEND)}lightsPass(e){let t=this.gl,r=this.target("pass",e.width,e.height);this.bindTarget(r,(e.ambient|4278190080)>>>0,!1),t.disable(t.DEPTH_TEST),t.disable(t.CULL_FACE),e.vertexCount>0&&(t.useProgram(this.lightsProg),t.uniform2f(this.lightsSizeLoc,e.virtualWidth,e.virtualHeight),t.bindVertexArray(this.lightVao),t.bindBuffer(t.ARRAY_BUFFER,this.looseVbo),t.bufferData(t.ARRAY_BUFFER,e.vertices,t.STREAM_DRAW,0,e.vertexCount*(28/4)),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),t.drawArrays(t.TRIANGLES,0,e.vertexCount),t.bindVertexArray(null)),this.composite(r,e.rect,"light")}finishPass({uniforms:e,glow:t}){let r=this.gl,s=this.picture;if(!s)throw new Error("a finish needs a picture");let o=this.target(this.side,s.width,s.height);if(!o.color)return;this.outputCleared||(this.bindTarget(o,4278190080,!1),this.outputCleared=!0),r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.BLEND);let i=o.color;if(t){let c=this.target("glow",t.width,t.height),l=this.target("blur",t.width,t.height),u=(d,h,m,g,f,p)=>{r.bindFramebuffer(r.FRAMEBUFFER,m.fbo),r.viewport(0,0,m.width,m.height),r.useProgram(d),r.uniform4f(r.getUniformLocation(d,"uStep"),g,f,p,0),h.color&&this.source(0,h.color,this.linear),this.four()};u(this.brightProg,o,c,1/t.width,1/t.height,t.threshold),u(this.blurProg,c,l,t.stride/t.width,0,0),u(this.blurProg,l,c,0,t.stride/t.height,0),c.color&&(i=c.color)}this.side=this.side==="picture"?"other":"picture";let a=this.target(this.side,s.width,s.height);r.bindFramebuffer(r.FRAMEBUFFER,a.fbo),r.viewport(0,0,a.width,a.height),r.useProgram(this.finishProg),r.bindBuffer(r.UNIFORM_BUFFER,this.finishUbo),r.bufferSubData(r.UNIFORM_BUFFER,0,e),r.bindBufferBase(r.UNIFORM_BUFFER,3,this.finishUbo),this.source(0,o.color,null),this.source(1,i,this.linear),this.four()}async endFrame(e){let t=this.gl;if(this.picture&&this.goOn(void 0),this.outputCleared||(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)),!e)return;let r=t.getError();if(r!==t.NO_ERROR)throw new Error(`WebGL2 error 0x${r.toString(16)} during the frame`);let s=this.outW,o=this.outH,i=new Uint8Array(s*o*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,s,o,t.RGBA,t.UNSIGNED_BYTE,i);let a=new Uint8Array(s*o*4);for(let c=0;c<o;c++)a.set(i.subarray((o-1-c)*s*4,(o-c)*s*4),c*s*4);for(let c=3;c<a.length;c+=4)a[c]=255;return{width:s,height:o,data:a}}isLost(){return Promise.resolve(this.gl.isContextLost())}destroy(){this.destroyed=!0,this.gl.isContextLost()||this.gl.getExtension("WEBGL_lose_context")?.loseContext()}};var ei=`// Lays a pass target on the picture, or the picture on the output: with hard pixels, filtered, with its edges smoothed, or larger along its edges.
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

// How bright a colour is, from 0 to 2.
fn light(c: vec3f) -> f32 {
  return c.g + 0.5 * (c.r + c.b);
}

fn lightAt(uv: vec2f) -> f32 {
  return light(textureSampleLevel(src, srcSampler, uv, 0.0).rgb);
}

// Edges are smoothed in what is drawn already, after an idea of Timothy Lottes (FXAA): where one side of a place is brighter than the other, the edge between
// them is followed both ways to where it ends. The nearer such an end is, the more of the other side a place gets, as a finer picture would have given it.
@fragment
fn evened(i: VsOut) -> @location(0) vec4f {
  let px = 1.0 / vec2f(textureDimensions(src));
  let own = textureSampleLevel(src, srcSampler, i.uv, 0.0);
  let here = light(own.rgb);
  let n = lightAt(i.uv + vec2f(0.0, -px.y));
  let s = lightAt(i.uv + vec2f(0.0, px.y));
  let w = lightAt(i.uv + vec2f(-px.x, 0.0));
  let e = lightAt(i.uv + vec2f(px.x, 0.0));
  let high = max(here, max(max(n, s), max(w, e)));
  let range = high - min(here, min(min(n, s), min(w, e)));
  if (range < max(0.06, high * 0.125)) {
    return own;
  }
  let nw = lightAt(i.uv + vec2f(-px.x, -px.y));
  let ne = lightAt(i.uv + vec2f(px.x, -px.y));
  let sw = lightAt(i.uv + vec2f(-px.x, px.y));
  let se = lightAt(i.uv + vec2f(px.x, px.y));
  // What stands out from all around it is something thin, or a single point.
  let alone = smoothstep(0.0, 1.0, abs((2.0 * (n + s + w + e) + nw + ne + sw + se) / 12.0 - here) / range);
  let lying = abs(nw + sw - 2.0 * w) + 2.0 * abs(n + s - 2.0 * here) + abs(ne + se - 2.0 * e);
  let standing = abs(nw + ne - 2.0 * n) + 2.0 * abs(w + e - 2.0 * here) + abs(sw + se - 2.0 * s);
  let lies = lying >= standing;
  let before = select(w, n, lies);
  let behind = select(e, s, lies);
  let first = abs(before - here) >= abs(behind - here);
  let other = select(behind, before, first);
  let across = select(vec2f(px.x, 0.0), vec2f(0.0, px.y), lies) * select(1.0, -1.0, first);
  let along = select(vec2f(0.0, px.y), vec2f(px.x, 0.0), lies);
  // Halfway between the two sides, the filter mixes them: where that changes, the edge ends.
  let middle = 0.5 * (here + other);
  let much = 0.25 * abs(other - here);
  let from_ = i.uv + 0.5 * across;
  var step_ = 1.0;
  var a = 0.0;
  var b = 0.0;
  var atA = 0.0;
  var atB = 0.0;
  for (var k = 0; k < 6; k++) {
    let goA = abs(atA) < much;
    let goB = abs(atB) < much;
    if (!goA && !goB) {
      break;
    }
    if (goA) {
      a += step_;
      atA = lightAt(from_ - along * a) - middle;
    }
    if (goB) {
      b += step_;
      atB = lightAt(from_ + along * b) - middle;
    }
    step_ *= 1.5;
  }
  // Only one of the two sides gives way at an end of the edge.
  let end = select(atB, atA, a < b);
  let gives = (here < middle) != (end < 0.0);
  let by = max(select(0.0, 0.5 - min(a, b) / max(a + b, 1.0), gives), alone * alone * 0.75);
  return textureSampleLevel(src, srcSampler, i.uv + across * by, 0.0);
}

// How much each of four places counts, by how far away it is (squared): it falls off as a window over a wave does that goes below nothing a little, which
// keeps an edge sharp.
fn counted(far: vec4f, lobe: f32) -> vec4f {
  let d = min(far, vec4f(1.0 / lobe));
  let wave = 0.4 * d - 1.0;
  let window = lobe * d - 1.0;
  return (1.5625 * wave * wave - 0.5625) * window * window;
}

// A picture is shown larger along its edges and not across them, after an idea of Timothy Lottes (FidelityFX Super Resolution 1): twelve places are looked at, and
// what lies along the edge counts from farther away than what lies across it. Only their green is, which is the most of how bright they are, and the mixed colour
// is made brighter or darker by what comes out of it. Where the four in the middle are nearly the same, there is nothing to be gained.
@fragment
fn enlarged(i: VsOut) -> @location(0) vec4f {
  let own = textureSampleLevel(src, srcSampler, i.uv, 0.0);
  let size = vec2f(textureDimensions(src));
  let p = i.uv * size - 0.5;
  let at = floor(p);
  let f = p - at;
  // Four places at once: below on the left, below on the right, above on the right, above on the left.
  let left = textureGather(1, src, srcSampler, (at + vec2f(0.0, 1.0)) / size);
  let right = textureGather(1, src, srcSampler, (at + vec2f(2.0, 1.0)) / size);
  let middle = vec4f(left.z, right.w, left.y, right.x);
  let low = min(min(middle.x, middle.y), min(middle.z, middle.w));
  let high = max(max(middle.x, middle.y), max(middle.z, middle.w));
  if (high - low < 0.025) {
    return own;
  }
  let up = textureGather(1, src, srcSampler, (at + vec2f(1.0, 0.0)) / size);
  let down = textureGather(1, src, srcSampler, (at + vec2f(1.0, 2.0)) / size);
  // Which way it gets brighter around each of the four in the middle, mixed as they are.
  let much = vec4f((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
  let slope = vec2f(
    dot(vec4f(right.w, right.z, right.x, right.y) - vec4f(left.w, left.z, left.x, left.y), much),
    dot(vec4f(left.y, right.x, down.x, down.y) - vec4f(up.w, up.z, left.z, right.w), much),
  );
  let steep = dot(slope, slope);
  let way = select(slope * inverseSqrt(max(steep, 1e-6)), vec2f(1.0, 0.0), steep < 1e-5);
  // How surely that is an edge: something thin is as dark on its one side as on the other. Edges that lie aslant need it most.
  let edge = 0.5 * min(steep / ((high - low) * (high - low)), 2.0);
  let sure = edge * edge;
  // The edge stands across \`way\`. What lies along it counts from twice as far, and what lies across one that is aslant from less far.
  let reach = vec2f(1.0 + (1.0 / max(abs(way.x), abs(way.y)) - 1.0) * sure, 1.0 - 0.5 * sure);
  let lobe = 0.5 - 0.29 * sure;
  // How far away a place is, squared, is a sum of three: of its column, of its row, and of both.
  let ww = way * way;
  let rr = reach * reach;
  let x = vec4f(-1.0, 0.0, 1.0, 2.0) - f.x;
  let y = vec4f(-1.0, 0.0, 1.0, 2.0) - f.y;
  let column = x * x * dot(ww, rr);
  let row = y * y * dot(ww.yx, rr);
  let both = y * (2.0 * way.x * way.y * (rr.x - rr.y));
  let outer = counted(vec4f(column.yz + row.x + x.yz * both.x, column.yz + row.w + x.yz * both.w), lobe);
  let first = counted(column + row.y + x * both.y, lobe);
  let second = counted(column + row.z + x * both.z, lobe);
  let sum = dot(outer, vec4f(up.w, up.z, down.x, down.y)) + dot(first, vec4f(left.w, left.z, right.w, right.z)) + dot(second, vec4f(left.x, left.y, right.x, right.y));
  // Never brighter or darker than the four in the middle, so that no edge gets a bright line beside it.
  let green = clamp(sum / dot(outer + first + second, vec4f(1.0)), low, high);
  return vec4f(own.rgb + (green - own.g), 1.0);
}
`;var ti=`// What changes a whole picture: the lights of a 2D picture, glow, vignette, grain, a fade, and the colours of a palette.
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
`;var On=`// Retro 3D scene pass: vertex snapping, light for each corner or each pixel, shadows,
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
  // How many lamps reach it, and which: four bits for each one; and the fine picture laid over its texture: 256 x (how often in 4096 metres) + how much of it.
  @size(80) lamps: vec4u,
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
@group(1) @binding(3) var detailTex: texture_2d<f32>;
@group(1) @binding(4) var detailSampler: sampler;
@group(2) @binding(0) var<storage, read> draws: array<Draw>;
@group(2) @binding(1) var<storage, read> bones: array<mat3x4f>;
// Which of the things a corner belongs to. Those that are alike are drawn with one order.
var<private> thing: u32;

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
  @location(11) @interpolate(flat) lamps: vec4u,
  // Where it is on the thing itself, in metres: a fine picture stays where it is when the thing moves.
  @location(12) place: vec3f,
};

// The light in the shade: the colour of the sky for what looks up, that of the ground for what looks down.
fn shade(n: vec3f) -> vec3f {
  return mix(frame.ground.rgb, frame.ambient.rgb, n.y * 0.5 + 0.5);
}

struct Shone {
  soft: vec3f,
  shiny: vec3f,
};

// One lamp on a surface: what it scatters, (reach) x (cone) x (how much a side is turned to it), and what a smooth one throws back.
fn lampOn(i: i32, at: vec3f, n: vec3f, v: vec3f, dull: f32, back: vec3f, smooth_: bool) -> Shone {
  let place = frame.lamps[i];
  let to = place.xyz - at;
  let far = dot(to, to);
  let reach = place.w * place.w;
  let l = to * inverseSqrt(max(far, 1e-8));
  let turned = dot(n, l);
  if (far >= reach || turned <= 0.0) {
    return Shone(vec3f(0.0), vec3f(0.0));
  }
  var much = 1.0 - far / reach;
  much *= much;
  let cone = frame.lamps[i + 1];
  if (cone.w > -1.0) {
    much *= smoothstep(cone.w, mix(cone.w, 1.0, 0.25), dot(-l, cone.xyz));
  }
  let light = frame.lamps[i + 2].rgb * much;
  var o = Shone(light * turned, vec3f(0.0));
  if (smooth_ && much > 0.0) {
    o.shiny = light * spark(n, v, l, dull, back);
  }
  return o;
}

// Which lamp is the one with the number \`k\` in a list: four bits for each one.
fn lampAt(list: vec3u, k: i32) -> i32 {
  return i32((select(list.y, list.z, k >= 8) >> (u32(k & 7) * 4u)) & 15u) * 3;
}

// The lamps that reach a surface.
fn lampsOn(at: vec3f, n: vec3f, v: vec3f, dull: f32, back: vec3f, smooth_: bool, list: vec3u) -> Shone {
  var sum = Shone(vec3f(0.0), vec3f(0.0));
  for (var k = 0; k < i32(list.x); k++) {
    let one = lampOn(lampAt(list, k), at, n, v, dull, back, smooth_);
    sum.soft += one.soft;
    sum.shiny += one.shiny;
  }
  return sum;
}

// The place on a side of a thing in metres, seen from where the side looks. A block, which reaches from -0.5 to 0.5, begins with a whole picture at a corner.
fn metres(position: vec3f, normal: vec3f) -> vec2f {
  let p = (position + 0.5) * vec3f(length(draws[thing].model[0].xyz), length(draws[thing].model[1].xyz), length(draws[thing].model[2].xyz));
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
  if (draws[thing].flags.y > 0.0) {
    return metres(position, normal) * draws[thing].flags.y;
  }
  return uv;
}

// The rows of what the bones do to a corner, each as much as the corner hangs from it.
fn bend(which: vec4u, weights: vec4f) -> mat3x4f {
  let first = u32(draws[thing].flags.z);
  return bones[first + which.x] * weights.x + bones[first + which.y] * weights.y + bones[first + which.z] * weights.z + bones[first + which.w] * weights.w;
}

// The wind: the foot of a thing stands still, and the higher a part is, the more it moves. Leaves tremble a little on their own.
fn blown(at: vec4f, high: f32) -> vec4f {
  if (draws[thing].skin.w <= 0.0 || (u32(draws[thing].flags.x) & 8u) != 0u) {
    return at;
  }
  let much = draws[thing].skin.w * clamp(high, 0.0, 12.0) * 0.02;
  let t = frame.wet2.z;
  let slow = sin(t * 1.1 + at.x * 0.13 + at.z * 0.17) + 0.5 * sin(t * 2.3 + at.z * 0.31);
  let quick = sin(t * 5.3 + at.x * 3.1 + at.y * 2.3 + at.z * 2.7) * 0.35;
  return vec4f(at.xyz + vec3f(slow + quick, quick * 0.4, slow * 0.6 - quick) * much, 1.0);
}

@vertex
fn vs(@builtin(instance_index) one: u32, @location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f, @location(3) vcolor: vec4f) -> VsOut {
  thing = one;
  return corner(position, normal, uv, vcolor, blown(draws[thing].model * vec4f(position, 1.0), position.y * length(draws[thing].model[1].xyz)), (draws[thing].normalMat * vec4f(normal, 0.0)).xyz);
}

@vertex
fn bentVs(
  @builtin(instance_index) one: u32,
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) vcolor: vec4f,
  @location(4) which: vec4u,
  @location(5) weights: vec4f,
) -> VsOut {
  thing = one;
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
  o.color = vec4f(vcolor.rgb * draws[thing].tint.rgb, vcolor.a * draws[thing].tint.a);
  o.world = world.xyz;
  let n = normalize(facing);
  o.normal = n;
  let kind = u32(draws[thing].flags.x);
  o.skin = vec4f(draws[thing].skin.xyz, select(0.0, draws[thing].skin.w, (kind & 8u) != 0u));
  o.lamps = draws[thing].lamps;
  o.place = position * vec3f(length(draws[thing].model[0].xyz), length(draws[thing].model[1].xyz), length(draws[thing].model[2].xyz));
  let window = select(0.0, 2.0, (kind & 2u) != 0u);
  let isLit = frame.ambient.w > 0.5 && (kind & 1u) == 0u;
  o.look = vec2f(select(0.0, 1.0, isLit) + window + select(0.0, 4.0, (kind & 16u) != 0u), draws[thing].flags.w);
  o.lit = o.color.rgb;
  o.sun = vec3f(0.0);
  o.shadow = vec3f(0.0);
  if (isLit) {
    if (frame.style2.w < 0.5) {
      o.lit = o.color.rgb * (shade(n) + lampsOn(world.xyz, n, n, 1.0, n, false, draws[thing].lamps.xyz).soft);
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

// How bright a colour is.
fn brightness(c: vec3f) -> f32 {
  return dot(c, vec3f(0.3, 0.59, 0.11));
}

// The slope of a surface whose picture has dark parts that lie lower. The last ones are how things change to the right and down, and how deep it is.
fn rough(map: texture_2d<f32>, how: sampler, n: vec3f, at: Laid, height: f32, px: vec3f, py: vec3f, deep: f32) -> vec3f {
  let size = vec2f(textureDimensions(map));
  let ux = at.ux;
  let uy = at.uy;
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
  let right = brightness(textureSampleGrad(map, how, at.uv + vec2f(far.x, 0.0), ux, uy).rgb) - height;
  let down = brightness(textureSampleGrad(map, how, at.uv + vec2f(0.0, far.y), ux, uy).rgb) - height;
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
  let edge = 1.0 - max(dot(v, h), 0.0);
  let f = own + (1.0 - own) * (edge * edge * edge * edge * edge);
  return f * min(a * a / (d * d) * nl / (4.0 * mix(max(dot(n, v), 0.0), 1.0, k) * mix(nl, 1.0, k)), 4.0);
}

// Whether a lamp is seen from a place: a ray goes there step by step through the picture of how far away everything is. What is not in the picture stops nothing.
fn lampFree(at: vec3f, n: vec3f, lamp: vec3f, pixel: vec2f) -> f32 {
  let steps = frame.lightDir.w - 1.0;
  let from_ = at + n * (0.03 + length(frame.eye.xyz - at) * 0.006);
  let to = lamp - from_;
  let long = length(to);
  // What holds the lamp does not stand in its light.
  let reach = min(long - 0.6, 9.0);
  if (steps < 1.0 || reach <= 0.1) {
    return 1.0;
  }
  let first = frame.proj * (frame.view * vec4f(from_, 1.0));
  let along = frame.proj * (frame.view * vec4f(to / long, 0.0));
  // Along a wall that is seen from the side, one point of the picture is many centimetres deep.
  let flat_ = abs(dot(n, normalize(frame.eye.xyz - at)));
  let least = (0.02 + first.w * 0.004) / clamp(flat_ * 2.0, 0.2, 1.0);
  let begin = grain(pixel);
  for (var i = 0.0; i < steps; i += 1.0) {
    let k = (i + begin) / steps;
    let on = first + along * (reach * k * (0.35 + 0.65 * k));
    let uv = vec2f(on.x / on.w * 0.5 + 0.5, 0.5 - on.y / on.w * 0.5);
    if (on.w <= 0.05 || min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) >= 1.0) {
      return 1.0;
    }
    let gap = on.w - frame.proj[3].z / (textureLoad(farTex, vec2i(uv * frame.style2.yz), 0) + frame.proj[2].z);
    // Nobody knows how thick a thing is; about as thick as somebody who stands there.
    if (gap > least && gap < 0.7) {
      return smoothstep(0.75, 1.0, k);
    }
  }
  return 1.0;
}

// The lamps that reach a surface, without those that something stands in front of.
fn lampsSeen(at: vec3f, plain: vec3f, n: vec3f, v: vec3f, dull: f32, back: vec3f, smooth_: bool, list: vec3u, pixel: vec2f) -> Shone {
  var sum = Shone(vec3f(0.0), vec3f(0.0));
  for (var k = 0; k < i32(list.x); k++) {
    let i = lampAt(list, k);
    var one = lampOn(i, at, n, v, dull, back, smooth_);
    let much = max(one.soft.r, max(one.soft.g, one.soft.b)) + max(one.shiny.r, max(one.shiny.g, one.shiny.b));
    if (much > 0.03 && frame.lightDir.w > 1.5) {
      let open = lampFree(at, plain, frame.lamps[i].xyz, pixel);
      one.soft *= open;
      one.shiny *= open;
    }
    sum.soft += one.soft;
    sum.shiny += one.shiny;
  }
  return sum;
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
fn surface(own: vec3f, n: vec3f, plain: vec3f, v: vec3f, bright: f32, sunny: f32, world: vec3f, skin: vec4f, open: f32, list: vec3u, pixel: vec2f) -> vec3f {
  let wetness = frame.wet.y * 0.3 * clamp(n.y * 0.5 + 0.7, 0.0, 1.0);
  let gloss = clamp(skin.y * mix(0.7, 1.1, bright) + select(0.0, wetness, skin.y > 0.0), 0.0, 0.92);
  let dull = 1.0 - gloss;
  let back = mix(vec3f(0.04), own, skin.z);
  let soft = own * (1.0 - skin.z * 0.85);
  let shone = lampsSeen(world, plain, n, v, dull, back, gloss > 0.0, list, pixel);
  var sum = soft * (shade(n) * open + shone.soft * (0.4 + 0.6 * open)) + shone.shiny;
  if (sunny > 0.0) {
    sum += frame.lightColor.rgb * sunny * (soft * max(dot(n, frame.lightDir.xyz), 0.0) + select(vec3f(0.0), spark(n, v, frame.lightDir.xyz, dull, back), gloss > 0.0));
  }
  if (gloss <= 0.0) {
    return sum;
  }
  // The sky and the ground in it, more of them where it is seen aslant.
  let edge = 1.0 - max(dot(n, v), 0.0);
  return sum + shade(reflect(-v, n)) * (back + (max(vec3f(gloss), back) - back) * (edge * edge * edge * edge * edge)) * gloss * bright * 1.6 * open;
}

// A thin light along the edge of a figure, as if something shone behind it: more of it where it looks up.
fn rim(n: vec3f, v: vec3f, much: f32) -> vec3f {
  let aslant = 1.0 - max(dot(n, v), 0.0);
  return (frame.ambient.rgb * 2.0 + 0.12) * (aslant * aslant * aslant * much * (0.45 + 0.55 * clamp(n.y + 0.5, 0.0, 1.0)));
}

// How wide the angle is that has the cosine \`c\`, to within a ten-thousandth.
fn angle(c: f32) -> f32 {
  let x = min(abs(c), 1.0);
  let a = sqrt(1.0 - x) * (1.5707288 + x * (-0.2121144 + x * (0.074261 - x * 0.0187293)));
  return select(3.1415927 - a, a, c >= 0.0);
}

// What the air shows of the light between the eye and here: lamps with a glow around them, and a brighter side towards the sun.
fn air(world: vec3f, pixel: vec2f) -> vec3f {
  let to = world - frame.eye.xyz;
  let far = length(to);
  let way = to / max(far, 1e-4);
  let sunny = max(dot(way, frame.lightDir.xyz), 0.0);
  let more = sunny * sunny * sunny;
  var sum = frame.lightColor.rgb * (more * more * (1.0 - exp(-far * 0.008)) * 0.6);
  if (frame.fogParams.w > 0.5 && frame.shadow.x > 0.5) {
    let open = sunBetween(way, far, pixel);
    let side = 0.12 + 0.88 * more;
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
    // The light that is scattered on the way is as much as the angle under which the lamp sees that way.
    let beyond = far - along;
    let wide = angle((aside - along * beyond) * inverseSqrt((along * along + aside) * (beyond * beyond + aside)));
    sum += frame.lamps[i * 3 + 2].rgb * (near * near * near * wide / (sqrt(aside) + 0.5) * 0.13);
  }
  return sum * frame.shadow2.w;
}

// Where a picture is on a surface, and how that changes to the right and down.
struct Laid {
  uv: vec2f,
  ux: vec2f,
  uy: vec2f,
};

struct Texel {
  at: Laid,
  colour: vec4f,
  height: f32, // how bright the texture is there, before anything is laid over it
  glow: vec3f,
  px: vec3f,
  py: vec3f,
  fine: Laid,
  much: f32,   // how much is seen of the fine picture that is laid over the texture
  ridge: f32,  // how bright that one is there
};

// A place on a thing as its side sees it that looks there most. What lies exactly between two sides, as many walls and roofs do, goes to the same one
// at every pixel: \`way\` is never quite exact.
fn sideOf(p: vec3f, way: vec3f) -> vec2f {
  if (way.y > max(way.x, way.z) * 1.07) {
    return p.xz;
  }
  return select(vec2f(p.x, -p.y), vec2f(p.z, -p.y), way.x > way.z * 1.07);
}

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
  let ox = dpdx(i.place);
  let oy = dpdy(i.place);
  var o: Texel;
  o.at = Laid(uv, dpdx(uv), dpdy(uv));
  o.colour = t;
  o.height = brightness(t.rgb);
  o.glow = glow;
  o.px = dpdx(i.world);
  o.py = dpdy(i.world);
  o.much = select(f32(i.lamps.w & 255u) / 255.0, 0.0, frame.wet2.y > 0.5);
  if (o.much > 0.0) {
    // It makes the texture brighter and darker by as much as it is brighter and darker than its own middle; from far away that is nothing.
    let often = f32(i.lamps.w >> 8u) / 4096.0;
    let way = abs(cross(ox, oy));
    o.fine = Laid(sideOf(i.place, way) * often, sideOf(ox, way) * often, sideOf(oy, way) * often);
    let fine = textureSampleGrad(detailTex, detailSampler, o.fine.uv, o.fine.ux, o.fine.uy).rgb;
    let middle = textureSampleLevel(detailTex, detailSampler, o.fine.uv, 16.0).rgb;
    o.ridge = brightness(fine);
    o.colour = vec4f(t.rgb * mix(vec3f(1.0), min(fine / max(middle, vec3f(0.04)), vec3f(2.0)), o.much), t.a);
  }
  return o;
}

// How a surface with depth is turned. A texture that is seen larger than it is made has no depth to tell of, only soft humps; a fine one over it has.
fn turnedAs(t: Texel, n: vec3f, deep: f32) -> vec3f {
  if (t.much <= 0.0) {
    return rough(tex, texSampler, n, t.at, t.height, t.px, t.py, deep);
  }
  let texels = max(abs(t.at.ux), abs(t.at.uy)) * vec2f(textureDimensions(tex));
  let blurred = clamp(1.0 - 2.0 * max(texels.x, texels.y), 0.0, 1.0);
  let coarse = rough(tex, texSampler, n, t.at, t.height, t.px, t.py, deep * (1.0 - 0.75 * blurred * t.much));
  return rough(detailTex, detailSampler, coarse, t.fine, t.ridge, t.px, t.py, deep * t.much);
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
    let light = shade(n) + lampsSeen(i.world, n, n, n, 1.0, n, false, i.lamps.xyz, floor(i.pos.xy)).soft + frame.lightColor.rgb * max(dot(n, frame.lightDir.xyz), 0.0) * sun;
    if (i.skin.w <= 0.0 || frame.wet2.y > 0.5) {
      return own * light;
    }
    return own * light + rim(n, normalize(frame.eye.xyz - i.world), i.skin.w);
  }
  let v = normalize(frame.eye.xyz - i.world);
  if (dot(n, v) < 0.0) {
    n = -n;
  }
  let bright = brightness(t.colour.rgb);
  let plain = n;
  if (i.skin.x > 0.0) {
    n = turnedAs(t, n, i.skin.x);
  }
  let lit = surface(own, n, plain, v, bright, sun, i.world, i.skin, openHere(n, i.world, floor(i.pos.xy)), i.lamps.xyz, floor(i.pos.xy));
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
fn seen(@builtin(instance_index) one: u32, @location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f, @location(3) vcolor: vec4f) -> SeenOut {
  thing = one;
  var o: SeenOut;
  o.pos = frame.shadowMat * blown(draws[thing].model * vec4f(position, 1.0), position.y * length(draws[thing].model[1].xyz));
  o.uv = laidOn(position, normal, uv);
  o.alpha = vcolor.a * draws[thing].tint.a;
  return o;
}

@vertex
fn bentSeen(
  @builtin(instance_index) one: u32,
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) vcolor: vec4f,
  @location(4) which: vec4u,
  @location(5) weights: vec4f,
) -> SeenOut {
  thing = one;
  var o: SeenOut;
  o.pos = frame.shadowMat * vec4f(vec4f(position, 1.0) * bend(which, weights), 1.0);
  o.uv = uv;
  o.alpha = vcolor.a * draws[thing].tint.a;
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
fn first(@builtin(instance_index) one: u32, @location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f, @location(3) vcolor: vec4f) -> FirstOut {
  thing = one;
  return firstAt(blown(draws[thing].model * vec4f(position, 1.0), position.y * length(draws[thing].model[1].xyz)), laidOn(position, normal, uv), vcolor.a * draws[thing].tint.a);
}

@vertex
fn bentFirst(
  @builtin(instance_index) one: u32,
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) vcolor: vec4f,
  @location(4) which: vec4u,
  @location(5) weights: vec4f,
) -> FirstOut {
  thing = one;
  return firstAt(vec4f(vec4f(position, 1.0) * bend(which, weights), 1.0), uv, vcolor.a * draws[thing].tint.a);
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
`;var ri=`// 2D sprite pass: vertices arrive in virtual pixels (y down).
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
`;var Pl=4,ni=5e3,Tl=100;function si(n){return new Promise((e,t)=>{let r=setTimeout(()=>t(new Error(`the browser gave no answer about WebGPU in ${ni/1e3} seconds`)),ni);n.then(e,t).finally(()=>clearTimeout(r))})}var ye="rgba8unorm",Cn=4,Ut="depth24plus",Qe=class{buffer;device;usage;label;constructor(e,t,r){this.device=e,this.usage=t,this.label=r}ensure(e){if(!this.buffer||this.buffer.size<e){this.buffer?.destroy();let t=Math.max(1024,2**Math.ceil(Math.log2(e)));this.buffer=this.device.createBuffer({size:t,usage:this.usage|GPUBufferUsage.COPY_DST,label:this.label})}return this.buffer}},oi=n=>new Error(`WebGPU validation error during the frame: ${n}`),_r=class n{name="webgpu";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;nearestClamp;nearestRepeat;spritePipelines;smoothPipelines;wrong;meshPipelines=new Map;describeMesh;warmed=new Set;boardPipelines=new Map;makeBoardPipelines;bones;lightsPipeline;brightPipeline;blurPipeline;finishPipeline;compositePipelines=new Map;makeComposite;linearClamp;linearRepeat;filteredClamp;filteredRepeat;shadowSampler;shadowMap;noShadow;noDepth;compositeLayout;sourceLayout;frameLayouts;finishLayout;stepGroups;finishUniforms;lightsUniforms;lightsGroup;rects;loose;picture;side="picture";frame=0;spriteUniforms;spriteUniformGroup;frameUniforms;drawUniforms;drawGroup;drawGroupBuffers=[];compositeUniforms;spriteVertices;spriteIndices;outputTexture;outputCleared=!1;outW=0;outH=0;static async create(e,t,r){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not available in this browser");let s=await si(navigator.gpu.requestAdapter(r?{powerPreference:r}:void 0));if(!s)throw new Error("no WebGPU adapter");let o=await si(s.requestDevice()),i=navigator.gpu.getPreferredCanvasFormat();o.pushErrorScope("out-of-memory"),o.pushErrorScope("internal"),o.pushErrorScope("validation");let a;try{a=new n(o,i,t)}catch(h){throw o.destroy(),h}let c=[await o.popErrorScope(),await o.popErrorScope(),await o.popErrorScope()].filter(h=>h!==null),l=[];for(let h of a.modules){let m=await h.getCompilationInfo();for(let g of m.messages)g.type==="error"&&l.push(`${h.label}:${g.lineNum}:${g.linePos} ${g.message}`)}if(c.length>0||l.length>0)throw o.destroy(),new Error(`WebGPU pipeline setup failed: ${[...l,...c.map(h=>h.message)].join("; ")}`);let u=e.getContext("webgpu");if(!u)throw o.destroy(),new Error("could not create a WebGPU canvas context");u.configure({device:o,format:i,alphaMode:"opaque",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC}),a.ctx=u;let d=s.info;return a.notes.push(`adapter: ${d?.vendor||"unknown"} ${d?.architecture||""} ${d?.description||""}`.trim()),d?.isFallbackAdapter&&a.notes.push("WebGPU is running on a software fallback adapter"),o.lost.then(({reason:h,message:m})=>{a.destroyed||(a.lostReason=`WebGPU device lost (${h}: ${m})`,t.onLost(a.lostReason))}),a}lostReason;destroyed=!1;modules=[];device;ctx;format;constructor(e,t,r){this.device=e,this.format=t,e.addEventListener("uncapturederror",R=>{r.onError(`WebGPU error: ${R.error.message}`)}),this.nearestClamp=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.nearestRepeat=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"repeat",addressModeV:"repeat"}),this.linearClamp=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.linearRepeat=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"repeat",addressModeV:"repeat"});let s={magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4};this.filteredClamp=e.createSampler({...s,addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.filteredRepeat=e.createSampler({...s,addressModeU:"repeat",addressModeV:"repeat"}),this.shadowSampler=e.createSampler({magFilter:"linear",minFilter:"linear",compare:"less-equal"});let o=e.createShaderModule({code:ri,label:"sprite.wgsl"}),i=e.createShaderModule({code:On,label:"scene3d.wgsl"}),a=e.createShaderModule({code:On.replace("farTex: texture_depth_2d","farTex: texture_depth_multisampled_2d"),label:"scene3d-many.wgsl"}),c=e.createShaderModule({code:ei,label:"composite.wgsl"}),l=e.createShaderModule({code:ti,label:"finish.wgsl"});this.modules=[o,i,a,c,l];let u={module:o,entryPoint:"vs",buffers:[{arrayStride:Ue,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"unorm8x4"}]}]},d={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}},h={color:{srcFactor:"src-alpha",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}},m=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),g=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]}),f=e.createPipelineLayout({bindGroupLayouts:[m,g]});this.spritePipelines=[d,h].map((R,D)=>e.createRenderPipeline({label:`sprite-${D}`,layout:f,vertex:u,fragment:{module:o,entryPoint:"fs",targets:[{format:ye,blend:R}]},primitive:{topology:"triangle-list"}}));let p={arrayStride:lt,attributes:[{shaderLocation:3,offset:0,format:"uint16x4"}]};this.smoothPipelines=[d,h].map((R,D)=>e.createRenderPipeline({label:`sprite-smooth-${D}`,layout:f,vertex:{module:o,entryPoint:"smoothVs",buffers:[...u.buffers??[],p]},fragment:{module:o,entryPoint:"smoothFs",targets:[{format:ye,blend:R}]},primitive:{topology:"triangle-list"}}));let b=R=>e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"comparison"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth",multisampled:R}}]});this.frameLayouts={one:b(!1),many:b(!0)};let y=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}}]}),w=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});this.boardTexLayout=w,this.meshTexLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:4,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]}),this.drawLayout=y;let{one:v,many:S}=this.frameLayouts,k=(...R)=>[v,S].map(D=>e.createPipelineLayout({bindGroupLayouts:[D,...R]})),[x,A]=[k(this.meshTexLayout,y),k(w)],P=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"},{shaderLocation:3,offset:32,format:"unorm8x4"}]}],U=[...P,{arrayStride:8,attributes:[{shaderLocation:4,offset:0,format:"uint8x4"},{shaderLocation:5,offset:4,format:"unorm8x4"}]}];this.describeMesh=({job:R,samples:D,bent:H,twoSides:be=!1,holes:_e=!1,inside:Se=!1})=>{let Ie=D>1?a:i,Pt=R==="sun"||R==="first",ur=R==="sun"?H?"bentSeen":"seen":R==="first"?H?"bentFirst":"first":H?"bentVs":"vs",Ke;Pt?(_e||Se)&&(Ke={module:Ie,entryPoint:_e?R==="sun"?"cut":"cutFirst":"nothing",targets:Se?[{format:ye,writeMask:0}]:[]}):R==="glass"||R==="light"?Ke={module:Ie,entryPoint:"throughFs",targets:[{format:ye,blend:R==="glass"?d:h}]}:Ke={module:Ie,entryPoint:R==="mirrored"?"mirroredFs":_e?"cutFs":"fs",targets:[{format:ye}]};let Tt=Pt||R==="mirrored";return{label:`scene3d-${R}-${D}${H?"-bent":""}`,layout:x[D>1?1:0],vertex:{module:Ie,entryPoint:ur,buffers:H?U:P},...Ke&&{fragment:Ke},primitive:{topology:"triangle-list",cullMode:be?"none":"back",frontFace:"ccw"},depthStencil:{format:Ut,depthWriteEnabled:Tt,depthCompare:Tt?"less":"less-equal"},multisample:{count:D}}},this.makeBoardPipelines=R=>[d,h].map(D=>{let H=R>1?a:i;return e.createRenderPipeline({label:`billboard-${R}`,layout:A[R>1?1:0],vertex:{module:H,entryPoint:"boardVs",buffers:[{arrayStride:Be,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"unorm8x4"}]}]},fragment:{module:H,entryPoint:"boardFs",targets:[{format:ye,blend:D}]},primitive:{topology:"triangle-list"},depthStencil:{format:Ut,depthWriteEnabled:!1,depthCompare:"less"},multisample:{count:R}})}),this.boards(1),this.pipeline({job:"colour",samples:1,bent:!1}),this.pipeline({job:"sun",samples:1,bent:!1,twoSides:!0}),this.compositeLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});let _=e.createPipelineLayout({bindGroupLayouts:[this.compositeLayout]}),B={srcFactor:"one",dstFactor:"one-minus-src-alpha"},G={color:{srcFactor:"dst",dstFactor:"zero"},alpha:{srcFactor:"zero",dstFactor:"one"}};this.makeComposite=(R,D)=>e.createRenderPipeline({label:`composite-${D}`,layout:_,vertex:{module:c,entryPoint:"vs"},fragment:{module:c,entryPoint:D==="evened"||D==="enlarged"?D:"fs",targets:[{format:R==="picture"?ye:t,...D==="enlarged"?{}:{blend:D==="light"?G:{color:B,alpha:B}}}]},primitive:{topology:"triangle-strip"}});for(let R of["picture","canvas"])for(let D of["over","light"])this.compositePipeline(R,D);this.sourceLayout=w;let ee=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});this.finishLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}}]});let z=(R,D)=>e.createRenderPipeline({label:R,layout:e.createPipelineLayout({bindGroupLayouts:[this.sourceLayout,D]}),vertex:{module:l,entryPoint:"corner"},fragment:{module:l,entryPoint:R,targets:[{format:ye}]},primitive:{topology:"triangle-strip"}});this.brightPipeline=z("bright",ee),this.blurPipeline=z("blur",ee),this.finishPipeline=z("finish",this.finishLayout);let O=GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST;this.stepGroups=[0,1,2].map(()=>{let R=e.createBuffer({size:16,usage:O});return{buffer:R,group:e.createBindGroup({layout:ee,entries:[{binding:0,resource:{buffer:R}}]})}}),this.finishUniforms=e.createBuffer({size:576,usage:O}),this.lightsUniforms=e.createBuffer({size:16,usage:O}),this.lightsGroup=e.createBindGroup({layout:m,entries:[{binding:0,resource:{buffer:this.lightsUniforms}}]}),this.lightsPipeline=e.createRenderPipeline({label:"lights2d",layout:e.createPipelineLayout({bindGroupLayouts:[m]}),vertex:{module:l,entryPoint:"lightVs",buffers:[{arrayStride:28,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"float32x3"}]}]},fragment:{module:l,entryPoint:"lightFs",targets:[{format:ye,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-list"}}),this.rects=new Qe(e,GPUBufferUsage.VERTEX,"sprite-rects"),this.loose=new Qe(e,GPUBufferUsage.VERTEX,"billboards-and-lights");let F={size:[1,1],format:Ut,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT};this.noShadow=e.createTexture(F),this.noDepth=e.createTexture({...F,sampleCount:Cn}),this.spriteUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteUniformGroup=e.createBindGroup({layout:m,entries:[{binding:0,resource:{buffer:this.spriteUniforms}}]}),this.spriteTexLayout=g,this.drawUniforms=new Qe(e,GPUBufferUsage.STORAGE,"draw-uniforms"),this.bones=new Qe(e,GPUBufferUsage.STORAGE,"bones"),this.compositeUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteVertices=new Qe(e,GPUBufferUsage.VERTEX,"sprite-vertices"),this.spriteIndices=new Qe(e,GPUBufferUsage.INDEX,"sprite-indices");let N=e.createTexture({size:[1,1],format:ye,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});e.queue.writeTexture({texture:N},new Uint8Array([255,255,255,255]),{bytesPerRow:4},[1,1]),this.white={texture:N,repeat:!1,sceneGroups:new Map,boardGroups:[]},this.black=e.createTexture({size:[1,1],format:ye,usage:GPUTextureUsage.TEXTURE_BINDING}),this.frameUniforms=[0,1,2].map(()=>e.createBuffer({size:Ye,usage:O}))}spriteTexLayout;boardTexLayout;meshTexLayout;drawLayout;frameWith(e,t={}){let r=t.far??(e>1?this.noDepth:this.noShadow);return this.device.createBindGroup({layout:this.frameLayouts[e>1?"many":"one"],entries:[{binding:0,resource:{buffer:this.frameUniforms[t.numbers??0]}},{binding:1,resource:(t.shadows??this.noShadow).createView()},{binding:2,resource:this.shadowSampler},{binding:3,resource:t.here?.view??this.black.createView()},{binding:4,resource:t.beyond?.view??this.black.createView()},{binding:5,resource:this.linearClamp},{binding:6,resource:r.createView()}]})}static nameOf(e){return`${e.job}${e.samples}${e.bent?"b":""}${e.twoSides?"2":""}${e.holes?"h":""}${e.inside?"i":""}`}pipeline(e){let t=n.nameOf(e),r=this.meshPipelines.get(t);return r||(r=this.device.createRenderPipeline(this.describeMesh(e)),this.meshPipelines.set(t,r)),r}boards(e){let t=this.boardPipelines.get(e);return t||(t=this.makeBoardPipelines(e),this.boardPipelines.set(e,t)),t}async warm(e,t){if(this.warmed.has(`${e}${t}`))return;this.warmed.add(`${e}${t}`);let r=[!1,!0],s=r.flatMap(o=>[...r.flatMap(i=>["glass","light"].map(a=>({job:a,samples:e,bent:o,twoSides:i}))),...r.flatMap(i=>[...r.flatMap(a=>[{job:"first",samples:e,bent:o,twoSides:a,holes:i,inside:t},{job:"colour",samples:e,bent:o,twoSides:a,holes:i}]),{job:"sun",samples:1,bent:o,twoSides:!0,holes:i}])]);for(let o of s){let i=n.nameOf(o);if(this.meshPipelines.has(i))continue;let a=await this.device.createRenderPipelineAsync(this.describeMesh(o)).catch(()=>{});if(this.destroyed||this.lostReason)return;a&&!this.meshPipelines.has(i)&&this.meshPipelines.set(i,a)}}createTexture(e,t,r,s){let o=s?[t,...kr(t)]:[t],i=this.device.createTexture({size:[t.width,t.height],mipLevelCount:o.length,format:ye,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});o.forEach((a,c)=>{this.device.queue.writeTexture({texture:i,mipLevel:c},a.data,{bytesPerRow:a.width*4},[a.width,a.height])}),this.textures.set(e,{texture:i,repeat:r,sceneGroups:new Map,boardGroups:[]})}destroyTexture(e){this.textures.get(e)?.texture.destroy(),this.textures.delete(e)}createMesh(e,t){let r=this.device.createBuffer({size:t.vertices.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});this.device.queue.writeBuffer(r,0,t.vertices);let s=t.indices instanceof Uint16Array,o=Math.ceil(t.indices.byteLength/4)*4,i=this.device.createBuffer({size:o,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),a=new Uint8Array(o);a.set(new Uint8Array(t.indices.buffer,t.indices.byteOffset,t.indices.byteLength)),this.device.queue.writeBuffer(i,0,a);let c;t.skin&&(c=this.device.createBuffer({size:t.skin.bends.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(c,0,t.skin.bends)),this.meshes.set(e,{vertices:r,indices:i,skin:c,indexFormat:s?"uint16":"uint32",indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t?.vertices.destroy(),t?.indices.destroy(),t?.skin?.destroy(),this.meshes.delete(e)}target(e,t,r){let s=`${e}${t}x${r}`,o=this.targets.get(s);if(o)return this.targets.delete(s),this.targets.set(s,o),o.used=this.frame,o;let{device:i}=this,a=e==="many"?Cn:1,{RENDER_ATTACHMENT:c,TEXTURE_BINDING:l}=GPUTextureUsage,u=e==="many"?c:c|l,d=e==="many"||e==="scene"?l:0,h=i.createTexture({size:[t,r],format:ye,sampleCount:a,usage:u}),g=e==="many"||e==="scene"||e==="mirror"||e==="beyond"?i.createTexture({size:[t,r],format:Ut,sampleCount:a,usage:c|d}):void 0,f=h.createView(),p=w=>i.createBindGroup({layout:this.compositeLayout,entries:[{binding:0,resource:{buffer:this.compositeUniforms}},{binding:1,resource:f},{binding:2,resource:w}]}),b=()=>i.createBindGroup({layout:this.sourceLayout,entries:[{binding:0,resource:f},{binding:1,resource:this.linearClamp}]}),y=e==="many"?void 0:{composite:[p(this.nearestClamp),p(this.linearClamp)],finish:b()};o={view:f,color:h,depth:g,groups:y,used:this.frame},this.targets.set(s,o);for(let[w,v]of this.targets){if(this.targets.size<=Pl)break;v.used!==this.frame&&(v.color.destroy(),v.depth?.destroy(),this.targets.delete(w))}return o}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){if(!this.ctx)throw new Error("WebGPU backend has no canvas context");this.outW=e,this.outH=t,this.outputTexture=this.ctx.getCurrentTexture(),this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++,this.device.pushErrorScope("validation")}compositePipeline(e,t){let r=`${e}-${t}`,s=this.compositePipelines.get(r);return s||(s=this.makeComposite(e,t),this.compositePipelines.set(r,s)),s}composite(e,t,r,s="over"){let{picture:o}=this;if(o){let i=this.target(this.side,o.width,o.height),a=s==="evened"||o.smooth&&t.color.height!==i.color.height;this.lay(e,t,i.view,this.compositePipeline("picture",s),[-1,-1,1,1],a)}else this.lay(e,t,this.canvasView(),this.compositePipeline("canvas",s),r,s==="evened")}goOn(e){let t=this.picture,{side:r,outputCleared:s}=this;if(this.picture=e,this.side="picture",this.outputCleared=!1,!t||!s)return;let o=this.device.createCommandEncoder({label:"go-on"}),i=this.target(r,t.width,t.height),a=e?this.target("picture",e.width,e.height).view:this.canvasView();this.show(o,i,t,a,e),this.device.queue.submit([o.finish()])}show(e,t,r,s,o){let i=this.compositePipeline(o?"picture":"canvas",r.enlarged?"enlarged":"over");this.lay(e,t,s,i,o?[-1,-1,1,1]:r.rect,r.smooth)}canvasView(){if(!this.outputTexture)throw new Error("beginFrame was not called");return this.outputTexture.createView()}lay(e,t,r,s,o,i){this.device.queue.writeBuffer(this.compositeUniforms,0,new Float32Array(o));let a=e.beginRenderPass({colorAttachments:[{view:r,loadOp:this.outputCleared?"load":"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});this.outputCleared=!0,a.setPipeline(s),a.setBindGroup(0,t.groups?.composite[i?1:0]),a.draw(4),a.end()}clearValue(e){if(e===void 0)return{r:0,g:0,b:0,a:0};let[t,r,s,o]=Er(e);return{r:t*o,g:r*o,b:s*o,a:o}}spritePass({batch:e,width:t,height:r,filter:s,clear:o,textureFor:i,rect:a}){let{header:c}=e,l=this.target("pass",t,r),u=this.device.queue;u.writeBuffer(this.spriteUniforms,0,new Float32Array([c.virtualWidth,c.virtualHeight,s==="smooth"?1:0,0]));let d=this.device.createCommandEncoder({label:"sprites"}),h=d.beginRenderPass({colorAttachments:[{view:l.view,loadOp:"clear",clearValue:this.clearValue(o),storeOp:"store"}]});if(e.indexCount>0){let m=e.vertexCount*Ue,g=this.spriteVertices.ensure(m),f=this.spriteIndices.ensure(e.indexCount*4);u.writeBuffer(g,0,e.vertices.buffer,0,m),u.writeBuffer(f,0,e.indices.buffer,0,e.indexCount*4),h.setVertexBuffer(0,g),h.setIndexBuffer(f,"uint32");let p=s!=="none"&&e.rects?this.smoothPipelines:this.spritePipelines;if(s!=="none"&&e.rects){let b=e.vertexCount*lt,y=this.rects.ensure(b);u.writeBuffer(y,0,e.rects.buffer,0,b),h.setVertexBuffer(1,y)}h.setBindGroup(0,this.spriteUniformGroup);for(let b of e.batches){let y=this.textures.get(i(b.atlasId));y&&(y.spriteGroup??=this.device.createBindGroup({layout:this.spriteTexLayout,entries:[{binding:0,resource:y.texture.createView()},{binding:1,resource:this.nearestClamp}]}),h.setPipeline(p[b.blend]??p[0]),h.setBindGroup(1,y.spriteGroup),h.drawIndexed(b.indexCount,1,b.firstIndex))}}h.end(),this.composite(d,l,a),u.submit([d.finish()])}scenePass(e){let t=this.target("scene",e.width,e.height),r=e.antialias?this.target("many",e.width,e.height):void 0,s=r?Cn:1,o=this.device.queue;o.writeBuffer(this.frameUniforms[0],0,e.frameUniforms),this.giveDraws(e);let i=this.device.createCommandEncoder({label:"scene3d"}),a=this.noShadow;e.shadowSize>0&&(a=this.shadows(e.shadowSize),this.drawDepth(i,a,e,"sun",1));let c=this.clearValue(e.clear),l={};if(e.mirrored){let{width:m,height:g,here:f,beyond:p}=e.mirrored,b=(y,w,v)=>{let S=this.target(y,m,g);o.writeBuffer(this.frameUniforms[w],0,v);let k=i.beginRenderPass({colorAttachments:[{view:S.view,loadOp:"clear",clearValue:c,storeOp:"store"}],depthStencilAttachment:{view:S.depth.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});return k.setBindGroup(0,this.frameWith(1,{numbers:w,shadows:a})),this.drawRuns(k,e,e.runs[y],({bent:x})=>({job:"mirrored",samples:1,bent:x,twoSides:!0})),this.drawThrough(k,e,y,1),e.billboards&&y==="mirror"&&this.drawBillboards(k,e.billboards,e,1),k.end(),S};l.here=b("mirror",1,f),l.beyond=p&&b("beyond",2,p)}let u=(r??t).depth,d=!e.contact;d||this.drawDepth(i,u,e,"first",s);let h=i.beginRenderPass({colorAttachments:[r?{view:r.view,resolveTarget:t.view,loadOp:"clear",clearValue:c,storeOp:"discard"}:{view:t.view,loadOp:"clear",clearValue:c,storeOp:"store"}],depthStencilAttachment:d?{view:u.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}:{view:u.createView(),depthReadOnly:!0}});h.setBindGroup(0,this.frameWith(s,{shadows:a,...l,...!d&&{far:u}})),d&&this.drawFirst(h,e,s,!0),this.drawRuns(h,e,e.runs.here,({bent:m,doubleSided:g,holes:f})=>({job:"colour",samples:s,bent:m,twoSides:g,holes:f})),this.drawThrough(h,e,"here",s),e.billboards&&this.drawBillboards(h,e.billboards,e,s),h.end(),this.composite(i,t,e.rect,e.evened?"evened":"over"),o.submit([i.finish()]),this.warm(s,d)}giveDraws(e){let t=this.device.queue,r=e.drawCount*Ce,s=this.drawUniforms.ensure(Math.max(Ce,r));r>0&&t.writeBuffer(s,0,e.drawUniforms.buffer,e.drawUniforms.byteOffset,r);let o=e.boneCount*Oe*4,i=this.bones.ensure(o);o>0&&t.writeBuffer(i,0,e.bones.buffer,e.bones.byteOffset,o),!(this.drawGroupBuffers[0]===s&&this.drawGroupBuffers[1]===i)&&(this.drawGroup=this.device.createBindGroup({layout:this.drawLayout,entries:[{binding:0,resource:{buffer:s}},{binding:1,resource:{buffer:i}}]}),this.drawGroupBuffers=[s,i])}shadows(e){return this.shadowMap?.width===e?this.shadowMap:(this.shadowMap?.destroy(),this.shadowMap=this.device.createTexture({size:[e,e],format:Ut,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),this.shadowMap)}drawDepth(e,t,r,s,o){let i=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:t.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});i.setBindGroup(0,this.frameWith(o)),s==="first"?this.drawFirst(i,r,o,!1):this.drawRuns(i,r,r.runs.sun,({bent:a,holes:c})=>({job:"sun",samples:o,bent:a,twoSides:!0,holes:c})),i.end()}drawFirst(e,t,r,s){this.drawRuns(e,t,t.runs.first,({bent:o,doubleSided:i,holes:a})=>({job:"first",samples:r,bent:o,twoSides:i,holes:a,inside:s}))}drawThrough(e,t,r,s){this.drawRuns(e,t,t.runs.through[r],o=>({job:o.clear,samples:s,bent:o.bent,twoSides:o.doubleSided}))}drawRuns(e,t,r,s){if(r.length===0)return;e.setBindGroup(2,this.drawGroup);let o={};for(let{kind:i,at:a,count:c}of r){let l=this.meshes.get(i.meshHandle);if(!l)continue;let u=this.pipeline(s(i)),d=this.pictures(i,t.smooth);u!==o.pipeline&&e.setPipeline(u),d!==o.group&&e.setBindGroup(1,d),l!==o.mesh&&(e.setVertexBuffer(0,l.vertices),l.skin&&e.setVertexBuffer(1,l.skin),e.setIndexBuffer(l.indices,l.indexFormat)),o={pipeline:u,group:d,mesh:l},e.drawIndexed(l.indexCount,c,0,0,a)}}pictures(e,t){let r=e.textureHandle&&this.textures.get(e.textureHandle)||this.white,s=t&&r!==this.white,o=e.glowHandle?this.textures.get(e.glowHandle):void 0,i=e.detailHandle?this.textures.get(e.detailHandle):void 0,a=((o?e.glowHandle:0)*2097152+(i?e.detailHandle:0))*2+(s?1:0),c=r.sceneGroups.get(a);return c||(c=this.device.createBindGroup({layout:this.meshTexLayout,entries:[{binding:0,resource:r.texture.createView()},{binding:1,resource:s?r.repeat?this.filteredRepeat:this.filteredClamp:r.repeat?this.nearestRepeat:this.nearestClamp},{binding:2,resource:(o?.texture??this.black).createView()},{binding:3,resource:(i?.texture??this.black).createView()},{binding:4,resource:this.filteredRepeat}]}),r.sceneGroups.set(a,c)),c}drawBillboards(e,t,r,s){let o=this.boards(s),i=t.vertexCount*Be,a=this.loose.ensure(i);this.device.queue.writeBuffer(a,0,t.vertices.buffer,0,i),e.setVertexBuffer(0,a);let c=[this.nearestClamp,this.linearClamp,this.nearestRepeat,this.linearRepeat];for(let l of t.batches){let u=(r.smooth?1:0)+(l.repeat?2:0),d=l.atlasId===0?this.white:this.textures.get(r.textureFor(l.atlasId));d&&(d.boardGroups[u]??=this.device.createBindGroup({layout:this.boardTexLayout,entries:[{binding:0,resource:d.texture.createView()},{binding:1,resource:c[u]}]}),e.setPipeline(o[l.blend]??o[0]),e.setBindGroup(1,d.boardGroups[u]),e.draw(l.indexCount,1,l.firstIndex))}}lightsPass(e){let t=this.target("pass",e.width,e.height),r=this.device.queue;r.writeBuffer(this.lightsUniforms,0,new Float32Array([e.virtualWidth,e.virtualHeight,0,0]));let s=this.device.createCommandEncoder({label:"lights2d"}),o=s.beginRenderPass({colorAttachments:[{view:t.view,loadOp:"clear",clearValue:this.clearValue((e.ambient|4278190080)>>>0),storeOp:"store"}]});if(e.vertexCount>0){let i=e.vertexCount*28,a=this.spriteVertices.ensure(i);r.writeBuffer(a,0,e.vertices.buffer,0,i),o.setPipeline(this.lightsPipeline),o.setBindGroup(0,this.lightsGroup),o.setVertexBuffer(0,a),o.draw(e.vertexCount)}o.end(),this.composite(s,t,e.rect,"light"),r.submit([s.finish()])}finishPass({uniforms:e,glow:t}){let{picture:r,device:s}=this;if(!r)throw new Error("a finish needs a picture");let o=s.queue,i=s.createCommandEncoder({label:"finish"}),a=this.target(this.side,r.width,r.height),c=(h,m,g,f)=>{let p=i.beginRenderPass({colorAttachments:[{view:h.view,loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});p.setPipeline(m),p.setBindGroup(0,g.groups?.finish),p.setBindGroup(1,f),p.draw(4),p.end()};if(!this.outputCleared){let h={r:0,g:0,b:0,a:1};i.beginRenderPass({colorAttachments:[{view:a.view,loadOp:"clear",clearValue:h,storeOp:"store"}]}).end(),this.outputCleared=!0}let l=a;if(t){let h=this.target("glow",t.width,t.height),m=this.target("blur",t.width,t.height),g=(f,p,b,y)=>{let w=this.stepGroups[f];return o.writeBuffer(w.buffer,0,new Float32Array([p,b,y,0])),w.group};c(h,this.brightPipeline,a,g(0,1/t.width,1/t.height,t.threshold)),c(m,this.blurPipeline,h,g(1,t.stride/t.width,0,0)),c(h,this.blurPipeline,m,g(2,0,t.stride/t.height,0)),l=h}this.side=this.side==="picture"?"other":"picture";let u=this.target(this.side,r.width,r.height);o.writeBuffer(this.finishUniforms,0,e);let d=s.createBindGroup({layout:this.finishLayout,entries:[{binding:0,resource:{buffer:this.finishUniforms}},{binding:1,resource:l.view}]});c(u,this.finishPipeline,a,d),o.submit([i.finish()])}async endFrame(e){let t=this.outputTexture;if(!t){await this.device.popErrorScope();return}let r=this.wrong;this.wrong=void 0;let s=this.device.createCommandEncoder({label:"end-frame"}),{picture:o}=this;if(o&&this.outputCleared){let f=this.target(this.side,o.width,o.height);this.outputCleared=!1,this.show(s,f,o,this.canvasView(),void 0)}this.outputCleared||s.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]}).end();let i,a=this.outW,c=this.outH,l=Math.ceil(a*4/256)*256;e&&(i=this.device.createBuffer({size:l*c,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),s.copyTextureToBuffer({texture:t},{buffer:i,bytesPerRow:l},[a,c])),this.device.queue.submit([s.finish()]),this.outputTexture=void 0;let u=this.device.popErrorScope().then(f=>f?.message);if(!i){if(u.then(f=>{this.wrong??=f},()=>{}),r!==void 0)throw oi(r);return}let d=r??await u;if(d!==void 0)throw i.destroy(),oi(d);await i.mapAsync(GPUMapMode.READ);let h=new Uint8Array(i.getMappedRange()),m=new Uint8Array(a*c*4),g=this.format==="bgra8unorm";for(let f=0;f<c;f++)for(let p=0;p<a;p++){let b=f*l+p*4,y=(f*a+p)*4;m[y]=h[b+(g?2:0)],m[y+1]=h[b+1],m[y+2]=h[b+(g?0:2)],m[y+3]=255}return i.unmap(),i.destroy(),{width:a,height:c,data:m}}async isLost(){return this.lostReason||await new Promise(e=>setTimeout(e,Tl)),this.lostReason!==void 0}destroy(){this.destroyed=!0,this.device.destroy()}};function ii(n){if(n.length===0)return[0,0,0,0];let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let a=0;a<n.length;a+=9)for(let c=0;c<3;c++){let l=n[a+c];l<e[c]&&(e[c]=l),l>t[c]&&(t[c]=l)}let[r,s,o]=e.map((a,c)=>(a+t[c])/2),i=0;for(let a=0;a<n.length;a+=9)i=Math.max(i,(n[a]-r)**2+(n[a+1]-s)**2+(n[a+2]-o)**2);return[r,s,o,Math.sqrt(i)]}var Rl=1.05;function Ur(n,e,t=new Float32Array(24)){let r=o=>[0,1,2,3].map(i=>[0,1,2,3].reduce((a,c)=>a+n[c*4+o]*e[i*4+c],0)),s=r(3);for(let o=0;o<3;o++){let i=r(o);for(let[a,c]of[1,-1].entries()){let l=s.map((d,h)=>d*(o<2?Rl:1)+c*i[h]),u=Math.hypot(l[0],l[1],l[2])||1;t.set(l.map(d=>d/u),(o*2+a)*4)}}return t}function ai(n){let e=0;for(let t=0;t<12;t+=4){let r=0;for(let s=0;s<12;s+=4)r+=Math.abs(n[t]*n[s]+n[t+1]*n[s+1]+n[t+2]*n[s+2]);e=Math.max(e,r)}return Math.sqrt(e)}function ci(n,e){let[t,r,s,o]=n;return[e[0]*t+e[4]*r+e[8]*s+e[12],e[1]*t+e[5]*r+e[9]*s+e[13],e[2]*t+e[6]*r+e[10]*s+e[14],o*ai(e)]}function ui(n,e,t){let r=new Float32Array(t.length/16);for(let s=0;s<n.length/9;s++){let[o,i,a]=[n[s*9],n[s*9+1],n[s*9+2]];for(let c=0;c<4;c++){if(e[s*8+4+c]===0)continue;let l=e[s*8+c],u=l*16,d=0;for(let h=0;h<3;h++)d+=(t[u+h]*o+t[u+4+h]*i+t[u+8+h]*a+t[u+12+h])**2;d>r[l]&&(r[l]=d)}}return r.map(Math.sqrt)}var Mr=new Float32Array(16);function li(n,e,t){let r=[1/0,1/0,1/0],s=[-1/0,-1/0,-1/0];for(let c=0;c<t.length;c++){if(t[c]===0)continue;for(let u=0;u<12;u++)Mr[u%4*4+(u>>2)]=n[(e+c)*12+u];let l=t[c]*ai(Mr);for(let u=0;u<3;u++)r[u]=Math.min(r[u],Mr[12+u]-l),s[u]=Math.max(s[u],Mr[12+u]+l)}let[o,i,a]=r.map((c,l)=>(c+s[l])/2);return[o,i,a,Math.hypot(s[0]-o,s[1]-i,s[2]-a)]}function di(n,[e,t,r,s]){for(let o=0;o<24;o+=4)if(n[o]*e+n[o+1]*t+n[o+2]*r+n[o+3]<-s)return!1;return!0}var _l=/swiftshader|llvmpipe|softpipe|basic render|software/i,Gn=n=>_l.test(n);function hi(n){let e=n.trim().replace(/, or similar$/,""),t=/^ANGLE \((.*)\)$/s.exec(e)?.[1],s=(t===void 0?e:t.split(", ")[1]??t).replace(/^ANGLE Metal Renderer: /,"").replace(/\s*\(0x[\da-f]+\)/gi,"").replace(/\s+Direct3D.*$/,"").replace(/\/PCIe.*$/,"").replace(/\((R|TM)\)/g,"").replace(/\s+/g," ").trim();return/[a-z]{2}/i.test(s)&&!/^(WebKit WebGL|Mozilla|Generic Renderer)$/i.test(s)?s:void 0}var ft=n=>!/Windows/.test(n);function Nn(n){try{let e=document.createElement("canvas").getContext("webgl2",n?{powerPreference:n}:{});if(!e)return;let t=e.getExtension("WEBGL_debug_renderer_info"),r=String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER));return e.getExtension("WEBGL_lose_context")?.loseContext(),hi(r)}catch{return}}function fi(n,e,t,r,s,o=!1){let i=s[0]>0&&s[1]>0?s[0]/s[1]:t/r,a=Math.min(e/r,n/(r*i))+1e-9,c=a>=1&&!o,l=c?Math.floor(a):a-1e-9,u=Math.round(r*l),d=Math.round(r*l*i);return{x:Math.floor((n-d)/2),y:Math.floor((e-u)/2),width:d,height:u,scale:l,integer:c}}var mi=.95;function Ul(n){return n.kind===te.Scene3D?n.offset+128:n.kind===te.Sprites2D||n.kind===te.Lights2D?n.offset:void 0}function pi(n,e){let t=Math.min(1,e/Math.max(1,n.height),4096/Math.max(1,n.width));return{width:Math.max(1,Math.round(n.width*t)),height:Math.max(1,Math.round(n.height*t)),less:t}}function gi(n,e,t,r){let s,o={width:0,height:0},i=!1,a=!1;for(let y of n.passes){y.kind===te.Finish&&(a=!0);let w=Ul(y);if(w===void 0)continue;s??=w,y.flags&ze.Window&&(i=!0);let v={width:n.view.getUint16(w,!0),height:n.view.getUint16(w+2,!0)};v.width*v.height>o.width*o.height&&(o=v)}if(s===void 0)return{shown:void 0,rect:[-1,-1,1,1],window:{...e},picture:void 0,over:void 0};let[c,l,u,d]=[0,2,4,6].map(y=>n.view.getUint16(s+y,!0)),h=fi(e.width,e.height,c,l,[u,d],r||i),m=[h.x/e.width*2-1,1-(h.y+h.height)/e.height*2,(h.x+h.width)/e.width*2-1,1-h.y/e.height*2],{less:g,...f}=pi(h,t.maxLines),p=i&&g<mi,b=a||i&&g<1?{...i?f:o,rect:m,smooth:i,enlarged:p}:void 0;return{shown:h,rect:m,window:f,picture:b,over:p?Dl(n,f,h,m,t):void 0}}var Fl=(n,e)=>n.view.getUint32(e.offset+24,!0)>0;function Dl(n,e,t,r,s){let{passes:o}=n,i=o.map(m=>m.kind).lastIndexOf(te.Scene3D),a=o.findIndex((m,g)=>g>i&&m.kind===te.Sprites2D&&(m.flags&ze.Window)!==0&&Fl(n,m));if(i<0||a<0)return;let{less:c,...l}=pi(t,s.letterLines);if(l.height<=e.height)return;let u=[...o.keys()].filter(m=>m>a&&o[m].kind===te.Finish),d=u.length===1&&Ll(n,o[u[0]])?u[0]:void 0,h=c<1||u.length>0&&d===void 0;return{from:a,size:l,picture:h?{...l,rect:r,smooth:!0,enlarged:c<mi}:void 0,early:d}}function Ll(n,e){let{glow:t,vignette:r,bars:s,fade:o,palette:i}=_t(n,e);return t===0&&r===0&&s===0&&o===0&&i.length===0}var st={low:{maxLines:600,letterLines:1080,shadows:!0,glow:!0,antialias:"after",mirrorLines:0,rays:0,contact:!1,lampRays:0,finer:1,lamps:6,detail:!1,near:.4},light:{maxLines:1080,letterLines:1440,shadows:!0,glow:!0,antialias:!0,mirrorLines:360,rays:0,contact:!1,lampRays:0,finer:1,lamps:8,detail:!0,near:1},full:{maxLines:1440,letterLines:2160,shadows:!0,glow:!0,antialias:!0,mirrorLines:540,rays:8,contact:!0,lampRays:10,finer:1,lamps:16,detail:!0,near:1},top:{maxLines:2160,letterLines:2160,shadows:!0,glow:!0,antialias:!0,mirrorLines:1080,rays:16,contact:!0,lampRays:18,finer:2,lamps:16,detail:!0,near:1}};var Il=180,Bl=4096;function bi(n,e,t){for(let r=e;r<n.length;r+=t)if(n[r]<255)return!0;return!1}var Ol=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],Cl=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],Ft=class n{resources=new Ar;limits;atlasGrids=new Map;batcher=new wr;frameUniforms=new Float32Array(Ye/4);mirrorUniforms=[new Float32Array(Ye/4),new Float32Array(Ye/4)];drawUniforms=new Float32Array(0);draw=lo();rests=new Map;balls=new Map;reaches=new Map;holes={mesh:new Set,texture:new Set};details=new Map;bones=new Float32Array(0);boards=new yr;finishUniforms=new Float32Array(576/4);things=[];packed=new Float32Array(0);warnedKinds=new Set;drawn=0;backend;diagnostics;canvas;onWarning;shown;fit=!1;quality={...st.full};constructor(e,t,r,s,o){this.backend=e,this.diagnostics=t,this.canvas=r,this.onWarning=s,this.limits=o}static async create(e,t={}){let r=t.backend??"auto",s=[],o=d=>{s.push(d),(t.onWarning??(h=>console.warn(`retro32: ${h}`)))(d)},i={onError:o,onLost:d=>{o(d),t.onLost?.(d)}},a=t.card&&ft(navigator.userAgent)?t.card:void 0,c,l;if(r!=="webgl2")try{c=await _r.create(e,i,a)}catch(d){if(l=d instanceof Error?d.message:String(d),r==="webgpu")throw new Error(`WebGPU was requested but failed: ${l}`);o(`WebGPU unavailable (${l}); falling back to WebGL2`)}c||(c=Tr.create(e,i,a));let u={requested:r,backend:c.name,notes:c.notes,warnings:s};return l!==void 0&&(u.fallbackReason=l),new n(c,u,e,o,t.limits??{})}get lost(){return this.backend.lostReason}isLost(){return this.backend.isLost()}hasResource(e,t){return this.resources.has(e,t)}idle(e,t){return Math.max(0,this.drawn-(this.resources.get(e,t)?.used??0))}get resourceCount(){return this.resources.size}get cachedTargets(){return this.backend.cachedTargets}createAtlas(e,t){Ln(t.image),t.grid&&Yo(t.grid,t.image);let r=this.resources.prepare("atlas",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,!1,!1),this.resources.commit(r),this.atlasGrids.set(e,t.grid)}destroyAtlas(e){let t=this.resources.destroy("atlas",e);this.backend.destroyTexture(t.handle),this.atlasGrids.delete(e)}atlasFrame(e,t){let r=this.atlasGrids.get(e);if(!r)throw new Z(`atlas ${e} has no grid`);let s=Zo(r,t);if(!s)throw new Z(`atlas ${e} has no frame ${t}`);return s}createTexture(e,t){Ln(t.image);let r=this.resources.prepare("texture",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,t.repeat,!0),this.resources.commit(r),bi(t.image.data,3,4)&&this.holes.texture.add(e),t.detail&&this.details.set(e,t.detail)}destroyTexture(e){this.backend.destroyTexture(this.resources.destroy("texture",e).handle),this.forgetTexture(e)}forgetTexture(e){this.holes.texture.delete(e),this.details.delete(e)}createMesh(e,t){Ko(t);let r=this.resources.prepare("mesh",e,0,0);this.backend.createMesh(r.handle,t),this.resources.commit(r),t.skin?(this.rests.set(e,t.skin.rest.slice()),this.reaches.set(e,ui(t.vertices,t.skin.bends,t.skin.rest))):this.balls.set(e,ii(t.vertices)),bi(new Uint8Array(t.vertices.buffer,t.vertices.byteOffset,t.vertices.byteLength),35,36)&&this.holes.mesh.add(e)}destroyMesh(e){this.backend.destroyMesh(this.resources.destroy("mesh",e).handle),this.forgetMesh(e)}forgetMesh(e){this.rests.delete(e),this.reaches.delete(e),this.balls.delete(e),this.holes.mesh.delete(e)}letGo(e,t){let{handle:r}=this.resources.letGo(e,t);if(e==="mesh"){this.backend.destroyMesh(r),this.forgetMesh(t);return}this.backend.destroyTexture(r),e==="atlas"?this.atlasGrids.delete(t):this.forgetTexture(t)}resetSession(){for(let e of this.resources.entries())e.kind==="mesh"?this.backend.destroyMesh(e.handle):this.backend.destroyTexture(e.handle);this.atlasGrids.clear(),this.rests.clear(),this.reaches.clear(),this.balls.clear(),this.holes={mesh:new Set,texture:new Set},this.details.clear(),this.fit=!1,this.resources.resetSession()}get picture(){return this.shown}drawScene(e,t,r,s,o){let i=this.resources,a=(t.flags&ze.Smooth)!==0,c=Array.from({length:Math.min(r.lightCount,this.quality.lamps)},(x,A)=>fo(e,t,A));this.quality.mirrorLines===0&&(r.wet.strength=0),r.shadowSize=this.quality.shadows?Math.max(r.shadowSize,Math.min(r.shadowSize*this.quality.finer,Bl)):0,Po(r,this.frameUniforms,s.width,s.height,c,this.quality.rays);let l=Fn(r),u={here:Ur(r.projection,r.view),sun:l?Ur(Cl,this.frameUniforms.subarray(xr,xr+16)):void 0,mirror:Ur(r.projection,Un(r.view,r.wet.height))},d=0,h=Ce/4;this.packed.length<r.count*h&&(this.packed=new Float32Array(Math.max(16,r.count)*h),this.drawUniforms=new Float32Array(this.packed.length)),this.things.length=0;let m=!1,g=!1,f=!1,p=go(e,t),b=0;for(let x=0;x<r.count;x++){ho(e,t,x,this.draw);let A=kn(this.draw.flags),P=A===void 0?void 0:this.rests.get(this.draw.meshId),U=this.around(this.draw,p,A),_=this.quality.detail?this.details.get(this.draw.textureId):void 0,B=_&&i.get("texture",_.texture);if(B&&(B.used=this.drawn),Mo(this.draw,this.packed,x*h,b,_o(U,c),B&&_),A!==void 0&&P){let Se=b+P.length/16;if(this.bones.length<Se*Oe){let Ie=new Float32Array(Math.max(64,Se*2)*Oe);Ie.set(this.bones),this.bones=Ie}Uo(p,A,P,this.bones,b*Oe),b=Se}let G=(this.draw.flags&ue.OtherSide)!==0;G?g=!0:this.draw.skin&255&&(f=!0),this.draw.flags&ue.Window&&(m=!0);let ee=Se=>!U||!Se||di(Se,U),z={here:ee(u.here),sun:ee(u.sun),mirror:ee(u.mirror)};!G&&!z.here&&d++;let O=Rt(this.draw.flags),F=O==="glass"||O==="light"?O:void 0,[N,R,D,H]=U??[this.draw.model[12],this.draw.model[13],this.draw.model[14],0],be=-(r.view[2]*N+r.view[6]*R+r.view[10]*D+r.view[14]),_e=this.holes.mesh.has(this.draw.meshId)||this.holes.texture.has(this.draw.textureId)||this.draw.tint>>>24<128;this.things.push({meshHandle:i.get("mesh",this.draw.meshId)?.handle??0,textureHandle:this.draw.textureId?i.get("texture",this.draw.textureId)?.handle??0:0,bent:P!==void 0,doubleSided:(this.draw.flags&ue.DoubleSided)!==0,casts:(this.draw.flags&ue.Unlit)===0&&!F,clear:F,holes:_e,glowHandle:this.draw.glowId?i.get("texture",this.draw.glowId)?.handle??0:0,detailHandle:B?.handle??0,beyond:G,seen:z,far:be,near:be-H})}To(this.frameUniforms,e.frame%216e3/60,m&&g);let y=this.quality.contact&&f&&(r.flags&Me.PixelLight)!==0&&(r.flags&Me.Lighting)!==0;this.frameUniforms[47]=y?1+this.quality.lampRays:0;let w=r.wet.strength>0||m,{order:v,runs:S}=ko(this.things,{mirrored:w,beyond:m&&g});v.forEach((x,A)=>{this.drawUniforms.set(this.packed.subarray(x*h,(x+1)*h),A*h)});let k=e.passes.find(x=>x.kind===te.Effects3D);return this.backend.scenePass({...s,clear:t.flags&ze.ClearColor?t.clearRgba:void 0,frameUniforms:this.frameUniforms,drawUniforms:this.drawUniforms,drawCount:v.length,runs:S,bones:this.bones,boneCount:b,billboards:this.boards.build(e,t,r,x=>i.get("atlas",x),a,k&&wo(e,k)),textureFor:x=>i.get("atlas",x)?.handle??0,smooth:a,antialias:this.quality.antialias===!0&&(r.flags&Me.Antialias)!==0,evened:this.quality.antialias==="after"&&(r.flags&Me.Antialias)!==0,shadowSize:l?r.shadowSize:0,contact:y,mirrored:w?this.mirrored(r.wet.height,s,m&&g):void 0,rect:o}),{culled:d,orders:S.here.length+S.through.here.length}}around(e,t,r){let s=r===void 0?void 0:this.reaches.get(e.meshId);if(s)return li(t,r,s);let o=this.balls.get(e.meshId);if(!o)return;let i=ci(o,e.model),a=Rt(e.flags)==="solid"?e.skin>>>24:0;return a?[i[0],i[1],i[2],i[3]+.5*a/255]:i}mirrored(e,t,r){let s=Math.min(t.height,Math.max(t.height/2,270),this.quality.mirrorLines||Il),o={width:Math.max(1,Math.round(t.width*s/t.height)),height:Math.max(1,Math.round(s))},[i,a]=this.mirrorUniforms;return Mn(this.frameUniforms,i,e,o,!1),r&&Mn(this.frameUniforms,a,e,o,!0),{...o,here:i,beyond:r?a:void 0}}drawLights(e,t,r,s){let o=yo(e,t),i=new Float32Array(o.count*6*7),a=Math.cos(-o.rotation),c=Math.sin(-o.rotation),l=0;for(let m=0;m<o.count;m++){let g=vo(e,t,m),f=(g.x-o.cameraX)*o.zoom,p=(g.y-o.cameraY)*o.zoom,b=f*a-p*c+o.virtualWidth/2,y=f*c+p*a+o.virtualHeight/2,w=g.radius*o.zoom,[v,S,k]=ke(g.color);for(let[x,A]of Ol)i.set([b+x*w,y+A*w,x,A,v*g.intensity,S*g.intensity,k*g.intensity],l),l+=7}let{virtualWidth:u,virtualHeight:d,ambient:h}=o;return this.backend.lightsPass({...r,virtualWidth:u,virtualHeight:d,ambient:h,vertices:i,vertexCount:o.count*6,rect:s}),o.count}drawFinish(e,t,{width:r,height:s,smooth:o},i){let a=_t(e,t);if(i){let{grain:d,seed:h}=_t(e,i);Object.assign(a,{grain:d,seed:h})}let c=this.quality.glow&&a.glow>0,l=this.finishUniforms.fill(0);l.set([c?a.glow:0,a.vignette,a.grain,a.fade]),l.set([a.palette.length,a.paletteMode,a.paletteDither,a.seed&65535],4),l.set(ke(a.fadeColor),8),l.set([r,s,o?Math.max(1,Math.round(s/360)):1,a.bars],12),a.palette.forEach((d,h)=>{l.set(ke(d),16+h*4)});let u;if(c){let d=Math.max(1,Math.min(Math.ceil(s/2),270,Math.ceil(8/Math.max(.01,a.glowSize))));u={width:Math.max(1,Math.round(r*d/s)),height:d,stride:a.glowSize*d/8,threshold:a.glowThreshold}}this.backend.finishPass({uniforms:l,glow:u})}async render(e,t={}){let r=performance.now();if(this.drawn=r,this.backend.lostReason)return{ok:!1,error:this.backend.lostReason,lost:!0};let s=this.resources,o,i=no(e,{hasResource:(v,S)=>{let k=s.get(v,S);return k?(k.used=r,!0):(o={kind:v,id:S},!1)},atlasSize:v=>s.get("atlas",v),meshBones:v=>(this.rests.get(v)?.length??0)/16,limits:this.limits});if(!i.ok)return{ok:!1,error:i.error,...o?{missing:o}:{}};let a=i.packet,c=this.canvas.width,l=this.canvas.height,u={passes:0,skippedPasses:0,sprites:0,spriteBatches:0,spritesCulled:0,draws3d:0,orders3d:0,culled3d:0,billboards:0,lights:0,cpuMs:0},d,{shown:h,rect:m,window:g,picture:f,over:p}=gi(a,{width:c,height:l},this.quality,this.fit);this.shown=h??this.shown,this.backend.beginFrame(c,l,f);let b=f,y=p?.early===void 0?void 0:a.passes[p.early];try{for(let[v,S]of a.passes.entries()){if(v===p?.from&&(y&&b&&this.drawFinish(a,y,b),y=void 0,b=p.picture,this.backend.goOn(b)),v===p?.early){u.passes++;continue}let k=(S.flags&ze.Window)!==0,x=(A,P)=>k?p&&v>=p.from?p.size:g:{width:A,height:P};if(S.kind===te.Sprites2D){let P=(S.flags&ze.Smooth)!==0?"smooth":k?"sharp":"none",U=this.batcher.build(a,S,G=>s.get("atlas",G),P!=="none"),_=U.header,B=S.flags&ze.ClearColor?S.clearRgba:void 0;(U.batches.length>0||B!==void 0)&&this.backend.spritePass({batch:U,...x(_.virtualWidth,_.virtualHeight),filter:P,clear:B,textureFor:G=>s.get("atlas",G)?.handle??0,rect:m}),u.sprites+=_.count,u.spriteBatches+=U.batches.length,u.spritesCulled+=U.culled,u.passes++}else if(S.kind===te.Scene3D){let A=uo(a,S),{culled:P,orders:U}=this.drawScene(a,S,A,x(A.internalWidth,A.internalHeight),m);u.culled3d+=P,u.orders3d+=U,u.draws3d+=A.count,u.billboards+=A.billboardCount,u.lights+=A.lightCount,u.passes++}else if(S.kind===te.Effects3D)u.billboards+=a.view.getUint32(S.offset,!0),u.passes++;else if(S.kind===te.Lights2D){let A=S.offset;u.lights+=this.drawLights(a,S,x(a.view.getUint16(A,!0),a.view.getUint16(A+2,!0)),m),u.passes++}else S.kind===te.Finish?(b&&this.drawFinish(a,S,b,y),y=void 0,u.passes++):(u.skippedPasses++,this.warnedKinds.has(S.kind)||(this.warnedKinds.add(S.kind),this.onWarning(`${Js[S.kind]} is not implemented yet; pass skipped`)))}}catch(v){d=v}u.cpuMs=performance.now()-r;let w;try{w=await this.backend.endFrame(t.capture===!0&&d===void 0)}catch(v){d??=v}if(d!==void 0){let v=d instanceof Error?d.message:String(d);return await this.isLost()?{ok:!1,error:v,lost:!0}:(this.onWarning(`frame ${a.frame} failed: ${v}`),{ok:!1,error:v})}return w?{ok:!0,stats:u,pixels:w}:{ok:!0,stats:u}}destroy(){this.backend.destroy()}};var wi=4294967295,Gl=36/4;function yi(n,e){let t=new ArrayBuffer(n.length*36),r=new Float32Array(t),s=new Uint32Array(t);return n.forEach((o,i)=>{let a=i*Gl;r.set([o.p[0],o.p[1],o.p[2],o.n[0],o.n[1],o.n[2],o.uv[0],o.uv[1]],a),s[a+8]=o.color>>>0}),{vertices:r,indices:n.length>65535?new Uint32Array(e):new Uint16Array(e)}}function vi(n=[]){let e=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]],t=[],r=[];return e.forEach(([s,o,i],a)=>{let c=n[a]??wi,l=(d,h)=>[0,1,2].map(m=>(s[m]+o[m]*d+i[m]*h)*.5),u=t.length;t.push({p:l(-1,-1),n:s,uv:[0,1],color:c},{p:l(1,-1),n:s,uv:[1,1],color:c},{p:l(1,1),n:s,uv:[1,0],color:c},{p:l(-1,1),n:s,uv:[0,0],color:c}),r.push(u,u+1,u+2,u,u+2,u+3)}),yi(t,r)}function xi(n=8,e=8){let t=[],r=[],s=n+1;for(let o=0;o<=n;o++)for(let i=0;i<=n;i++)t.push({p:[i/n-.5,0,o/n-.5],n:[0,1,0],uv:[i/n*e,o/n*e],color:wi});for(let o=0;o<n;o++)for(let i=0;i<n;i++){let a=o*s+i;r.push(a,a+s,a+s+1,a,a+s+1,a+1)}return yi(t,r)}var Ae=class{data;width;height;constructor(e,t){this.width=e,this.height=t,this.data=new Uint8Array(e*t*4)}set(e,t,r){e<0||t<0||e>=this.width||t>=this.height||this.data.set(r,(t*this.width+e)*4)}rect(e,t,r,s,o){let i=Math.round(e),a=Math.round(t);for(let c=0;c<s;c++)for(let l=0;l<r;l++)this.set(i+l,a+c,o)}ellipse(e,t,r,s,o){for(let i=Math.floor(t-s);i<=Math.ceil(t+s);i++)for(let a=Math.floor(e-r);a<=Math.ceil(e+r);a++){let c=(a+.5-e)/r,l=(i+.5-t)/s;c*c+l*l<=1&&this.set(a,i,o)}}get(e,t){return this.data[(t*this.width+e)*4+3]}outline(e,t,r,s,o){let i=[];for(let a=t;a<t+s;a++)for(let c=e;c<e+r;c++){if(this.get(c,a)!==0)continue;[[1,0],[-1,0],[0,1],[0,-1]].some(([u,d])=>{let h=c+u,m=a+d;return h>=e&&m>=t&&h<e+r&&m<t+s&&this.get(h,m)!==0})&&i.push([c,a])}for(let[a,c]of i)this.set(a,c,o)}},Si=[24,16,40,255],$n=[248,196,144,255],Ei=[64,40,120,255],ki=[228,52,60,255],Ai=[160,28,52,255],Nl=[40,40,56,255],Pi=[56,96,200,255],Ti=[72,48,32,255],ve=[255,255,255,255];function _i(){let n=new Ae(128,32),e=[[-3,3],[0,0],[3,-3],[0,0]],t=[0,-1,0,-1];for(let r=0;r<4;r++){let s=r*32,o=t[r],[i,a]=e[r];n.rect(s+12+i,21+o,3,7,Pi),n.rect(s+17+a,21+o,3,7,Pi),n.rect(s+11+i,28,4,3,Ti),n.rect(s+17+a,28,4,3,Ti),n.rect(s+11,12+o,10,9,ki),n.rect(s+11,12+o,2,9,Ai),n.rect(s+11,19+o,10,2,Nl),n.rect(s+8-i/1.5,13+o,3,7,ki),n.rect(s+21+a/1.5,13+o,3,7,Ai),n.rect(s+8-i/1.5,20+o,3,2,$n),n.rect(s+21+a/1.5,20+o,3,2,$n),n.rect(s+12,4+o,8,8,$n),n.rect(s+11,2+o,10,4,Ei),n.rect(s+11,5+o,2,3,Ei),n.set(s+18,7+o,Si),n.rect(s+13,3+o,6,1,ve),n.outline(s,0,32,32,Si)}return n}function Mi(){let n=new Ae(64,16),e=[72,200,88,255],t=[40,140,72,255],r=[148,92,52,255],s=[108,64,40,255];n.rect(0,0,16,16,r),n.rect(0,0,16,4,e);for(let o=0;o<16;o+=3)n.set(o,4,t);for(let[o,i]of[[3,8],[10,11],[6,13],[13,7]])n.rect(o,i,2,1,s);n.rect(16,0,16,16,r);for(let[o,i]of[[18,2],[26,5],[21,9],[29,12],[17,14]])n.rect(o,i,2,1,s);for(let o=0;o<16;o++){let i=Math.round(8+6*Math.sin(o/16*Math.PI));n.rect(32+o,16-i,1,i,ve)}for(let o=0;o<8;o++)n.set(55,4+o,ve),n.set(52+o,7,ve);return n.rect(54,6,3,3,ve),n.set(55,2,[255,255,255,160]),n.set(55,13,[255,255,255,160]),n.set(50,7,[255,255,255,160]),n.set(61,7,[255,255,255,160]),n}function Ui(){let n=new Ae(32,32),e=[196,136,64,255],t=[132,84,40,255],r=[92,56,28,255];n.rect(0,0,32,32,e);for(let s=0;s<32;s+=8)n.rect(0,s,32,1,t);n.rect(0,0,32,3,r),n.rect(0,29,32,3,r),n.rect(0,0,3,32,r),n.rect(29,0,3,32,r);for(let s=3;s<29;s++)n.set(s,s,r),n.set(s+1,s,r);for(let[s,o]of[[1,1],[30,1],[1,30],[30,30]])n.set(s,o,[220,220,220,255]);return n}function Fi(){let n=new Ae(16,16),e=[90,160,110,255],t=[60,110,90,255];for(let r=0;r<16;r++)for(let s=0;s<16;s++)n.set(s,r,s>>3^r>>3?e:t);for(let r=0;r<16;r++)n.set(r,0,[120,190,130,255]);return n}var Di=[24,16,40,255],Li=[248,200,56,255],Ri=[200,136,32,255],Wn=[255,240,160,255];function Ii(){let n=new Ae(160,32),e=[72,200,88,255],t=[136,232,112,255],r=[40,140,72,255],s=[148,92,52,255],o=[108,64,40,255],i=[180,120,72,255];n.rect(0,0,32,32,s);for(let g of[15,23,31])n.rect(0,g,32,1,o);for(let[g,f]of[[16,9],[8,16],[24,16],[0,24],[16,24]])n.rect(g,f,1,7,o);for(let[g,f]of[[4,12],[21,11],[12,19],[28,20],[5,27],[22,28]])n.rect(g,f,2,1,i);n.rect(0,0,32,6,e),n.rect(0,0,32,1,t);let a=[2,1,3,1,2,0,1,2];for(let g=0;g<32;g++){let f=a[g%8];n.rect(g,6,1,f,e),n.set(g,6+f,r)}let c=[150,150,170,255];n.rect(32,0,32,32,c),n.rect(32,0,32,2,[200,200,215,255]),n.rect(32,0,2,32,[200,200,215,255]),n.rect(32,30,32,2,[90,90,110,255]),n.rect(62,0,2,32,[90,90,110,255]);for(let g=0;g<6;g++)n.set(44+g,10+(g>>1),[110,110,130,255]);let l=[164,104,56,255],u=[120,72,36,255];n.rect(64,3,32,8,l),n.rect(64,7,32,1,u),n.rect(64,3,1,8,u),n.rect(80,3,1,8,u),n.rect(64,11,32,1,[92,56,28,255]),n.rect(64,0,32,3,e),n.rect(64,0,32,1,t);for(let g=64;g<96;g+=2)n.set(g,3,r);let d=[40,140,72,255],h=[72,184,88,255];n.ellipse(106,25,8,7,d),n.ellipse(118,25,8,7,d),n.ellipse(112,21,9,8,d),n.rect(99,26,26,6,d),n.ellipse(110,19,4,3,h),n.ellipse(104,24,3,2,h),n.ellipse(119,23,3,2,h),n.outline(96,0,32,32,Di);let m=[200,220,248,255];return n.ellipse(144,21,12,3,m),n.ellipse(138,18,7,5,ve),n.ellipse(150,18,7,5,ve),n.ellipse(144,13,8,7,ve),n.outline(128,0,32,32,[112,144,216,255]),n}function Bi(){let n=new Ae(64,16),e=[6.5,4.5,1.5,4.5];for(let t=0;t<4;t++){let r=t*16+8,s=e[t];n.ellipse(r,8,s,7,Ri),s>2&&n.ellipse(r,8,s-1.25,5.75,Li),t===0&&n.rect(r-1,5,2,6,Ri),(t===0||t===1)&&n.rect(Math.round(r-s/2),4,1,4,Wn),t===3&&n.rect(Math.round(r+s/2)-1,4,1,4,Wn),n.outline(t*16,0,16,16,[88,48,0,255])}return n}function Oi(){let n=new Ae(64,48),e=[232,56,56,255],t=[255,128,112,255],r=[176,32,48,255];for(let s=0;s<2;s++){let o=s*32;n.rect(o+3,6,2,42,[232,232,240,255]),n.rect(o+4,6,1,42,[150,150,170,255]),n.ellipse(o+4,4,2.5,2.5,Li),n.set(o+3,3,Wn);let i=a=>Math.round(1.5*Math.sin(a/21*Math.PI*2+s*Math.PI)*(a/21));for(let a=0;a<22;a++){let c=7+i(a);n.rect(o+5+a,c,1,14,e),n.set(o+5+a,c,t),n.set(o+5+a,c+13,r)}n.ellipse(o+16,14+i(11),3,3,ve),n.outline(o,0,32,48,Di)}return n}var $l="0123456789/!-: ABCDEFGHIJKLMNOPQRSTUVWXYZ",zl={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],"/":[0,1,2,4,8,16,0],"!":[4,4,4,4,4,0,4],"-":[0,0,0,31,0,0,0],":":[0,12,12,0,12,12,0]," ":[0,0,0,0,0,0,0],A:[14,17,17,17,31,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[28,18,17,17,17,18,28],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,17,10,4,4,4],Z:[31,1,2,4,8,16,31]},Ci=[32,32,56,255];function Vn(n,e,t,r,s,o,i){let a=zl[e];if(!a)throw new Error(`no glyph for ${JSON.stringify(e)}`);for(let[c,l]of[[s,()=>i],[0,o]])a.forEach((u,d)=>{for(let h=0;h<5;h++)u>>4-h&1&&n.rect(t+h*s+c,r+d*s+c,s,s,l(d))})}function zn(n,e,t,r,s,o){[...e].forEach((i,a)=>{Vn(n,i,t+(a*8+1)*s,r,s,o,Ci)})}function Gi(){let n=new Ae(128,24);return[...$l].forEach((e,t)=>{Vn(n,e,t%16*8+1,Math.floor(t/16)*8,1,()=>ve,Ci)}),n}function Ni(){let n=new Ae(96,64),e=t=>t<4?[255,232,120,255]:[255,176,32,255];return[..."CLEAR!"].forEach((t,r)=>{Vn(n,t,r*16+2,0,2,e,[64,32,16,255])}),zn(n,"PRESS ENTER",-1,16,1,()=>ve),zn(n,"GEMS",-1,32,1,()=>ve),zn(n,"COINS",-1,48,1,()=>ve),n}function $i(){let n=new Ae(128,16),e=r=>{let s=Math.min(1,Math.max(0,r));return s*s*(3-2*s)};return[(r,s)=>e(1-Math.hypot(r,s)),(r,s)=>Math.max(Math.abs(r),Math.abs(s))<.5?1:0,(r,s)=>e(1.4*(1-5*Math.abs(r*s)-.9*Math.hypot(r,s))),(r,s)=>.75*Math.max(...[[-.3,.2],[.35,.15],[0,-.3]].map(([o,i])=>e(1.5*(1-Math.hypot(r-o,s-i)/.65)))),(r,s)=>Math.abs(r)<.13&&Math.abs(s)<.8?1-.5*Math.max(0,-s):0,(r,s)=>Math.hypot(r*1.9-s*.5,s)<.75?Math.abs(r-s*.25)<.07?.6:1:0,(r,s)=>Math.hypot(r,s)<.8&&[0,1,2].some(o=>Math.abs(r*Math.sin(o*Math.PI/3)-s*Math.cos(o*Math.PI/3))<.1)?1:0,(r,s)=>e(1-Math.abs(Math.hypot(r,s)-.7)/.25)].forEach((r,s)=>{for(let o=0;o<16;o++)for(let i=0;i<16;i++)n.set(s*16+i,o,[255,255,255,Math.round(255*r((i-7.5)/8,(o-7.5)/8))])}),n}var Wi=[7,12],Dt=16,Wl=[["ABCDEFGHIJKLM",`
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
....... ..... ..... ..... .... ....... .... ..... #... ..... .. ....... ....... . ..... .... ...... .....`]],Vl={grave:["#.",".#"],acute:[".#","#."],circumflex:[".#.","#.#"],tilde:[".#.#","#.#."],dots:["#.#"],ring:[".#.","#.#",".#."],caron:["#.#",".#."],breve:["#..#",".##."],double:["#.#","#.#"],dot:["#"]},zi={cedilla:[".#","#."],ogonek:["#.",".#"],comma:["#","#"]},Hl=[["grave","\xC0A\xC8E\xCCI\xD2O\xD9U\xE0a\xE8e\xEC\u0131\xF2o\xF9u"],["acute","\xC1A\xC9E\xCDI\xD3O\xDAU\xDDY\xE1a\xE9e\xED\u0131\xF3o\xFAu\xFDy\u0106C\u0107c\u0143N\u0144n\u015AS\u015Bs\u0179Z\u017Az"],["circumflex","\xC2A\xCAE\xCEI\xD4O\xDBU\xE2a\xEAe\xEE\u0131\xF4o\xFBu"],["tilde","\xC3A\xD1N\xD5O\xE3a\xF1n\xF5o"],["dots","\xC4A\xCBE\xCFI\xD6O\xDCU\xE4a\xEBe\xEF\u0131\xF6o\xFCu\xFFy"],["ring","\xC5A\xE5a\u016EU\u016Fu"],["cedilla","\xC7C\xE7c\u015ES\u015Fs"],["ogonek","\u0104A\u0105a\u0118E\u0119e"],["caron","\u010CC\u010Dc\u010ED\u011AE\u011Be\u0147N\u0148n\u0158R\u0159r\u0160S\u0161s\u0164T\u017DZ\u017Ez"],["breve","\u011EG\u011Fg"],["double","\u0150O\u0151o\u0170U\u0171u"],["dot","\u0130I\u017BZ\u017Cz"],["comma","\u0218S\u0219s\u021AT\u021Bt"]];function Xl(){let n=new Map([[" ",{width:3,pixels:[]}]]);for(let[e,t]of Wl){let s=t.trim().split(`
`).map(o=>o.split(" "));[...e].forEach((o,i)=>{let a=[];s.forEach((c,l)=>{[...c[i]??""].forEach((u,d)=>{u==="#"&&a.push([d,l])})}),n.set(o,{width:s[0]?.[i]?.length??0,pixels:a})})}for(let[e,t]of Hl){let r=[...t];for(let s=0;s<r.length;s+=2){let[o,i]=[r[s],r[s+1]],a=n.get(i);if(!a)throw new Error(`no letter "${i}" to make "${o}" from`);let c=Object.hasOwn(zi,e),l=c?zi[e]:Vl[e],u=l[0]?.length??0,d=Math.min(...a.pixels.map(b=>b[1])),h=Math.max(a.width,u),m=Math.floor((h-a.width)/2),g=e==="ogonek"?h-u:Math.floor((h-u+(e==="acute"||e==="cedilla"?1:0))/2),f=c?7:Math.max(-3,d-1-l.length),p=a.pixels.map(([b,y])=>[b+m,y]);l.forEach((b,y)=>{[...b].forEach((w,v)=>{w==="#"&&p.push([v+Math.min(g,h-u),y+f])})}),n.set(o,{width:h,pixels:p})}}return n}var Hn=Xl(),Lt=[...Hn.keys()].sort((n,e)=>n.codePointAt(0)-e.codePointAt(0)),Fr={cell:Wi,columns:Dt,frames:Lt.length},Xn={chars:Lt.join(""),widths:Lt.map(n=>Hn.get(n).width),spacing:1,lineHeight:12};function Dr(){let[n,e]=Wi,[t,r]=[Dt*n,Math.ceil(Lt.length/Dt)*e],s=new Uint8Array(t*r*4);return Lt.forEach((o,i)=>{let[a,c]=[i%Dt*n,Math.floor(i/Dt)*e+3];for(let[l,u]of Hn.get(o).pixels){let d=((c+u)*t+a+l)*4;s.fill(255,d,d+4)}}),{width:t,height:r,data:s}}var It=" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\xA1\xA2\xA3\xA4\xA5\xA6\xA7\xA8\xA9\xAA\xAB\xAC\xAE\xAF\xB0\xB1\xB2\xB3\xB4\xB5\xB6\xB7\xB8\xB9\xBA\xBB\xBC\xBD\xBE\xBF\xC0\xC1\xC2\xC3\xC4\xC5\xC6\xC7\xC8\xC9\xCA\xCB\xCC\xCD\xCE\xCF\xD0\xD1\xD2\xD3\xD4\xD5\xD6\xD7\xD8\xD9\xDA\xDB\xDC\xDD\xDE\xDF\xE0\xE1\xE2\xE3\xE4\xE5\xE6\xE7\xE8\xE9\xEA\xEB\xEC\xED\xEE\xEF\xF0\xF1\xF2\xF3\xF4\xF5\xF6\xF7\xF8\xF9\xFA\xFB\xFC\xFD\xFE\xFF\u0100\u0101\u0102\u0103\u0104\u0105\u0106\u0107\u0108\u0109\u010A\u010B\u010C\u010D\u010E\u010F\u0110\u0111\u0112\u0113\u0114\u0115\u0116\u0117\u0118\u0119\u011A\u011B\u011C\u011D\u011E\u011F\u0120\u0121\u0122\u0123\u0124\u0125\u0126\u0127\u0128\u0129\u012A\u012B\u012C\u012D\u012E\u012F\u0130\u0131\u0132\u0133\u0134\u0135\u0136\u0137\u0138\u0139\u013A\u013B\u013C\u013D\u013E\u013F\u0140\u0141\u0142\u0143\u0144\u0145\u0146\u0147\u0148\u0149\u014A\u014B\u014C\u014D\u014E\u014F\u0150\u0151\u0152\u0153\u0154\u0155\u0156\u0157\u0158\u0159\u015A\u015B\u015C\u015D\u015E\u015F\u0160\u0161\u0162\u0163\u0164\u0165\u0166\u0167\u0168\u0169\u016A\u016B\u016C\u016D\u016E\u016F\u0170\u0171\u0172\u0173\u0174\u0175\u0176\u0177\u0178\u0179\u017A\u017B\u017C\u017D\u017E\u017F\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2022\u2026\u2039\u203A\u20AC\u2122\u2190\u2191\u2192\u2193\u25A0\u25B2\u25B6\u25BC\u25C0\u25CF\u2605\u2665\u2713",ql=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,333,556,556,556,556,260,556,333,737,370,556,584,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1e3,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500,667,556,667,556,667,556,722,500,722,500,722,500,722,500,722,615,722,556,667,556,667,556,667,556,667,556,667,556,778,556,778,556,778,556,778,556,722,556,722,556,278,278,278,278,278,278,278,222,278,278,735,444,500,222,667,500,500,556,222,556,222,556,292,556,334,556,222,722,556,722,556,722,556,604,723,556,778,556,778,556,778,556,1e3,944,722,333,722,333,722,333,667,500,667,500,667,500,667,500,611,278,611,375,611,278,722,556,722,556,722,556,722,556,722,556,722,556,944,722,667,500,667,611,500,611,500,611,500,222,556,1e3,222,222,222,333,333,333,556,350,1e3,333,333,556,1e3,1e3,500,1e3,500,604,990,917,990,917,604,1045,594,884],jl=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,333,556,556,556,556,280,556,333,737,370,556,584,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1e3,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556,722,556,722,556,722,556,722,556,722,556,722,556,722,556,722,719,722,611,667,556,667,556,667,556,667,556,667,556,778,611,778,611,778,611,778,611,722,611,722,611,278,278,278,278,278,278,278,278,278,278,785,556,556,278,722,556,556,611,278,611,278,611,385,611,479,611,278,722,611,722,611,722,611,708,723,611,778,611,778,611,778,611,1e3,944,722,389,722,389,722,389,667,556,667,556,667,556,667,556,611,333,611,479,611,333,722,611,722,611,722,611,722,611,722,611,722,611,944,778,667,556,667,611,500,611,500,611,500,278,556,1e3,278,278,278,500,500,500,556,350,1e3,333,333,556,1e3,1e3,500,1e3,500,604,990,917,990,917,604,1045,594,884],Kl=[250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,333,500,500,500,500,200,500,333,760,276,500,564,760,500,400,549,300,300,333,576,453,333,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,549,500,500,500,500,500,500,500,500,722,444,722,444,722,444,667,444,667,444,667,444,667,444,722,646,722,500,611,444,611,444,611,444,611,444,611,444,722,500,722,500,722,500,722,500,722,500,722,500,333,278,333,278,333,278,333,278,333,278,708,552,389,278,722,500,500,611,278,611,278,611,406,611,344,611,278,722,500,722,500,722,500,604,702,495,722,500,722,500,722,500,889,722,667,333,667,333,667,333,556,389,556,389,556,389,556,389,611,278,611,427,611,278,722,500,722,500,722,500,722,500,722,500,722,500,944,722,722,500,722,611,444,611,444,611,444,278,500,1e3,333,333,333,444,444,444,500,350,1e3,333,333,500,980,1e3,500,1e3,500,604,990,917,990,917,604,1045,594,884],Lr={sans:{size:48,css:'Arial, "Liberation Sans", Helvetica, sans-serif',widths:ql},"sans-bold":{size:48,css:'Arial, "Liberation Sans", Helvetica, sans-serif',widths:jl},serif:{size:80,css:'"Times New Roman", "Liberation Serif", Times, serif',widths:Kl}},Vi=Object.keys(Lr),ot=16;function qn({size:n,widths:e}){let t=Math.ceil(n*.08);return{cell:[Math.ceil(Math.max(...e)*n/1e3)+2*t,Math.ceil(n*1.24)],pad:t,base:Math.ceil(n*.98)}}function Hi(n){let e=Lr[n];return{grid:{cell:qn(e).cell,columns:ot,frames:It.length},font:{chars:It,widths:e.widths.map(t=>Math.round(t*e.size/1e3)),spacing:0,lineHeight:Math.round(e.size*1.2),shadow:Math.round(e.size/16)}}}function Yl(n,e){if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(n,e).getContext("2d",{willReadFrequently:!0})??void 0;if(typeof document>"u")return;let t=document.createElement("canvas");return Object.assign(t,{width:n,height:e}),t.getContext("2d",{willReadFrequently:!0})??void 0}function Xi(n){let e=Lr[n],{grid:t,font:r}=Hi(n),[s,o]=t.cell,[i,a]=[ot*s,Math.ceil(It.length/ot)*o],{pad:c,base:l}=qn(e),u=Yl(i,a);if(!u)return Zl(i,a,n);u.font=`${n==="sans-bold"?"bold ":""}${e.size}px ${e.css}`,u.fillStyle="#fff",[...It].forEach((m,g)=>{let[f,p]=[g%ot*s,Math.floor(g/ot)*o],b=u.measureText(m).width;u.save(),u.beginPath(),u.rect(f,p,s,o),u.clip(),u.translate(f+c,p+l),b>0&&u.scale(Math.min(1.5,Math.max(.6,r.widths[g]/b)),1),u.fillText(m,0,0),u.restore()});let{data:d}=u.getImageData(0,0,i,a),h=new Uint8Array(d.length).fill(255);for(let m=3;m<d.length;m+=4)h[m]=d[m];return{width:i,height:a,data:h}}function Zl(n,e,t){let r=Lr[t],{grid:s,font:o}=Hi(t),{pad:i,base:a}=qn(r),c=Dr(),l=[...Xn.chars],[u,d]=Fr.cell,h=new Uint8Array(n*e*4).map((g,f)=>f%4===3?0:255),m=Math.floor(r.size*.65/7);return[...It].forEach((g,f)=>{if(g===" ")return;let p=l.indexOf(l.includes(g)?g:"?"),b=Math.max(1,Math.min(m,Math.floor(o.widths[f]/Xn.widths[p]))),[y,w]=[f%ot*s.cell[0]+i,Math.floor(f/ot)*s.cell[1]+a-10*m],[v,S]=[p%Fr.columns*u,Math.floor(p/Fr.columns)*d];for(let k=0;k<d*m;k++)for(let x=0;x<u*b;x++){let A=(S+Math.floor(k/m))*c.width+v+Math.floor(x/b);c.data[A*4+3]>0&&(h[((w+k)*n+y+x)*4+3]=255)}}),{width:n,height:e,data:h}}var Ql=4294967295,qi=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],Jl=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],ed=(n,e)=>n[0]*e[0]+n[1]*e[1]+n[2]*e[2],td=n=>{let e=Math.hypot(n[0],n[1],n[2]);return[n[0]/e,n[1]/e,n[2]/e]};function ji(n,e,t){return td(Jl(qi(e,n),qi(t,n)))}function Ki(n){let e=36/4,t=new ArrayBuffer(n.length*3*36),r=new Float32Array(t),s=new Uint32Array(t);n.forEach((i,a)=>{let c=ji(i.p[0],i.p[1],i.p[2]);for(let l=0;l<3;l++){let u=(a*3+l)*e,d=i.p[l],h=i.uv?.[l]??[0,0];r.set([d[0],d[1],d[2],c[0],c[1],c[2],h[0],h[1]],u),s[u+8]=Ql}});let o=new Uint16Array(n.length*3);for(let i=0;i<o.length;i++)o[i]=i;return{vertices:r,indices:o}}function Yi(){let n=[0,1,0],e=[0,-1,0],t=[0,1,2,3].map(s=>[.6*Math.cos(s*Math.PI/2),0,.6*Math.sin(s*Math.PI/2)]),r=[];for(let s=0;s<4;s++){let o=t[s],i=t[(s+1)%4];for(let a of[n,e]){let c=[a,o,i],l=[(a[0]+o[0]+i[0])/3,(a[1]+o[1]+i[1])/3,(a[2]+o[2]+i[2])/3];ed(ji(...c),l)<0&&(c=[a,i,o]),r.push({p:c})}}return Ki(r)}function Zi(n=16){let e=[0,0,0],t=o=>{let i=o/n*Math.PI*2;return[.5*Math.cos(i),0,.5*Math.sin(i)]},r=o=>[.5+o[0],.5+o[2]],s=[];for(let o=0;o<n;o++){let i=[e,t(o+1),t(o)];s.push({p:i,uv:[r(i[0]),r(i[1]),r(i[2])]})}return Ki(s)}var Br=class extends Error{name="ModelFileError"},mt={bytes:16777216,vertices:2e5,triangles:2e5,bones:128},rd=1179937895,nd=1313821514,sd=5130562,od=1048576,Qi=5126,id=5121,Ir=5123,Ji=5125,Ve=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),W=n=>new Br(`this is not a model file of retro32 (${n}): bring in the glTF file again, which writes it as it has to be`);function ad(n){if(n.length<20)throw W("it is too short");let e=new DataView(n.buffer,n.byteOffset,n.byteLength);if(e.getUint32(0,!0)!==rd)throw W("it does not begin like a GLB file");if(e.getUint32(4,!0)!==2)throw W("it is not version 2");if(e.getUint32(8,!0)!==n.length)throw W("its length is not what it says");let t=e.getUint32(12,!0);if(e.getUint32(16,!0)!==nd||t%4!==0||t>n.length-20)throw W("its first part is damaged");let r;try{r=new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,20+t))}catch{throw W("its first part is not text")}let s=20+t;if(s===n.length)return{text:r,numbers:new Uint8Array(0)};if(n.length-s<8)throw W("its second part is damaged");let o=e.getUint32(s,!0);if(e.getUint32(s+4,!0)!==sd||o>n.length-s-8)throw W("its second part is damaged");return{text:r,numbers:n.subarray(s+8,s+8+o)}}var jn=class{accessors;views;numbers;constructor(e,t){this.accessors=Array.isArray(e.accessors)?e.accessors:[],this.views=Array.isArray(e.bufferViews)?e.bufferViews:[],this.numbers=t}count(e){let t=typeof e=="number"?this.accessors[e]:void 0,r=Ve(t)?t.count:void 0;if(typeof r!="number"||!Number.isInteger(r)||r<1||r>mt.triangles*3)throw W("a list has no proper length");return r}bytes(e,t,r,s,o){let i=this.count(e),a=this.accessors[e],c=a.componentType;if(!t.includes(c)||a.type!==r||(a.normalized??!1)!==o||a.sparse!==void 0||(a.byteOffset??0)!==0)throw W("a list is of another kind");let l=typeof a.bufferView=="number"?this.views[a.bufferView]:void 0;if(!Ve(l)||(l.buffer??0)!==0||l.byteStride!==void 0)throw W("a list is not where it has to be");let[u,d]=[l.byteOffset??0,l.byteLength],h=i*s*(c===Qi||c===Ji?4:c===Ir?2:1);if(typeof u!="number"||!Number.isInteger(u)||u<0||d!==h||u+h>this.numbers.length)throw W("a list goes beyond the end of the file");return{kind:c,data:new DataView(this.numbers.buffer,this.numbers.byteOffset+u,h)}}floats(e,t,r){let{data:s}=this.bytes(e,[Qi],t,r,!1),o=new Float32Array(s.byteLength/4);for(let i=0;i<o.length;i++){let a=s.getFloat32(i*4,!0);if(!Number.isFinite(a))throw W("it has a number that is none");o[i]=a}return o}small(e,t){let{data:r}=this.bytes(e,[id],"VEC4",4,t);return new Uint8Array(r.buffer,r.byteOffset,r.byteLength)}};function ea(n){if(n.length>mt.bytes)throw new Br(`a model file has at most ${mt.bytes/1048576} MB`);let{text:e,numbers:t}=ad(n);if(e.length>od)throw W("its first part is too long");let r;try{r=JSON.parse(e)}catch{throw W("its first part cannot be read")}if(!Ve(r)||!Ve(r.asset)||r.asset.version!=="2.0")throw W("it is not glTF 2.0");if(r.extensionsRequired!==void 0)throw W("it needs an extension");let s=r.meshes,[o]=Array.isArray(s)?s:[],[i,...a]=Ve(o)&&Array.isArray(o.primitives)?o.primitives:[];if(!Array.isArray(s)||s.length!==1||!Ve(i)||a.length>0||(i.mode??4)!==4||!Ve(i.attributes))throw W("it does not have one mesh of triangles");let c=new jn(r,t),{POSITION:l,NORMAL:u,TEXCOORD_0:d,COLOR_0:h,JOINTS_0:m,WEIGHTS_0:g}=i.attributes,f=c.count(l);if(f>mt.vertices)throw W(`it has more than ${mt.vertices} corners`);if([u,d,h,...m===void 0?[]:[m,g]].some(F=>c.count(F)!==f))throw W("its lists are not equally long");let[p,b,y]=[c.floats(l,"VEC3",3),c.floats(u,"VEC3",3),c.floats(d,"VEC2",2)],w=c.small(h,!0),v=36/4,S=new Float32Array(f*v),k=new Uint8Array(S.buffer);for(let F=0;F<f;F++)S.set(p.subarray(F*3,F*3+3),F*v),S.set(b.subarray(F*3,F*3+3),F*v+3),S.set(y.subarray(F*2,F*2+2),F*v+6),k.set(w.subarray(F*4,F*4+4),F*36+32);let x=c.bytes(i.indices,[Ir,Ji],"SCALAR",1,!1),A=c.count(i.indices);if(A%3!==0)throw W("its last triangle is not whole");let P=x.kind===Ir?new Uint16Array(A):new Uint32Array(A);for(let F=0;F<A;F++){let N=x.kind===Ir?x.data.getUint16(F*2,!0):x.data.getUint32(F*4,!0);if(N>=f)throw W("a triangle has a corner that is not there");P[F]=N}if(m===void 0)return{mesh:{vertices:S,indices:P},bones:[]};let U=Array.isArray(r.skins)?r.skins[0]:void 0,_=Array.isArray(r.nodes)?r.nodes:[];if(!Ve(U)||!Array.isArray(U.joints)||U.joints.length<1||U.joints.length>mt.bones)throw W("it bends, and has no bones");let B=U.joints.map(F=>{let N=typeof F=="number"?_[F]:void 0;if(!Ve(N)||typeof N.name!="string"||N.name===""||N.name.length>128)throw W("a bone has no name");return N.name});if(new Set(B).size!==B.length)throw W("two bones have one name");if(c.count(U.inverseBindMatrices)!==B.length)throw W("its bones have no place");let G=c.floats(U.inverseBindMatrices,"MAT4",16),[ee,z]=[c.small(m,!1),c.small(g,!0)],O=new Uint8Array(f*8);for(let F=0;F<f;F++){let N=0;for(let R=0;R<4;R++){let[D,H]=[ee[F*4+R],z[F*4+R]];if(D>=B.length)throw W("a corner hangs from a bone that is not there");O[F*8+R]=D,O[F*8+4+R]=H,N+=H}if(N!==255)throw W("a corner does not hang from its bones as a whole")}return{mesh:{vertices:S,indices:P,skin:{bends:O,rest:G}},bones:B}}var Kn=[137,80,78,71,13,10,26,10],ta={0:1,2:3,3:1,4:2,6:4},cd=new Uint32Array(256).map((n,e)=>{let t=e;for(let r=0;r<8;r++)t=t&1?3988292384^t>>>1:t>>>1;return t>>>0});function ra(n,e,t){let r=4294967295;for(let s=e;s<t;s++)r=cd[(r^n[s])&255]^r>>>8;return(r^4294967295)>>>0}var na=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],sa=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],oa=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],ia=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];function aa(n,e,t){let r=Math.abs(e-t),s=Math.abs(n-t),o=Math.abs(n+e-2*t);return r<=s&&r<=o?n:s<=o?e:t}function ca(n){let e=1,t=0;for(let r=0;r<n.length;){for(let s=Math.min(r+3800,n.length);r<s;r++)e+=n[r],t+=e;e%=65521,t%=65521}return(t<<16|e)>>>0}function ud(){return new Promise(n=>{let{port1:e,port2:t}=new MessageChannel;e.onmessage=()=>{e.close(),n()},t.postMessage(0)})}async function Or(n,e){let t=performance.now();for(;;){let r=n.next();if(r.done)return r.value;if(!(performance.now()-t<=5)){if(await ud(),!e())throw new Error("the game was closed");t=performance.now()}}}var Y=class extends Error{name="PngError"},ha={side:2048,bytes:17825792},ld={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]},dd=[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]],Ot=(n,e)=>(n[e]<<24|n[e+1]<<16|n[e+2]<<8|n[e+3])>>>0,hd=n=>Kn.every((e,t)=>n[t]===e);function fa(n,e){if(e+12>n.length)throw new Y("The picture file ends too early; it is damaged or was not copied completely.");let t=Ot(n,e),r=e+12+t;if(r>n.length)throw new Y("The picture file ends too early; it is damaged or was not copied completely.");let s=String.fromCharCode(...n.subarray(e+4,e+8));if(!/^[A-Za-z]{4}$/.test(s)||ra(n,e+4,r-4)!==Ot(n,r-4))throw new Y("The picture file is damaged (a checksum does not match).");return{type:s,start:e,end:r,data:n.subarray(e+8,r-4)}}function ma(n,e){if(!hd(n))throw new Y("This is not a PNG picture.");if(n.length>e.bytes)throw new Y(`The picture file is ${n.length} bytes; the most is ${e.bytes} (${Math.floor(e.bytes/1024)} KB).`);let t=fa(n,Kn.length),r=t.data;if(t.type!=="IHDR"||r.length!==13)throw new Y("The picture file does not start with its size, as a PNG has to.");let[s,o]=[Ot(r,0),Ot(r,4)],[i,a,c,l,u]=r.subarray(8);if(s<1||o<1)throw new Y("The picture has no size.");if(s>e.side||o>e.side)throw new Y(`The picture is ${s}x${o} pixels; the most is ${e.side}x${e.side}.`);if(!ld[a]?.includes(i)||c!==0||l!==0||u>1)throw new Y("The picture file says it is of a kind that PNG does not have.");return{chunk:t,header:{width:s,height:o,depth:i,colour:a,interlaced:u===1}}}function pa(n){let{width:e,height:t}=ma(n,ha).header;return{width:e,height:t}}function fd(n,e){let{chunk:t,header:r}=ma(n,e),s=[t],o=[],i,a;for(let u=t.end,d=t.type;;){let h=fa(n,u),m=h.type==="PLTE"||h.type==="tRNS"||h.type==="IDAT"||h.type==="IEND";if(!m&&(h.type.charCodeAt(0)&32)===0)throw new Y(`The picture file needs something this editor does not know ("${h.type}").`);if(h.type==="IDAT"){if(o.length>0&&d!=="IDAT")throw new Y("The picture file is damaged (its data is in pieces).");o.push(h.data)}else if(h.type==="PLTE"){if(i||o.length>0||h.data.length===0||h.data.length%3!==0||h.data.length>768)throw new Y("The picture file is damaged (its palette is wrong).");i=h.data}else if(h.type==="tRNS"){if(a||o.length>0)throw new Y("The picture file is damaged (its transparency is wrong).");a=h.data}if(m&&s.push(h),h.type==="IEND")break;d=h.type,u=h.end}let{colour:c}=r;if(o.length===0)throw new Y("The picture file has no picture in it.");if(c===3&&!i)throw new Y("The picture file is damaged (its palette is missing).");if(a&&(c===0?a.length!==2:c===2?a.length!==6:c!==3||a.length*3>(i?.length??0)))throw new Y("The picture file is damaged (its transparency is wrong).");let l=o[0];if(o.length>1){l=new Uint8Array(o.reduce((d,h)=>d+h.length,0));let u=0;for(let d of o)l.set(d,u),u+=d.length}return{...r,palette:i,alpha:a,packed:l,keep:s}}function*ga(n,e=ha){let t=fd(n,e),{width:r,height:s,depth:o,colour:i}=t,a=o*ta[i],c=(t.interlaced?dd:[[0,0,1,1]]).map(([g,f,p,b])=>({x:g,y:f,dx:p,dy:b,w:Math.ceil((r-g)/p),h:Math.ceil((s-f)/b)})).filter(g=>g.w>0&&g.h>0),l=c.reduce((g,f)=>g+f.h*(1+Math.ceil(f.w*a/8)),0),u=yield*wd(t.packed,l),d=new Uint8Array(r*s*4),h=Math.max(1,a>>3),m=0;for(let g of c){let f=Math.ceil(g.w*a/8),p=new Uint8Array(f);for(let b=0;b<g.h;b++){b%ua===ua-1&&(yield),p=md(u,m+b*(f+1),p,h);let y=m+b*(f+1)+1;pd(t,u,y,g.w,d,((g.y+b*g.dy)*r+g.x)*4,g.dx*4)}m+=g.h*(f+1)}return{width:r,height:s,data:d}}var ua=64,la=65536;function md(n,e,t,r){let s=t.length,o=n.subarray(e+1,e+1+s),i=n[e];if(i===1)for(let a=r;a<s;a++)o[a]=o[a]+o[a-r];else if(i===2)for(let a=0;a<s;a++)o[a]=o[a]+t[a];else if(i===3)for(let a=0;a<s;a++)o[a]=o[a]+((a<r?0:o[a-r])+t[a]>>1);else if(i===4)for(let a=0;a<s;a++){let c=a<r?0:o[a-r],l=t[a];o[a]=o[a]+aa(c,l,a<r?0:t[a-r])}else if(i!==0)throw new Y("The picture file is damaged (a line has an unknown filter).");return o}function pd(n,e,t,r,s,o,i){let{depth:a,colour:c,palette:l,alpha:u}=n,d=a===16,h=c===0||c===2?u:void 0,m=t,g=o,f=(b,y,w,v)=>{s[g]=b,s[g+1]=y,s[g+2]=w,s[g+3]=v,g+=i};if(c===0||c===3){if(!d){let b=(1<<a)-1,y=h?(h[0]<<8|h[1])&65535:-1;for(let w=0;w<r;w++){let v=w*a,S=e[t+(v>>3)]>>8-a-(v&7)&b;if(c===0){let k=S*255/b;f(k,k,k,S===y?0:255)}else{let k=S*3;if(!l||k>=l.length)throw new Y("The picture file is damaged (it uses a colour that is not in its palette).");f(l[k],l[k+1],l[k+2],u&&S<u.length?u[S]:255)}}return}for(let b=0;b<r;b++,m+=2){let y=e[m];f(y,y,y,h&&y===h[0]&&e[m+1]===h[1]?0:255)}return}let p=d?2:1;if(c===4){for(let b=0;b<r;b++,m+=2*p){let y=e[m];f(y,y,y,e[m+p])}return}if(c===6){for(let b=0;b<r;b++,m+=4*p)f(e[m],e[m+p],e[m+2*p],e[m+3*p]);return}for(let b=0;b<r;b++,m+=3*p){let y=h!==void 0;for(let w=0;h&&y&&w<3;w++)y=d?e[m+2*w]===h[2*w]&&e[m+2*w+1]===h[2*w+1]:h[2*w]===0&&e[m+w]===h[2*w+1];f(e[m],e[m+p],e[m+2*p],y?0:255)}}var me=()=>new Y("The picture file is damaged (its data cannot be unpacked)."),Cr=9,gd=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];function Bt(n){let e=new Uint16Array(16);for(let c of n)e[c]=e[c]+1;e[0]=0;let t=new Uint16Array(16),r=new Uint16Array(16),s=1,o=0;for(let c=1,l=0,u=0;c<16;c++){if(s=s*2-e[c],s<0)throw me();l=l+e[c-1]<<1,t[c]=l,r[c]=u,u+=e[c],o=u}if(s>0&&o>1)throw me();let i=new Uint16Array(o),a=new Uint16Array(1<<Cr);for(let c=0;c<n.length;c++){let l=n[c];if(l===0)continue;let u=t[l];if(t[l]=u+1,i[r[l]]=c,r[l]=r[l]+1,l>Cr)continue;let d=0;for(let h=0;h<l;h++)d|=(u>>h&1)<<l-1-h;for(;d<1<<Cr;d+=1<<l)a[d]=c<<4|l}return{fast:a,count:e,symbols:i}}var da;function bd(){return da??={lengths:Bt(new Uint8Array(288).map((n,e)=>e<144?8:e<256?9:e<280?7:8)),distances:Bt(new Uint8Array(32).fill(5))},da}var Zn=class{bytes;at;hold=0;have=0;constructor(e,t){this.bytes=e,this.at=t}fill(){for(;this.have<=16;)this.hold|=(this.at<this.bytes.length?this.bytes[this.at]:0)<<this.have,this.at++,this.have+=8}drop(e){if(this.hold>>>=e,this.have-=e,this.at-(this.have>>3)>this.bytes.length)throw me()}take(e){this.fill();let t=this.hold&(1<<e)-1;return this.drop(e),t}symbol(e){this.fill();let t=e.fast[this.hold&(1<<Cr)-1];if(t!==0)return this.drop(t&15),t>>4;for(let r=1,s=0,o=0,i=0;r<16;r++){s|=this.hold>>r-1&1;let a=e.count[r];if(s-o<a)return this.drop(r),e.symbols[i+s-o];i+=a,o=o+a<<1,s<<=1}throw me()}bytesOf(e){let t=this.wholeByte();if(t+e>this.bytes.length)throw me();return this.at=t+e,this.bytes.subarray(t,t+e)}wholeByte(){return this.at-=this.have>>3,this.hold=0,this.have=0,this.at}};function*wd(n,e){let[t=0,r=0]=n;if(n.length<6||(t&15)!==8||t>>4>7||(t*256+r)%31!==0||(r&32)!==0)throw me();let s=new Uint8Array(e),o=new Zn(n,2),i=0,a=la;for(let c=!1;!c;){i>=a&&(yield,a=i+la),c=o.take(1)===1;let l=o.take(2);if(l===0){let[d,h,m,g]=o.bytesOf(4),f=d|h<<8;if((f^65535)!==(m|g<<8))throw me();if(i+f>e)throw Yn();s.set(o.bytesOf(f),i),i+=f;continue}if(l===3)throw me();let u=l===1?bd():yd(o);for(;;){let d=o.symbol(u.lengths);if(d<256){if(i>=e)throw Yn();s[i++]=d;continue}if(d===256)break;let h=sa[d-257];if(h===void 0)throw me();let m=na[d-257]+o.take(h),g=o.symbol(u.distances),f=ia[g];if(f===void 0)throw me();let p=oa[g]+o.take(f);if(p>i)throw me();if(i+m>e)throw Yn();for(let b=i+m;i<b;i++)s[i]=s[i-p]}}if(i!==e)throw new Y("The picture file is damaged (part of the picture is missing).");if(ca(s)!==Ot(o.bytesOf(4),0))throw me();return s}var Yn=()=>new Y("The picture file is damaged (it holds more than the size of the picture says).");function yd(n){let[e,t,r]=[n.take(5)+257,n.take(5)+1,n.take(4)+4];if(e>286||t>30)throw me();let s=new Uint8Array(19);for(let a=0;a<r;a++)s[gd[a]]=n.take(3);let o=Bt(s),i=new Uint8Array(e+t);for(let a=0;a<e+t;){let c=n.symbol(o);if(c<16){i[a++]=c;continue}if(c===16&&a===0)throw me();let l=c===16?i[a-1]:0,u=c===16?3+n.take(2):c===17?3+n.take(3):11+n.take(7);if(a+u>e+t)throw me();i.fill(l,a,a+u),a+=u}if(i[256]===0)throw me();return{lengths:Bt(i.subarray(0,e)),distances:Bt(i.subarray(e))}}var Nr=["cube","sphere","cylinder","cone","capsule"],vd=8,Qn=(n,e,t)=>n+(e-n)*t,pt=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],ba=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],Gr=n=>Math.hypot(n[0],n[1],n[2]),ya=n=>{let e=Gr(n);return e>0?[n[0]/e,n[1]/e,n[2]/e]:[0,1,0]};function wa(n){let e=t=>Number.parseInt(n.slice(t,t+2),16);return[e(1),e(3),e(5),n.length>7?e(7):255]}var Jn=class{corners=[];indices=[];add(e){let t=e.filter((o,i)=>Gr(pt(o.p,e[(i+1)%e.length].p))>1e-9);if(t.length<3)return;let r=va(t);if(Gr(r)<1e-12)return;let s=this.corners.length;for(let o of t)this.corners.push({p:o.p,uv:o.uv,n:o.n??ya(r)});for(let o=2;o<t.length;o++)this.indices.push(s,s+o-1,s+o)}pack(e,t=[]){let r=wa(t[0]??"#ffffff"),s=t[1]===void 0?r:wa(t[1]),o=36/4,i=new ArrayBuffer(this.corners.length*36),a=new Float32Array(i),c=new Uint8Array(i);return this.corners.forEach(({p:l,n:u,uv:d},h)=>{a.set([...l,...u,...d],h*o);let m=Math.min(Math.max(l[1]/e+.5,0),1);for(let g=0;g<4;g++)c[h*36+32+g]=Math.round(Qn(s[g],r[g],m))}),{vertices:a,indices:new Uint16Array(this.indices)}}};function va([n,e,t,r]){return!n||!e||!t?[0,0,0]:r?ba(pt(t.p,n.p),pt(r.p,e.p)):ba(pt(e.p,n.p),pt(t.p,n.p))}function es(n,e={}){let{size:t=[1,1,1],segments:r=vd,smooth:s=!1,colors:o}=e,i=e.taper??(n==="cone"?[0,0]:[1,1]),[,a]=t,c=(u,d,h)=>{let m=d+.5;return[u*t[0]*Qn(1,i[0],m),d*a,h*t[2]*Qn(1,i[1],m)]},l=new Jn;return n==="cube"?xd(l,c):kd(l,c,Sd(n,t,r),r,s),l.pack(a,o)}function xd(n,e){let t=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];for(let[r,s,o]of t){let i=(a,c)=>{let[l,u,d]=[0,1,2].map(h=>(r[h]+s[h]*a+o[h]*c)/2);return{p:e(l,u,d),uv:[(a+1)/2,(1-c)/2]}};n.add([i(-1,-1),i(1,-1),i(1,1),i(-1,1)])}}function Sd(n,[e,t,r],s){if(n==="cylinder"||n==="cone")return[{y:-.5,width:0},{y:-.5,width:1,edge:!0},{y:.5,width:1,edge:!0},{y:.5,width:0}];let o=Math.max(1,Math.round(s/4)),i=n==="sphere"?.5:Math.min(Math.min(e,r)/2/t,.5),a=[];for(let l=0;l<=o;l++){let u=l/o*(Math.PI/2);a.push({y:-.5+i*(l===o?1:1-Math.cos(u)),width:l===0?0:Math.sin(u)})}let c=a.map(({y:l,width:u})=>({y:-l,width:u})).reverse();return[...a,...i<.5?c:c.slice(1)]}function Ed(n){let e=Array.from({length:n},(i,a)=>{let c=(a-.5)/n*Math.PI*2;return[Math.sin(c),-Math.cos(c)]}),t=i=>{let a=e.map(u=>u[i]),[c,l]=[Math.min(...a),Math.max(...a)];return u=>(u-c)/(l-c)-.5},[r,s]=[t(0),t(1)],o=e.map(i=>[r(i[0]),s(i[1])]);return[...o,o[0]]}function kd(n,e,t,r,s){let o=Ed(r),i=t.map(({y:f,width:p})=>o.map(([b,y])=>e(b*p,f,y*p))),a=f=>t[f].y===t[f+1].y,c=i.slice(1).map((f,p)=>a(p)?0:Gr(pt(f[0],i[p][0]))),l=c.reduce((f,p)=>f+p,0),u=i.map((f,p)=>1-c.slice(0,p).reduce((b,y)=>b+y,0)/l),d=(f,p)=>{let b=(y,w)=>{let v=i[y][w],[S,k]=o[w],{width:x}=t[y];return{p:v,uv:a(f)?[.5+S*x,.5+k*x*(f===0?-1:1)]:[1-w/r,u[y]]}};return[b(f,p+1),b(f,p),b(f+1,p),b(f+1,p+1)]},h=t.length-1,m=Array.from({length:h},(f,p)=>Array.from({length:r},(b,y)=>va(d(p,y)))),g=(f,p,b)=>{let y=t[f].edge?[b]:[f-1,f].filter(S=>S>=0&&S<h),w=[0,0,0],v=t[f].width===0;for(let S of y)for(let k of v?o.slice(1).keys():[(p+r-1)%r,p%r]){let x=m[S][k];for(let A=0;A<3;A++)w[A]=w[A]+x[A]}return ya(w)};for(let f=0;f<h;f++)for(let p=0;p<r;p++){let b=d(f,p);if(s)for(let[y,[w,v]]of[[f,p+1],[f,p],[f+1,p],[f+1,p+1]].entries())b[y].n=g(w,v,f);n.add(b)}}var xa=n=>n.grid?.frames??n.rects?.length??0;function Sa(n,e){if(n.grid){let{cell:a,columns:c,frames:l}=n.grid,[u,d]=n.grid.origin??[0,0],h=u+Math.min(c,l)*a[0],m=d+Math.ceil(l/c)*a[1];return h<=e.width&&m<=e.height?void 0:`${l} frames of ${a[0]}x${a[1]}, ${c} to a row, starting at ${u},${d}, need ${h}x${m} pixels`}let t=(n.rects??[]).findIndex(([a,c,l,u])=>a+l>e.width||c+u>e.height);if(t<0)return;let[r,s,o,i]=n.rects[t];return`frame ${t} (${o}x${i} at ${r},${s}) reaches ${r+o}x${s+i}`}function Ea(n,e){let t=new Map(Object.entries(e).map(([s,o])=>[Number.parseInt(s.slice(1),16),Number.parseInt(o.slice(1),16)])),r=n.data.slice();for(let s=0;s<r.length;s+=4){let o=t.get(r[s]<<16|r[s+1]<<8|r[s+2]);o!==void 0&&(r[s]=o>>16,r[s+1]=o>>8&255,r[s+2]=o&255)}return{...n,data:r}}var xe=n=>({type:"image",create:n}),gt=n=>({type:"mesh",create:n}),ts=new Map([["builtin:hero",xe(_i)],["builtin:tiles",xe(Mi)],["builtin:level",xe(Ii)],["builtin:coin",xe(Bi)],["builtin:flag",xe(Oi)],["builtin:font",xe(Gi)],["builtin:letters",xe(Dr)],...Vi.map(n=>[`builtin:${n}`,xe(()=>Xi(n))]),["builtin:banner",xe(Ni)],["builtin:particles",xe($i)],["builtin:crate",xe(Ui)],["builtin:checker",xe(Fi)],["builtin:cube",gt(()=>vi())],["builtin:plane",gt(()=>xi(16,16))],["builtin:gem",gt(Yi)],["builtin:disc",gt(()=>Zi(16))],...Nr.filter(n=>n!=="cube").map(n=>[`builtin:${n}`,gt(()=>es(n))])]);function Ad(n){return Nr.find(e=>n===`builtin:${e}`)}function Pd({source:n,shape:e}){let t=ts.get(n);if(t?.type!=="mesh")throw new Error(t?"is an image, not a mesh":`there is no mesh "${n}"`);if(!e)return t.create();let r=Ad(n);if(!r)throw new Error(`${n} has no shape to change; these have: ${Nr.map(s=>`builtin:${s}`).join(", ")}`);return es(r,e)}var rs=n=>n.kind==="atlas"||n.kind==="texture"||n.kind==="mesh";function Td(n,{bones:e}){let t=n.joints??[];if(!(t.length===e.length&&t.every((r,s)=>r===e[s])))return`the model bends with ${e.length} bones, and the project names ${t.length===e.length?"others":t.length}: bring the figure in again`}function ka(n){let e=n.length+1;return n.map((t,r)=>[r+1,...t.kind==="atlas"?Object.keys(t.palettes??{}).map(()=>e++):[]])}function Aa(n,e){let t=n.detail&&e(n.detail.texture);return n.detail&&t?{texture:t,size:n.detail.size,strength:n.detail.strength??1}:void 0}function Pa(n,e,[t=0,...r],{picture:s,model:o,detail:i}){let a=`asset "${e.id}" (${e.source})`,c=s?xe(()=>s):o?gt(()=>o.mesh):ts.get(e.source);if(!c&&e.source.startsWith("assets/"))throw new Error(`${a}: the ${e.kind==="mesh"?"model":"picture"} is not there`);if(!c)throw new Error(`${a}: unknown source; built-in sources are ${[...ts.keys()].join(", ")}`);try{if(e.kind==="mesh"){let h=o&&Td(e,o);if(h)throw new Error(h);let m=o?o.mesh:Pd(e);return n.createMesh(t,m),m.vertices.byteLength+m.indices.byteLength+(m.skin?.bends.byteLength??0)}if(c.type!=="image")throw new Error(`is a mesh, not an image for a ${e.kind}`);if(e.kind!=="atlas"){let h=c.create();return n.createTexture(t,{image:h,repeat:e.repeat??!0,detail:i}),Math.ceil(h.data.byteLength*4/3)}if(xa(e)===0)throw new Error("atlas has no frames (a grid or a list of rects)");let l=c.create(),u=Sa(e,l);if(u)throw new Error(`${u}, and the picture is ${l.width}x${l.height}`);n.createAtlas(t,{image:l});let d=Object.keys(e.palettes??{}).sort();return d.forEach((h,m)=>{n.createAtlas(r[m],{image:Ea(l,e.palettes?.[h]??{})})}),l.data.byteLength*(1+d.length)}catch(l){throw new Error(`${a}: ${l instanceof Error?l.message:String(l)}`)}}function Ta(n){if(n.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(n))return;let e=atob(n),t=new Uint8Array(e.length);for(let r=0;r<e.length;r++)t[r]=e.charCodeAt(r);return t}var $r=class{stepMs;maxStepsPerFrame;paused=!1;timeScale=1;pace=1;droppedMs=0;accumulator=0;last;pendingSingle=0;constructor(e){if(!(e.stepHz>0))throw new RangeError(`stepHz must be positive, got ${e.stepHz}`);if(!(e.maxStepsPerFrame>=1))throw new RangeError(`maxStepsPerFrame must be at least 1, got ${e.maxStepsPerFrame}`);this.stepMs=1e3/e.stepHz,this.maxStepsPerFrame=Math.floor(e.maxStepsPerFrame)}advance(e){let t=this.last;if(this.last=e,t===void 0)return{steps:0,alpha:1};if(this.paused){let o=this.pendingSingle;return this.pendingSingle=0,{steps:o,alpha:1}}let r=Math.max(0,e-t)*Math.max(0,this.timeScale*this.pace);this.accumulator+=r;let s=Math.floor((this.accumulator+1e-6)/this.stepMs);return this.accumulator=Math.max(0,this.accumulator-s*this.stepMs),s>this.maxStepsPerFrame&&(this.droppedMs+=(s-this.maxStepsPerFrame)*this.stepMs,s=this.maxStepsPerFrame),{steps:s,alpha:Math.min(1,this.accumulator/this.stepMs)}}stepOnce(){this.paused&&this.pendingSingle++}resetTiming(){this.last=void 0,this.accumulator=0}};var ns=["keyboard","gamepad","touch"],re={gone:0,there:1,pressed:2},Rd=8,ss=127,Ua=.2,_d=.5,bt={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,Select:8,Start:9,LS:10,RS:11,DPadUp:12,DPadDown:13,DPadLeft:14,DPadRight:15,Home:16},it={Left:0,Middle:1,Right:2,Back:3,Forward:4,WheelUp:5,WheelDown:6},Fa=12,Da=.25,Md=.11,Ud=60,Ra=3,Fd={LeftStick:[0,1],RightStick:[2,3]};function zr(n,e){return Object.hasOwn(n,e)?n[e]:void 0}var os={move:{axis:{left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],up:["ArrowUp","KeyW"],down:["ArrowDown","KeyS"]},gamepad:["LeftStick","DPad"]},look:{axis:{left:["KeyJ"],right:["KeyL"],up:["KeyI"],down:["KeyK"]},gamepad:["RightStick"]},jump:{keys:["Space","KeyZ"],gamepad:["A"]},attack:{keys:["KeyX"],gamepad:["X"]},interact:{keys:["KeyE"],gamepad:["Y"]},confirm:{keys:["Enter"],gamepad:["Start"]},cancel:{keys:["Backspace"],gamepad:["B"]},pause:{keys:["KeyP","Escape"],gamepad:["Select"]}},Dd=/^(Key[A-Z]|Digit\d|Arrow(Left|Right|Up|Down)|F\d{1,2}|Numpad\w+|(Shift|Control|Alt|Meta)(Left|Right)|Space|Enter|Escape|Tab|Backspace|Delete|Insert|Home|End|Page(Up|Down)|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|ContextMenu|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl\w+|Lang\d|Convert|NonConvert|KanaMode)$/,La=n=>n==="move"||n==="look";function Ia(n){return Object.keys(n?.actions??os).filter(e=>!La(e))}function is(n){return n?.pointer===!0||Object.entries(n?.actions??{}).some(([e,t])=>!La(e)&&t.pointer===!0)}function as(n){return is(n.settings?.input)?"game":[...(n.scenes??[]).flatMap(t=>t.entities??[]),...n.prefabs??[]].some(t=>t.components?.DialoguePlayer!==void 0)&&"dialogue"}function Ba(n,e,t){for(let r of e)Dd.test(r)||t.push(`${n}: "${r}" is not the name of a key, so it does nothing (names are like KeyW, ArrowUp, Space)`)}function _a(n,e,t){let r={left:[],right:[],up:[],down:[]};if(e?.keys&&e.keys.length>0)if(e.keys.length===4){let[a,c,l,u]=e.keys;r.left.push(a),r.right.push(c),r.up.push(l),r.down.push(u)}else t.push(`${n}: "keys" needs exactly four entries (left, right, up, down) and was ignored; use "axis" for per-direction keys`);for(let a of["left","right","up","down"])r[a].push(...e?.axis?.[a]??[]);Ba(n,Object.values(r).flat(),t);let s=[],o=!1;for(let a of e?.gamepad??[]){let c=zr(Fd,a);c?s.push(c):a==="DPad"?o=!0:t.push(`${n}: gamepad "${a}" is not LeftStick, RightStick or DPad and was ignored`)}let i=n==="look"&&e?.mouse===!0;return{left:new Set(r.left),right:new Set(r.right),up:new Set(r.up),down:new Set(r.down),sticks:s,dpad:o,mouse:i}}function Oa(n,e=is(n)&&"game"){let t=n?.actions??os,r=[],s=[];for(let a of Ia(n)){let c=t[a]??{},l=[];for(let d of c.gamepad??[]){let h=zr(bt,d);h===void 0?r.push(`${a}: gamepad "${d}" is not a standard gamepad button and was ignored`):l.push(h)}let u=[];for(let d of Array.isArray(c.mouse)?c.mouse:[]){let h=zr(it,d);h===void 0?r.push(`${a}: "${d}" is not a button of a mouse (${Object.keys(it).join(", ")}) and was ignored`):u.push(h)}Ba(a,c.keys??[],r),s.push({name:a,bit:s.length,keys:new Set(c.keys??[]),pads:l,pointer:c.pointer===!0,mouse:u})}if(s.length>32)throw new Error(`${s.length} button actions; at most 32 fit the step input`);let[o,i]=[_a("move",t.move,r),_a("look",t.look,r)];return{buttons:s,move:o,look:i,pointer:e,mouse:i.mouse||s.some(a=>a.mouse.length>0),warnings:r}}function Ct(n){return Number.isFinite(n)?Math.round(Math.max(-1,Math.min(1,n))*ss):0}function Ca(n,e,t=Ua){let r=Math.hypot(n,e);if(!(r>t))return[0,0];let s=Math.min(1,(r-t)/(1-t))/r;return[n*s,e*s]}function Wr(){try{return navigator.getGamepads?.()??[]}catch{return[]}}var Ma=(n,e,t)=>{let r=0;for(let s of t)e.has(s)?r=1:n.has(s)&&(r=-1);return r},Gt=class{bindings;onPress;device="keyboard";strayed=0;held=new Set;keyBits=new Map;axisKeys=new Set;latched=0;padButtons=0;padMove=[0,0];padLook=[0,0];padDpad=[0,0];touchButtons=0;touchMove=[0,0];mouseButtons=0;turned=[0,0];turnSpeed=1;upsideDown=!1;pointer=[0,0,re.gone];pointerEdges=[];pointerBits=0;gamepads;constructor(e,t={}){this.bindings=Oa(e,t.pointer),this.gamepads=t.gamepads??Wr;for(let r of this.bindings.buttons){for(let s of r.keys)this.keyBits.set(s,(this.keyBits.get(s)??0)|1<<r.bit);r.pointer&&(this.pointerBits|=1<<r.bit)}for(let r of[this.bindings.move,this.bindings.look])for(let s of[r.left,r.right,r.up,r.down])for(let o of s)this.axisKeys.add(o)}isBound(e){return this.keyBits.has(e)||this.axisKeys.has(e)}keyDown(e){if(!this.held.has(e)){this.held.add(e),this.isBound(e)&&this.use("keyboard");let t=this.keyBits.get(e)??0;this.latched|=t,this.notify(t)}return this.isBound(e)}keyUp(e){return this.held.delete(e),this.isBound(e)}clearLatched(){this.latched=0,this.pointerEdges=[]}releaseKeys(){this.held.clear()}releaseAll(){this.releaseKeys(),this.latched=0,this.touchButtons=0,this.touchMove=[0,0],this.releaseMouse(),this.pointer=[this.pointer[0],this.pointer[1],re.gone],this.pointerEdges=[]}turn(e,t,r=Md,s="keyboard"){if(!this.bindings.look.mouse||!Number.isFinite(e)||!Number.isFinite(t))return;this.strayed+=Math.hypot(e,t),(s==="touch"||this.strayed>Ud)&&this.use(s);let o=r*this.turnSpeed/Fa,i=a=>Math.max(-Ra,Math.min(Ra,a));this.turned=[i(this.turned[0]+e*o),i(this.turned[1]+(this.upsideDown?t:-t)*o)]}setMouseButton(e,t){let r=0;for(let s of this.bindings.buttons)s.mouse.includes(e)&&(r|=1<<s.bit);if(t){r&&this.use("keyboard");let s=r&~this.mouseButtons;this.latched|=s,this.notify(s)}this.mouseButtons=t?this.mouseButtons|r:this.mouseButtons&~r}releaseMouse(){this.mouseButtons=0,this.turned=[0,0]}setTouchButton(e,t){let r=1<<e;t&&this.use("touch"),t&&!(this.touchButtons&r)&&(this.latched|=r,this.notify(r)),this.touchButtons=t?this.touchButtons|r:this.touchButtons&~r}setPointer(e,t,r,s="keyboard"){let o=this.pointer[2]===re.pressed!=(r===re.pressed);this.pointer=[e,t,r],!(!o||!this.bindings.pointer)&&(r===re.pressed&&this.use(s),this.pointerEdges.push(this.pointer),this.pointerEdges.length>Rd&&this.pointerEdges.splice(0,2),r===re.pressed&&this.notify(this.pointerBits))}setTouchMove(e,t){(e!==0||t!==0)&&this.use("touch"),this.touchMove=[e,t]}poll(){let e=this.gamepads().find(a=>a?.connected===!0);if(!e){this.padButtons=0,this.padMove=[0,0],this.padLook=[0,0],this.padDpad=[0,0];return}let t=a=>{let c=e.buttons[a];return c!==void 0&&(c.pressed||c.value>_d)},r=0;for(let a of this.bindings.buttons)a.pads.some(t)&&(r|=1<<a.bit);let s=r&~this.padButtons;this.latched|=s,this.padButtons=r,this.notify(s);let o=a=>{let c=0,l=0;for(let[u,d]of a.sticks){let[h,m]=Ca(e.axes[u]??0,-(e.axes[d]??0));c+=h,l+=m}return[c,l]};this.padMove=o(this.bindings.move),this.padLook=o(this.bindings.look),this.padDpad=[(t(bt.DPadRight)?1:0)-(t(bt.DPadLeft)?1:0),(t(bt.DPadUp)?1:0)-(t(bt.DPadDown)?1:0)];let i=[this.padMove,this.padLook,this.bindings.move.dpad||this.bindings.look.dpad?this.padDpad:[0,0]];(s||i.some(([a,c])=>a!==0||c!==0))&&this.use("gamepad")}use(e){this.device=e,this.strayed=0}sample(){let e=this.padButtons|this.touchButtons|this.mouseButtons,t=this.pointerEdges.shift()??this.pointer;for(let i of this.held)e|=this.keyBits.get(i)??0;let r=(e|this.latched)>>>0;this.latched=0;let s=this.axis(this.bindings.move,this.padMove,this.touchMove).map(Ct),o=this.looked();return{buttons:r,move:s,look:o,...this.bindings.pointer&&{pointer:t},...this.device!=="keyboard"&&{device:this.device}}}axis(e,t,r){let s=this.held,o=Ma(e.left,e.right,s)+t[0]+r[0],i=Ma(e.down,e.up,s)+t[1]+r[1];return e.dpad&&(o+=this.padDpad[0],i+=this.padDpad[1]),[o,i]}looked(){let e=this.axis(this.bindings.look,this.padLook,[0,0]);return this.bindings.look.mouse?[0,1].map(r=>{let s=Math.max(-1,Math.min(1,e[r]))*Da+this.turned[r],o=Ct(s);return this.turned[r]=s-o/ss,o}):[Ct(e[0]),Ct(e[1])]}notify(e){if(!(!e||!this.onPress))for(let t of this.bindings.buttons)e&1<<t.bit&&this.onPress(t.name)}},cs=n=>Object.keys(it).find(e=>it[e]===n)??"",Ld={ArrowLeft:"\u2190",ArrowRight:"\u2192",ArrowUp:"\u2191",ArrowDown:"\u2193"},us=n=>zr(Ld,n)??n.replace(/^Key/,"").replace(/^Digit/,"");function Ga(n){let e=n.settings.render2d;return[e?.virtualWidth??320,e?.virtualHeight??240]}function Na(n,e,t){let r=n.getBoundingClientRect(),s=e.picture()??{x:0,y:0,width:n.width,height:n.height},o=((t.clientX-r.left)/(r.width||1)*n.width-s.x)/(s.width||1),i=((t.clientY-r.top)/(r.height||1)*n.height-s.y)/(s.height||1),a=(c,l)=>Math.min(l-1,Math.max(0,Math.floor(c*l)));return{x:a(o,e.size[0]),y:a(i,e.size[1]),inside:o>=0&&o<1&&i>=0&&i<1}}function $a(n,e,t,r){let{x:s,y:o}=Na(n,t,r);e.setPointer(s,o,re.pressed,"touch"),e.setPointer(s,o,re.gone)}function za(n,e,t){let r,s=[0,0],o=p=>{let b=Na(n,t,p);return s=[b.x,b.y],b},i=p=>{r!==void 0&&e.setPointer(s[0],s[1],re.gone);let{x:b,y}=o(p);r=p.pointerId;try{n.setPointerCapture(p.pointerId)}catch{}e.setPointer(b,y,re.pressed,p.pointerType==="mouse"?"keyboard":"touch")},a=p=>{let{x:b,y,inside:w}=o(p);r=void 0,e.setPointer(b,y,p.pointerType==="mouse"&&w&&p.type!=="pointercancel"?re.there:re.gone)},c=p=>{p.button===0&&(n.focus({preventScroll:!0}),i(p))},l=p=>{if(p.pointerType==="mouse"&&p.button===0){p.buttons&1?i(p):p.pointerId===r&&a(p);return}if(r!==void 0&&p.pointerId!==r||r===void 0&&p.pointerType!=="mouse")return;let{x:b,y,inside:w}=o(p);r!==void 0?e.setPointer(b,y,re.pressed):e.setPointer(b,y,w?re.there:re.gone)},u=p=>{p.pointerId===r&&a(p)},d=p=>{r===void 0&&p.pointerType==="mouse"&&e.setPointer(s[0],s[1],re.gone)},h=()=>{r=void 0},m=p=>{p.pointerType!=="mouse"&&p.preventDefault()},g=n.style.touchAction;n.style.touchAction="none";let f=[["pointerdown",c],["pointermove",l],["pointerup",u],["pointercancel",u],["pointerleave",d],["contextmenu",m]];for(let[p,b]of f)n.addEventListener(p,b);return window.addEventListener("blur",h),()=>{for(let[p,b]of f)n.removeEventListener(p,b);window.removeEventListener("blur",h),n.style.touchAction=g,e.setPointer(s[0],s[1],re.gone)}}var Id=[[1,!1],[.85,!1],[.72,!1],[.72,!0],[.6,!0],[.5,!0]],Bd=.5,Wa={pictures:12,ms:500},Vr=5,Od=1e3,Cd=20,Gd=17.5,Nd=15,$d=.7,zd=4,Va={first:3e4,most:6e5},Wd=12e4;function Ha(n,e){let t=Math.max(1,Math.min(n.maxLines,e)),r={...n,antialias:n.antialias&&"after",mirrorLines:Math.min(n.mirrorLines,360),rays:0,contact:!1,lampRays:0,finer:1,lamps:Math.min(n.lamps,8),near:Math.min(n.near,.6)},s=[];for(let[o,i]of Id){let a=Math.round(Math.max(t*o,Math.min(t,540))),c=(a/t)**2*(i?Bd:1),l=s.at(-1);l&&c>l.cost*.97||s.push({quality:{...i?r:n,maxLines:s.length===0?n.maxLines:a},cost:c})}return s}var Xa=n=>n.sort((e,t)=>e-t)[n.length>>1]??0,wt=class{most;rungs;lines=0;at=0;last;skip=Vr;since=0;times=[];work=[];quick=0;began;trying=!1;restsUntil=0;waits=new Map;constructor(e){this.most={...e},this.rungs=Ha(this.most,540)}get quality(){return{...this.rungs[this.at].quality}}get weak(){return this.at>0&&this.at===this.rungs.length-1}again(){this.last=void 0,this.look(Vr)}seen(e,t,r){r!==this.lines&&r>0&&this.fit(r);let s=this.last===void 0?Number.NaN:e-this.last;if(this.last=e,!(s<=Od)){this.look(Vr);return}if(this.skip>0){this.skip--,this.since=e;return}if(this.times.push(s),this.work.push(t),this.times.length<Wa.pictures||e-this.since<Wa.ms)return;let o=this.at;return this.decide(e,Xa(this.times),Xa(this.work)),this.look(this.at===o?0:Vr),this.since=e,this.at===o?void 0:this.quality}look(e){this.skip=e,this.times=[],this.work=[]}fit(e){this.lines=e;let{cost:t}=this.rungs[this.at];this.rungs=Ha(this.most,e),this.at>0&&(this.at=this.rungs.findIndex((r,s)=>r.cost<=t*1.03||s===this.rungs.length-1)),this.waits.clear(),this.began=void 0,this.trying=!1}decide(e,t,r){if(t>Cd){if(this.quick=0,r>t*$d||e<this.restsUntil)return;if(this.trying){this.trying=!1;let s=this.waits.get(this.at)?.next??Va.first;this.waits.set(this.at,{until:e+s,next:Math.min(s*2,Va.most)}),this.at++;return}if(this.at<this.rungs.length-1){this.began??={at:this.at,ms:t};let s=this.rungs[this.at].cost*Nd/t,o=this.rungs.findIndex((i,a)=>a>this.at&&i.cost<=s);this.at=o<0?this.rungs.length-1:o}else this.began&&t>this.began.ms*.85&&(this.at=this.began.at,this.began=void 0,this.restsUntil=e+Wd);return}if(this.trying=!1,t>Gd){this.quick=0;return}this.began=void 0,this.quick++,!(this.at===0||this.quick<zd||e<(this.waits.get(this.at-1)?.until??0))&&(this.quick=0,this.trying=!0,this.at--)}};function Vd(n){let[e,t,r]=n.pointer??[0,0,re.gone];return[n.buttons|0,n.move[0],n.move[1],n.look[0],n.look[1],e,t,r]}var qa=n=>[...Vd(n),Math.max(0,ns.indexOf(n.device??"keyboard"))];var ja=400,Ka=100,Hd=[500,900],He=n=>n.ownerDocument.pointerLockElement===n;function Hr(n){He(n)&&n.ownerDocument.exitPointerLock()}async function Xr(n,e=()=>!0){let t=async()=>{if(typeof n.requestPointerLock!="function")return!1;try{await n.requestPointerLock({unadjustedMovement:!0})}catch(r){if(r?.name!=="NotSupportedError")return!1;try{await n.requestPointerLock()}catch{return!1}}return!0};if(He(n)||await t())return!0;for(let r of Hd){if(await new Promise(s=>setTimeout(s,r)),!e())return!1;if(He(n)||await t())return!0}return!1}function ls(n,e,t){let r=n.ownerDocument,s=He(n),o=!1,i=!1,a=0,c=!1,l=f=>{if(s||o&&f.target===n){f.button>2&&f.preventDefault(),e.setMouseButton(f.button,!0);return}f.target!==n||i||(i=!0,Xr(n,()=>!c).then(p=>{i=!1,o=!p}))},u=f=>{s&&f.button>2&&f.preventDefault(),e.setMouseButton(f.button,!1)},d=f=>{!He(n)&&!(o&&f.target===n)||Math.abs(f.movementX)>ja||Math.abs(f.movementY)>ja||e.turn(f.movementX,f.movementY)},h=f=>{if(!s||(f.preventDefault(),a=Math.sign(a)===-Math.sign(f.deltaY)?0:a,a+=f.deltaMode===0?f.deltaY:Math.sign(f.deltaY)*Ka,Math.abs(a)<Ka))return;let p=it[a<0?"WheelUp":"WheelDown"];a=0,e.setMouseButton(p,!0),e.setMouseButton(p,!1)},m=f=>f.preventDefault(),g=()=>{let f=He(n);f!==s&&(s=f,f?o=!1:e.releaseMouse(),t?.(f))};return r.addEventListener("mousedown",l),r.addEventListener("mouseup",u),r.addEventListener("mousemove",d),r.addEventListener("pointerlockchange",g),n.addEventListener("wheel",h,{passive:!1}),n.addEventListener("contextmenu",m),()=>{c=!0,r.removeEventListener("mousedown",l),r.removeEventListener("mouseup",u),r.removeEventListener("mousemove",d),r.removeEventListener("pointerlockchange",g),n.removeEventListener("wheel",h),n.removeEventListener("contextmenu",m),e.releaseMouse(),Hr(n)}}var qr={time:350,way:10},Xd=.34,qd=n=>[16+n%2*72,16+n*44,64],Ya=[[20,20,82],[16,114,62],[114,18,62],[100,98,62],[186,44,54],[20,188,52],[176,112,52],[92,174,52]];function Nt(n,e){return Object.assign(n.style,e),n}function jd(n,e){let t=Nt(document.createElement("div"),{position:"absolute",right:"0",top:"0",bottom:"0",width:"50%",pointerEvents:"auto",touchAction:"none"}),r=-1,s=[0,0],o=0,i=0;t.addEventListener("pointerdown",c=>{r===-1&&(r=c.pointerId,t.setPointerCapture(c.pointerId),s=[c.clientX,c.clientY],o=c.timeStamp,i=0,c.preventDefault())}),t.addEventListener("pointermove",c=>{if(c.pointerId!==r)return;let[l,u]=[c.clientX-s[0],c.clientY-s[1]];s=[c.clientX,c.clientY],i+=Math.hypot(l,u),n.turn(l,u,Xd,"touch")});let a=c=>{c.pointerId===r&&(r=-1,i<qr.way&&c.type==="pointerup"&&c.timeStamp-o<qr.time&&e.onTap?.(c))};return t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t}function Za(n,e,t={}){let r=t.radius??56,s=t.actions??e.bindings.buttons.filter(p=>p.name!=="pause").map(p=>p.name),o=e.bindings.look.mouse,i=e.bindings.buttons.filter(p=>s.includes(p.name)).slice(0,o?Ya.length:3),a=Nt(document.createElement("div"),{position:"absolute",inset:"0",pointerEvents:"none",userSelect:"none",touchAction:"none"});a.className="r32-touch";let c=Nt(document.createElement("div"),{position:"absolute",left:"0",top:"0",bottom:"0",width:"50%",pointerEvents:"auto",touchAction:"none"}),l=Nt(document.createElement("div"),{position:"absolute",width:"48px",height:"48px",margin:"-24px 0 0 -24px",borderRadius:"50%",background:"rgba(255,255,255,0.35)",border:"2px solid rgba(255,255,255,0.7)",display:"none"});c.appendChild(l);let u=-1,d=[0,0],h=0,m=!1,g=(p,b)=>{l.style.left=`${p}px`,l.style.top=`${b}px`};c.addEventListener("pointerdown",p=>{if(u!==-1)return;u=p.pointerId,c.setPointerCapture(p.pointerId);let b=c.getBoundingClientRect();d=[p.clientX-b.left,p.clientY-b.top],h=p.timeStamp,m=!0,l.style.display="block",g(d[0],d[1]),p.preventDefault()}),c.addEventListener("pointermove",p=>{if(p.pointerId!==u)return;let b=c.getBoundingClientRect(),y=(p.clientX-b.left-d[0])/r,w=(p.clientY-b.top-d[1])/r,v=Math.hypot(y,w);v*r>qr.way&&(m=!1),v>1&&(y/=v,w/=v),g(d[0]+y*r,d[1]+w*r),e.setTouchMove(y,-w)});let f=p=>{p.pointerId===u&&(u=-1,l.style.display="none",e.setTouchMove(0,0),m&&p.type==="pointerup"&&p.timeStamp-h<qr.time&&t.onTap?.(p))};return c.addEventListener("pointerup",f),c.addEventListener("pointercancel",f),a.appendChild(c),o&&a.appendChild(jd(e,t)),i.forEach((p,b)=>{let[y,w,v]=o?Ya[b]:qd(b),S=Nt(document.createElement("div"),{position:"absolute",right:`calc(${y}px + env(safe-area-inset-right, 0px))`,bottom:`${w}px`,width:`${v}px`,height:`${v}px`,borderRadius:"50%",background:"rgba(255,255,255,0.3)",border:"2px solid rgba(255,255,255,0.7)",color:"#fff",font:"12px system-ui, sans-serif",textAlign:"center",lineHeight:"1.15",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",touchAction:"none"});S.textContent=t.label?.(p.name)??p.name;let k=()=>e.setTouchButton(p.bit,!1);S.addEventListener("pointerdown",x=>{S.setPointerCapture(x.pointerId),e.setTouchButton(p.bit,!0),x.preventDefault()}),S.addEventListener("pointerup",k),S.addEventListener("pointercancel",k),a.appendChild(S)}),n.appendChild(a),()=>{e.setTouchMove(0,0);for(let p of i)e.setTouchButton(p.bit,!1);a.remove()}}var Fe=()=>matchMedia("(pointer: coarse)").matches;function ds(n,e,t,r,s={}){let{canvas:o}=e,{pointer:i}=t.bindings,a={size:Ga(r),picture:()=>e.picture},c=[];return Fe()&&t.device==="keyboard"&&(t.device="touch"),i&&c.push(za(o,t,a)),t.bindings.mouse&&c.push(ls(o,t,s.onMouse)),i!=="game"&&(s.always||Fe())&&c.push(Za(n,t,{...s.actions&&{actions:s.actions.filter(l=>l!=="pause")},...s.label&&{label:s.label},...i&&{onTap:l=>$a(o,t,a,l)}})),()=>{for(let l of c.splice(0))l()}}var Kd=["Space","Enter","NumpadEnter"];function Qa(n,e=window){let t=o=>{let i=o.target;return i===null?!1:i.tagName==="BUTTON"||i.tagName==="SUMMARY"?Kd.includes(o.code):i.tagName==="INPUT"||i.tagName==="SELECT"||i.tagName==="TEXTAREA"||i.isContentEditable===!0},r=o=>{o.metaKey&&n.releaseKeys(),!(t(o)||o.ctrlKey||o.metaKey||o.altKey)&&n.keyDown(o.code)&&o.preventDefault()},s=o=>{n.keyUp(o.code)&&!t(o)&&o.preventDefault()};return e.addEventListener("keydown",r),e.addEventListener("keyup",s),()=>{e.removeEventListener("keydown",r),e.removeEventListener("keyup",s)}}var $t=class{clock;port;screen;input;opts;running=!1;generation=0;settled=Promise.resolve();raf=0;dirty=!0;held=!1;detach=[];constructor(e,t,r,s={}){this.port=e,this.screen=t,this.input=r,this.opts=s,this.clock=new $r({stepHz:e.stepHz,maxStepsPerFrame:e.maxStepsPerFrame});let o=s.pauseAction===void 0?"pause":s.pauseAction;r.onPress=o?i=>{i===o&&this.setPaused(!this.clock.paused)}:void 0}get paused(){return this.clock.paused}setPaused(e){this.clock.paused!==e&&(this.clock.paused=e,this.input.clearLatched(),this.quiet(),this.opts.onPauseChange?.(e))}hold(e){this.held!==e&&(this.held=e,this.input.clearLatched(),this.clock.resetTiming(),this.dirty=!0,this.quiet())}quiet(){this.opts.sound?.setPaused(!this.running||this.clock.paused||this.held||document.visibilityState==="hidden")}stepOnce(){this.clock.stepOnce()}requestRedraw(){this.dirty=!0}async frame(e){this.input.poll();let{steps:t,alpha:r}=this.clock.advance(e),s=[];for(let l=0;l<t;l++)s.push(this.input.sample());let o=t===0&&this.clock.paused&&!this.dirty,i=await this.port.advance(s,o?void 0:r);i.scene!==void 0&&(this.screen.enter?.(i.scene),this.opts.sound?.enter?.(i.scene)),this.clock.pace=i.pace??1,i.heard&&this.opts.sound?.hear(i.heard),i.record!==void 0&&this.opts.onRecord?.(i.record);let a={steps:t,alpha:r,tick:i.tick,packetBytes:0,stats:void 0,stepMs:i.stepMs,packetMs:i.packetMs};if(i.finished&&this.opts.onFinished?.()||!i.packet)return a;a.packetBytes=i.packet.byteLength;let c=await this.screen.render(i.packet);if(c.ok)a.stats=c.stats,this.dirty=!1;else if(!c.lost)throw new Error(`frame rejected: ${c.error}`);return a}start(){if(this.running)return;this.running=!0;let e=++this.generation,t=()=>this.running&&this.generation===e;this.clock.resetTiming(),this.quiet(),this.dirty=!0;let r=0,s=!1,o=async c=>{if(!t()||(this.raf=requestAnimationFrame(o),r=c,s)||(s=!0,await this.settled,s=!1,!t()||this.held))return;let l=this.frame(r);this.settled=l.then(()=>{},()=>{});try{let u=await l;t()&&this.opts.onFrame?.(u)}catch(u){if(!t())return;this.stop(),this.opts.onError?.(u instanceof Error?u:new Error(String(u)))}};this.raf=requestAnimationFrame(o);let i=()=>{this.input.releaseAll(),this.clock.resetTiming(),this.quiet()},a=()=>this.input.releaseAll();document.addEventListener("visibilitychange",i),window.addEventListener("blur",a),this.detach.push(Qa(this.input),()=>document.removeEventListener("visibilitychange",i),()=>window.removeEventListener("blur",a))}stop(){this.running=!1,this.generation++,this.quiet(),cancelAnimationFrame(this.raf);for(let e of this.detach.splice(0))e();this.input.releaseAll()}};var Pe={from:440,at:0,attack:.005,hold:0,fall:.2,volume:.5,duty:.5};var yt=600;var Yd=6,Zd=4,hs=n=>n.loop??(n.group==="music"||n.group==="ambience");var fs=n=>60/(n.tempo*(n.steps??Zd)),ms=n=>n.flatMap(e=>e.split(" ").filter(t=>t!==""&&t!=="|")),Ja=n=>Math.max(...n.tracks.map(e=>ms(e.notes).length))*fs(n),Qd={C:0,D:2,E:4,F:5,G:7,A:9,B:11},Jd={"":0,"#":1,b:-1,t:.5,d:-.5},eh=/^(?:x|([A-G])([#btd]?)([0-8]))([!?]?)$/;function th(n){let e=eh.exec(n);if(!e)return;let t=e[4]==="!"?1.3:e[4]==="?"?.6:1;return e[1]===void 0?{loudness:t}:{pitch:(Qd[e[1]]??0)+(Jd[e[2]??""]??0)+(Number(e[3])-4)*12,loudness:t}}function ec(n){if(n==="-"||n===".")return[];let e=n.split(",").map(th);return e.length<=Yd&&e.every(t=>t!==void 0)?e:void 0}var ie=class extends Error{name="SoundFileError"},jr=n=>new DataView(n.buffer,n.byteOffset,n.byteLength),pe=(n,e,t)=>[...t].every((r,s)=>n[e+s]===r.charCodeAt(0)),oc=(...n)=>{let e=new Uint8Array(n.reduce((r,s)=>r+s.length,0)),t=0;for(let r of n)e.set(r,t),t+=r.length;return e},tc=64,Kr=class{format="wav";kind=0;channels=0;rate=0;bits=0;from=0;to=0;size=0;at=12;about=[0,0];get width(){return this.bits/8*this.channels}get samples(){return this.from?Math.floor((this.to-this.from)/this.width):0}get seconds(){return this.from?this.samples/this.rate:0}read(e,t){let r=jr(e);for(;!this.from&&this.at+8<=e.length;){let s=r.getUint32(this.at+4,!0),o=this.at+8;if(pe(e,this.at,"data"))this.check(),this.from=o,this.size=s;else{if(o+s>e.length&&!t)return;if(pe(e,this.at,"fmt ")&&s>=16&&o+16<=e.length){let i=r.getUint16(o,!0);this.kind=i===65534&&s>=26&&o+26<=e.length?r.getUint16(o+24,!0):i,this.channels=r.getUint16(o+2,!0),this.rate=r.getUint32(o+4,!0),this.bits=r.getUint16(o+14,!0),this.about=[this.at,Math.min(e.length,o+s)]}this.at=o+s+s%2}}if(this.from)this.to=Math.min(e.length,this.from+this.size);else if(t)throw new ie("There is no sound in the WAV file.")}check(){let{kind:e,bits:t,channels:r,rate:s}=this;if(!this.about[1])throw new ie("The WAV file does not say what is in it.");if(!(e===1&&[8,16,24,32].includes(t))&&!(e===3&&[32,64].includes(t)))throw new ie("This kind of WAV file cannot be read. Save it with 16 bits (PCM).");if(r<1||r>8||s<1e3||s>384e3)throw new ie("The WAV file is damaged.")}cut(e,t,r){let s=Math.max(0,Math.floor(t*this.rate)-tc),o=Math.min(this.samples,Math.ceil(r*this.rate)+tc),i=e.subarray(this.from+s*this.width,this.from+o*this.width),a=e.subarray(...this.about),c=oc(new Uint8Array(12),a,new Uint8Array(8),i),l=jr(c),u=(d,h,m)=>{[...h].forEach((g,f)=>{l.setUint8(d+f,g.charCodeAt(0))}),l.setUint32(d+4,m,!0)};return u(0,"RIFF",c.length-8),[..."WAVE"].forEach((d,h)=>{l.setUint8(8+h,d.charCodeAt(0))}),u(12+a.length,"data",i.length),{file:c,begins:s/this.rate,ends:o/this.rate}}},rh=[44100,48e3,32e3],rc={first:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],later:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]},nc=529,sc={frames:10,bytes:1024};function zt(n,e){let[t=0,r=0,s=0,o=0]=n.subarray(e,e+4);if(t!==255||(r&224)!==224)return;let i=r>>3&3,a=rh[s>>2&3],c=(i===3?rc.first:rc.later)[s>>4];if(i===1||(r>>1&3)!==1||!a||!c)return;let l=i===3,u=l?a:i===2?a/2:a/4,d=o>>6===3;return{bytes:Math.floor((l?144:72)*c*1e3/u)+(s>>1&1),samples:l?1152:576,rate:u,channels:d?1:2,side:l?d?17:32:d?9:17}}function nh(n,e){let t=0;for(;pe(n,t,"ID3")&&t+10<=n.length;){let r=n.subarray(t+6,t+10).reduce((s,o)=>s*128+(o&127),0);t+=10+r+((n[t+5]??0)&16?10:0)}for(let r=t+65536;t<r;t++){if(t+4>n.length&&!e)return;if(t>=n.length)break;let s=zt(n,t);if(s){if(t+s.bytes+4>n.length&&!e)return;if(t+s.bytes>=n.length||zt(n,t+s.bytes))return t}}return-1}var Yr=class{format="mp3";from=0;to=0;head;frames=[];samples=0;before=0;around=0;even=!0;over=!1;get rate(){return this.head?.rate??0}get channels(){return this.head?.channels??0}get seconds(){return this.head?Math.max(0,this.samples-(this.over?this.around:this.before))/this.head.rate:0}read(e,t){if(!this.head){let s=nh(e,t);if(s===void 0)return;if(this.head=s<0?void 0:zt(e,s),!this.head)throw new ie("This is not an MP3 file, or it is damaged.");this.from=s,this.to=s+this.note(e,s,this.head)}let{head:r}=this;for(;this.to<e.length&&(t||this.to+9<=e.length);){let s=zt(e,this.to);if(s){if(this.to+s.bytes>e.length&&!t||this.to+s.bytes>e.length+1)break;this.frames.push(this.to),this.even&&=s.rate===r.rate&&s.samples===r.samples,this.samples+=s.samples*(r.rate/s.rate),this.to=Math.min(e.length,this.to+s.bytes)}else{if(pe(e,this.to,"TAG")||pe(e,this.to,"APETAGEX")||pe(e,this.to,"LYRICS"))break;this.to++}}this.over=t}note(e,t,r){let s=t+4+r.side;if(pe(e,t+36,"VBRI"))return r.bytes;if(!pe(e,s,"Xing")&&!pe(e,s,"Info"))return 0;let o=e[s+7]??0,i=s+8+(o&1?4:0)+(o&2?4:0)+(o&4?100:0)+(o&8?4:0),[a=0,c=0,l=0]=e.subarray(i+21,i+24);if(e[i]){let u=a*16+(c>>4);this.before=u+nc,this.around=u+Math.max(nc,(c&15)*256+l)}return r.bytes}cut(e,t,r){let{head:s,frames:o,before:i}=this;if(!s||!this.even)throw new ie("The frames of this MP3 file are of different kinds.");let a=h=>(h*s.rate+i)/s.samples,c=Math.min(o.length,Math.ceil(a(r))),l=Math.min(c-1,Math.max(0,Math.floor(a(t)))),[u,d]=[l,o[l]??0];for(;l>0&&(u-l<sc.frames||d-o[l]<sc.bytes);)l--;return{file:e.slice(o[l],o[c]??this.to),begins:(l*s.samples-i)/s.rate,ends:(c*s.samples-i)/s.rate}}},sh=.3,oh=120;function ih(n,e){let t=n>>3,r=t<12?[10,20,40,60][t%4]:t<16?[10,20][t%2]:[2.5,5,10,20][t%4],s=[1,2,2,e&63][n&3];return(r??20)*s/1e3}var ps=class{format="ogg";codec;channels=0;rate=0;most=0;serial;skip=0;longest=0;packets=0;whole=0;begins=!0;at=0;head=0;pages=[];get ends(){return this.pages.at(-1)?.ends??0}get seconds(){return this.rate?Math.max(0,this.ends-this.skip)/this.rate:0}read(e,t){let r="The OGG file is damaged.",s=jr(e);for(;this.at<e.length;){let{at:o}=this,i=o+27<=e.length&&o+27+e[o+26]<=e.length;if(!i&&!t)break;if(!i||!pe(e,o,"OggS")){if(this.packets>2)break;throw new ie(r)}let a=e.subarray(o+27,o+27+e[o+26]),c=o+27+a.length+a.reduce((d,h)=>d+h,0);if(c>e.length)break;let l=s.getUint32(o+14,!0);if(this.serial!==void 0&&l!==this.serial)throw new ie("The OGG file holds more than one piece of sound. Save it as one.");this.serial=l;let u=o+27+a.length;for(let d of a)this.begins&&d>0&&(this.packets===0?this.identify(e,u):this.most+=this.codec==="opus"?ih(e[u],e[u+1]??0):this.longest/2/this.rate,this.packets++),this.begins=d<255,this.begins&&this.whole++,u+=d;if(!this.head)this.whole>=(this.codec==="opus"?2:3)&&(this.head=c);else{let d=s.getInt32(o+10,!0),h=d>=0?d*2**32+s.getUint32(o+6,!0):0;this.pages.push({at:o,ends:Math.max(this.ends,h),most:this.most})}this.at=c}if(t&&!this.codec)throw new ie(r);if(this.most>3*Math.max(this.seconds,yt))throw new ie(`The OGG file unpacks to more than ${yt/60} minutes.`)}identify(e,t){let r=jr(e);if(pe(e,t,"OpusHead"))this.codec="opus",this.channels=e[t+9]??0,this.rate=48e3,this.skip=t+12<=e.length?r.getUint16(t+10,!0):0;else if(pe(e,t+1,"vorbis")&&e[t]===1&&t+30<=e.length)this.codec="vorbis",this.channels=e[t+11]??0,this.rate=r.getUint32(t+12,!0),this.longest=2**(e[t+28]>>4);else throw new ie("This OGG file holds something else than Vorbis or Opus sound.");if(this.channels<1||this.channels>8||this.rate<8e3||this.rate>192e3)throw new ie("The OGG file is damaged.")}cut(e,t,r){let{pages:s,rate:o,skip:i}=this,a=f=>f*o+i,c=a(t-sh),l=0;for(;l+1<s.length&&s[l].ends<=c;)l++;let u=l;for(;u+1<s.length&&s[u].ends<a(r);)u++;let[d,h]=[s[u],s[l-1]];if(!d||d.most-(h?.most??0)>oh)throw new ie("A page of this OGG file holds too much.");let m=oc(e.subarray(0,this.head),e.subarray(s[l]?.at,s[u+1]?.at??this.at)),g=(d.ends-i)/o;return l===0?{file:m,begins:0,ends:g}:{file:m,ends:g}}};function ah(n){return pe(n,0,"RIFF")&&pe(n,8,"WAVE")?"wav":pe(n,0,"OggS")?"ogg":pe(n,0,"ID3")||zt(n,0)?"mp3":void 0}var ic=12;function Zr(n){let e=ah(n);if(!e)throw new ie("This is not a WAV, MP3 or OGG file.");return e==="wav"?new Kr:e==="mp3"?new Yr:new ps}var Wt=(n,e,t)=>n<t?n:e+(n-e)%Math.max(.001,t-e),Qr=class{context;source;seconds;from;since;speed;constructor(e,t,r,{at:s,place:o,pitch:i,loopFrom:a,onOver:c}){this.context=e,this.seconds=t.duration,this.from=o,this.since=s,this.speed=i;let l=e.createBufferSource();l.buffer=t,l.playbackRate.value=i,a!==void 0&&(l.loop=!0,l.loopStart=a,l.loopEnd=t.duration),l.connect(r),l.onended=()=>{l.disconnect(),c()},l.start(s,a===void 0?o:Wt(o,a,t.duration)),this.source=l}place(e){return this.from+(e-this.since)*this.speed}left(){return this.source.loop?Number.POSITIVE_INFINITY:(this.seconds-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){let t=this.context.currentTime;this.from=this.place(t),this.since=t,this.speed=e,this.source.playbackRate.cancelScheduledValues(t),this.source.playbackRate.setTargetAtTime(e,t,.012)}stop(e){this.source.stop(e)}};var cc=20,uc=2,ch=[0,1.5,4.5],lc=6,Vt=.01,uh=8,lh=4,dh=3,vt=.03,Jr=n=>Vt/Math.max(1,n),ac=(n,e)=>Math.ceil(n*e-.001),gs=n=>ch[n]??4.5+(n-2)*lc,hh=n=>n<1.5?0:n<4.5?1:2+Math.floor((n-4.5)/lc),en=class{voices=new Set;loaded;context;events;abort=new AbortController;file=new Uint8Array(0);length=0;parts;complete=!1;over=!1;pieces=new Map;wanted=new Set;working=new Set;constructor(e,t,r){this.context=e,this.events=r,this.loaded=this.load(t)}get bytes(){let e=this.file.length;for(let{buffer:t}of this.pieces.values())e+=t.length*t.numberOfChannels*4;return e}get ready(){return this.pieces.size>0}get unpacking(){return this.working.size>0}get end(){return this.complete?Math.round((this.parts?.seconds??0)*this.context.sampleRate):void 0}piece(e){let{sampleRate:t}=this.context,r=hh(e/t+2*Vt),s=this.pieces.get(r);if(!s){this.wanted.add(r),this.unpack(r);return}return this.pieces.delete(r),this.pieces.set(r,s),{...s,until:Math.round(gs(r+1)*t)}}get closed(){return this.over}close(){this.over=!0,this.abort.abort(),this.pieces.clear(),this.wanted.clear(),this.file=new Uint8Array(0)}async load(e){try{let t=await e(r=>this.take(r),this.abort.signal);if(this.closed)return;this.length===0&&t&&this.take(new Uint8Array(t)),this.file=this.file.slice(0,this.length),this.look(!0)}catch(t){this.fail(t)}}take(e){if(this.closed||this.complete)return;let t=this.length+e.length;if(t>this.file.length){let r=new Uint8Array(Math.max(t,2*this.file.length));r.set(this.file),this.file=r}this.file.set(e,this.length),this.length=t,this.look(!1)}look(e){let t=this.file.subarray(0,this.length);if((e||t.length>=ic)&&(this.parts??=Zr(t)),this.parts?.read(t,e),this.complete=e,e&&this.end===0)throw new Error("there is no sound in the file");for(let r of this.wanted)this.unpack(r);if(e)for(let r of this.voices)r.fill();this.events.onGrow()}fail(e){if(!this.closed){this.close();for(let t of[...this.voices])t.stop(this.context.currentTime+vt);this.events.onFail(e instanceof Error?e:new Error(String(e)))}}async unpack(e){let{parts:t,complete:r,context:s}=this,o=Math.max(0,gs(e)-2*Vt),i=gs(e+1)+Vt;if(!(!t?.rate||this.closed||this.working.has(e)||t.seconds<i&&!r)&&(this.wanted.delete(e),!(o>=t.seconds))){this.working.add(e);try{let a=t.cut(this.file.subarray(0,this.length),o,Math.min(i,t.seconds)),c=await s.decodeAudioData(a.file.buffer);if(this.closed)return;let{sampleRate:l}=s,{begins:u,ends:d}=a,h=u!==void 0&&Math.abs((d-u)*l-c.length)<2,m=Math.round(h?u*l:d*l-c.length);if(m>o*l+2)throw new Error("this browser leaves something out when it unpacks a part of the file");this.pieces.set(e,{buffer:c,first:m});let g=1+dh*Math.max(1,this.voices.size);for(let f of this.pieces.keys()){if(this.pieces.size<=g)break;f!==0&&this.pieces.delete(f)}}catch(a){this.fail(a);return}finally{this.working.delete(e)}for(let a of this.voices)a.fill();this.events.onGrow(),this.events.onReady()}}},tn=class{context;sound;out;loopFrom;onOver;parts=[];from;when;far;soft;speed;constructor(e,t,r,{at:s,place:o,pitch:i,loopFrom:a,onOver:c}){let{sampleRate:l}=e;this.context=e,this.sound=t,this.out=r,this.loopFrom=a===void 0?void 0:Math.round(a*l),this.onOver=c,this.far=Math.round(o*l),this.from=this.far,this.when=Math.round(s*l),this.soft=this.far>0,this.speed=i,t.voices.add(this),this.fill()}place(e){let{sampleRate:t}=this.context,r=e*t,s=this.parts[0]?.place??this.far;for(let o of this.parts)o.when<=r&&(s=o.place+(Math.min(r,o.until)-o.when)*o.pitch);return s/t}left(){let{end:e}=this.sound;return this.loopFrom!==void 0||e===void 0?Number.POSITIVE_INFINITY:(e/this.context.sampleRate-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){this.speed=e;let{sampleRate:t,currentTime:r}=this.context,s=ac(r+vt,t),o=this.parts.find(c=>c.until>s);if(!o)return;let i=Math.max(s,Math.ceil(o.when)),a=o.from+(i-o.when)*o.pitch;this.from=e===1?Math.round(a):a,this.far=o.place+this.from-o.from,this.when=i,this.soft=o.soft||i>o.when;for(let c of[...this.parts])c.when>=i?this.drop(c):c===o&&this.leave(c,i);this.fill()}stop(e){this.from=void 0;let{sampleRate:t}=this.context;for(let r of[...this.parts])r.when>=e*t?this.drop(r):r.source.stop(e);this.parts.length===0&&this.finish()}fill(){let{context:e,sound:t,parts:r,loopFrom:s}=this,{sampleRate:o,currentTime:i}=e;for(;this.from!==void 0&&(r.length<2||r.length<lh&&this.when<(i+uh)*o);){let{end:a}=t;if(a!==void 0&&this.from>=a&&(this.from=s===void 0?void 0:Math.round(Wt(this.from,s<a?s:0,a)),this.from===void 0))break;let c=this.from,l=t.piece(c);if(!l)break;let u=a!==void 0&&a<=l.until+Vt*o,d=u?a:l.until;this.when<(i+vt/4)*o&&(this.when=ac(i+vt,o));let h=(d-c)/this.speed;this.begin({when:this.when,until:this.when+h,from:c,place:this.far,pitch:this.speed,soft:this.soft},l,u),this.when+=h,this.far+=d-c,this.soft=!u,this.from=d}this.from===void 0&&r.length===0&&this.finish()}begin(e,t,r){let{context:s}=this,{sampleRate:o}=s,i=s.createBufferSource();i.buffer=t.buffer,i.playbackRate.value=e.pitch;let a=s.createGain(),[c,l,u]=[e.when/o,e.until/o,Jr(e.pitch)];e.soft&&(a.gain.setValueAtTime(0,c),a.gain.linearRampToValueAtTime(1,c+u)),r||(a.gain.setValueAtTime(1,l),a.gain.linearRampToValueAtTime(0,l+u)),i.connect(a).connect(this.out),i.start(c,Math.max(0,e.from-t.first)/o),i.stop(r?l:l+u);let d={...e,source:i,loudness:a};i.onended=()=>{this.drop(d),this.fill()},this.parts.push(d)}drop(e){e.source.onended=null,e.source.stop(),e.source.disconnect(),e.loudness.disconnect();let t=this.parts.indexOf(e);t>=0&&this.parts.splice(t,1)}leave(e,t){let{sampleRate:r}=this.context,s=Jr(this.speed),{gain:o}=e.loudness,i=e.soft?Math.min(1,(t-e.when)/r/Jr(e.pitch)):1;o.cancelScheduledValues(e.when/r+(i<1?0:Jr(e.pitch))+1e-6),i<1?o.linearRampToValueAtTime(i,t/r):o.setValueAtTime(1,t/r),o.linearRampToValueAtTime(0,t/r+s),e.until=t,e.source.stop(t/r+s)}finish(){this.sound.voices.delete(this)&&this.onOver(this.sound.closed)}};var Q=32e3,fh=16,mh=.02;function ph(n){let e=n*2654435769>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/2147483648-1)}function bs(n,e){if(n<e){let t=n/e;return t+t-t*t-1}if(n>1-e){let t=(n-1)/e;return t*t+t+t+1}return 0}var rn=class{a=0;b=0;g=0;d=0;highPass;constructor(e){this.highPass=e}tune(e){this.g=Math.tan(Math.PI*Math.min(e,Q*.49)/Q),this.d=1/(1+this.g*(this.g+Math.SQRT2))}run(e){let t=(e-(this.g+Math.SQRT2)*this.a-this.b)*this.d,r=this.g*t+this.a,s=this.g*r+this.b;return this.a=this.g*t+r,this.b=this.g*r+s,this.highPass?t:s}},ws=class{line;at=0;ring;constructor(e,t,r){let s=Math.ceil(Q/e)+3;this.line=new Float32Array(s),this.ring=t;let o=0,i=0;for(let a=0;a<s;a++){let c=r();this.line[a]=(c+o)/2,o=c,i+=this.line[a]}for(let a=0;a<s;a++)this.line[a]=this.line[a]-i/s}run(e){let{line:t}=this,r=Q/e,s=r-.5,o=Math.floor(s),i=s-o,a=h=>t[(this.at-h+2*t.length)%t.length],c=a(o)*(1-i)+a(o+1)*i,l=a(o+1)*(1-i)+a(o+2)*i,u=10**(-3*r/(Q*this.ring)),d=(c+l)/2*u;return t[this.at]=d,this.at=(this.at+1)%t.length,d}};function gh(n,e,t,r,s){let o=e.at??Pe.at,i=e.attack??Pe.attack,a=e.fall??Pe.fall,c=s&&r.held!==void 0?Math.max(0,r.held-o-i):e.hold??Pe.hold,l=e.volume??Pe.volume,u=e.duty??Pe.duty,d=i+c+a,h=Math.round(d*Q);if(h===0)return;let m=Math.round(o*Q),g=e.wave==="noise"?1:2**((r.semitones??0)/12),f=Q/2,p=Math.min(f,Math.max(1,(e.from??Pe.from)*g)),b=Math.min(f,Math.max(1,e.to===void 0?p:e.to*g)),y=(b/p)**(1/h),[w,v]=e.vibrato??[0,0],S=ph(t),k=e.low===void 0&&e.lowTo===void 0?void 0:new rn(!1),x=e.low??f,A=e.lowTo??x,P=e.high===void 0?void 0:new rn(!0);P?.tune(e.high??10);let U=e.wave==="string"?new ws(Math.min(p,b)*2**(-(v??0)/12),Math.max(.01,c+a),S):void 0,_=p,B=1,G=0,ee=0,z=S();for(let O=0;O<h;O++){let F=O/Q;O%fh===0&&(v&&(B=2**(v*Math.sin(2*Math.PI*(w??0)*F)/12)),k?.tune(x*(A/x)**(O/h)));let N=Math.min(f,_*B);_*=y;let R=N/Q,D;switch(e.wave){case"sine":D=Math.sin(2*Math.PI*G);break;case"triangle":D=1-4*Math.abs((G+.25)%1-.5);break;case"saw":D=2*G-1-bs(G,R);break;case"square":D=(G<u?1:-1)+bs(G,R)-bs((G+1-u)%1,R)-(2*u-1);break;case"string":D=U.run(N);break;case"noise":D=ee+(z-ee)*G;break}G+=R,G>=1&&(G-=Math.floor(G),ee=z,z=S()),k&&(D=k.run(D)),P&&(D=P.run(D));let H=F<i?F/i:1;if(U)H=Math.min(H,(d-F)/mh,1);else if(F>i+c){let _e=Math.max(0,(d-F)/a);H=_e*_e}let be=m+O;be<n.length&&(n[be]=n[be]+D*H*l)}}function bh(n){let e=0;for(let t of n)e=Math.max(e,Math.abs(t));return e}function dc(n){let e=Math.max(...n.map(bh));if(!(e<=1))for(let t of n)for(let r=0;r<t.length;r++)t[r]=t[r]/e}function hc(n,e={}){let t=n.sustain===!0,r=Math.max(...n.layers.map(o=>{let i=o.at??Pe.at,a=o.attack??Pe.attack,c=t&&e.held!==void 0?Math.max(0,e.held-i-a):o.hold??Pe.hold;return i+a+c+(o.fall??Pe.fall)})),s=new Float32Array(Math.max(1,Math.ceil(r*Q)));return n.layers.forEach((o,i)=>{gh(s,o,i+1,e,t)}),wh(s,n),dc([s]),s}function wh(n,{rate:e=Q,bits:t=16}){if(e<Q){let r=0,s=0;for(let o=0;o<n.length;o++)o>=s&&(r=n[o],s+=Q/e),n[o]=r}if(t<16){let r=2**(t-1);for(let s=0;s<n.length;s++)n[s]=Math.round(n[s]*r)/r}}function*yh(n,e){let t=Math.max(1,Math.round(Ja(n)*Q)),r=fs(n)*Q,s=new Float32Array(t),o=new Float32Array(t),i=e===void 0?0:t-Math.min(t-1,Math.round(e*Q)),a=new Map,c=n.tracks.map(u=>({...u,words:ms(u.notes)})),l=Math.max(...c.map(u=>u.words.length));for(let{instrument:u,words:d,volume:h=1,pan:m=0}of c){let g=n.instruments[u];if(!g||d.length===0)continue;let f=Math.cos((m+1)*Math.PI/4)*h,p=Math.sin((m+1)*Math.PI/4)*h;for(let b=0;b<l;b++){let y=ec(d[b%d.length])??[];if(y.length===0)continue;let w=1;for(;b+w<l&&d[(b+w)%d.length]==="-";)w++;let v=Math.round((b+b%2*(n.swing??0))*r);for(let{pitch:S=0,loudness:k}of y){let x=`${u} ${S}${g.sustain?` ${w}`:""}`,A=a.get(x);A||(A=hc(g,{semitones:S,held:w*r/Q}),a.set(x,A));let P=f*k,U=p*k,_=v;for(let B of A){if(_>=t){if(i===0)break;_-=i}s[_]=s[_]+B*P,o[_]=o[_]+B*U,_++}yield}}}return dc([s,o]),[s,o]}function*fc(n,e){return n.tone?[hc(n.tone)]:n.tune?yield*yh(n.tune,e?n.loopFrom??0:void 0):[]}function mc(n){let e=Zr(n);e.read(n,!0);let{format:t,seconds:r,channels:s,rate:o,codec:i}=e;if(!(r>=.01))throw new ie("There is no sound in the file.");if(r>yt)throw new ie(`A sound may take ${yt/60} minutes at most, and this one takes ${Math.ceil(r/60)}.`);return{format:t,seconds:r,channels:t==="wav"?Math.min(2,s):s,rate:o,...i?{codec:i}:{}}}var vh=64*1024*1024,pc=n=>n?.kind==="sound",gc=n=>(n.seconds??0)>=cc&&(n.seconds??0)-(n.loopFrom??0)>=uc,nn=class{context;assets;opts;ready=new Map;longs=new Map;inOne=new Map;broken=new Set;wanted=[];maybe=[];next=[];named=new Set;working=!1;closed=!1;waiting=new Map;onReady;constructor(e,t,r){this.context=e,this.assets=t,this.opts=r}asset(e){let t=this.assets[e-1];return pc(t)?t:void 0}get bytes(){let e=0;for(let t of this.ready.values())e+=t.length*t.numberOfChannels*4;for(let t of this.longs.values())e+=t.bytes;return e}get size(){return this.ready.size+[...this.longs.values()].filter(e=>e.ready).length}long(e){let t=this.asset(e);if(!t||!gc(t)||this.closed||this.inOne.has(e))return;let r=this.longs.get(e);return r?this.longs.delete(e):r=new en(this.context,(s,o)=>this.opts.read(t.source,s,o),{onGrow:()=>this.makeRoom(),onReady:()=>this.onReady?.(),onFail:s=>{this.inOne.set(e,s.message),this.longs.delete(e),this.onReady?.()}}),this.longs.set(e,r),r}get(e){this.expect(this.asset(e));let t=this.ready.get(e);return t?(this.ready.delete(e),this.ready.set(e,t)):this.asset(e)&&!this.broken.has(e)&&!this.wanted.includes(e)&&(this.wanted.push(e),this.work()),t}expect(e){let t=e&&this.opts.lines?.after(e.id);if(!t||t.length===0)return;let r=t.map(s=>this.assets.findIndex(o=>o.id===s)+1).filter(s=>s>0&&!this.ready.has(s)&&!this.broken.has(s));r.length===0||r.every((s,o)=>s===this.next[o])||(this.next=r,this.work())}load(e){let t=this.get(e);return t||!this.asset(e)||this.broken.has(e)||this.closed?Promise.resolve(t):new Promise(r=>{this.waiting.set(e,[...this.waiting.get(e)??[],r])})}prepare(e=[],t=[]){let r=new Map(t.map((u,d)=>[u,d])),s=u=>{let d=e.indexOf(u.id);return d>=0?d-e.length:hs(u)||u.tune?1:0},o=this.assets.flatMap((u,d)=>pc(u)?[{sound:d+1,rank:s(u),place:r.get(u.id)??t.length,long:gc(u)}]:[]).sort((u,d)=>u.rank-d.rank||u.place-d.place||u.sound-d.sound);t.length>0&&this.forget(o.filter(u=>u.rank>=0).map(u=>u.sound)),this.named=new Set(o.filter(u=>u.rank<0).map(u=>u.sound));let{lines:i}=this.opts,a=({id:u,group:d})=>i!==void 0&&d==="voice"&&(!r.has(u)||i.has(u)&&!i.openings.has(u)),c=o.filter(u=>!this.ready.has(u.sound)&&!a(this.asset(u.sound)));this.maybe=c.filter(u=>!u.long).map(u=>u.sound),this.work();let l=c.filter(u=>u.long&&u.rank<1);for(let u of l)u.rank<0&&this.long(u.sound)?.piece(0);this.readAhead(l.map(u=>u.sound))}forget(e){for(let t of[...e].reverse()){if(this.bytes<this.memory/2)return;let r=this.longs.get(t);r?.voices.size===0&&(r.close(),this.longs.delete(t)),this.ready.delete(t)}}async readAhead(e){for(let t of e){if(this.closed||this.bytes>=this.memory/2)break;let r=this.long(t);r?.piece(0),await r?.loaded}}close(){this.closed=!0,this.wanted=[],this.maybe=[],this.next=[],this.ready.clear();for(let e of this.longs.values())e.close();this.longs.clear();for(let[e]of this.waiting)this.answer(e,void 0)}get memory(){return this.opts.memory??vh}makeRoom(e){let[t]=[...this.longs.keys()].slice(-1);for(let[r,s]of this.longs){if(this.bytes<=this.memory)return;r===t||s.voices.size>0||(s.close(),this.longs.delete(r))}for(let[r]of this.ready){if(this.bytes<=this.memory||r===e)break;this.ready.delete(r)}}answer(e,t){let r=this.waiting.get(e)??[];this.waiting.delete(e);for(let s of r)s(t)}async work(){if(!this.working){for(this.working=!0;!this.closed;){let e=this.wanted.length>0,t=!e&&this.next.length>0,r=this.wanted.shift()??this.next.shift()??this.maybe.shift();if(r===void 0)break;let s=this.asset(r);if(!(!s||this.ready.has(r)||this.broken.has(r))){if(!e&&!t&&this.bytes>=this.memory/2){this.maybe=[];continue}try{let o=await this.make(s);if(this.closed)break;this.ready.set(r,o),!e&&!t&&!this.named.has(r)&&!this.wanted.includes(r)&&this.bytes>this.memory&&this.ready.delete(r),this.makeRoom(r);let i=this.inOne.get(r);i&&this.opts.onProblem?.(`the sound "${s.id}" is played as a whole, which takes more memory: ${i}`),this.answer(r,o);let a=this.wanted.indexOf(r);a>=0&&this.wanted.splice(a,1),(e||a>=0)&&this.onReady?.()}catch(o){this.broken.add(r),this.opts.onProblem?.(`the sound "${s.id}" cannot be played: ${o instanceof Error?o.message:String(o)}`),this.answer(r,void 0)}}}this.working=!1}}async make(e){if(!e.tone&&!e.tune){let s=await this.opts.read(e.source);if(!s)throw new Error("there is no file");return mc(new Uint8Array(s)),await this.context.decodeAudioData(s)}let t=await Or(fc(e,hs(e)),()=>!this.closed),r=this.context.createBuffer(t.length,t[0]?.length??1,Q);return t.forEach((s,o)=>{r.copyToChannel(s,o)}),r}};var Je=(n,e,t)=>Math.min(t,Math.max(e,n||0));function bc(n){let e=[];for(let t=2;t+7<=n.length&&e.length<32;t+=7){let[r,s,o,i,a,c,l]=n.slice(t,t+7);e.push({id:Je(r,0,4294967295),sound:Je(s,0,65535),time:Je(o,0,86400),loudness:Je(i,0,4),side:Je(a,-1,1),pitch:Je(c,.05,16),loops:((l||0)&1)!==0,inRoom:((l||0)&2)!==0})}return{echo:{seconds:Je(n[0],0,10),amount:Je(n[1],0,1)},voices:e}}var xh=.012,ys=.02,Sh=.06,Eh=.25,kh=3,Ah=.15,Ph=1.5,Th=.005,yc=4,wc=n=>Math.min(1,Math.max(0,n));function Rh(){let e=new Float32Array(4097);for(let t=0;t<4097;t++){let r=(t/4096*2-1)*yc,s=Math.abs(r);e[t]=s<=.7?r:Math.sign(r)*(.7+.3*Math.tanh((s-.7)/.3))}return e}function _h(n,e){let t=n.sampleRate,r=Math.max(1,Math.round(e*t)),s=n.createBuffer(2,r,t),o=Math.min(r-1,Math.round(.012*t)),i=324508639;for(let a=0;a<2;a++){let c=s.getChannelData(a),l=0;for(let u=o;u<r;u++){i^=i<<13,i^=i>>>17,i^=i<<5;let d=u/r,h=.75-.65*d;l+=(i/2147483648-l)*h,c[u]=l*10**(-3*d)}}return s}var sn=class{context;live;bank;running;clock;voices=new Map;heard={echo:{seconds:0,amount:0},voices:[]};since=0;began=new Map;stood=0;stoodSince;together;out;room;level=1;wishes={};closed=!1;onScene;constructor(e,t,r={}){this.context=e,this.live=typeof AudioContext<"u"&&e instanceof AudioContext?e:void 0,this.bank=t,this.running=r.running??(()=>e.state==="running"),this.clock=r.now??(()=>performance.now()/1e3),this.together=e.createGain(),this.together.gain.value=1/yc;let s=e.createWaveShaper();s.curve=Rh(),this.out=e.createGain(),this.together.connect(s).connect(this.out).connect(e.destination),t.onReady=()=>this.follow()}get volume(){return this.level}set volume(e){this.level=wc(e),this.stoodSince===void 0&&this.soft(this.out.gain,this.level)}get levels(){return this.wishes}set levels(e){this.wishes=e;for(let t of this.heard.voices){let r=this.voices.get(t.id);r&&this.adjust(r,t)}}get playing(){return[...this.voices].filter(([,e])=>!e.over).map(([e])=>e)}tap(e){this.out.connect(e)}enter(e){this.onScene?.(e)}hear(e){if(this.closed)return;this.heard=bc(e),this.since=this.time();let{voices:t}=this.heard;for(let r of t)this.began.has(r.id)||this.began.set(r.id,this.since-r.time/r.pitch);for(let r of this.began.keys())t.some(s=>s.id===r)||this.began.delete(r);this.follow()}setPaused(e){if(this.closed||e===(this.stoodSince!==void 0))return;let{live:t}=this;e?(this.stoodSince=this.clock(),this.soft(this.out.gain,0),t&&setTimeout(()=>{this.stoodSince!==void 0&&!this.closed&&t.suspend()},ys*2e3)):(this.stood+=this.clock()-(this.stoodSince??0),this.stoodSince=void 0,this.soft(this.out.gain,this.level),this.wake())}wake(){this.closed||this.stoodSince!==void 0||(this.running()||!this.live?this.follow():this.live.resume().then(()=>this.follow(),()=>{}))}close(){this.closed=!0,this.onScene=void 0,this.bank.onReady=void 0;for(let t of this.voices.values())this.end(t);this.voices.clear(),this.soft(this.out.gain,0);let{out:e}=this;setTimeout(()=>e.disconnect(),200)}time(){return(this.stoodSince??this.clock())-this.stood}loudnessOf(e){return e.loudness*wc(this.wishes[this.bank.asset(e.sound)?.group??"effects"]??1)}soft(e,t){let r=this.context.currentTime;e.cancelScheduledValues(r),e.setTargetAtTime(t,r,xh)}follow(){if(this.closed||!this.running())return;this.setRoom(this.heard.echo);let e=new Set;for(let t of this.heard.voices){e.add(t.id);let r=this.voices.get(t.id);r?this.adjust(r,t):this.start(t)}for(let[t,r]of this.voices)e.has(t)||(this.voices.delete(t),r.over||this.leave(r))}start(e){let{bank:t,context:r}=this,s=t.asset(e.sound),o=t.long(e.sound),i=o?void 0:t.get(e.sound);if(!s||!o&&!i)return;let a=i?.duration??s.seconds??0,c=e.loops?Math.min(s.loopFrom??0,a):void 0,l=this.began.get(e.id)??this.since,u=this.time()-l,d=r.currentTime,h=e.loops||o?d+vt:d,m=s.group==="voice"&&!e.loops&&u<=Ph,g=e.loops?this.joined(e,l,h):u<=Sh||m?0:e.time+(this.time()-this.since)*e.pitch;if(!e.loops&&!m&&(g>=a||u>Eh&&a<kh)||(g<1e-4&&(g=0),o&&!o.piece(Math.round((c===void 0?g:Wt(g,c,a))*r.sampleRate))))return;let f=r.createGain(),p=r.createStereoPanner();p.pan.value=e.side,f.gain.value=g>0?0:this.loudnessOf(e),g>0&&this.soft(f.gain,this.loudnessOf(e)),f.connect(p).connect(this.together);let b;e.inRoom&&(b=r.createGain(),p.connect(b),this.room&&b.connect(this.room.echo));let y={at:h,place:g,pitch:e.pitch,loopFrom:c,onOver:v=>{w.over=!0,f.disconnect(),p.disconnect(),b?.disconnect(),!(!v||this.voices.get(e.id)!==w)&&(this.voices.delete(e.id),this.follow())}},w={loudness:f,side:p,toRoom:b,loops:e.loops,began:l,behind:m?Math.max(0,u):0,over:!1};w.voice=o?new tn(r,o,f,y):new Qr(r,i,f,y),this.voices.set(e.id,w)}joined(e,t,r){for(let s of this.voices.values())if(s.loops&&!s.over&&s.voice.pitch===e.pitch&&Math.abs(s.began-t)<Th)return s.voice.place(r);return 0}adjust(e,t){e.over||(this.soft(e.loudness.gain,this.loudnessOf(t)),this.soft(e.side.pan,t.side),e.voice.pitch!==t.pitch&&(e.voice.pitch=t.pitch))}leave(e){e.voice.left()>Ah+e.behind&&this.end(e)}end(e){if(e.over)return;let t=this.context.currentTime;e.loudness.gain.cancelScheduledValues(t),e.loudness.gain.setTargetAtTime(0,t,ys/4),e.voice.stop(t+ys*1.5)}setRoom({seconds:e,amount:t}){let{context:r,room:s}=this,o=Math.round(e*10)/10;if(s&&(t<=0||o!==s.seconds)){let c=r.currentTime;s.loudness.gain.cancelScheduledValues(c),s.loudness.gain.setTargetAtTime(0,c,.1);for(let l of this.voices.values())l.over||l.toRoom?.disconnect();setTimeout(()=>{s.echo.disconnect(),s.loudness.disconnect()},1e3),this.room=void 0}if(t<=0||o<=0)return;if(this.room){this.soft(this.room.loudness.gain,t);return}let i=r.createConvolver();i.buffer=_h(r,o);let a=r.createGain();a.gain.value=t,i.connect(a).connect(this.together);for(let c of this.voices.values())c.over||c.toRoom?.connect(i);this.room={echo:i,loudness:a,seconds:o}}};var Mh=["equals","notEquals","gt","gte","lt","lte"];var wg=Mh.map(n=>`"${n}"`).join(", ");function*Ht(n,e=""){for(let[t,r]of n.entries()){let s=`${e}/${t}`;if(yield{step:r,pointer:s},r.type==="choose")for(let[o,i]of r.choices.entries())yield*Ht(i.steps??[],`${s}/choices/${o}/steps`);r.type==="if"&&(yield*Ht(r.then,`${s}/then`),yield*Ht(r.else??[],`${s}/else`))}}var vc=3,on=class{openings;next=new Map;constructor(e){let t=new Set,r=new Map;for(let s of e?.dialogues??[]){for(let i of s.passages){let a={voices:[],goes:[]},c=l=>{l!==void 0&&a.goes.push(l.includes("/")?l:`${s.id}/${l}`)};for(let{step:l}of Ht(i.steps))if(l.type==="say"&&l.voice!==void 0&&a.voices.push(l.voice),l.type==="go"&&c(l.to),l.type==="choose")for(let u of l.choices)c(u.go);r.set(`${s.id}/${i.id}`,a)}let o=r.get(`${s.id}/${s.passages[0]?.id}`)?.voices[0];o!==void 0&&t.add(o)}for(let{voices:s,goes:o}of r.values()){let i=o.flatMap(a=>r.get(a)?.voices[0]??[]);s.forEach((a,c)=>{let l=s.slice(c+1,c+1+vc),u=l.length<vc?i:[];this.next.set(a,[...new Set([...this.next.get(a)??[],...l,...u])])})}this.openings=t}after(e){return this.next.get(e)??[]}has(e){return this.next.has(e)}};var xc=n=>n.assets?.some(e=>e.kind==="sound")??!1;function an(n){return new Set((n.assets??[]).flatMap(e=>e.kind==="sound"?[e.group??"effects"]:[]))}var Xt=class{context;player;bank;project;map;scene;onProblem;loudness=1;wishes={};constructor(e){this.onProblem=e}get volume(){return this.loudness}set volume(e){this.loudness=e,this.player&&(this.player.volume=e)}get levels(){return this.wishes}set levels(e){this.wishes=e,this.player&&(this.player.levels=e)}open(e,t,r,s=e.entryScene){this.project!==e&&this.close(),this.player?.close(),this.player=void 0,this.project=e,this.map=r;let o=xc(e)?this.start():void 0;if(o)return this.bank||(this.bank=new nn(o,e.assets??[],{read:t,onProblem:this.onProblem,lines:new on(e.story)})),this.enter(s),this.player=new sn(o,this.bank),this.player.onScene=i=>this.enter(i),this.player.volume=this.loudness,this.player.levels=this.wishes,this.player}enter(e){if(!this.bank||e===this.scene)return;this.scene=e;let t=this.project?.scenes?.find(s=>s.id===e),r=[t?.sound?.music,t?.sound?.ambience].filter(s=>s!==void 0);this.bank.prepare(r,this.map?[...this.map.needs(e),...this.map.after(e)]:[])}wake(){this.player?.wake()}close(){this.player?.close(),this.bank?.close(),this.player=void 0,this.bank=void 0,this.scene=void 0,this.project=void 0}start(){if(this.context)return this.context;try{this.context=new AudioContext({sampleRate:Q,latencyHint:"interactive"})}catch(t){this.onProblem(`this browser plays no sound: ${t instanceof Error?t.message:String(t)}`);return}let e=()=>this.wake();for(let t of["pointerdown","pointerup","keydown","touchend"])window.addEventListener(t,e,{capture:!0,passive:!0});return this.context.addEventListener("statechange",e),this.context}};function vs(n){let e=JSON.parse(n);if(typeof e!="object"||e===null||typeof e.id!="string"||typeof e.settings!="object"||e.settings===null)throw new Error("not a retro32 project file");return e}var Uh=64*1024*1024,Fh=192*1024*1024,Sc=5e3,Ec=4,kc=n=>n instanceof Error?n.message:String(n),qt=class{assets;handles;places;map;opts;fit;renderer;here=new Set;files=new Map;order=[];needed=0;asked=new Set;failed=new Map;sizes=new Map;full=!1;working=!1;later;waiting=[];scene;constructor(e,t,r,s){this.assets=e.assets??[],this.handles=ka(this.assets),this.places=new Map(this.assets.map((o,i)=>[o.id,i])),this.fit=e.settings.render2d?.scaling==="fit",this.map=t,this.opts=s,this.scene=r,this.plan()}static filesOf(e,t,r){let s=t.needs(r);return[...new Set((e.assets??[]).flatMap(o=>s.has(o.id)&&rs(o)&&Ac(o)?[o.source]:[]))]}get bytes(){return[...this.here].reduce((e,t)=>e+this.size(t),0)}get held(){return[...this.here].map(e=>this.assets[e].id)}async into(e){this.renderer=e,this.here.clear(),this.failed.clear(),this.full=!1,e.fit=this.fit,await this.wait(this.order.slice(0,this.needed))}enter(e){e!==this.scene&&(this.scene=e,this.plan(),this.failed.clear(),this.full=!1,this.makeRoom(0,this.needed),this.work())}close(){clearTimeout(this.later),this.renderer=void 0,this.here.clear(),this.files.clear();for(let{fail:e}of this.waiting.splice(0))e(new Error("the game was closed"))}async fetch(e){let t=this.handles.findIndex(s=>s.includes(e.id));if(!this.assets[t])throw new Error(`the picture has ${e.kind} ${e.id}, which is no asset of the project`);this.asked.add(t),this.failed.delete(t),await this.wait([t])}plan(){let e=r=>[...r].flatMap(s=>{let o=this.places.get(s),i=o===void 0?void 0:this.assets[o];return o===void 0||!i||!rs(i)?[]:[o]}),t=e(this.map.needs(this.scene));this.needed=t.length,this.order=[...t,...e(this.map.after(this.scene))],this.asked.clear()}wait(e){return new Promise((t,r)=>{this.waiting.push({places:e,ok:t,fail:r}),this.answer(),this.work()})}answer(e=this.full){this.waiting=this.waiting.filter(({places:t,ok:r,fail:s})=>{let o=t.map(i=>this.failed.get(i)).find(i=>i!==void 0);if(o)s(o);else if(t.every(i=>this.here.has(i)||e&&!this.isUrgent(i)))r();else return!0;return!1})}next(e,t=this.full){let r=[],s=c=>{!this.here.has(c)&&!this.failed.has(c)&&!r.includes(c)&&r.push(c)};for(let c of[...this.asked,...this.order.slice(0,this.needed)])s(c);let o=t?0:this.most,i=[...this.sizes.values()],a=i.reduce((c,l)=>c+l,0)/Math.max(1,i.length);for(let c=this.needed;c<this.order.length&&r.length<e&&o>0;c++){let l=this.order[c];o-=this.sizes.get(l)??a,o>=0&&s(l)}return r.slice(0,e)}get most(){return this.opts.ahead??Uh}isUrgent(e){return this.asked.has(e)||this.order.indexOf(e)<this.needed}async work(){if(!this.working){for(this.working=!0;;){let e=this.next(Ec),[t]=e,{renderer:r}=this;if(t===void 0||!r)break;for(let s of e)this.file(this.assets[s])?.catch(()=>{});try{await this.make(r,t)}catch(s){if(r!==this.renderer)continue;let o=s instanceof Error?s:new Error(String(s));this.failed.set(t,o),this.isUrgent(t)||this.opts.onProblem?.(kc(s))}this.answer()}this.working=!1,this.renderer&&this.answer(!0),this.forgetFiles()}}file(e){if(!Ac(e))return;let t=this.files.get(e.source);return t||(t=this.opts.read(e.source),this.files.set(e.source,t),t.catch(()=>this.files.delete(e.source))),t}async make(e,t){let r=this.assets[t],s=await this.file(r),o=()=>e===this.renderer&&!this.here.has(t);if(!o())return;let i=s&&this.opts.unpack?.(r.source,s),a=s?Dh(r,s,i):0;this.sizes.set(t,a);let c=this.order.indexOf(t);if(c<this.needed&&!this.asked.has(t)&&this.sum(0,this.needed)+a>Fh&&(this.needed=c),!this.makeRoom(a,c)&&!this.isUrgent(t)){this.full=this.later!==void 0;return}let l=s&&await this.unpack(r,s,o,i);if(!o())return;let u=Aa(r,h=>this.handles[this.places.get(h)??-1]?.[0]),d=Pa(e,r,this.handles[t],{...l,detail:u});this.sizes.set(t,d+(s?.length??0)),this.here.add(t)}async unpack(e,t,r,s){try{return s?{picture:await s.picture()}:e.source.endsWith(".glb")?{model:ea(t)}:{picture:await Or(ga(t),r)}}catch(o){throw new Error(`${e.source}: ${kc(o)}`)}}sum(e,t){return this.order.slice(e,t).reduce((r,s)=>r+this.size(s),0)}size(e){return this.here.has(e)?this.sizes.get(e)??0:0}makeRoom(e,t){let{most:r}=this,s=this.sum(this.needed)+(t<this.needed?0:e);for(let o=this.order.length-1;s>r&&o>=Math.max(t+1,this.needed);o--){let i=this.order[o];if(this.here.has(i)){if(this.idle(i)<Sc){this.lookAgain();continue}s-=this.size(i),this.letGo(i)}}return s<=r}lookAgain(){this.later??=setTimeout(()=>{this.later=void 0,this.full=!1,this.makeRoom(0,this.needed),this.work()},Sc+100)}idle(e){let{kind:t}=this.assets[e];return Math.min(...this.handles[e].map(r=>this.renderer?.idle(t,r)??0))}letGo(e){let{kind:t}=this.assets[e];for(let r of this.handles[e])this.renderer?.letGo(t,r);this.here.delete(e),this.forgetFiles()}forgetFiles(){if(this.working)return;let e=new Set([...this.here,...this.next(Ec,!1)].map(t=>this.assets[t].source));for(let t of this.files.keys())e.has(t)||this.files.delete(t)}},Ac=n=>n.source.startsWith("assets/");function Dh(n,e,t){if(n.source.endsWith(".glb"))return e.length*2;let{width:r,height:s}=t??pa(e),o=r*s*4;return e.length+(n.kind==="atlas"?o*(1+Object.keys(n.palettes??{}).length):Math.ceil(o*4/3))}var xs=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),jt=n=>Array.isArray(n)?n.filter(xs):[],Kt=class{scenes;project;scripts;names=new Map;found=new Map;words=new Map;art;constructor(e,t=new Map){this.project=e,this.scripts=t;let r=(a,c)=>{typeof a=="string"&&this.names.set(a,[...this.names.get(a)??[],c])},s=jt(this.project.assets);for(let a of s){let c=String(a.id);r(c,{kind:a.kind==="script"?"script":"asset",id:c,data:a})}let o=xs(this.project.story)?this.project.story:{};for(let a of[this.project.prefabs,o.characters,o.dialogues,this.project.cinematics])for(let c of jt(a))r(c.id,{kind:"part",data:c});let i=jt(this.project.scenes).map(a=>String(a.id));for(let a of i)r(a,{kind:"scene",id:a});this.scenes=i,this.art=s.filter(a=>a.kind!=="script"&&a.group!=="voice").map(a=>String(a.id))}needs(e){return this.read(e).assets}next(e){return[...this.read(e).scenes]}after(e){let t=this.needs(e),r=new Set([e]),s=[e];for(let i=0;i<s.length;i++)for(let a of this.next(s[i]))r.has(a)||(r.add(a),s.push(a));let o=new Set;for(let i of[...s.slice(1),...this.scenes.filter(a=>!r.has(a))])for(let a of this.needs(i))t.has(a)||o.add(a);for(let i of this.art)t.has(i)||o.add(i);return[...o]}read(e){let t=this.found.get(e);if(t)return t;t={assets:new Set,scenes:new Set},this.found.set(e,t);let r=new Set,s=i=>{if(typeof i=="string")o(i);else if(Array.isArray(i)){if(typeof i[0]=="number"&&typeof i[i.length-1]=="number")return;for(let a of i)s(a)}else if(xs(i))for(let a of Object.values(i))s(a)},o=i=>{for(let a of this.names.get(i)??[])if(!r.has(a)){if(r.add(a),a.kind==="scene"){a.id!==e&&t.scenes.add(a.id);continue}if(a.kind==="script")for(let c of this.wordsOf(a.id))o(c);a.kind==="asset"&&t.assets.add(a.id),s(a.data)}};s(jt(this.project.scenes).find(i=>i.id===e));for(let i of jt(this.project.cinematics))i.scene===e&&s(i);return t}wordsOf(e){let t=this.words.get(e);return t||(t=[...new Set((this.scripts.get(e)??"").split(/["'`]/))].filter(r=>this.names.has(r)),this.words.set(e,t)),t}};var Es="The browser took the graphics away and does not give them back. The game waits where it is. Close other tabs or programs that draw a lot, then try again.";var Lh=[0,250,500,1e3,2e3,4e3],Pc=1e4,Ss={within:6e4,webgpu:2,any:5},Tc=n=>n instanceof Error?n.message:String(n);function Ih(){return new Promise(n=>{let e=()=>{document.visibilityState!=="hidden"&&(document.removeEventListener("visibilitychange",e),n())};document.addEventListener("visibilitychange",e),e()})}function _c(n){let e=window.devicePixelRatio||1,{width:t,height:r}=n.getBoundingClientRect(),s=[t,r].map(o=>Math.max(1,Math.round(o*e)));n.width!==s[0]&&(n.width=s[0]),n.height!==s[1]&&(n.height=s[1])}var Yt=class n{canvas;renderer;state="shown";why="";opts;backend;art;closed=!1;losses=[];wanted;drawing=new Set;waiting=[];constructor(e,t,r){this.canvas=e,this.renderer=t,this.opts=r,this.backend=r.backend??"auto"}static async create(e,t){let r,s=await Rc(e,t.backend??"auto",t,(o,i)=>{r&&r.renderer===o&&r.lose(i)});return r=new n(e,s,t),s.lost&&r.lose(s.lost),r}get quality(){return this.wanted??this.renderer.quality}set quality(e){this.wanted=e,this.renderer.quality={...e}}async show(e){if(e!==this.art&&this.art?.close?.(),this.art=e,this.state==="shown"){let{renderer:t}=this;try{t.resetSession(),await e.into(t);return}catch(r){if(this.state==="shown"&&!await t.isLost())throw r;t===this.renderer&&this.lose(Tc(r))}}this.state==="gone"&&this.retry(),await this.back()}enter(e){this.art?.enter?.(e)}async render(e,t){let r=!1,s;try{for(;;){let{art:o}=this,i=await this.draw(e,t);if(i.ok||!i.missing||!o?.fetch)return i;s??=setTimeout(()=>{r=!0,this.opts.onWait?.(!0)},150);try{await o.fetch(i.missing)}catch(a){if(this.closed||o!==this.art)return i;let c=a instanceof Error?a:new Error(String(a));if(!this.opts.onMissing)return{ok:!1,error:c.message};await this.opts.onMissing(c)}}}finally{clearTimeout(s),r&&this.opts.onWait?.(!1)}}async draw(e,t){if(this.state!=="shown")return{ok:!1,error:this.why,lost:!0};let{renderer:r}=this,s;try{let o=await new Promise((i,a)=>{s=i,this.drawing.add(i),r.render(e,t).then(i,a)});return!o.ok&&o.lost&&r===this.renderer&&this.lose(o.error),o}finally{s&&this.drawing.delete(s)}}async capture(e){for(;;){let t=await this.render(e,{capture:!0});if(t.ok&&t.pixels)return{pixels:t.pixels,stats:t.stats};if(t.ok||!t.lost)throw new Error(t.ok?"the renderer returned no pixels":t.error);await this.back()}}back(){return this.state==="shown"?Promise.resolve():this.state==="gone"?Promise.reject(new Error(this.why)):new Promise((e,t)=>this.waiting.push({ok:e,fail:t}))}retry(){this.state!=="gone"||this.closed||(this.losses=[],this.again())}fit(){_c(this.canvas)}get picture(){return this.renderer.picture}destroy(){this.closed=!0,this.state="gone",this.why="the screen was closed";for(let{fail:e}of this.waiting.splice(0))e(new Error(this.why));this.renderer.destroy()}set(e,t){if(this.state=e,this.why=t,e!=="shown")for(let r of this.drawing)r({ok:!1,error:t,lost:!0});if(e==="shown")for(let{ok:r}of this.waiting.splice(0))r();if(e==="gone")for(let{fail:r}of this.waiting.splice(0))r(new Error(t));this.opts.onState?.(e,t)}lose(e){if(this.state!=="shown"||this.closed)return;let t=performance.now();this.losses=[...this.losses.filter(r=>t-r<Ss.within),t],this.renderer.diagnostics.backend==="webgpu"&&this.backend==="auto"&&this.losses.length>=Ss.webgpu&&(this.backend="webgl2",this.opts.onWarning?.(`WebGPU was lost ${this.losses.length} times within a minute; WebGL2 takes its place`)),this.losses.length>Ss.any?this.set("gone",e):this.again(e)}async again(e=this.why){let t=e;this.set("away",t);for(let r of Lh){if(await new Promise(s=>setTimeout(s,r)),await Ih(),this.closed)return;try{await this.renew(),this.closed||this.set("shown","");return}catch(s){t=Tc(s),this.opts.onWarning?.(`the graphics did not come back: ${t}`)}}this.closed||this.set("gone",t)}async renew(){let e=this.canvas,t=document.activeElement===e,r=e.cloneNode(!1);e.replaceWith(r),this.renderer.destroy(),this.canvas=r,t&&r.focus({preventScroll:!0}),this.opts.onCanvas?.(r);let s=await Rc(r,this.backend,this.opts,(o,i)=>{this.renderer===o&&this.lose(i)});if(this.closed){s.destroy();return}this.renderer=s,this.wanted&&(s.quality={...this.wanted});for(let o;o!==this.art;)o=this.art,s.resetSession(),await o?.into(s);if(s.lost)throw new Error(s.lost)}};function Rc(n,e,t,r){let s;return new Promise((o,i)=>{let a=!1,c=setTimeout(()=>{a=!0,i(new Error(`the browser did not make the graphics in ${Pc/1e3} seconds`))},Pc),l=u=>{s&&r(s,u)};t.make(n,{backend:e,card:t.card,...t.onWarning?{onWarning:t.onWarning}:{},onLost:l}).then(u=>{clearTimeout(c),s=u,a?u.destroy():o(u)},u=>{clearTimeout(c),i(u)})})}var Mc=n=>typeof n=="object"&&n!==null?n:{};function Zt(n){let e;try{e=JSON.parse(n)}catch{return}let{scene:t,point:r,steps:s}=Mc(Mc(e).saved);if(!(typeof t!="string"||t===""))return{scene:t,point:typeof r=="string"?r:"",steps:typeof s=="number"?s:0}}var V={callsPerStep:2e4,stepBudgetMs:250,slowCallbackMs:40,watchdogMs:1500,initWatchdogMs:1e4,logLinesPerSecond:200,logLineChars:500,logLinesPerFrame:100,messagesPerSecond:600,packetBytes:8*1024*1024,textChars:64*1024,statusChars:4096,scriptBytes:512*1024,totalScriptBytes:2*1024*1024,stepsPerFrame:16,scripts:256,editProjectChars:16777216,effekseerChars:4*1024*1024,joltChars:8*1024*1024,recordChars:262144,editMapChars:2*1024*1024,editMapsTotalChars:8*1024*1024,editPictures:600,editPictureBytes:17*1024*1024,editSounds:600,editSoundBytes:8388608,editAssetsTotalBytes:256*1024*1024},ks={slowest:.02,fastest:4,longest:10};var As=["Transform2D","Transform3D","SpriteRenderer","SpriteAnimator","Camera2D","Collider2D","CharacterController2D","MeshRenderer","Camera3D","Light","Collider3D","CharacterController3D","AnimationPlayer","Script","Tilemap2D","Parallax2D","Text2D","DialoguePlayer","Bone","SoundSource"];var Ps=class extends Error{name="ProtocolError"};function ge(n,e){throw new Ps(`${n||"message"}: ${e}`)}var Ic=n=>{if(typeof n!="object"||n===null||Array.isArray(n))return!1;let e=Object.getPrototypeOf(n);return e===Object.prototype||e===null},j=(n=V.textChars)=>(e,t)=>typeof e!="string"?ge(t,`must be a string, found ${typeof e}`):e.length>n?ge(t,`must be at most ${n} characters`):e;var C=(n,e)=>(t,r)=>typeof t!="number"||!Number.isInteger(t)?ge(r,"must be an integer"):t<n||t>e?ge(r,`must be between ${n} and ${e}`):t,xt=(n,e)=>(t,r)=>typeof t!="number"||!Number.isFinite(t)?ge(r,"must be a finite number"):t<n||t>e?ge(r,`must be between ${n} and ${e}`):t,et=(n,e)=>typeof n=="boolean"?n:ge(e,"must be true or false"),oe=(...n)=>(e,t)=>typeof e=="string"&&n.includes(e)?e:ge(t,`must be one of ${n.join(", ")}`),Ge=(n,e)=>(t,r)=>{if(!Array.isArray(t))return ge(r,"must be an array");if(t.length>e)return ge(r,`must have at most ${e} items`);let s=[];for(let o=0;o<t.length;o++)s.push(n(t[o],`${r}/${o}`));return s},Bc=n=>(e,t)=>e instanceof ArrayBuffer?e.byteLength>n?ge(t,`must be at most ${n} bytes`):e:ge(t,"must be an ArrayBuffer"),L=n=>(e,t)=>e===void 0?void 0:n(e,t),Uc=n=>(e,t)=>e===null?null:n(e,t);function q(n){let e=Object.keys(n);return Object.assign((r,s)=>{if(!Ic(r))return ge(s,"must be an object");for(let i of Object.keys(r))if(!e.includes(i))return ge(`${s}/${i}`,"is not an allowed property");let o={};for(let i of e){let a=n[i],c=Object.hasOwn(r,i)?r[i]:void 0,l=a(c,`${s}/${i}`);l!==void 0&&(o[i]=l)}return o},{fields:e})}function Oc(n){return Object.assign((t,r)=>{if(!Ic(t))return ge(r,"must be an object");let s=Object.hasOwn(t,"type")?t.type:void 0;return typeof s!="string"||!Object.hasOwn(n,s)?ge(`${r}/type`,`must be one of ${Object.keys(n).join(", ")}`):n[s](t,r)},{variants:n})}var Ts=j(128),Bh=q({kind:oe("script","api","limit","load","timeout","worker"),message:j(2e3),script:L(Ts),file:L(j(256)),line:L(C(0,1e7)),column:L(C(0,1e7)),callback:L(Ts),entity:L(C(0,4294967295)),stack:L(j(4e3))}),Fc=q({level:oe("info","warn","error"),text:j(V.logLineChars+8),tick:L(C(0,4294967295))}),Dc=q({id:j(64),url:L(j(300)),code:L(j(V.scriptBytes)),map:L(j(2*1024*1024))}),Oh=q({url:L(j(300)),code:L(j(V.joltChars))}),Ch=q({url:L(j(300)),code:L(j(V.effekseerChars))}),Cc=j(V.recordChars),Gh=q({saved:Uc(q({scene:j(128),point:j(128),steps:C(0,Number.MAX_SAFE_INTEGER)})),problem:Uc(q({id:oe("damaged","newer","foreign","gone"),message:j(500)})),notes:Ge(j(300),20)}),Nh=oe("new","saved","wait"),Lc=oe(...As),Rs=q({entities:L(et),ids:L(Ge(C(1,4294967295),64)),name:L(j(128)),tag:L(j(128)),has:L(Lc),fields:L(Ge(Lc,As.length)),after:L(C(0,4294967295)),limit:L(C(1,500)),vars:L(et),status:L(et),sounds:L(et),events:L(q({since:C(0,4294967295),limit:L(C(1,200))}))}),$h=9,r0=Oc({init:q({type:oe("init"),wasm:Bc(16*1024*1024),project:j(V.editProjectChars),jolt:L(Oh),effekseer:L(Ch),scripts:Ge(Dc,V.scripts),limits:L(q({watchdogMs:L(C(1,6e5)),stepBudgetMs:L(C(1,6e5)),callsPerStep:L(C(1,1e7))})),record:L(Cc),begin:L(Nh),goesOver:L(et)}),begin:q({type:oe("begin"),seq:C(1,2147483647),goOn:et}),frame:q({type:oe("frame"),seq:C(1,2147483647),inputs:Ge(C(-2147483648,4294967295),V.stepsPerFrame*$h),alpha:L(xt(0,1)),near:L(xt(0,1))}),query:q({type:oe("query"),seq:C(1,2147483647),what:oe("hash","worldHash","status")}),inspect:q({type:oe("inspect"),seq:C(1,2147483647),query:Rs}),reload:q({type:oe("reload"),seq:C(1,2147483647),scripts:Ge(Dc,V.scripts)}),shutdown:q({type:oe("shutdown")})}),Gc=Oc({ready:q({type:oe("ready"),stepHz:C(1,1e3),maxSteps:C(1,100),abi:C(0,1e3),packetVersion:j(16),scripts:C(0,V.scripts),warnings:Ge(j(500),50),record:L(Gh)}),begun:q({type:oe("begun"),seq:C(1,2147483647),goesOn:et}),frame:q({type:oe("frame"),seq:C(1,2147483647),tick:C(0,4294967295),stepMs:xt(0,1e9),packetMs:xt(0,1e9),packet:L(Bc(V.packetBytes)),scene:L(Ts),heard:L(Ge(xt(-1e9,1e9),226)),record:L(Cc),finished:L(et),pace:L(xt(ks.slowest,ks.fastest)),logs:Ge(Fc,V.logLinesPerFrame),droppedLogs:C(0,2147483647)}),answer:q({type:oe("answer"),seq:C(1,2147483647),value:j()}),reloaded:q({type:oe("reloaded"),seq:C(1,2147483647),scripts:C(0,V.scripts)}),error:q({type:oe("error"),seq:C(0,2147483647),diagnostic:Bh}),log:q({type:oe("log"),logs:Ge(Fc,V.logLinesPerFrame),droppedLogs:C(0,2147483647)})});function _s(n,e){try{return{ok:!0,value:n(e,"")}}catch(t){return{ok:!1,error:t instanceof Error?t.message:String(t)}}}var Qt=class{stamps=[];perSecond;now;constructor(e,t){this.perSecond=e,this.now=t}allow(){let e=this.now();for(;this.stamps.length>0&&this.stamps[0]<e-1e3;)this.stamps.shift();return this.stamps.length>=this.perSecond?!1:(this.stamps.push(e),!0)}};var le=class extends Error{name="WorkerFailure";diagnostic;constructor(e){super(e.message),this.diagnostic=e}},zh=3,Nc=4,cn=class n{stepHz=60;maxStepsPerFrame=5;tick=0;info;terminated;failure;worker;opts;pending=new Map;seq=0;limiter;stray=0;logLimiter;now;constructor(e){this.opts=e,this.now=e.now??(()=>performance.now()),this.limiter=new Qt(V.messagesPerSecond,this.now),this.logLimiter=new Qt(V.logLinesPerSecond,this.now),this.worker=e.spawn(),this.worker.onmessage=t=>this.receive(t.data),this.worker.onerror=t=>{t.preventDefault(),this.terminate({kind:"worker",message:`the script Worker failed${t.message?`: ${t.message}`:""}`})},this.worker.onmessageerror=()=>this.terminate({kind:"worker",message:"the script Worker sent a message that could not be read"})}static async create(e){let t=new n(e);try{let s=await t.request(0,"init",e.initWatchdogMs??V.initWatchdogMs,()=>{let{wasm:a,project:c,jolt:l,effekseer:u,scripts:d,limits:h,record:m,begin:g,goesOver:f}=e,p={type:"init",wasm:a,project:c,jolt:l,effekseer:u,scripts:d,limits:h,record:m,begin:g,goesOver:f};t.worker.postMessage(p,[e.wasm])});if(s.type!=="ready")throw new le({kind:"worker",message:`the Worker answered init with "${s.type}"`});let{type:o,...i}=s;return t.info=i,t.stepHz=s.stepHz,t.maxStepsPerFrame=s.maxSteps,t}catch(r){throw t.dispose(),r}}request(e,t,r,s){return this.terminated?Promise.reject(new le(this.terminated)):new Promise((o,i)=>{let a=Nc,c=()=>setTimeout(()=>{let u=this.pending.get(e);if(u&&--a>0){u.timer=c();return}this.terminate({kind:"timeout",message:`the scripts did not answer within ${r} ms (an endless loop?); the Worker was ended`})},r/Nc),l=c();this.pending.set(e,{type:t,resolve:o,reject:i,timer:l});try{s()}catch(u){clearTimeout(l),this.pending.delete(e),i(new le({kind:"worker",message:`could not send to the Worker: ${u instanceof Error?u.message:String(u)}`}))}})}next(){return this.seq=this.seq>=2147483646?1:this.seq+1,this.seq}near=1;async advance(e,t){if(this.failure)throw new le(this.failure);if(e.length>V.stepsPerFrame)throw new le({kind:"limit",message:`a frame asked for ${e.length} steps; the limit is ${V.stepsPerFrame}`});let r=this.next(),s=[];for(let g of e)s.push(...qa(g));let o=await this.request(r,"frame",this.opts.watchdogMs??V.watchdogMs,()=>{let g={type:"frame",seq:r,inputs:s,alpha:t,...this.near<1?{near:this.near}:{}};this.worker.postMessage(g)});if(o.type!=="frame")throw new le({kind:"worker",message:`the Worker answered a frame with "${o.type}"`});this.tick=o.tick,(o.logs.length>0||o.droppedLogs>0)&&this.opts.onLog?.(o.logs,o.droppedLogs);let{tick:i,scene:a,heard:c,record:l,finished:u,pace:d,stepMs:h,packetMs:m}=o;return{tick:i,packet:o.packet?new Uint8Array(o.packet):void 0,scene:a,heard:c,record:l,finished:u,pace:d,stepMs:h,packetMs:m}}async begin(e){let t=this.next(),r=await this.request(t,"begin",this.opts.initWatchdogMs??V.initWatchdogMs,()=>{let s={type:"begin",seq:t,goOn:e};this.worker.postMessage(s)});if(r.type!=="begun")throw new le({kind:"worker",message:`the Worker answered begin with "${r.type}"`});return r.goesOn}async query(e){let t=this.next(),r=await this.request(t,"query",this.opts.watchdogMs??V.watchdogMs,()=>{let s={type:"query",seq:t,what:e};this.worker.postMessage(s)});if(r.type!=="answer")throw new le({kind:"worker",message:`the Worker answered a query with "${r.type}"`});return r.value}async inspect(e){let t=_s(Rs,e);if(!t.ok)throw new le({kind:"api",message:`inspect: ${t.error}`});let r=this.next(),s=await this.request(r,"inspect",this.opts.watchdogMs??V.watchdogMs,()=>{let o={type:"inspect",seq:r,query:e};this.worker.postMessage(o)});if(s.type!=="answer")throw new le({kind:"worker",message:`the Worker answered an inspect request with "${s.type}"`});return s.value}async reload(e){let t=this.next(),r=await this.request(t,"reload",this.opts.initWatchdogMs??V.initWatchdogMs,()=>{let s={type:"reload",seq:t,scripts:e};this.worker.postMessage(s)});if(r.type!=="reloaded")throw new le({kind:"worker",message:`the Worker answered a reload with "${r.type}"`});return this.failure=void 0,r.scripts}dispose(){this.terminated||this.terminate({kind:"worker",message:"the game was closed"},!1)}receive(e){if(this.terminated)return;let t=_s(Gc,e);if(!t.ok){this.terminate({kind:"worker",message:`the script Worker sent an invalid message and was ended (${t.error})`});return}let r=t.value;switch(r.type){case"log":if(this.flooding())return;this.acceptLogs(r.logs,r.droppedLogs);return;case"error":{let s=this.pending.get(r.seq)?.type;r.diagnostic.kind==="load"&&s==="reload"||r.diagnostic.kind==="api"&&s==="inspect"||(this.failure=r.diagnostic);let i=r.seq===0&&!this.pending.has(0)?[...this.pending.keys()]:[r.seq],a=!1;for(let c of i)a=this.settle(c,r)||a;if(!a){if(this.flooding())return;this.opts.onFailure?.(r.diagnostic,!1)}return}case"ready":!this.settle(0,r)&&!this.flooding()&&this.strayMessage("ready");return;case"frame":case"answer":case"reloaded":case"begun":!this.settle(r.seq,r)&&!this.flooding()&&this.strayMessage(r.type);return}}flooding(){return this.limiter.allow()?!1:(this.terminate({kind:"limit",message:`the script Worker sent more than ${V.messagesPerSecond} messages in a second that nobody asked for; it was ended`}),!0)}settle(e,t){let r=this.pending.get(e);if(!r)return!1;let s={frame:"frame",query:"answer",inspect:"answer",reload:"reloaded",init:"ready",begin:"begun"}[r.type];return t.type!=="error"&&t.type!==s?(this.terminate({kind:"worker",message:`the script Worker answered ${r.type==="inspect"||r.type==="init"?"an":"a"} ${r.type} request with "${t.type}" and was ended`}),!0):(this.pending.delete(e),clearTimeout(r.timer),t.type==="error"?r.reject(new le(t.diagnostic)):r.resolve(t),!0)}strayMessage(e){++this.stray>zh&&this.terminate({kind:"worker",message:`the script Worker sent unrequested "${e}" messages and was ended`})}acceptLogs(e,t){let r=[],s=t;for(let o of e)this.logLimiter.allow()?r.push(o):s++;this.opts.onLog?.(r,s)}terminate(e,t=!0){if(this.terminated)return;this.terminated=e,this.worker.onmessage=null,this.worker.onerror=null,this.worker.onmessageerror=null,this.worker.terminate();let r=new le(e);for(let[s,o]of this.pending)clearTimeout(o.timer),o.reject(r),this.pending.delete(s);t&&this.opts.onFailure?.(e,!0)}};var Te=n=>{let e=document.getElementById(n);if(!e)throw new Error(`the page has no element "${n}"`);return e};function M(n,e,...t){let r=document.createElement(n);return e!==""&&(r.className=e),r.append(...t.filter(s=>s!==void 0&&s!==!1)),r}function J(n,e,t){let r=M("button",e,n);return r.type="button",r.addEventListener("click",t),r}var $c="http://www.w3.org/2000/svg",Wh={menu:"M9 5v14M15 5v14",keys:"M3 7h18v10H3zM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8",picture:"M3.500 5h17v14h-17zM3.500 16l5-5 4 4 3-2.500 5 4M15.500 8.500h.01",sound:"M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",language:"M3.5 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c-5 4.500-5 12.500 0 17M12 3.500c5 4.500 5 12.500 0 17",full:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"};function Jt(n){let e=document.createElementNS($c,"svg");e.setAttribute("viewBox","0 0 24 24"),e.setAttribute("aria-hidden","true");let t=document.createElementNS($c,"path");return t.setAttribute("d",Wh[n]),e.append(t),e}var de=class extends Error{name="FileTrouble";trouble;path;constructor(e,t,r){super(r),this.trouble=e,this.path=t}},Vh=[1e3,3e3,9e3],zc=n=>n instanceof Error?n.message:String(n),er=class{base;build;wait;constructor(e,t,r=s=>new Promise(o=>{setTimeout(o,s)})){this.base=e,this.build=t,this.wait=r}async read(e,t){for(let r=0;;r++){let s=0,o=[];try{await this.pour(e,c=>{o.push(c),s+=c.length,t?.(c.length)});let i=new Uint8Array(s),a=0;for(let c of o)i.set(c,a),a+=c.length;return i}catch(i){t?.(-s);let a=Vh[r];if(!(i instanceof de)||i.trouble!=="connection"||a===void 0)throw i;await this.wait(a)}}}async pour(e,t,r){let s=await this.ask(e,r),o=s.body?.getReader();if(!o)return t(new Uint8Array(await s.arrayBuffer()));try{for(;;){let{done:i,value:a}=await o.read();if(i)return;t(a)}}catch(i){throw r?.aborted?i:new de("connection",e,zc(i))}}async ask(e,t){let r;try{r=await fetch(new URL(`${e}?v=${this.build}`,this.base),t?{signal:t}:{})}catch(s){throw t?.aborted?s:new de("connection",e,zc(s))}if(r.ok)return r;throw new de(r.status>=500||r.status===429?"connection":"missing",e,`the website answered ${r.status}`)}},un=class{page;constructor(e){this.page=e}async read(e,t){let r=[...this.page.querySelectorAll("script[data-file]")].find(o=>o.dataset.file===e);if(!r)throw new de("missing",e,"it is not in this file");let s=Ta(r.textContent??"");if(!s)throw new de("damaged",e,"a part of it is missing");return t?.(s.length),s}async pour(e,t){t(await this.read(e))}};var Xe={core:"core.wasm",worker:"worker.js",game:"game.json",jolt:"jolt.js",effekseer:"effekseer.js"};var Wc=n=>`scripts/${n}.js`;var Us=["low","light","full","top"],dn=["strong","saving"];var Ms=n=>typeof n=="number"&&n>=0&&n<=1,ln=class{trouble;record;wishes;store;finished;names;onTrouble;timer;due=!1;constructor(e,t,r){this.names={record:`retro32/${e}/record`,wishes:`retro32/${e}/wishes`,finished:`retro32/${e}/finished`},this.onTrouble=r,this.store=this.open(t),this.record=this.store?.getItem(this.names.record)??void 0,this.wishes=this.readWishes(),this.finished=this.store?.getItem(this.names.finished)==="yes"}finish(){this.finished=!0,this.put(this.names.finished,"yes")}keep(e){this.record=e,this.due=!0,this.timer===void 0&&this.write()}flush(){clearTimeout(this.timer),this.timer=void 0,this.due&&this.write()}setWishes(e){Object.assign(this.wishes,e),this.put(this.names.wishes,JSON.stringify(this.wishes))}open(e){try{let t=e(),r=`${this.names.record}/try`;t.setItem(r,"x");let s=t.getItem(r);if(t.removeItem(r),s==="x")return t}catch(t){if(Vc(t))return this.trouble="full",e()}this.trouble="refused"}write(){this.due=!1,this.timer=setTimeout(()=>{this.timer=void 0,this.due&&this.write()},400),this.record!==void 0&&this.put(this.names.record,this.record)}put(e,t){let r=this.trouble;if(this.store)try{this.store.setItem(e,t),this.trouble=void 0}catch(s){this.trouble=Vc(s)?"full":"refused"}this.trouble&&this.trouble!==r&&this.onTrouble?.(this.trouble)}readWishes(){let e;try{e=JSON.parse(this.store?.getItem(this.names.wishes)??"{}")}catch{return{}}let{volume:t,levels:r,language:s,picture:o,slow:i,card:a,turning:c,upsideDown:l}=typeof e=="object"&&e!==null?e:{},u={};Ms(t)&&(u.volume=t);let d=["fitting",...Us].find(m=>m===o);d&&(u.picture=d),i===!0&&(u.slow=!0);let h=dn.find(m=>m===a);return h&&(u.card=h),Ms(c)&&(u.turning=c),typeof l=="boolean"&&(u.upsideDown=l),typeof r=="object"&&r!==null&&(u.levels=Object.fromEntries(Object.entries(r).filter(([,m])=>Ms(m)))),typeof s=="string"&&(u.language=s),u}},Vc=n=>n instanceof DOMException&&(n.name==="QuotaExceededError"||n.name==="NS_ERROR_DOM_QUOTA_REACHED");var Fs=[{name:"Music",groups:["music"]},{name:"Effects",groups:["effects","interface"]},{name:"Voices",groups:["voice"]},{name:"Surroundings",groups:["ambience"]}],tt={words:{loading:"Loading",slow:"This takes longer than usual. The connection may be slow.",play:"Play",goOn:"Go on",newGame:"New game",keys:"Keys",sound:"Sound",picture:"Picture",language:"Language",full:"Full screen",notFull:"Leave full screen",paused:"Paused",title:"Back to the title",back:"Back",done:"Done",menu:"Menu",saved:"Saved",everything:"Everything",again:"Try again",details:"For whoever made this game",copy:"Copy",copied:"Copied",away:"The browser has lost the picture and is getting it back\u2026",better:"The picture is set low, so that the game runs on most computers. With a good graphics card it can look much better: choose it under Picture."},picture:{fitting:"As good as it runs well here",low:"Low, runs on most computers",light:"Light, for phones",full:"Normal",top:"Top, for a strong graphics card"},card:{now:"Drawn by: {name}",none:"This browser draws without a graphics card, and that is slow. Its settings may have hardware acceleration switched off.",windows:"Does your computer have two graphics cards? Windows chooses. Open Settings, System, Display, Graphics. Add your browser there and set it to High performance. Then close the browser and open it again.",which:"Graphics card, if your computer has two",strong:"The strong one",saving:"The one that saves the battery",next:"This counts the next time you open the game.",slow:"The graphics card that draws this page is slow for this game. Does your computer have a stronger one? Look under Picture."},loudness:{Music:"Music",Effects:"Effects",Voices:"Voices",Surroundings:"Surroundings"},ask:{newGame:{title:"Start a new game?",text:"It begins from the start. The game that you have saved is replaced as soon as the new one saves.",yes:"New game",no:"Keep my game"},leave:{title:"Back to the title?",text:"What you did since the game was saved last is lost.",yes:"Back to the title",no:"Stay"}},problem:{missing:{title:"A part of the game is missing",text:"The website does not have all files of this game. That is a mistake of the website or of whoever put the game there, not yours. Try again later."},connection:{title:"The game could not be loaded",text:"The connection broke off. Check that you are online, then try again."},damaged:{title:"A part of the game is damaged",text:"One of its files is not what it should be. Try again, and if that does not help, get the game anew from where you have it."},folder:{title:"This game needs a website",text:"You opened it from a folder, and there a browser does not let a page read the other files of the game. Ask whoever gave it to you for the single file, or for a link."},graphics:{title:"This browser cannot draw the game",text:"The game needs WebGL 2 or WebGPU. Use a current version of Chrome, Edge, Firefox or Safari, and check that hardware acceleration is switched on in its settings."},start:{title:"The game could not start",text:"Load the page again. If it happens again, try another browser and tell whoever made the game."},stopped:{title:"The game has stopped",text:"Something in the game went wrong. What it has saved is still there."},picture:{title:"The picture is gone",text:Es}},keep:{refused:"This browser keeps nothing for this page, as in a private window. A saved game is lost when you close it.",full:"This browser has no room left, so your game could not be saved. It is lost when you close this page."},record:{damaged:"Your saved game is damaged and cannot be used.",newer:"Your saved game is from a newer version of this game. Load the page again to get that version.",foreign:"The saved game here belongs to another game.",gone:"Your saved game is from an older version of this game, and the place where you saved is not in it any more."},time:{less:"less than a minute played",minute:["{n} minute","{n} minutes"],hour:["{n} hour","{n} hours"],both:"{h} and {m}",played:"{t} played"},keys:{Enter:"Enter \u21B5",Space:"Space",Shift:"Shift",Escape:"Esc",tap:"Click or tap",pointer:"Mouse or finger",or:"or",readOn:"Read on",play:"Play"},mouse:{mouse:"Mouse",Left:"Left mouse button",Middle:"Mouse wheel pressed",Right:"Right mouse button",Back:"Back button of the mouse",Forward:"Forward button of the mouse",WheelUp:"Wheel up",WheelDown:"Wheel down",turning:"How fast the view turns",upsideDown:"Up and down the other way round",take:"Click the picture: then the mouse looks around"},actions:{move:"Move",look:"Look",jump:"Jump",attack:"Attack",interact:"Interact",confirm:"Confirm",cancel:"Cancel",pause:"Pause"},by:"by {name}",old:"This game needs JavaScript and a current version of Chrome, Edge, Firefox or Safari. If you have opened it from a folder on your computer: it only runs on a website. Ask for the single file instead."};function Hc(n,{time:e}=tt){let t=Math.round(n/60);if(t<1)return e.less;let r=([c,l],u)=>(u===1?c:l).replace("{n}",String(u)),[s,o]=[Math.floor(t/60),t%60],a=s>0&&o>0?e.both.replace("{h}",r(e.hour,s)).replace("{m}",r(e.minute,o)):s>0?r(e.hour,s):r(e.minute,o);return e.played.replace("{t}",a)}var Hh=n=>{let e=n.replace(/([a-z])([A-Z0-9])/g,"$1 $2").toLowerCase();return e.charAt(0).toUpperCase()+e.slice(1)},Ds=(n,{actions:e}=tt)=>Object.hasOwn(e,n)?e[n]:Hh(n);function Xc(n,e,t=tt){let{keys:r,mouse:s}=t,o={Enter:r.Enter,Space:r.Space,ShiftLeft:r.Shift,ShiftRight:r.Shift,Escape:r.Escape},i=u=>o[u]??us(u),a=u=>Ds(u,t),c=u=>e?.includes(u)??!0,l=[];for(let u of["move","look"]){if(!c(u))continue;let d=[n[u].left,n[u].up,n[u].down,n[u].right].map(g=>[...g]),h=Math.max(...d.map(g=>g.length)),m=Array.from({length:h},(g,f)=>d.flatMap(p=>p[f]===void 0?[]:[i(p[f])]));u==="look"&&n.look.mouse&&m.unshift([s.mouse]),m.length>0&&l.push({what:a(u),ways:m})}for(let u of n.buttons){if(!c(u.name))continue;let d=[...new Set([...u.keys].map(i))].map(h=>[h]);u.pointer&&d.push([r.tap]),d.unshift(...u.mouse.map(h=>[s[cs(h)]])),d.length>0&&l.push({what:a(u.name),ways:d})}return n.pointer==="dialogue"?l.push({what:r.readOn,ways:[[r.tap]]}):n.pointer&&!n.buttons.some(u=>u.pointer)&&l.push({what:r.play,ways:[[r.pointer]]}),l}var qc=n=>n.toLowerCase().split("-")[0];function jc(n,e,t){let r=n.find(s=>s.id===e);if(r)return r;for(let s of t){let o=n.find(i=>i.id===s.toLowerCase())??n.find(i=>qc(i.id)===qc(s));if(o)return o}return n[0]}function hn(n){try{let e=new Intl.DisplayNames([n],{type:"language",languageDisplay:"standard",fallback:"none"}).of(n);return e===void 0?n:e.charAt(0).toLocaleUpperCase(n)+e.slice(1)}catch{return n}}var Kc=16,Yc=n=>n.replace(/\.png$/,".webp"),Xh=n=>Math.ceil(n/Kc)*Kc;function qh({width:n,height:e,data:t},[r,s,o]){let i=Xh(s);if(n!==r||e!==(o?i+s:s))throw new Error("it is not the picture that belongs here");if(!o)return{width:r,height:s,data:t};let a=r*4,c=t.slice(0,s*a);for(let l=0;l<c.length;l+=4){let u=t[i*a+l+1];c[l+3]=u<8?0:u>247?255:u}return{width:r,height:s,data:c}}async function Zc(n,e){let t=await createImageBitmap(new Blob([n],{type:"image/webp"}),{colorSpaceConversion:"none"}),{width:r,height:s}=t,o=document.createElement("canvas");o.width=r,o.height=s;let i=o.getContext("2d",{willReadFrequently:!0});if(!i)throw new Error("the browser gives no place to unpack it");i.drawImage(t,0,0),t.close();let{data:a}=i.getImageData(0,0,r,s);return o.width=0,qh({width:r,height:s,data:new Uint8Array(a.buffer)},e)}var Qc={begin:6e4,frame:1e4},Jc={loading:15e3,nothing:2e4},jh=400,$=JSON.parse(Te("game").textContent??""),at=$.inPage?new un(document):new er(document.baseURI,$.build),$s=Te("stage"),Kh=Te("fingers"),we=Te("title"),De=Te("start"),$e=Te("pause"),Re=Te("over"),rr=Te("note"),T=tt,kt,qe,he,K,Et,Is=n=>new ln(n,()=>localStorage,e=>ir(T.keep[e],8e3)),I=Is($.key),At=new Xt(n=>console.warn(n)),eu;function ir(n,e){clearTimeout(eu),rr.textContent=n,rr.hidden=!1,eu=setTimeout(()=>{rr.hidden=!0},e)}var Ne=n=>n instanceof le?lu(n.diagnostic):n instanceof Error?`${n.name}: ${n.message}`:String(n),lu=n=>[`${n.kind}: ${n.message}`,n.script&&`script ${n.script}`,n.stack].filter(Boolean).join(`
`);function zs({title:n,text:e},t){let r=`${document.title}, ${$.build}
${t}
${navigator.userAgent}`;return[M("h2","",n),M("p","",e),...t===""?[]:[M("details","",M("summary","",T.words.details),M("pre","",r))]]}var pn=class extends Error{name="NoGraphics"};function du(n){return n instanceof de?T.problem[n.trouble]:n instanceof pn?T.problem.graphics:T.problem.start}var Bs,gn;function je(n,e){Re.hidden&&(Bs=document.activeElement instanceof HTMLElement?document.activeElement:void 0),Re.replaceChildren(M("div","panel",...n)),Re.hidden=!1,gn=e;for(let t of[$s,we,$e])t.inert=!0;(Re.querySelector(".first")??Re.querySelector("button"))?.focus()}function Le(){if(!Re.hidden){Re.hidden=!0,gn=void 0;for(let n of[$s,we,$e])n.inert=!1;Bs?.isConnected&&Bs.focus({preventScroll:!0})}}function hu(n,e){let t=()=>K?.begun?wn():Le();je([M("h2","",n.title),M("p","",n.text),M("div","column",J(n.no,"first",t),J(n.yes,"second",e))],t)}function Yh(n){let e=K?.mapper;if(!e)return;let t=Xc(e.bindings,$.actions,T).flatMap(({what:s,ways:o})=>[M("dt","",s),M("dd","",...o.flatMap((i,a)=>[a>0&&M("span","or",T.keys.or),M("span","way",...i.map(c=>M("kbd","",c)))]))]),r=e.bindings.look.mouse?[Qh()]:[];je([M("h2","",T.words.keys),M("dl","keys",...t),...r,M("div","column",J(T.words.back,"first",n))],n)}var Zh=n=>16**(n-.5);function Qh(){let n=M("input","");return Object.assign(n,{type:"checkbox",checked:I.wishes.upsideDown===!0}),n.addEventListener("change",()=>{I.setWishes({upsideDown:n.checked}),ar()}),M("div","sliders",Os(T.mouse.turning,I.wishes.turning??.5,e=>I.setWishes({turning:e})),M("label","check",n,M("span","",T.mouse.upsideDown)))}var tu=n=>n*n,Jh={strong:"high-performance",saving:"low-power"},fu=I.wishes.card&&ft(navigator.userAgent)?Jh[I.wishes.card]:void 0,ru,Ws=new wt(st[Fe()?"light":"full"]),nu=new Map;function ef(){let{picture:n}=$;if(!n)return Ws;let e=nu.get(n)??new wt(st[n]);return nu.set(n,e),e}var Vs=()=>{let{picture:n}=I.wishes;return n==="fitting"?Ws:n?void 0:ef()};function mu(n){he.quality=n,K&&(K.port.near=n.near)}function ar(){let{picture:n}=I.wishes;mu(n&&n!=="fitting"?st[n]:(Vs()??Ws).quality),At.volume=tu(I.wishes.volume??1);let e=I.wishes.levels??{};At.levels=Object.fromEntries(Fs.flatMap(({name:t,groups:r})=>r.map(s=>[s,tu(e[t]??1)]))),K&&Object.assign(K.mapper,{turnSpeed:Zh(I.wishes.turning??.5),upsideDown:I.wishes.upsideDown===!0})}function pu(n){if(!n.mapper.bindings.mouse||Fe())return;let e=()=>K===n&&n.begun&&!n.over&&Re.hidden&&we.hidden;Xr(he.canvas,e).then(t=>{!t&&e()&&ir(T.mouse.take,4e3)})}function Os(n,e,t){let r=M("input","");return Object.assign(r,{type:"range",min:"0",max:"100",step:"5",value:String(Math.round(e*100))}),r.addEventListener("input",()=>{t(Number(r.value)/100),ar()}),M("label","",M("span","",n),r)}function tf(n){let e=I.wishes.picture??$.picture??"fitting",t=r=>J(T.picture[r],r===e?"first":"second",()=>{I.setWishes({picture:r}),ar(),n()});je([M("h2","",T.words.picture),M("div","column",...["fitting",...Us].map(t)),...nf()],n)}function rf({stepMs:n,packetMs:e,stats:t}){let r=Vs();if(!r||!t)return;let s=r.seen(performance.now(),n+e+t.cpuMs,he.picture?.height??0);s&&mu(s),r.weak!==(I.wishes.slow===!0)&&I.setWishes({slow:r.weak})}function nf(){ru??={name:Nn(fu)};let{name:n}=ru,e=n===void 0?[]:[M("p","place",Gn(n)?T.card.none:T.card.now.replace("{name}",n))];if(Fe())return e;if(!ft(navigator.userAgent))return[...e,M("p","place",T.card.windows)];let t=M("p","place","");t.setAttribute("role","status");let r=o=>{let i=J(T.card[o],"second",()=>{I.setWishes({card:o});for(let[a,c]of dn.entries())s[a]?.setAttribute("aria-pressed",String(c===o));t.textContent=T.card.next});return i.setAttribute("aria-pressed",String(I.wishes.card===o)),i},s=dn.map(r);return[...e,M("p","place",T.card.which),M("div","column",...s),t]}function sf(n){let e=an(qe.project),t=Fs.filter(s=>s.groups.some(o=>e.has(o))),r=I.wishes.levels??{};je([M("h2","",T.words.sound),M("div","sliders",Os(T.words.everything,I.wishes.volume??1,s=>I.setWishes({volume:s})),...t.length>1?t.map(({name:s})=>Os(T.loudness[s],r[s]??1,o=>I.setWishes({levels:{...I.wishes.levels,[s]:o}}))):[]),M("div","column",J(T.words.back,"first",n))],n)}var Hs=document,su=document.documentElement,Xs=()=>(document.fullscreenElement??Hs.webkitFullscreenElement??null)!==null,of=()=>document.fullscreenEnabled||Hs.webkitFullscreenEnabled===!0,bn=!1;async function af(){bn=!Xs();try{if(!bn)await(document.exitFullscreen?.()??Hs.webkitExitFullscreen?.());else{await(su.requestFullscreen?.({navigationUI:"hide"})??su.webkitRequestFullscreen?.());let{render2d:n}=qe.project.settings,e=(n?.virtualWidth??4)>(n?.virtualHeight??3),{orientation:t}=window.screen;Fe()&&await t?.lock?.(e?"landscape":"portrait")}}catch{}}function cf(){let n=J("","tool",()=>{af()}),e=()=>n.replaceChildren(Jt("full"),Xs()?T.words.notFull:T.words.full);return e(),document.addEventListener("fullscreenchange",e),document.addEventListener("webkitfullscreenchange",e),n}function uf(){let n=t=>{Le(),t!==kt?.id&&(I.setWishes({language:t}),yn(),xn())},e=({id:t})=>{let r=J(hn(t),t===kt?.id?"first":"second",()=>n(t));return r.lang=t,r};je([M("h2","",T.words.language),M("div","column",...($.languages??[]).map(e))],Le)}function lf({id:n}){let e=J(hn(n),"tool",uf);return e.prepend(Jt("language")),e.setAttribute("aria-label",`${T.words.language}: ${hn(n)}`),e}function gu(n,...e){let t=(r,s)=>{let o=J(T.words[r],"tool",()=>s(n));return o.prepend(Jt(r)),o};return M("div","tools",!Fe()&&t("keys",Yh),an(qe.project).size>0&&t("sound",sf),qe.text.includes('"Camera3D"')&&t("picture",tf),of()&&cf(),...e)}function bu(){let{saved:n=null,problem:e=null}=K?.port.info?.record??{},t=I.wishes.slow&&Vs()&&!Fe()&&T.card.slow,r=!t&&!I.wishes.picture&&($.picture==="low"||$.picture==="light"&&!Fe())&&qe.text.includes('"Camera3D"')&&T.words.better,s=[e&&T.record[e.id],I.trouble&&T.keep[I.trouble],t,r].filter(l=>typeof l=="string"),o=()=>hu(T.ask.newGame,()=>{fn(!1)}),i=n&&qe.project.scenes?.find(l=>l.id===n.scene)?.name,a=K?.port.stepHz??60,c=I.finished&&!n?$.next:void 0;De.replaceChildren(...s.map(l=>M("p","news",l)),M("div","row",c&&J(T.words.goOn,"first",()=>{Eu(c,!0)}),n?J(T.words.goOn,"first",()=>{fn(!0)}):J(c?T.words.newGame:T.words.play,c?"second":"first",e?.id==="newer"?o:()=>{fn(!1)}),n!==null&&J(T.words.newGame,"second",o)),...n?[M("p","place",[i,Hc(n.steps/a,T)].filter(Boolean).join(" \xB7 "))]:[],gu(Le,kt!==void 0&&($.languages?.length??0)>1&&lf(kt))),we.hidden=!1,$e.hidden=!0,Le(),De.querySelector(".first")?.focus({preventScroll:!0})}var df=n=>{for(let e of n)(e.level==="error"||e.level==="warn"?console.warn:console.debug)(`${e.level}: ${e.text}`)};function hf(n){let e=I.record===void 0?void 0:Zt(I.record),t=Zt(n);I.keep(n),t&&(t.steps!==e?.steps||t.scene!==e.scene||t.point!==e.point)&&!I.trouble&&ir(T.words.saved,1600)}function wu({scenes:n,entryScene:e}){let t=I.record===void 0?void 0:Zt(I.record)?.scene;return n?.some(r=>r.id===t)&&t?t:e}async function yu(){let{project:n,core:e,scripts:t,text:r,worker:s,jolt:o,effekseer:i,map:a,art:c}=qe,l=wu(n);c.enter(l);let u,d=await cn.create({spawn:()=>new Worker(s,{name:"game"}),wasm:e.slice(0),...o===void 0?{}:{jolt:{code:o}},...i===void 0?{}:{effekseer:{code:i}},project:r,scripts:t,record:I.record,begin:"wait",goesOver:$.next!==void 0,initWatchdogMs:Qc.begin,watchdogMs:Qc.frame,onLog:df,onFailure:g=>Cs(u,lu(g))}),h=new Gt(n.settings.input,{pointer:as(n)}),m=new $t(d,he,h,{sound:At.open(n,async(g,f,p)=>{if(!f)return(await at.read(g)).buffer;await at.pour(g,f,p)},a,l),onFrame:g=>{we.hidden||ou(),rf(g)},onPauseChange:g=>{g?wn():ou(),g?Hr(he.canvas):u?.begun&&pu(u)},onRecord:hf,onFinished:()=>$.next?(I.finish(),Eu($.next,!1),!0):!1,onError:g=>Cs(u,Ne(g))});u={port:d,host:m,mapper:h,begun:!1,over:!1},K=u,d.near=he.quality.near,ar()}async function fn(n){At.wake();let e=K;if(!(!e||e.begun)){e.begun=!0,Le();for(let t of De.querySelectorAll("button"))t.disabled=!0;try{await e.port.begin(n)}catch(t){Cs(e,Ne(t));return}Et=vu(e.mapper),qs(),e.host.start(),pu(e)}}var vu=n=>ds(Kh,he,n,qe.project,{actions:$.actions,label:e=>Ds(e,T),onMouse:e=>{!e&&Re.hidden&&we.hidden&&cr()}});function ou(){we.hidden=!0,$e.hidden=!1,Le(),he.canvas.focus({preventScroll:!0})}function wn(){let n=()=>K?.host.setPaused(!1);je([M("h2","",T.words.paused),M("div","column",J(T.words.goOn,"first",n),J(T.words.title,"second",()=>hu(T.ask.leave,()=>{xu()}))),gu(wn)],n)}async function xu(){yn(),Su();try{await yu(),bu()}catch(n){vn(n)}}function Su(){De.replaceChildren(M("p","wait",T.words.loading)),we.hidden=!1,$e.hidden=!0,Le()}async function iu(n){let e;try{let r=await fetch(n,{cache:"no-cache"});if(!r.ok)throw new de(r.status>=500||r.status===429?"connection":"missing",n.pathname,`the website answered ${r.status}`);e=await r.text()}catch(r){throw r instanceof de?r:new de("connection",n.pathname,Ne(r))}let t=new DOMParser().parseFromString(e,"text/html");try{return{page:t,told:JSON.parse(t.getElementById("game")?.textContent??"")}}catch(r){throw sr(n.pathname,Ne(r))}}async function Eu(n,e){e&&At.wake(),yn(),Su();try{let t=new URL(n,document.baseURI),{page:r,told:s}=await iu(t),o=Is(s.key);for(let i=new Set([$.key]);e&&o.finished&&!Zt(o.record??"")&&s.next&&!i.has(s.key);)i.add(s.key),t=new URL(s.next,t),{page:r,told:s}=await iu(t),o=Is(s.key);if(s.page!==$.page)return location.assign(t);o.setWishes(I.wishes),[$,at,I]=[s,new er(t.href,s.build),o],[nr,Gs,kt,T]=[new Map,0,void 0,tt],mn.clear(),or&&URL.revokeObjectURL(or),or=void 0,history.replaceState(null,"",t),ff(r),await xn(e?"where they were":"new")}catch(t){vn(t)}}function ff(n){document.title=n.title,Te("view").setAttribute("aria-label",n.title);let e=n.getElementById("words");e?.querySelector("#start")?.replaceWith(De),we.replaceChildren(...[n.getElementById("cover"),e].filter(t=>t!==null).map(t=>document.adoptNode(t)))}function yn(){let n=K;K=void 0,n&&(n.over=!0,n.host.stop(),Et?.(),Et=void 0,At.player?.close(),n.port.dispose(),I.flush())}function Cs(n,e){if(!n||n.over||n!==K)return;console.error(e),yn(),$e.hidden=!0;let t=()=>{xu()};je([...zs(T.problem.stopped,e),M("div","column",J(T.words.title,"first",t))],t)}var au,Ls=!1,ku=!1;function qs(){K?.host.hold(he.state!=="shown"||ku)}function mf(n){ku=n,qs(),n?ir(`${T.words.loading}\u2026`,6e4):rr.hidden=!0}function pf(n){return console.warn(n),new Promise(e=>{let t=J(T.words.again,"first",()=>{Le(),e()});je([...zs(du(n),Ne(n)),M("div","column",t)],()=>{})})}function gf(n){if(qs(),clearTimeout(au),n==="gone")Ls=!0,je([M("h2","",T.problem.picture.title),M("p","",T.problem.picture.text),M("div","column",J(T.words.again,"first",()=>he.retry()))],()=>{});else if(n==="away")au=setTimeout(()=>ir(T.words.away,2e4),jh);else{if(rr.hidden=!0,!Ls)return;Ls=!1,K?.host.paused?wn():Le()}}var nr=new Map,Au=n=>$.small&&Object.hasOwn($.small,n)?$.small[n]:void 0;function bf(){let[n,e]=[nr,at];return async t=>{let r=Au(t)?Yc(t):t,s=n.get(r)??e.read(r);return n.delete(r),s}}function wf(n,e){let t=Au(n);return t&&{width:t[0],height:t[1],picture:()=>Zc(e,t)}}var St=n=>new TextDecoder().decode(n),sr=(n,e="something else is in it")=>new de("damaged",n,e);async function yf(){let[n,...e]=$.languages??[];if(!n)return;let t=jc([n,...e],I.wishes.language,navigator.languages),r;if(t.file!==void 0)try{r=JSON.parse(St(await at.read(t.file)))}catch(s){throw s instanceof de?s:sr(t.file,Ne(s))}return kt=t,T=r?.page??tt,vf(t),r?.lines}function vf({id:n,title:e,about:t}){document.documentElement.lang=n,document.title=e,Te("view").setAttribute("aria-label",e),$e.setAttribute("aria-label",T.words.menu);let r=(s,o)=>{let i=we.querySelector(s);i&&o!==void 0&&(i.textContent=o)};r("h1",e),r("#about",t),r("#by",$.by&&T.by.replace("{name}",$.by))}var mn=new Map,Gs=0,or;async function xf(n,e){let t=new Set($.languages?.map(b=>b.file)),r=Object.keys($.files).filter(b=>!b.startsWith("assets/")&&!t.has(b)),s=$.first??[],o=[...r,...s].reduce((b,y)=>b+($.files[y]??0),0),i=b=>{Gs+=b,n(Math.min(1,Gs/Math.max(1,o)))},a=async b=>{let y=mn.get(b);return y||(y=at.read(b,i),mn.set(b,y),y.catch(()=>mn.delete(b))),[b,await y]};for(let b of s){if(nr.has(b))continue;let y=at.read(b,i);nr.set(b,y),y.catch(()=>nr.delete(b))}let c=new Map(await Promise.all(r.map(a))),l=c.get(Xe.core);if(l?.[0]!==0||l[1]!==97)throw sr(Xe.core);let u=St(c.get(Xe.game)),d;try{d=vs(u)}catch(b){throw sr(Xe.game,Ne(b))}e&&(d=Ys(d,e),u=JSON.stringify(d));let h=(d.assets??[]).filter(b=>b.kind==="script").map(({id:b})=>({id:b,code:St(c.get(Wc(b)))})),m=new Kt(d,new Map(h.map(b=>[b.id,b.code]))),g=new qt(d,m,wu(d),{read:bf(),unpack:wf,onProblem:b=>console.warn(b)});try{await he.show(g)}catch(b){throw b instanceof de?b:sr(Xe.game,Ne(b))}or??=URL.createObjectURL(new Blob([St(c.get(Xe.worker))],{type:"text/javascript"}));let f=c.get(Xe.jolt),p=c.get(Xe.effekseer);return{core:l.buffer,worker:or,jolt:f&&St(f),effekseer:p&&St(p),text:u,project:d,scripts:h,map:m,art:g}}function Sf(){let n=M("progress","");n.max=1,n.value=0;let e=M("p","wait",T.words.loading);e.setAttribute("role","status");let t=M("p","wait","");De.replaceChildren(e,n,t);let r=performance.now(),s=r,o=setInterval(()=>{let i=performance.now();i-r>Jc.loading&&t.textContent===""&&(t.textContent=T.words.slow),i-s>Jc.nothing&&!De.querySelector("button")&&De.append(J(T.words.again,"second",()=>location.reload()))},1e3);return{share(i){s=performance.now(),n.value=i,e.textContent=`${T.words.loading} ${Math.floor(i*100)} %`},end:()=>clearInterval(o)}}var tr=!$.inPage&&location.protocol==="file:";function vn(n){tr||console.error(n);let e=J(T.words.again,"first",()=>n instanceof de?void xn():location.reload());De.replaceChildren(M("div","problem",...zs(tr?T.problem.folder:du(n),tr?"":Ne(n))),...tr?[]:[e]),De.querySelector(".problem")?.setAttribute("role","alert"),we.hidden=!1,Le(),De.querySelector("button")?.focus()}async function Ef(){try{let n=await Yt.create(Te("view"),{make:Ft.create,card:fu,onWarning:e=>console.warn(e),onState:gf,onWait:mf,onMissing:pf,onCanvas:e=>{he.fit(),!(!Et||!K)&&(Et(),Et=vu(K.mapper),Re.hidden&&e.focus({preventScroll:!0}))}});return n.fit(),n}catch(n){throw new pn(Ne(n))}}async function xn(n){let e=Sf();try{let t=yf();t.then(()=>e.share(0),()=>{}),he??=await Ef(),qe=await xf(e.share,await t),ar(),await yu();let{saved:r=null,problem:s=null}=K?.port.info?.record??{};n&&!s&&(!r||n==="where they were")?await fn(r!==null):bu()}catch(t){vn(t)}finally{e.end()}}function cr(){K?.begun&&we.hidden&&K.host.setPaused(!0)}$e.append(Jt("menu"));$e.setAttribute("aria-label",T.words.menu);$e.addEventListener("click",cr);document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&(cr(),I.flush())});window.addEventListener("pagehide",()=>I.flush());var Pu=()=>{Xs()||!bn||(bn=!1,cr())};document.addEventListener("fullscreenchange",Pu);document.addEventListener("webkitfullscreenchange",Pu);new ResizeObserver(()=>{he&&(he.fit(),K?.host.requestRedraw())}).observe($s);var cu;window.addEventListener("pointermove",n=>{n.pointerType!=="mouse"||he&&He(he.canvas)||(document.body.classList.remove("still"),clearTimeout(cu),cu=setTimeout(()=>document.body.classList.add("still"),2500))});var uu=new Set,Tu=()=>Re.hidden?we.hidden?void 0:we:Re;function Ru(){requestAnimationFrame(Ru);let n=Tu(),e=new Set(Wr().flatMap(s=>s?.buttons.flatMap((o,i)=>o.pressed?[i]:[])??[])),t=[...e].filter(s=>!uu.has(s));if(uu=e,!n||t.length===0)return;(t.includes(12)||t.includes(14))&&Ns(n,-1),(t.includes(13)||t.includes(15))&&Ns(n,1);let r=document.activeElement;(t.includes(0)||t.includes(9))&&r instanceof HTMLButtonElement&&r.click()}function Ns(n,e){let t=[...n.querySelectorAll("button:enabled, input, summary")],r=t.indexOf(document.activeElement);t[(r+e+t.length)%t.length]?.focus()}window.addEventListener("keydown",n=>{let e=Tu();if(!e){n.code==="Escape"&&!K?.mapper.isBound("Escape")&&cr();return}if(n.code==="Escape"&&gn)n.preventDefault(),n.stopImmediatePropagation(),gn();else if(!(n.target instanceof HTMLInputElement)){let t={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[n.code];t!==void 0&&Ns(e,t)}});tr?vn(void 0):(Ru(),xn());})();
