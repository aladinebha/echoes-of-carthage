"use strict";(()=>{var D=[{name:"Modern",look:{preset:"modern"}},{name:"Modern without shadows, glow and smooth edges",look:{preset:"modern",shadows:"off",antialias:!1,glow:0}},{name:"PS1",look:{preset:"ps1"}},{name:"Game Boy",look:{preset:"game-boy"}}],F="retro32/measured",k=/^#look-(\d)$/.test(location.hash)?Number(location.hash.slice(6)):-1,d=D[k];if(d){let e=TextDecoder.prototype.decode;TextDecoder.prototype.decode=function(...t){let n=e.apply(this,t);if(!n.startsWith("{")||!n.includes('"schemaVersion"'))return n;let o=JSON.parse(n);for(let s of o.scenes)delete s.look;return JSON.stringify({...o,settings:{...o.settings,look:d.look}})}}function _(e){try{sessionStorage.setItem(F,e)}catch{}}function q(){try{return sessionStorage.getItem(F)??""}catch{return""}}var S=[],O=[],h=[],v=0,w=-1,x=0,p=0,y=0,A=0,u,g,M=0,G="",C=!1,E=()=>performance.now(),T=e=>document.getElementById(e)?.hidden??!0,b=()=>p>0&&T("title")&&T("over")&&!C;function K(){let e=E();if(w<0)queueMicrotask(()=>setTimeout(()=>w=-1));else return;w=e,b()&&(S.push(e),A===0&&y>0&&(A=e-y),O.push(...h.filter(t=>t<=v).map(t=>e-t)),h=h.filter(t=>t>v))}function I(e,t,n){if(e)for(let o of t){let s=e[o];s&&(e[o]=function(...r){return G=n,K(),s.apply(this,r)})}}I(globalThis.WebGL2RenderingContext?.prototype,["drawArrays","drawElements","drawArraysInstanced","drawElementsInstanced"],"WebGL2");I(globalThis.GPUQueue?.prototype,["submit"],"WebGPU");if(globalThis.AudioContext){let e=AudioContext;globalThis.AudioContext=class extends e{between;constructor(t){super(t),this.between=this.createAnalyser(),this.between.fftSize=2048,this.between.connect(super.destination),u=this,g=this.between}get destination(){return this.between??super.destination}}}for(let e of["keydown","pointerdown"])addEventListener(e,t=>{t.repeat||(b()?h.push(t.timeStamp):p>0&&y===0&&(y=t.timeStamp))},!0);var f=(e,t)=>e[Math.min(e.length-1,Math.floor(e.length*t))]??0,c=e=>`${e.toFixed(1)} ms`;function R(){let e=S.slice(1).flatMap((a,i)=>{let L=a-S[i];return L<1e3?[L]:[]}),t=[...e].sort((a,i)=>a-i),n=[...O].sort((a,i)=>a-i),o=e.reduce((a,i)=>a+i,0),s=document.querySelector("canvas"),r=`Pictures: ${(e.length*1e3/Math.max(1,o)).toFixed(1)} a second in ${(o/1e3).toFixed(0)} s of play; between two of them ${c(f(t,.5))}, 1 of 100 longer than ${c(f(t,.99))}, the longest ${c(t.at(-1)??0)}; ${s?.width??0} x ${s?.height??0}`;if(d)return`${q()}
${d.name}: ${r}`;let l=u&&((u.baseLatency??0)+(u.outputLatency??0))*1e3;return[`Game: ${document.title}`,`Device: ${navigator.userAgent}`,`Screen: ${innerWidth} x ${innerHeight}, ${devicePixelRatio} pixels each; ${navigator.hardwareConcurrency??"?"} processors`,`Graphics: ${G}`,`Start: ready after ${(p/1e3).toFixed(2)} s, first picture of the game ${c(A)} after the press on Play`,r,n.length===0?"Input: nothing was pressed":`Input: from a press to its picture ${c(f(n,.5))}, 1 of 20 longer than ${c(f(n,.95))} (${n.length} presses; the screen itself comes on top)`,u?`Sound: ${u.state}, loudest ${M.toFixed(2)} of 1, ${c(l??0)} to the loudspeaker as the browser says`:"Sound: none"].join(`
`)}function W(){C=!0;let e=R();_(e);let t=document.createElement("div");t.id="measured";let n=document.createElement("pre");n.textContent=e;let o=document.createElement("button");o.type="button",o.textContent="Select the text",o.addEventListener("click",()=>{getSelection()?.selectAllChildren(n),navigator.clipboard?.writeText(e).then(()=>o.textContent="Copied",()=>{})});let s=document.createElement("p");s.textContent="Measured. Please send this text, or a picture of it.";let r=D[k+1],l=document.createElement("button");l.type="button",l.textContent=r?`Measure the next look: ${r.name} (${2e4/1e3} seconds)`:"",l.addEventListener("click",()=>{location.hash=`look-${k+1}`,location.reload()}),t.append(s,n,o,...r?[l]:[]),document.body.append(t)}var m=document.createElement("p");m.id="measuring";var P=d?2e4:6e4,$=E();function N(){if(C)return;requestAnimationFrame(N);let e=E();if(v=e,!m.isConnected&&document.body&&document.body.append(m),p===0&&document.querySelector("#start .first:enabled")&&(p=e),b()&&e-$<1e3&&(x+=e-$),$=e,g&&b()){let n=new Float32Array(g.fftSize);g.getFloatTimeDomainData(n);for(let o of n)M=Math.max(M,Math.abs(o))}let t=Math.ceil((P-x)/1e3);m.textContent=`Measuring copy${d?`, ${d.name}`:""}. Play for ${t} more ${t===1?"second":"seconds"}.`,x>=P&&(m.remove(),W())}requestAnimationFrame(N);})();

"use strict";(()=>{var Ac=n=>/\p{L}/u.test(n.replace(/\{[^{}]*\}/g,"")),Pc=n=>typeof n=="string"&&/\p{L}\S*\s+\S*\p{L}/u.test(n);function kc(n){let e=2166136261;for(let t of n)e=Math.imul(e^t.codePointAt(0),16777619)>>>0;return e.toString(36)}function be(n,e){let t;return n.forEach((r,s)=>{let o=e(r,s);o!==r&&(t??=[...n],t[s]=o)}),t??n}function Z(n,e){return Object.keys(e).every(t=>e[t]===n[t])?n:{...n,...e}}function Tc(n,e){let t=(c,u)=>u?.text&&u.text.length<=c.most?u.text:c.text,r=c=>Ac(c.text)?t(c,e(c)):c.text,s=(c,u)=>be(c,l=>{if(l.type==="say"){let{id:d,text:f,who:p,voice:g}=l;if(d===void 0)return l;let h={key:d,text:f,where:u,most:2e3,...p===void 0?{}:{who:p},...g===void 0?{}:{voice:g}},m=e(h);return Z(l,{text:t(h,m),...m?.voice===void 0?{}:{voice:m.voice}})}return l.type==="choose"?Z(l,{choices:be(l.choices,d=>Z(d,{...d.id===void 0?{}:{text:r({key:d.id,text:d.text,where:u,most:200})},...d.steps?{steps:s(d.steps,u)}:{}}))}):l.type==="if"?Z(l,{then:s(l.then,u),...l.else?{else:s(l.else,u)}:{}}):l}),o=(c,u,l)=>{let{Text2D:d,Script:f}=c.components,p={};if(d?.text!==void 0&&(p.Text2D=Z(d,{text:r({key:u,text:d.text,where:l,most:2e3})})),f?.props){let g=(m,y)=>Pc(m)?r({key:`${u}/${y}`,text:m,where:l,most:128}):m,h=Object.fromEntries(Object.entries(f.props).map(([m,y])=>[m,Array.isArray(y)?be(y,(w,b)=>g(w,`${m}/${b}`)):g(y,m)]));p.Script=Z(f,{props:Z(f.props,h)})}return Z(c,{components:Z(c.components,p)})},i={};typeof n.name=="string"&&(i.name=r({key:"@game",text:n.name,where:"the game",most:128}));let a=n.publish?.about;if(a!==void 0&&(i.publish=Z(n.publish,{about:r({key:"@game/about",text:a,where:"the game",most:300})})),n.story){let c=n.story,u={};c.characters&&(u.characters=be(c.characters,l=>Z(l,{name:r({key:`@character/${l.id}`,text:l.name,where:"the characters",most:64})}))),c.dialogues&&(u.dialogues=be(c.dialogues,l=>Z(l,{passages:be(l.passages,d=>Z(d,{steps:s(d.steps,`dialogue "${l.id}"`)}))}))),i.story=Z(c,u)}if(n.texts){let c=n.texts;i.texts=Z(c,Object.fromEntries(Object.entries(c).map(([u,l])=>[u,r({key:`@text/${u}`,text:l,where:"the texts of the scripts",most:2e3})])))}return n.scenes&&(i.scenes=be(n.scenes,c=>{let u=`the scene "${c.name}"`;return Z(c,{name:r({key:`@scene/${c.id}`,text:c.name,where:u,most:128}),entities:be(c.entities,l=>o(l,`@scene/${c.id}/${l.id}`,u))})})),n.prefabs&&(i.prefabs=be(n.prefabs,c=>o(c,`@prefab/${c.id}`,`the prefab "${c.id}"`))),n.cinematics&&(i.cinematics=be(n.cinematics,c=>Z(c,{tracks:be(c.tracks,u=>u.type==="text"?Z(u,{items:be(u.items,l=>Z(l,{text:r({key:l.id??`@cinematic/${c.id}/${kc(l.text)}`,text:l.text,where:`the cinematic "${c.name??c.id}"`,most:2e3,...l.who===void 0?{}:{who:l.who}})}))}):u)}))),Z(n,i)}var bs=(n,e)=>Tc(n,t=>Object.hasOwn(e,t.key)?e[t.key]:void 0);var de={Sprites2D:1,Tilemap2D:2,Lights2D:3,Finish:4,Scene3D:16,UiOverlay:32,Debug:48},vs={1:"PASS_2D_SPRITES",2:"PASS_2D_TILEMAP",3:"PASS_2D_LIGHTS",4:"PASS_FINISH",16:"PASS_3D_SCENE",32:"PASS_UI_OVERLAY",48:"PASS_DEBUG"},je={ClearColor:1,ClearDepth:2,Window:4,Smooth:8},Rc=15,xs={PixelSnap:1},_c=1,fe={FlipX:1,FlipY:2,BlendShift:4,BlendMask:240,BlendAlpha:0,BlendAdditive:1},Mc=243,_e={Fog:1,Lighting:2,PixelLight:4,Antialias:8,SoftShadow:16},Uc=31,he={Unlit:1,DoubleSided:2,Bent:4,OtherSide:8,Window:16,Clear:32,RepeatShift:8},Fc=63|-1<<he.RepeatShift,Ss=n=>n&he.Bent?0:(n>>>he.RepeatShift)/65536,Xr=n=>n&he.Bent?n>>>he.RepeatShift:void 0,Xt={Begins:1,Additive:2},Dc=3,ys={Brightness:1,Nearest:2},ws=4096*2160,Bc=4,Lc={maxPacketBytes:8*1024*1024,maxPasses:16,maxSpritesPerPass:65536,maxDrawsPerPass:4096,maxBillboardsPerPass:16384,maxBonesPerPass:16384,maxTargetDimension:4096,maxTargetPixels:ws,maxTargetPixelsPerPacket:Bc*ws},Ht=class extends Error{};function S(n){throw new Ht(n)}function ae(n,e){Number.isFinite(n)||S(`${e} is not finite`)}var Ic=new Set(Object.values(de));function Es(n,e={}){let t=n instanceof Uint8Array?n:new Uint8Array(n);try{return{ok:!0,packet:Cc(t,e)}}catch(r){if(r instanceof Ht)return{ok:!1,error:r.message};throw r}}function Cc(n,e){let t={...Lc,...e.limits},r={opts:e,limits:t,targetPixels:0},s=n.byteLength;s>t.maxPacketBytes&&S(`packet of ${s} bytes exceeds the ${t.maxPacketBytes}-byte budget`),s<32&&S(`packet too short: ${s} bytes`),s%4!==0&&S(`packet length ${s} is not a multiple of 4`),n.byteOffset%4!==0&&S("packet buffer is not 4-byte aligned");let o=new DataView(n.buffer,n.byteOffset,s);o.getUint32(0,!0)!==1177695058&&S("bad magic");let i=o.getUint16(4,!0),a=o.getUint16(6,!0);i!==5&&S(`unsupported major version ${i}`);let c=o.getUint32(8,!0),u=o.getUint32(12,!0);u!==0&&S(`unknown packet flags 0x${u.toString(16)}`);let l=o.getUint32(16,!0),d=o.getUint32(20,!0),f=o.getUint32(24,!0);f!==s&&S(`total_length ${f} != buffer length ${s}`),o.getUint16(28,!0)!==32&&S("unexpected header_size"),o.getUint16(30,!0)!==32&&S("unexpected pass_desc_size"),l>64&&S(`pass_count ${l} exceeds 64`),l>t.maxPasses&&S(`pass_count ${l} exceeds the budget of ${t.maxPasses}`);let p=32+l*32;p>s&&S("pass table exceeds packet");let g=[],h=p;for(let m=0;m<l;m++){let y=32+m*32,w=o.getUint16(y,!0);Ic.has(w)||S(`pass ${m}: unknown kind ${w}`);let b=o.getUint16(y+2,!0);b&~Rc&&S(`pass ${m}: unknown flags`);let x=o.getUint32(y+4,!0);x!==0&&S(`pass ${m}: target ${x} is reserved`);let v=[o.getUint16(y+8,!0),o.getUint16(y+10,!0),o.getUint16(y+12,!0),o.getUint16(y+14,!0)];v.some(U=>U!==0)&&S(`pass ${m}: viewport must be zero (full output)`);let E=o.getUint32(y+16,!0);o.getUint32(y+20,!0)!==0&&S(`pass ${m}: reserved field is not zero`);let k=o.getUint32(y+24,!0),_=o.getUint32(y+28,!0);(k%4!==0||_%4!==0)&&S(`pass ${m}: payload is not 4-byte aligned`),k<h&&S(`pass ${m}: payload overlaps the table or a previous payload`),k>h&&S(`pass ${m}: gap of ${k-h} bytes before the payload`),_>s-k&&S(`pass ${m}: payload exceeds packet`),h=k+_;let A={index:m,kind:w,flags:b,target:x,viewport:v,clearRgba:E,offset:k,length:_};w===de.Sprites2D?Oc(o,A,r):w===de.Scene3D?Gc(o,A,r):w===de.Lights2D?Nc(o,A,r):w===de.Finish&&$c(o,A),g.push(A)}return h!==s&&S("trailing bytes after the last payload"),{bytes:n,view:o,versionMajor:i,versionMinor:a,frame:c,flags:u,resourceGeneration:d,passes:g}}function jr(n,e,t,r){(e===0||t===0||e>4096||t>4096)&&S(`${r} ${e}x${t} out of range`),(e>n.limits.maxTargetDimension||t>n.limits.maxTargetDimension)&&S(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetDimension}`),e*t>n.limits.maxTargetPixels&&S(`${r} ${e}x${t} exceeds the budget of ${n.limits.maxTargetPixels} pixels`),n.targetPixels+=e*t,n.targetPixels>n.limits.maxTargetPixelsPerPacket&&S(`${r}: pass targets exceed the budget of ${n.limits.maxTargetPixelsPerPacket} pixels per packet`)}function Kr(n,e,t){n===0!=(e===0)&&S(`${t} display aspect ${n}:${e} is invalid`)}function Oc(n,e,t){let r=t.opts,s=e.offset,o=`pass ${e.index} (sprites)`;e.length<32&&S(`${o}: payload too short`),jr(t,n.getUint16(s,!0),n.getUint16(s+2,!0),`${o}: virtual resolution`),Kr(n.getUint16(s+4,!0),n.getUint16(s+6,!0),o);for(let a=8;a<24;a+=4)ae(n.getFloat32(s+a,!0),`${o}: camera`);n.getFloat32(s+16,!0)>0||S(`${o}: zoom must be > 0`);let i=n.getUint32(s+24,!0);n.getUint32(s+28,!0)&~_c&&S(`${o}: unknown flags`),e.length!==32+i*56&&S(`${o}: length does not match sprite_count ${i}`),i>t.limits.maxSpritesPerPass&&S(`${o}: ${i} sprites exceed the budget of ${t.limits.maxSpritesPerPass}`);for(let a=0;a<i;a++){let c=s+32+a*56;As(n,c,r,`${o}: sprite ${a}`);for(let d=12;d<40;d+=4)ae(n.getFloat32(c+d,!0),`${o}: sprite ${a} field @${d}`);let u=n.getUint32(c+48,!0);u&~Mc&&S(`${o}: sprite ${a} unknown flags`);let l=(u&fe.BlendMask)>>>fe.BlendShift;l>fe.BlendAdditive&&S(`${o}: sprite ${a} unknown blend mode ${l}`),n.getUint16(c+52,!0)!==0&&S(`${o}: sprite ${a} effect ids are reserved`),n.getUint16(c+54,!0)!==0&&S(`${o}: sprite ${a} reserved field is not zero`)}}function Gc(n,e,t){let r=t.opts,s=e.offset,o=`pass ${e.index} (scene3d)`;e.length<232&&S(`${o}: payload too short`);for(let b=0;b<128;b+=4)ae(n.getFloat32(s+b,!0),`${o}: matrix`);jr(t,n.getUint16(s+128,!0),n.getUint16(s+130,!0),`${o}: internal resolution`),Kr(n.getUint16(s+132,!0),n.getUint16(s+134,!0),o);for(let b of[140,144,152,156,160,168,172,180])ae(n.getFloat32(s+b,!0),`${o}: field @${b}`);n.getFloat32(s+168,!0)<0&&S(`${o}: snap precision must be >= 0`);let i=n.getFloat32(s+172,!0);(i<0||i>1)&&S(`${o}: affine must be within [0, 1]`),n.getUint8(s+176)>8&&S(`${o}: color_bits > 8`),n.getUint8(s+177)>1&&S(`${o}: unknown dither mode`),ae(n.getFloat32(s+216,!0),`${o}: wet ground`),n.getUint16(s+178,!0)!==0&&S(`${o}: reserved field is not zero`),n.getFloat32(s+228,!0)>=0&&n.getFloat32(s+228,!0)<=1||S(`${o}: haze must be within [0, 1]`);let a=n.getUint32(s+184,!0);n.getUint32(s+188,!0)&~Uc&&S(`${o}: unknown flags`);let c=n.getUint32(s+192,!0),u=n.getUint32(s+196,!0),l=n.getFloat32(s+200,!0),d=n.getFloat32(s+204,!0);ae(l,`${o}: shadow strength`),ae(d,`${o}: shadow distance`),(l<0||l>1)&&S(`${o}: shadow strength must be within [0, 1]`);let f=n.getUint16(s+208,!0);f>4096&&S(`${o}: shadow size ${f} exceeds 4096`),f>0&&!(d>0)&&S(`${o}: shadow distance must be > 0`);let p=n.getUint32(s+212,!0),g=n.getUint16(s+210,!0);c>16&&S(`${o}: ${c} lights exceed 16`);let h=s+232+a*92,m=h+c*48,y=m+u*48,w=y+p*48;e.length!==w-s+g*40&&S(`${o}: length does not match draw_count ${a}, light_count ${c}, billboard_count ${u}, bone_count ${p}, trail_count ${g}`),p>t.limits.maxBonesPerPass&&S(`${o}: ${p} bones exceed the budget of ${t.limits.maxBonesPerPass}`),u>t.limits.maxBillboardsPerPass&&S(`${o}: ${u} billboards exceed the budget of ${t.limits.maxBillboardsPerPass}`),a>t.limits.maxDrawsPerPass&&S(`${o}: ${a} draws exceed the budget of ${t.limits.maxDrawsPerPass}`);for(let b=0;b<a;b++){let x=s+232+b*92,v=n.getUint32(x,!0),E=n.getUint32(x+4,!0);v===0&&S(`${o}: draw ${b} has mesh id 0`),r.hasResource&&!r.hasResource("mesh",v)&&S(`${o}: draw ${b} references missing mesh ${v}`),E!==0&&r.hasResource&&!r.hasResource("texture",E)&&S(`${o}: draw ${b} references missing texture ${E}`);for(let F=8;F<72;F+=4)ae(n.getFloat32(x+F,!0),`${o}: draw ${b} model matrix`);let k=n.getUint32(x+76,!0);k&~Fc&&S(`${o}: draw ${b} unknown flags`);let _=n.getUint32(x+80,!0);_!==0&&r.hasResource&&!r.hasResource("texture",_)&&S(`${o}: draw ${b} references missing texture ${_}`),n.getFloat32(x+84,!0)>=0||S(`${o}: draw ${b} glow must be >= 0`),ae(n.getFloat32(x+84,!0),`${o}: draw ${b} glow`);let A=Xr(k);if(A===void 0)continue;let U=r.meshBones?.(v)??1;U===0&&S(`${o}: draw ${b} bends mesh ${v}, which has no bones`),A+U>p&&S(`${o}: draw ${b} needs bones ${A} to ${A+U-1} of ${p}`)}for(let b=y;b<y+p*48;b+=4)ae(n.getFloat32(b,!0),`${o}: bone`);for(let b=0;b<g;b++){let x=w+b*40;for(let E=0;E<24;E+=4)ae(n.getFloat32(x+E,!0),`${o}: trail edge ${b}`);let v=n.getUint32(x+32,!0);v&~Dc&&S(`${o}: trail edge ${b} unknown flags`),b===0&&!(v&Xt.Begins)&&S(`${o}: the first trail edge does not begin a ribbon`),n.getUint32(x+36,!0)!==0&&S(`${o}: trail edge ${b} reserved field is not zero`)}for(let b=0;b<c;b++){let x=h+b*48;for(let v of[0,4,8,12,16,20,24,28,36])ae(n.getFloat32(x+v,!0),`${o}: light ${b} field @${v}`);n.getFloat32(x+12,!0)>0||S(`${o}: light ${b} range must be > 0`),Math.abs(n.getFloat32(x+28,!0))>1&&S(`${o}: light ${b} cone must be within [-1, 1]`),n.getFloat32(x+36,!0)<0&&S(`${o}: light ${b} intensity must be >= 0`),(n.getUint32(x+40,!0)||n.getUint32(x+44,!0))&&S(`${o}: light ${b} reserved field is not zero`)}for(let b=0;b<u;b++){let x=m+b*48;As(n,x,r,`${o}: billboard ${b}`);for(let E=12;E<36;E+=4)ae(n.getFloat32(x+E,!0),`${o}: billboard ${b} field @${E}`);let v=n.getUint32(x+40,!0);v&~fe.BlendMask&&S(`${o}: billboard ${b} unknown flags`),v>>>fe.BlendShift>fe.BlendAdditive&&S(`${o}: billboard ${b} unknown blend mode`),n.getUint32(x+44,!0)!==0&&S(`${o}: billboard ${b} reserved field is not zero`)}}function As(n,e,t,r){let s=n.getUint32(e,!0);t.hasResource&&!t.hasResource("atlas",s)&&S(`${r} references missing atlas ${s}`);let o=t.atlasSize?.(s);if(!o)return;let i=n.getUint16(e+4,!0)+n.getUint16(e+8,!0),a=n.getUint16(e+6,!0)+n.getUint16(e+10,!0);(i>o.width||a>o.height)&&S(`${r} source rect exceeds atlas ${s} (${o.width}x${o.height})`)}function Nc(n,e,t){let r=e.offset,s=`pass ${e.index} (lights2d)`;e.length<32&&S(`${s}: payload too short`),jr(t,n.getUint16(r,!0),n.getUint16(r+2,!0),`${s}: virtual resolution`),Kr(n.getUint16(r+4,!0),n.getUint16(r+6,!0),s);for(let i=8;i<24;i+=4)ae(n.getFloat32(r+i,!0),`${s}: camera`);n.getFloat32(r+16,!0)>0||S(`${s}: zoom must be > 0`);let o=n.getUint32(r+28,!0);o>256&&S(`${s}: ${o} lights exceed 256`),e.length!==32+o*24&&S(`${s}: length does not match light_count ${o}`);for(let i=0;i<o;i++){let a=r+32+i*24;for(let c of[0,4,8,16])ae(n.getFloat32(a+c,!0),`${s}: light ${i} field @${c}`);n.getFloat32(a+8,!0)>0||S(`${s}: light ${i} radius must be > 0`),n.getFloat32(a+16,!0)<0&&S(`${s}: light ${i} intensity must be >= 0`),n.getUint32(a+20,!0)!==0&&S(`${s}: light ${i} reserved field is not zero`)}}function $c(n,e){let t=e.offset,r=`pass ${e.index} (finish)`;e.length<48&&S(`${r}: payload too short`),e.flags!==0&&S(`${r}: unknown flags`);let s=(a,c,u)=>{let l=n.getFloat32(t+a,!0);ae(l,`${r}: ${u}`),(l<0||l>c)&&S(`${r}: ${u} must be within [0, ${c}]`)};s(0,4,"glow"),s(4,1,"glow threshold"),s(8,.25,"glow size"),s(12,1,"grain"),s(16,1,"vignette"),s(20,1,"fade"),s(32,4,"palette dither");let o=n.getUint8(t+36);o!==ys.Brightness&&o!==ys.Nearest&&S(`${r}: unknown palette mode ${o}`);let i=n.getUint8(t+37);(i===1||i>32)&&S(`${r}: a palette of ${i} colours`),s(40,1,"bars"),(n.getUint16(t+38,!0)||n.getUint32(t+44,!0))&&S(`${r}: reserved field is not zero`),e.length!==48+i*4&&S(`${r}: length does not match ${i} colours`)}function Ps(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),count:t.getUint32(r+24,!0),flags:t.getUint32(r+28,!0)}}function ks(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,scaleX:1,scaleY:1,rotation:0,pivotX:0,pivotY:0,tint:4294967295,layer:0,order:0,flags:0}}function Ts(n,e,t){let r=e.offset+32+t*56;return n.view.getUint16(r+44,!0)*65536+n.view.getUint16(r+46,!0)}function Rs(n,e,t,r){let s=n.view,o=e.offset+32+t*56;return r.atlasId=s.getUint32(o,!0),r.srcX=s.getUint16(o+4,!0),r.srcY=s.getUint16(o+6,!0),r.srcW=s.getUint16(o+8,!0),r.srcH=s.getUint16(o+10,!0),r.x=s.getFloat32(o+12,!0),r.y=s.getFloat32(o+16,!0),r.scaleX=s.getFloat32(o+20,!0),r.scaleY=s.getFloat32(o+24,!0),r.rotation=s.getFloat32(o+28,!0),r.pivotX=s.getFloat32(o+32,!0),r.pivotY=s.getFloat32(o+36,!0),r.tint=s.getUint32(o+40,!0),r.layer=s.getUint16(o+44,!0),r.order=s.getUint16(o+46,!0),r.flags=s.getUint32(o+48,!0),r}function Hr(n,e,t){for(let r=0;r<16;r++)t[r]=n.getFloat32(e+r*4,!0);return t}function _s(n,e){let t=n.view,r=e.offset;return{view:Hr(t,r,new Float32Array(16)),projection:Hr(t,r+64,new Float32Array(16)),internalWidth:t.getUint16(r+128,!0),internalHeight:t.getUint16(r+130,!0),displayAspect:[t.getUint16(r+132,!0),t.getUint16(r+134,!0)],fogColor:t.getUint32(r+136,!0),fogNear:t.getFloat32(r+140,!0),fogFar:t.getFloat32(r+144,!0),ambient:t.getUint32(r+148,!0),lightDir:[t.getFloat32(r+152,!0),t.getFloat32(r+156,!0),t.getFloat32(r+160,!0)],lightColor:t.getUint32(r+164,!0),snapPrecision:t.getFloat32(r+168,!0),affine:t.getFloat32(r+172,!0),colorBits:t.getUint8(r+176),dither:t.getUint8(r+177),ditherStrength:t.getFloat32(r+180,!0),count:t.getUint32(r+184,!0),flags:t.getUint32(r+188,!0),lightCount:t.getUint32(r+192,!0),billboardCount:t.getUint32(r+196,!0),shadowStrength:t.getFloat32(r+200,!0),shadowDistance:t.getFloat32(r+204,!0),shadowSize:t.getUint16(r+208,!0),boneCount:t.getUint32(r+212,!0),trailCount:t.getUint16(r+210,!0),wet:{height:t.getFloat32(r+216,!0),strength:t.getUint8(r+220)/255,puddles:t.getUint8(r+221)/255,streaks:t.getUint8(r+222)/255,ripples:t.getUint8(r+223)/255},ground:t.getUint32(r+224,!0),haze:t.getFloat32(r+228,!0)}}function Ms(){return{meshId:0,textureId:0,model:new Float32Array(16),tint:4294967295,flags:0,glowId:0,glow:0,skin:0}}function Us(n,e,t,r){let s=n.view,o=e.offset+232+t*92;return r.meshId=s.getUint32(o,!0),r.textureId=s.getUint32(o+4,!0),Hr(s,o+8,r.model),r.tint=s.getUint32(o+72,!0),r.flags=s.getUint32(o+76,!0),r.glowId=s.getUint32(o+80,!0),r.glow=s.getFloat32(o+84,!0),r.skin=s.getUint32(o+88,!0),r}function Fs(n,e,t){let r=n.view,s=e.offset+232+r.getUint32(e.offset+184,!0)*92+t*48,o=i=>r.getFloat32(s+i,!0);return{position:[o(0),o(4),o(8)],range:o(12),direction:[o(16),o(20),o(24)],cone:o(28),color:r.getUint32(s+32,!0),intensity:o(36)}}function Ds(){return{atlasId:0,srcX:0,srcY:0,srcW:0,srcH:0,x:0,y:0,z:0,width:1,height:1,rotation:0,tint:4294967295,flags:0}}function Bs(n,e,t,r){let s=n.view,o=e.offset,a=o+232+s.getUint32(o+184,!0)*92+s.getUint32(o+192,!0)*48+t*48;return r.atlasId=s.getUint32(a,!0),r.srcX=s.getUint16(a+4,!0),r.srcY=s.getUint16(a+6,!0),r.srcW=s.getUint16(a+8,!0),r.srcH=s.getUint16(a+10,!0),r.x=s.getFloat32(a+12,!0),r.y=s.getFloat32(a+16,!0),r.z=s.getFloat32(a+20,!0),r.width=s.getFloat32(a+24,!0),r.height=s.getFloat32(a+28,!0),r.rotation=s.getFloat32(a+32,!0),r.tint=s.getUint32(a+36,!0),r.flags=s.getUint32(a+40,!0),r}function Ls(n,e){let t=n.view.getUint32(e.offset+212,!0),r=n.view.getUint16(e.offset+210,!0)*40,s=e.offset+e.length-r-t*48;return new Float32Array(n.bytes.buffer,n.bytes.byteOffset+s,t*(48/4))}function Is(n,e,t){let r=n.view,s=e.offset+e.length-(r.getUint16(e.offset+210,!0)-t)*40,o=i=>r.getFloat32(s+i,!0);return{from:[o(0),o(4),o(8)],to:[o(12),o(16),o(20)],colorFrom:r.getUint32(s+24,!0),colorTo:r.getUint32(s+28,!0),flags:r.getUint32(s+32,!0)}}function Cs(n,e){let t=n.view,r=e.offset;return{virtualWidth:t.getUint16(r,!0),virtualHeight:t.getUint16(r+2,!0),displayAspect:[t.getUint16(r+4,!0),t.getUint16(r+6,!0)],cameraX:t.getFloat32(r+8,!0),cameraY:t.getFloat32(r+12,!0),zoom:t.getFloat32(r+16,!0),rotation:t.getFloat32(r+20,!0),ambient:t.getUint32(r+24,!0),count:t.getUint32(r+28,!0)}}function Os(n,e,t){let r=n.view,s=e.offset+32+t*24;return{x:r.getFloat32(s,!0),y:r.getFloat32(s+4,!0),radius:r.getFloat32(s+8,!0),color:r.getUint32(s+12,!0),intensity:r.getFloat32(s+16,!0)}}function Gs(n,e){let t=n.view,r=e.offset;return{glow:t.getFloat32(r,!0),glowThreshold:t.getFloat32(r+4,!0),glowSize:t.getFloat32(r+8,!0),grain:t.getFloat32(r+12,!0),vignette:t.getFloat32(r+16,!0),fade:t.getFloat32(r+20,!0),fadeColor:t.getUint32(r+24,!0),seed:t.getUint32(r+28,!0),paletteDither:t.getFloat32(r+32,!0),paletteMode:t.getUint8(r+36),bars:t.getFloat32(r+40,!0),palette:Array.from({length:t.getUint8(r+37)},(s,o)=>t.getUint32(r+48+o*4,!0))}}function ye(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}var Se=20,Wc=Se/4,tt=8,jt=class{vertexBuf=new ArrayBuffer(0);vertices=new Float32Array(0);vertexWords=new Uint32Array(0);indices=new Uint32Array(0);keys=new Float64Array(0);orderIdx=new Uint32Array(0);sprite=ks();batches=[];rects=new Uint16Array(0);ensure(e){if(this.orderIdx.length>=e)return;let t=Math.max(64,1<<Math.ceil(Math.log2(e)));this.vertexBuf=new ArrayBuffer(t*4*Se),this.vertices=new Float32Array(this.vertexBuf),this.vertexWords=new Uint32Array(this.vertexBuf),this.indices=new Uint32Array(t*6),this.keys=new Float64Array(t),this.orderIdx=new Uint32Array(t)}build(e,t,r,s=!1){let o=Ps(e,t),i=o.count;this.ensure(i),s&&this.rects.length<i*16&&(this.rects=new Uint16Array(Math.max(64,i)*16));let a=s?this.rects:void 0,c=this.keys,u=this.orderIdx,l=this.sprite,d=!0,f=0;for(let F=0;F<i;F++){let D=Ts(e,t,F);D<f&&(d=!1),f=D,c[F]=D*4294967296+F,u[F]=F}d||u.subarray(0,i).sort((F,D)=>c[F]-c[D]);let p=o.virtualWidth,g=o.virtualHeight,h=Math.cos(-o.rotation),m=Math.sin(-o.rotation),y=o.zoom,w=(o.flags&xs.PixelSnap)!==0,b=this.vertices,x=this.vertexWords,v=this.indices,E=this.batches;E.length=0;let k=0,_=0,A=0,U;for(let F=0;F<i;F++){Rs(e,t,u[F],l);let D=r(l.atlasId);if(!D||l.srcW===0||l.srcH===0||l.scaleX===0||l.scaleY===0){A++;continue}let O=(l.x-o.cameraX)*y,te=(l.y-o.cameraY)*y,X=O*h-te*m+p/2,R=O*m+te*h+g/2;w&&(X=Math.round(X),R=Math.round(R));let P=l.rotation-o.rotation,L=P===0?1:Math.cos(P),N=P===0?0:Math.sin(P),$=l.scaleX*y*(l.flags&fe.FlipX?-1:1),ie=l.scaleY*y*(l.flags&fe.FlipY?-1:1),Ne=-l.pivotX,Xe=-l.pivotY,cs=l.srcW-l.pivotX,us=l.srcH-l.pivotY,ls=l.srcX/D.width,ds=(l.srcX+l.srcW)/D.width,fs=l.srcY/D.height,hs=(l.srcY+l.srcH)/D.height,ms=Math.max(Math.abs(Ne),Math.abs(cs))*Math.abs($),ps=Math.max(Math.abs(Xe),Math.abs(us))*Math.abs(ie),Gt=Math.sqrt(ms*ms+ps*ps);if(X+Gt<0||R+Gt<0||X-Gt>p||R-Gt>g){A++;continue}let Qe=k,Nt=Ne*$,$t=cs*$,Wt=Xe*ie,Vt=us*ie,zt=l.tint>>>0,Y=k*Wc;if(b[Y]=X+Nt*L-Wt*N,b[Y+1]=R+Nt*N+Wt*L,b[Y+2]=ls,b[Y+3]=fs,x[Y+4]=zt,b[Y+5]=X+$t*L-Wt*N,b[Y+6]=R+$t*N+Wt*L,b[Y+7]=ds,b[Y+8]=fs,x[Y+9]=zt,b[Y+10]=X+$t*L-Vt*N,b[Y+11]=R+$t*N+Vt*L,b[Y+12]=ds,b[Y+13]=hs,x[Y+14]=zt,b[Y+15]=X+Nt*L-Vt*N,b[Y+16]=R+Nt*N+Vt*L,b[Y+17]=ls,b[Y+18]=hs,x[Y+19]=zt,a)for(let et=k*4;et<(k+4)*4;et+=4)a[et]=l.srcX,a[et+1]=l.srcY,a[et+2]=l.srcX+l.srcW,a[et+3]=l.srcY+l.srcH;k+=4,v[_++]=Qe,v[_++]=Qe+1,v[_++]=Qe+2,v[_++]=Qe,v[_++]=Qe+2,v[_++]=Qe+3;let gs=(l.flags&fe.BlendMask)>>>fe.BlendShift;U&&U.atlasId===l.atlasId&&U.blend===gs?U.indexCount+=6:(U={atlasId:l.atlasId,blend:gs,firstIndex:_-6,indexCount:6},E.push(U))}return{header:o,vertices:b,vertexWords:x,vertexCount:k,indices:v,indexCount:_,batches:E,culled:A,rects:a}}};var Me=24,ht=Me/4,Ns=[0,1,2,0,2,3],Kt=class{vertices=new Float32Array(0);words=new Uint32Array(0);one=Ds();build(e,t,r,s,o){let i=r.billboardCount,a=i+r.trailCount;if(a===0)return;if(this.vertices.length<a*6*ht){let x=new ArrayBuffer(Math.max(64,a)*6*Me);this.vertices=new Float32Array(x),this.words=new Uint32Array(x)}let c=this.vertices,u=r.view,l=u[0],d=u[4],f=u[8],p=u[1],g=u[5],h=u[9],m=[],y=0,w=(x,v)=>{let E=m.at(-1);E&&E.atlasId===x&&E.blend===v?E.indexCount+=6:m.push({atlasId:x,blend:v,firstIndex:y/ht-6,indexCount:6})};for(let x=0;x<i;x++){let v=Bs(e,t,x,this.one),E=s(v.atlasId);if(!E||v.srcW===0||v.srcH===0||v.width===0||v.height===0)continue;let k=Math.cos(v.rotation),_=Math.sin(v.rotation),A=o?.5:0,U=(v.srcX+A)/E.width,F=(v.srcX+v.srcW-A)/E.width,D=(v.srcY+A)/E.height,O=(v.srcY+v.srcH-A)/E.height;for(let te of Ns){let X=te===1||te===2,R=te>=2,P=(X?.5:-.5)*v.width,L=(R?-.5:.5)*v.height,N=P*k-L*_,$=P*_+L*k;c[y]=v.x+l*N+p*$,c[y+1]=v.y+d*N+g*$,c[y+2]=v.z+f*N+h*$,c[y+3]=X?F:U,c[y+4]=R?O:D,this.words[y+5]=v.tint>>>0,y+=ht}w(v.atlasId,v.flags>>>fe.BlendShift)}let b;for(let x=0;x<r.trailCount;x++){let v=Is(e,t,x);if(b&&!(v.flags&Xt.Begins)){let E=[[b.from,b.colorFrom],[b.to,b.colorTo],[v.to,v.colorTo],[v.from,v.colorFrom]];for(let k of Ns){let[_,A]=E[k];c.set(_,y),c[y+3]=.5,c[y+4]=.5,this.words[y+5]=A>>>0,y+=ht}w(0,v.flags&Xt.Additive?fe.BlendAdditive:0)}b=v}return m.length>0?{vertices:c,vertexCount:y/ht,batches:m}:void 0}};function $s(n,e,t=0){let r=n[0],s=n[1],o=n[2],i=n[4],a=n[5],c=n[6],u=n[8],l=n[9],d=n[10],f=d*a-c*l,p=-d*i+c*u,g=l*i-a*u,h=r*f+s*p+o*g;h=h===0?0:1/h;let m=f*h,y=(-d*s+o*l)*h,w=(c*s-o*a)*h,b=p*h,x=(d*r-o*u)*h,v=(-c*r+o*i)*h,E=g*h,k=(-l*r+s*u)*h,_=(a*r-s*i)*h,A=t;e[A+0]=m,e[A+1]=b,e[A+2]=E,e[A+3]=0,e[A+4]=y,e[A+5]=x,e[A+6]=k,e[A+7]=0,e[A+8]=w,e[A+9]=v,e[A+10]=_,e[A+11]=0,e[A+12]=0,e[A+13]=0,e[A+14]=0,e[A+15]=1}var Le=1168,Ie=256,mt=176;function Ws(n,e,t=n.internalWidth,r=n.internalHeight,s=[],o=!0){e.fill(0),e.set(n.view,0),e.set(n.projection,16);let i=ye(n.fogColor);e.set([i[0],i[1],i[2],n.flags&_e.Fog?1:0],32),e.set([n.fogNear,Math.max(n.fogFar,n.fogNear+.001),n.shadowDistance,o&&n.haze>0?1:0],36);let a=ye(n.ambient);e.set([a[0],a[1],a[2],n.flags&_e.Lighting?1:0],40);let[c,u,l]=n.lightDir,d=Math.hypot(c,u,l)||1;e.set([-c/d,-u/d,-l/d,0],44);let f=ye(n.lightColor);if(e.set([f[0],f[1],f[2],0],48),e.set([n.snapPrecision*r/n.internalHeight,n.affine,n.colorBits,n.dither],52),e.set([n.ditherStrength,t,r,n.flags&_e.PixelLight?1:0],56),Qr(n)){let h=(n.flags&_e.SoftShadow)!==0,m=Vc(n,e,pt);e.set([1,n.shadowStrength,h?1:0,m*(h?3:1.5)],60),e.set([.02/(Yr+2*Hs*n.shadowDistance),1/n.shadowSize],64)}s.slice(0,16).forEach((h,m)=>{let y=84+m*12,w=Math.hypot(...h.direction)||1,b=ye(h.color);e.set([...h.position,h.range,h.direction[0]/w,h.direction[1]/w,h.direction[2]/w,h.cone],y),e.set([b[0]*h.intensity,b[1]*h.intensity,b[2]*h.intensity,0],y+8)}),e[66]=Math.min(s.length,16),e[67]=n.haze;let{wet:p,view:g}=n;e.set([p.height,p.strength,p.puddles,p.streaks,p.ripples],rt),e.set([0,1,2].map(h=>-(g[h*4]*g[12]+g[h*4+1]*g[13]+g[h*4+2]*g[14])),rt+8),e.set(ye(n.ground).slice(0,3),rt+12)}var rt=276,pt=68;function Vs(n,e,t){n[rt+6]=e,n[rt+7]=t?1:0}function Zr(n,e,t,r,s){e.set(n),Jr(n,t,e),e[52]=0,e[54]=0,e.set([r.width,r.height],57),s&&(e[60]=0),e[rt+5]=1}function zs(n,e){e.set(n);for(let t=0;t<4;t++)for(let r=0;r<4;r++){let s=0;for(let o=0;o<4;o++)s+=n[16+o*4+r]*n[t*4+o];e[pt+t*4+r]=s}}function Jr(n,e,t=new Float32Array(16)){if(t!==n)for(let r=0;r<16;r++)t[r]=n[r];for(let r=0;r<4;r++){let s=n[4+r];t[12+r]=n[12+r]+2*e*s,t[4+r]=-s}return t}var Qr=n=>n.shadowSize>0&&n.shadowStrength>0&&(n.flags&_e.Lighting)!==0,Hs=.6,Yr=100;function Vc(n,e,t){let r=n.view,s=Hs*n.shadowDistance,o=[0,1,2].map(U=>{let F=U*4;return-(r[F]*r[12]+r[F+1]*r[13]+r[F+2]*r[14])-r[F+2]*n.shadowDistance*.5}),i=Math.hypot(...n.lightDir)||1,[a,c,u]=n.lightDir.map(U=>U/i),[l,d,f]=Math.abs(c)>.9?[0,0,1]:[0,1,0],p=c*f-u*d,g=u*l-a*f,h=a*d-c*l,m=Math.hypot(p,g,h);p/=m,g/=m,h/=m;let y=g*u-h*c,w=h*a-p*u,b=p*c-g*a,x=2*s/n.shadowSize,v=U=>Math.round(U/x)*x,E=v(p*o[0]+g*o[1]+h*o[2]),k=v(y*o[0]+w*o[1]+b*o[2]),_=a*o[0]+c*o[1]+u*o[2],A=Yr+2*s;return e.set([p/s,y/s,a/A,0,g/s,w/s,c/A,0,h/s,b/s,u/A,0,-E/s,-k/s,(Yr+s-_)/A,1],t),x}function Xs(n,e,t=0,r=0){e.set(n.model,t),$s(n.model,e,t+16);let s=ye(n.tint);e.set(s,t+32);let o=(n.flags&he.Unlit?1:0)+(n.flags&he.Window?2:0)+(n.flags&he.Clear?4:0);e.set([o,Ss(n.flags),r,n.glowId?n.glow:0],t+36),e.set(ye(n.skin),t+40)}var Ue=12;function js(n,e,t,r,s){for(let o=0;o<t.length/16;o++)for(let i=0;i<3;i++){let a=(e+o)*Ue+i*4,[c,u,l,d]=[n[a],n[a+1],n[a+2],n[a+3]];for(let f=0;f<4;f++){let p=o*16+f*4;r[s+o*Ue+i*4+f]=c*t[p]+u*t[p+1]+l*t[p+2]+(f===3?d:0)}}}var Ks=`uniform sampler2D uTex;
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
`;var qs=`// Pictures in a 3D scene that look at the camera: their corners are worked out beforehand, in the world.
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
`;var en=`#version 300 es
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
`;var Ys=`#version 300 es
precision highp float;
uniform sampler2D uSrc;
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = texture(uSrc, vUv);
}
`;var Zs=`#version 300 es
// Upscales a low-resolution pass target onto the output with nearest sampling.
uniform vec4 uRect; // x0, y0, x1, y1 in NDC
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(mix(uRect.xy, uRect.zw, corner), 0.0, 1.0);
  // GL render targets store the top of the image at v = 1.
  vUv = corner;
}
`;var Js=`#version 300 es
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
`;var qt=`#version 300 es
out vec2 vUv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
  vUv = corner;
}
`;var Qs=`// The numbers of a 3D pass and of one draw (\`renderer-3d/uniforms.ts\`), and how a texture in true size is laid on. Put in front of the 3D shaders.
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
`;var eo=`#version 300 es
precision highp float;
in vec2 vAt;
in vec3 vColor;
out vec4 outColor;
void main() {
  float near = clamp(1.0 - dot(vAt, vAt), 0.0, 1.0);
  outColor = vec4(vColor * near * near, 0.0);
}
`;var to=`#version 300 es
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
`;var Yt=`uniform sampler2D uTex;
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
`;var Zt=`// Retro 3D scene pass (GLSL ES 3.00 port of scene3d.wgsl). GLSL ES has no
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
`;var ro=`#version 300 es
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
`;var no=`#version 300 es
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
`;var so=`#version 300 es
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
`;var oo=`#version 300 es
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
`;var Jt=(n,e)=>n==="beyond"?e.beyond&&e.seen.mirror:!e.beyond&&e.seen[n==="far"?"here":n]&&(n!=="sun"&&n!=="far"||e.casts);function Qt(n){return[(n&255)/255,(n>>>8&255)/255,(n>>>16&255)/255,(n>>>24&255)/255]}function er(n){let e=[],t=n;for(;t.width>1||t.height>1;){let r=Math.max(1,t.width>>1),s=Math.max(1,t.height>>1),o=new Uint8Array(r*s*4),i=t.data;for(let a=0;a<s;a++){let c=a*2*t.width,u=Math.min(a*2+1,t.height-1)*t.width;for(let l=0;l<r;l++){let d=l*2,f=Math.min(d+1,t.width-1),p=[(c+d)*4,(c+f)*4,(u+d)*4,(u+f)*4],g=0,h=0,m=0,y=0;for(let b of p){let x=i[b+3];g+=i[b]*x,h+=i[b+1]*x,m+=i[b+2]*x,y+=x}let w=(a*r+l)*4;o[w]=y?Math.round(g/y):0,o[w+1]=y?Math.round(h/y):0,o[w+2]=y?Math.round(m/y):0,o[w+3]=Math.round(y/4)}}t={width:r,height:s,data:o},e.push(t)}return e}var j=class extends Error{},io=4096;function tn(n){let{width:e,height:t,data:r}=n;if(!Number.isInteger(e)||!Number.isInteger(t)||e<1||t<1||e>io||t>io)throw new j(`image size ${e}x${t} out of range`);if(r.byteLength!==e*t*4)throw new j("image data length does not match its size")}function ao(n){if(n.vertices.length===0||n.vertices.length%9!==0)throw new j("mesh vertex data has a bad length");if(n.indices.length===0||n.indices.length%3!==0)throw new j("mesh index count must be a positive multiple of 3");let t=n.vertices.length/9;for(let r of n.indices)if(r>=t)throw new j(`mesh index ${r} out of range (${t} vertices)`);n.skin&&iu(n.skin,t)}function iu({bends:n,rest:e},t){let r=e.length/16;if(!Number.isInteger(r)||r<1||r>128)throw new j("a mesh bends with 1 to 128 bones");if(!e.every(Number.isFinite))throw new j("the rest of a bone has a number that is none");if(n.length!==t*8)throw new j("mesh skin data has a bad length");for(let s=0;s<n.length;s+=8)for(let o=0;o<4;o++)if(n[s+o]>=r)throw new j(`mesh bone ${n[s+o]} out of range (${r} bones)`)}function co(n,e){let{originX:t,originY:r,cellWidth:s,cellHeight:o,columns:i,frames:a}=n;if([t,r,s,o,i,a].some(u=>!Number.isInteger(u)||u<0))throw new j("atlas grid values must be integers >= 0");if(s===0||o===0||i===0||a===0)throw new j("atlas grid must have non-zero cells, columns and frames");let c=Math.ceil(a/i);if(t+Math.min(i,a)*s>e.width||r+c*o>e.height)throw new j("atlas grid exceeds the image")}function uo(n,e){if(!(!Number.isInteger(e)||e<0||e>=n.frames))return[n.originX+e%n.columns*n.cellWidth,n.originY+Math.floor(e/n.columns)*n.cellHeight,n.cellWidth,n.cellHeight]}var tr=class n{live=new Map;retired=new Set;nextHandle=1;generation=0;static key(e,t){return`${e}:${t}`}prepare(e,t,r,s){if(!Number.isInteger(t)||t<1||t>4294967295)throw new j(`${e} id ${t} must be an integer in 1..2^32-1`);let o=n.key(e,t);if(this.live.has(o))throw new j(`${e} ${t} already exists`);if(this.retired.has(o))throw new j(`${e} ${t} was destroyed and may not be reused this session`);return{kind:e,id:t,handle:this.nextHandle++,width:r,height:s,used:performance.now()}}commit(e){let t=n.key(e.kind,e.id);if(this.live.has(t)||this.retired.has(t))throw new j(`${e.kind} ${e.id} cannot be committed twice`);return this.live.set(t,e),this.generation++,e}create(e,t,r,s){return this.commit(this.prepare(e,t,r,s))}destroy(e,t){let r=n.key(e,t),s=this.live.get(r);if(!s)throw new j(`${e} ${t} does not exist`);return this.live.delete(r),this.retired.add(r),this.generation++,s}letGo(e,t){let r=this.destroy(e,t);return this.retired.delete(n.key(e,t)),r}get(e,t){return this.live.get(n.key(e,t))}has(e,t){return this.live.has(n.key(e,t))}get size(){return this.live.size}entries(){return[...this.live.values()]}resetSession(){this.live.clear(),this.retired.clear(),this.generation++}};var au=4,rn=256;function fo(n,e,t,r){let s=n.createShader(e);if(!s)throw new Error(`createShader failed for ${r}`);if(n.shaderSource(s,t),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS))throw new Error(`${r}: ${n.getShaderInfoLog(s)}`);return s}function Ee(n,e,t,r){let s=n.createProgram();if(!s)throw new Error(`createProgram failed for ${r}`);if(n.attachShader(s,fo(n,n.VERTEX_SHADER,e,`${r}.vert`)),n.attachShader(s,fo(n,n.FRAGMENT_SHADER,t,`${r}.frag`)),n.linkProgram(s),!n.getProgramParameter(s,n.LINK_STATUS))throw new Error(`${r}: ${n.getProgramInfoLog(s)}`);return s}var cu=`#version 300 es
precision highp float;
precision highp int;
`,$e=(n,e="")=>`${cu}${e}${Qs}${n}`;function V(n,e){if(n===null)throw new Error(`WebGL2: failed to create ${e}`);return n}var rr=class n{name="webgl2";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;spriteProg;sceneProg;smoothProg;shadowProg;bent;boardProg;lightsProg;lightsSizeLoc;brightProg;blurProg;finishProg;compositeProg;compositeRectLoc;finishUbo;rectVbo;rectSize=0;boardVao;lightVao;looseVbo;samplers;linear;shadowMap;farMap;noShadow;picture;side="picture";frame=0;spriteUbo;frameUbo;drawUbo;spriteVao;spriteVbo;spriteIbo;emptyVao;spriteVboSize=0;spriteIboSize=0;outputCleared=!1;outW=0;outH=0;static create(e,t,r){let s=e.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,...r&&{powerPreference:r}});if(!s)throw new Error("WebGL2 is not available in this browser");let o=new n(s);return e.addEventListener("webglcontextlost",()=>{o.lostReason||o.destroyed||(o.lostReason="WebGL2 context lost",t.onLost(o.lostReason))}),o}lostReason;destroyed=!1;gl;constructor(e){this.gl=e;let t=e.getExtension("WEBGL_debug_renderer_info");this.notes.push(`renderer: ${t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER)}`),this.spriteProg=Ee(e,no,ro,"sprite"),this.smoothProg=Ee(e,oo,so,"sprite-smooth"),this.sceneProg=Ee(e,$e(Zt),$e(Yt),"scene3d"),this.shadowProg=Ee(e,$e(Zt,`#define SHADOW
`),$e(Yt,`#define SHADOW
`),"shadow"),this.boardProg=Ee(e,$e(qs),$e(Ks),"billboard"),this.lightsProg=Ee(e,to,eo,"lights2d"),this.lightsSizeLoc=e.getUniformLocation(this.lightsProg,"uSize"),this.brightProg=Ee(e,qt,en.replace("precision",`#define BRIGHT
precision`),"bright"),this.blurProg=Ee(e,qt,en,"blur"),this.finishProg=Ee(e,qt,Js,"finish"),this.compositeProg=Ee(e,Zs,Ys,"composite"),this.compositeRectLoc=e.getUniformLocation(this.compositeProg,"uRect");let r=[[this.spriteProg,"SpriteUniforms",0],[this.smoothProg,"SpriteUniforms",0],[this.sceneProg,"Frame",1],[this.shadowProg,"Frame",1],[this.boardProg,"Frame",1],[this.sceneProg,"Draw",2],[this.shadowProg,"Draw",2],[this.finishProg,"Finish",3]];for(let[a,c,u]of r)e.uniformBlockBinding(a,e.getUniformBlockIndex(a,c),u);let s=[[this.spriteProg,"uAtlas",0],[this.smoothProg,"uAtlas",0],[this.sceneProg,"uTex",0],[this.sceneProg,"uShadow",1],[this.sceneProg,"uMirror",3],[this.sceneProg,"uBeyond",4],[this.sceneProg,"uGlow",5],[this.sceneProg,"uFar",6],[this.shadowProg,"uTex",0],[this.boardProg,"uTex",0],[this.compositeProg,"uSrc",0],[this.brightProg,"uSrc",0],[this.blurProg,"uSrc",0],[this.finishProg,"uSrc",0],[this.finishProg,"uGlow",1]];for(let[a,c,u]of s)e.useProgram(a),e.uniform1i(e.getUniformLocation(a,c),u);this.spriteUbo=V(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.spriteUbo),e.bufferData(e.UNIFORM_BUFFER,16,e.DYNAMIC_DRAW),this.frameUbo=V(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.frameUbo),e.bufferData(e.UNIFORM_BUFFER,Le,e.DYNAMIC_DRAW),this.drawUbo=V(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.drawUbo),e.bufferData(e.UNIFORM_BUFFER,mt,e.DYNAMIC_DRAW),this.finishUbo=V(e.createBuffer(),"buffer"),e.bindBuffer(e.UNIFORM_BUFFER,this.finishUbo),e.bufferData(e.UNIFORM_BUFFER,576,e.DYNAMIC_DRAW),this.spriteVao=V(e.createVertexArray(),"vao"),this.spriteVbo=V(e.createBuffer(),"buffer"),this.spriteIbo=V(e.createBuffer(),"buffer"),e.bindVertexArray(this.spriteVao),e.bindBuffer(e.ARRAY_BUFFER,this.spriteVbo),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,this.spriteIbo),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,Se,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,Se,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Se,16),this.rectVbo=V(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.rectVbo),e.vertexAttribIPointer(3,4,e.UNSIGNED_SHORT,tt,0),e.bindVertexArray(null),this.emptyVao=V(e.createVertexArray(),"vao"),this.looseVbo=V(e.createBuffer(),"buffer"),e.bindBuffer(e.ARRAY_BUFFER,this.looseVbo),this.boardVao=V(e.createVertexArray(),"vao"),e.bindVertexArray(this.boardVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,3,e.FLOAT,!1,Me,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,Me,12),e.vertexAttribPointer(2,4,e.UNSIGNED_BYTE,!0,Me,20),this.lightVao=V(e.createVertexArray(),"vao"),e.bindVertexArray(this.lightVao);for(let a of[0,1,2])e.enableVertexAttribArray(a);e.vertexAttribPointer(0,2,e.FLOAT,!1,28,0),e.vertexAttribPointer(1,2,e.FLOAT,!1,28,8),e.vertexAttribPointer(2,3,e.FLOAT,!1,28,16),e.bindVertexArray(null);let o=e.getExtension("EXT_texture_filter_anisotropic"),i=(a,c,u)=>{let l=V(e.createSampler(),"sampler");e.samplerParameteri(l,e.TEXTURE_MAG_FILTER,a?e.LINEAR:e.NEAREST),e.samplerParameteri(l,e.TEXTURE_MIN_FILTER,a?u?e.LINEAR_MIPMAP_LINEAR:e.LINEAR:e.NEAREST);let d=c?e.REPEAT:e.CLAMP_TO_EDGE;return e.samplerParameteri(l,e.TEXTURE_WRAP_S,d),e.samplerParameteri(l,e.TEXTURE_WRAP_T,d),u&&o&&e.samplerParameterf(l,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,e.getParameter(o.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),l};this.samplers=[i(!1,!1,!1),i(!1,!0,!1),i(!0,!1,!0),i(!0,!0,!0)],this.linear=i(!0,!1,!1),this.noShadow=this.depthTexture(1,1,!0),this.black=this.uploadTexture({width:1,height:1,data:new Uint8Array(4)},!1,!1),this.white={texture:this.uploadTexture({width:1,height:1,data:new Uint8Array([255,255,255,255])},!1,!1),repeat:!1}}bending(){if(this.bent)return this.bent;let e=this.gl,t=(s,o)=>{let i=Ee(e,$e(Zt,`#define BENT
${o}`),$e(Yt,o),s);e.uniformBlockBinding(i,e.getUniformBlockIndex(i,"Frame"),1),e.uniformBlockBinding(i,e.getUniformBlockIndex(i,"Draw"),2),e.useProgram(i);for(let[a,c]of[["uTex",0],["uShadow",1],["uBones",2],["uMirror",3],["uBeyond",4],["uGlow",5],["uFar",6]])e.uniform1i(e.getUniformLocation(i,a),c);return i},r=V(e.createTexture(),"texture");return e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAX_LEVEL,0),this.bent={scene:t("scene3d-bent",""),shadow:t("shadow-bent",`#define SHADOW
`),bones:r},this.bent}writeBones(e,t){let r=this.gl,s=Math.ceil(t/rn),o=s*rn*Ue,i=e;i.length<o&&(i=new Float32Array(o),i.set(e)),this.source(2,this.bending().bones,null),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.texImage2D(r.TEXTURE_2D,0,r.RGBA32F,rn*3,s,0,r.RGBA,r.FLOAT,i),r.activeTexture(r.TEXTURE0)}uploadTexture(e,t,r){let s=this.gl,o=V(s.createTexture(),"texture");s.bindTexture(s.TEXTURE_2D,o),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,e.width,e.height,0,s.RGBA,s.UNSIGNED_BYTE,e.data),r?er(e).forEach((a,c)=>{s.texImage2D(s.TEXTURE_2D,c+1,s.RGBA8,a.width,a.height,0,s.RGBA,s.UNSIGNED_BYTE,a.data)}):s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAX_LEVEL,0),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.NEAREST);let i=t?s.REPEAT:s.CLAMP_TO_EDGE;return s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,i),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,i),o}depthTexture(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0);let o=V(s.createTexture(),"texture");return s.bindTexture(s.TEXTURE_2D,o),s.texStorage2D(s.TEXTURE_2D,1,s.DEPTH_COMPONENT24,e,t),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,r?s.LINEAR:s.NEAREST),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),r&&(s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_COMPARE_FUNC,s.LEQUAL)),o}createTexture(e,t,r,s){this.textures.set(e,{texture:this.uploadTexture(t,r,s),repeat:r})}destroyTexture(e){let t=this.textures.get(e);t&&this.gl.deleteTexture(t.texture),this.textures.delete(e)}createMesh(e,t){let r=this.gl,s=V(r.createVertexArray(),"vao"),o=V(r.createBuffer(),"buffer"),i=V(r.createBuffer(),"buffer");r.bindVertexArray(s),r.bindBuffer(r.ARRAY_BUFFER,o),r.bufferData(r.ARRAY_BUFFER,t.vertices,r.STATIC_DRAW),r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,i),r.bufferData(r.ELEMENT_ARRAY_BUFFER,t.indices,r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,3,r.FLOAT,!1,36,0),r.enableVertexAttribArray(1),r.vertexAttribPointer(1,3,r.FLOAT,!1,36,12),r.enableVertexAttribArray(2),r.vertexAttribPointer(2,2,r.FLOAT,!1,36,24),r.enableVertexAttribArray(3),r.vertexAttribPointer(3,4,r.UNSIGNED_BYTE,!0,36,32);let a;t.skin&&(this.bending(),a=V(r.createBuffer(),"buffer"),r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferData(r.ARRAY_BUFFER,t.skin.bends,r.STATIC_DRAW),r.enableVertexAttribArray(4),r.vertexAttribIPointer(4,4,r.UNSIGNED_BYTE,8,0),r.enableVertexAttribArray(5),r.vertexAttribPointer(5,4,r.UNSIGNED_BYTE,!0,8,4)),r.bindVertexArray(null);let c=t.indices instanceof Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT;this.meshes.set(e,{vao:s,vbo:o,ibo:i,skin:a,indexType:c,indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t&&(this.gl.deleteVertexArray(t.vao),this.gl.deleteBuffer(t.vbo),this.gl.deleteBuffer(t.ibo),t.skin&&this.gl.deleteBuffer(t.skin)),this.meshes.delete(e)}shadows(e){return this.shadowMap?.width!==e&&(this.shadowMap=this.depthPicture(this.shadowMap,e,e,!0)),this.shadowMap}depthPicture(e,t,r,s){let o=this.gl;e&&(o.deleteFramebuffer(e.fbo),o.deleteTexture(e.depth));let i=this.depthTexture(t,r,s),a=V(o.createFramebuffer(),"framebuffer");if(o.bindFramebuffer(o.FRAMEBUFFER,a),o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,i,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer for shadows");return{fbo:a,depth:i,width:t,height:r}}target(e,t,r){let s=`${e}${t}x${r}`,o=this.targets.get(s);if(o)return this.targets.delete(s),this.targets.set(s,o),o.used=this.frame,o;let i=this.gl;i.activeTexture(i.TEXTURE0);let a=e==="many"?Math.min(4,i.getParameter(i.MAX_SAMPLES)):0,c=V(i.createFramebuffer(),"framebuffer");i.bindFramebuffer(i.FRAMEBUFFER,c);let u=(f,p)=>{let g=V(i.createRenderbuffer(),"renderbuffer");return i.bindRenderbuffer(i.RENDERBUFFER,g),a?i.renderbufferStorageMultisample(i.RENDERBUFFER,a,f,t,r):i.renderbufferStorage(i.RENDERBUFFER,f,t,r),i.framebufferRenderbuffer(i.FRAMEBUFFER,p,i.RENDERBUFFER,g),g},l=[],d;if(a?l.push(u(i.RGBA8,i.COLOR_ATTACHMENT0)):(d=V(i.createTexture(),"texture"),i.bindTexture(i.TEXTURE_2D,d),i.texStorage2D(i.TEXTURE_2D,1,i.RGBA8,t,r),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,d,0)),(a||e==="scene"||e==="mirror"||e==="beyond")&&l.push(u(i.DEPTH_COMPONENT24,i.DEPTH_ATTACHMENT)),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw new Error("WebGL2: incomplete framebuffer");i.bindFramebuffer(i.FRAMEBUFFER,null),o={fbo:c,color:d,buffers:l,width:t,height:r,used:this.frame},this.targets.set(s,o);for(let[f,p]of this.targets){if(this.targets.size<=au)break;if(p.used!==this.frame){i.deleteFramebuffer(p.fbo),p.color&&i.deleteTexture(p.color);for(let g of p.buffers)i.deleteRenderbuffer(g);this.targets.delete(f)}}return o}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){this.outW=e,this.outH=t,this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++}bindTarget(e,t,r){let s=this.gl;s.bindFramebuffer(s.FRAMEBUFFER,e.fbo),s.viewport(0,0,e.width,e.height);let[o,i,a,c]=t===void 0?[0,0,0,0]:Qt(t);s.clearColor(o*c,i*c,a*c,c),s.clearDepth(1),s.depthMask(!0),s.clear(s.COLOR_BUFFER_BIT|(r?s.DEPTH_BUFFER_BIT:0))}composite(e,t,r="over"){let s=this.gl,o=this.picture;if(o){let i=this.target(this.side,o.width,o.height);s.bindFramebuffer(s.FRAMEBUFFER,i.fbo),s.viewport(0,0,i.width,i.height),this.lay(e,[-1,-1,1,1],r,o.smooth&&e.height!==i.height)}else s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,this.outW,this.outH),this.lay(e,t,r,!1)}lay(e,t,r,s){let o=this.gl;if(!e.color)throw new Error("WebGL2: a target that cannot be read");this.outputCleared||(o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),this.outputCleared=!0),o.disable(o.DEPTH_TEST),o.disable(o.CULL_FACE),o.enable(o.BLEND),r==="light"?o.blendFuncSeparate(o.DST_COLOR,o.ZERO,o.ZERO,o.ONE):o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA),o.useProgram(this.compositeProg),o.uniform4f(this.compositeRectLoc,t[0],t[1],t[2],t[3]),this.source(0,e.color,s?this.linear:null),this.four()}source(e,t,r){let s=this.gl;s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,t),s.bindSampler(e,r)}four(){let e=this.gl;e.bindVertexArray(this.emptyVao),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null),e.bindSampler(0,null),e.bindSampler(1,null)}blend(e){let t=this.gl;e===1?t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ZERO,t.ONE):t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA)}spritePass({batch:e,width:t,height:r,filter:s,clear:o,textureFor:i,rect:a}){let c=this.gl,{header:u}=e,l=this.target("pass",t,r);if(this.bindTarget(l,o,!1),c.disable(c.DEPTH_TEST),c.disable(c.CULL_FACE),e.indexCount>0){c.useProgram(s==="none"?this.spriteProg:this.smoothProg),c.bindBuffer(c.UNIFORM_BUFFER,this.spriteUbo),c.bufferSubData(c.UNIFORM_BUFFER,0,new Float32Array([u.virtualWidth,u.virtualHeight,s==="smooth"?1:0,0])),c.bindBufferBase(c.UNIFORM_BUFFER,0,this.spriteUbo),c.bindVertexArray(this.spriteVao),this.giveRects(s==="none"?void 0:e);let d=e.vertexCount*Se;c.bindBuffer(c.ARRAY_BUFFER,this.spriteVbo),d>this.spriteVboSize&&(this.spriteVboSize=2**Math.ceil(Math.log2(d)),c.bufferData(c.ARRAY_BUFFER,this.spriteVboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ARRAY_BUFFER,0,e.vertices,0,e.vertexCount*(Se/4));let f=e.indexCount*4;f>this.spriteIboSize&&(this.spriteIboSize=2**Math.ceil(Math.log2(f)),c.bufferData(c.ELEMENT_ARRAY_BUFFER,this.spriteIboSize,c.DYNAMIC_DRAW)),c.bufferSubData(c.ELEMENT_ARRAY_BUFFER,0,e.indices,0,e.indexCount),c.enable(c.BLEND),c.activeTexture(c.TEXTURE0);for(let p of e.batches){let g=this.textures.get(i(p.atlasId));g&&(this.blend(p.blend),c.bindTexture(c.TEXTURE_2D,g.texture),c.drawElements(c.TRIANGLES,p.indexCount,c.UNSIGNED_INT,p.firstIndex*4))}c.bindVertexArray(null)}this.composite(l,a)}giveRects(e){let t=this.gl;if(!e?.rects){t.disableVertexAttribArray(3);return}t.enableVertexAttribArray(3),t.bindBuffer(t.ARRAY_BUFFER,this.rectVbo);let r=e.vertexCount*tt;r>this.rectSize&&(this.rectSize=2**Math.ceil(Math.log2(r)),t.bufferData(t.ARRAY_BUFFER,this.rectSize,t.DYNAMIC_DRAW)),t.bufferSubData(t.ARRAY_BUFFER,0,e.rects,0,e.vertexCount*4)}scenePass(e){let t=this.gl;t.enable(t.DEPTH_TEST),t.depthFunc(t.LESS),t.depthMask(!0),t.disable(t.BLEND),t.frontFace(t.CCW),t.cullFace(t.BACK),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms),t.bindBufferBase(t.UNIFORM_BUFFER,1,this.frameUbo),this.source(3,this.black,null),this.source(4,this.black,null),t.bindBufferBase(t.UNIFORM_BUFFER,2,this.drawUbo),e.boneCount>0&&this.writeBones(e.bones,e.boneCount);let r=this.noShadow;if(e.shadowSize>0){let i=this.shadows(e.shadowSize);this.source(1,this.noShadow,null),this.drawDepth(i,e,"sun"),r=i.depth}if(this.source(6,this.black,null),e.far&&((this.farMap?.width!==e.width||this.farMap.height!==e.height)&&(this.farMap=this.depthPicture(this.farMap,e.width,e.height,!1)),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.far),this.drawDepth(this.farMap,e,"far"),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms),this.source(6,this.farMap.depth,null)),e.mirrored){let{width:i,height:a,here:c,beyond:u}=e.mirrored;this.source(1,r,null),[this.drawMirrored("mirror",i,a,c,e),u&&this.drawMirrored("beyond",i,a,u,e)].forEach((d,f)=>{d?.color&&this.source(3+f,d.color,this.linear)}),t.bindBuffer(t.UNIFORM_BUFFER,this.frameUbo),t.bufferSubData(t.UNIFORM_BUFFER,0,e.frameUniforms)}let s=this.target("scene",e.width,e.height),o=e.antialias?this.target("many",e.width,e.height):s;this.bindTarget(o,e.clear,!0),this.source(1,r,null),this.drawMeshes(e,"here"),e.billboards&&this.drawBillboards(e.billboards,e),t.bindVertexArray(null);for(let i of[0,3,4,5,6])t.bindSampler(i,null);o!==s&&(t.bindFramebuffer(t.READ_FRAMEBUFFER,o.fbo),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,s.fbo),t.blitFramebuffer(0,0,s.width,s.height,0,0,s.width,s.height,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null)),this.composite(s,e.rect)}drawDepth(e,t,r){let s=this.gl;s.bindFramebuffer(s.FRAMEBUFFER,e.fbo),s.viewport(0,0,e.width,e.height),s.clearDepth(1),s.clear(s.DEPTH_BUFFER_BIT),this.drawMeshes(t,r)}drawMirrored(e,t,r,s,o){let i=this.gl,a=this.target(e,t,r);return this.bindTarget(a,o.clear,!0),i.bindBuffer(i.UNIFORM_BUFFER,this.frameUbo),i.bufferSubData(i.UNIFORM_BUFFER,0,s),this.drawMeshes(o,e,!0),o.billboards&&e==="mirror"&&this.drawBillboards(o.billboards,o),a}drawMeshes(e,t,r=t==="sun"){let s=this.gl,o=t==="sun"||t==="far",i=o?this.shadowProg:this.sceneProg,a=this.bent&&(o?this.bent.shadow:this.bent.scene),c,u=Ie/4;e.draws.forEach((l,d)=>{let f=this.meshes.get(l.meshHandle);if(!f||!Jt(t,l))return;let p=l.bent&&a?a:i;p!==c&&s.useProgram(p),c=p;let g=l.textureHandle&&this.textures.get(l.textureHandle)||this.white;l.doubleSided||r?s.disable(s.CULL_FACE):s.enable(s.CULL_FACE),s.bindBuffer(s.UNIFORM_BUFFER,this.drawUbo),s.bufferSubData(s.UNIFORM_BUFFER,0,e.drawUniforms,d*u,mt/4);let h=e.smooth&&g!==this.white,m=this.samplers[(h?2:0)+(g.repeat?1:0)]??null,y=l.glowHandle&&this.textures.get(l.glowHandle)?.texture||this.black;o||this.source(5,y,m),this.source(0,g.texture,m),s.bindVertexArray(f.vao),s.drawElements(s.TRIANGLES,f.indexCount,f.indexType,0)})}drawBillboards(e,t){let r=this.gl;r.useProgram(this.boardProg),r.bindVertexArray(this.boardVao),r.bindBuffer(r.ARRAY_BUFFER,this.looseVbo),r.bufferData(r.ARRAY_BUFFER,e.vertices,r.STREAM_DRAW,0,e.vertexCount*(Me/4)),r.disable(r.CULL_FACE),r.enable(r.BLEND),r.depthMask(!1);for(let s of e.batches){let o=s.atlasId===0?this.white:this.textures.get(t.textureFor(s.atlasId));o&&(this.blend(s.blend),this.source(0,o.texture,t.smooth?this.linear:null),r.drawArrays(r.TRIANGLES,s.firstIndex,s.indexCount))}r.depthMask(!0),r.disable(r.BLEND)}lightsPass(e){let t=this.gl,r=this.target("pass",e.width,e.height);this.bindTarget(r,(e.ambient|4278190080)>>>0,!1),t.disable(t.DEPTH_TEST),t.disable(t.CULL_FACE),e.vertexCount>0&&(t.useProgram(this.lightsProg),t.uniform2f(this.lightsSizeLoc,e.virtualWidth,e.virtualHeight),t.bindVertexArray(this.lightVao),t.bindBuffer(t.ARRAY_BUFFER,this.looseVbo),t.bufferData(t.ARRAY_BUFFER,e.vertices,t.STREAM_DRAW,0,e.vertexCount*(28/4)),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),t.drawArrays(t.TRIANGLES,0,e.vertexCount),t.bindVertexArray(null)),this.composite(r,e.rect,"light")}finishPass({uniforms:e,glow:t}){let r=this.gl,s=this.picture;if(!s)throw new Error("a finish needs a picture");let o=this.target(this.side,s.width,s.height);if(!o.color)return;this.outputCleared||(this.bindTarget(o,4278190080,!1),this.outputCleared=!0),r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.BLEND);let i=o.color;if(t){let c=this.target("glow",t.width,t.height),u=this.target("blur",t.width,t.height),l=(d,f,p,g,h,m)=>{r.bindFramebuffer(r.FRAMEBUFFER,p.fbo),r.viewport(0,0,p.width,p.height),r.useProgram(d),r.uniform4f(r.getUniformLocation(d,"uStep"),g,h,m,0),f.color&&this.source(0,f.color,this.linear),this.four()};l(this.brightProg,o,c,1/t.width,1/t.height,t.threshold),l(this.blurProg,c,u,t.stride/t.width,0,0),l(this.blurProg,u,c,0,t.stride/t.height,0),c.color&&(i=c.color)}this.side=this.side==="picture"?"other":"picture";let a=this.target(this.side,s.width,s.height);r.bindFramebuffer(r.FRAMEBUFFER,a.fbo),r.viewport(0,0,a.width,a.height),r.useProgram(this.finishProg),r.bindBuffer(r.UNIFORM_BUFFER,this.finishUbo),r.bufferSubData(r.UNIFORM_BUFFER,0,e),r.bindBufferBase(r.UNIFORM_BUFFER,3,this.finishUbo),this.source(0,o.color,null),this.source(1,i,this.linear),this.four()}async endFrame(e){let t=this.gl,r=this.picture;if(r&&this.outputCleared){let u=this.target(this.side,r.width,r.height);this.picture=void 0,this.outputCleared=!1,t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),this.lay(u,r.rect,"over",r.smooth)}if(this.outputCleared||(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.outW,this.outH),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)),!e)return;let s=t.getError();if(s!==t.NO_ERROR)throw new Error(`WebGL2 error 0x${s.toString(16)} during the frame`);let o=this.outW,i=this.outH,a=new Uint8Array(o*i*4);t.bindFramebuffer(t.FRAMEBUFFER,null),t.readPixels(0,0,o,i,t.RGBA,t.UNSIGNED_BYTE,a);let c=new Uint8Array(o*i*4);for(let u=0;u<i;u++)c.set(a.subarray((i-1-u)*o*4,(i-u)*o*4),u*o*4);for(let u=3;u<c.length;u+=4)c[u]=255;return{width:o,height:i,data:c}}isLost(){return Promise.resolve(this.gl.isContextLost())}destroy(){this.destroyed=!0,this.gl.isContextLost()||this.gl.getExtension("WEBGL_lose_context")?.loseContext()}};var ho=`// Upscales a low-resolution pass target onto the output with nearest sampling.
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
`;var mo=`// What changes a whole picture: the lights of a 2D picture, glow, vignette, grain, a fade, and the colours of a palette.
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
`;var po=`// Retro 3D scene pass: vertex snapping, light for each corner or each pixel, shadows,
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
`;var go=`// 2D sprite pass: vertices arrive in virtual pixels (y down).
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
`;var hu=4,bo=5e3,mu=100;function yo(n){return new Promise((e,t)=>{let r=setTimeout(()=>t(new Error(`the browser gave no answer about WebGPU in ${bo/1e3} seconds`)),bo);n.then(e,t).finally(()=>clearTimeout(r))})}var Ae="rgba8unorm",wo=4,qe="depth24plus",We=class{buffer;device;usage;label;constructor(e,t,r){this.device=e,this.usage=t,this.label=r}ensure(e){if(!this.buffer||this.buffer.size<e){this.buffer?.destroy();let t=Math.max(1024,2**Math.ceil(Math.log2(e)));this.buffer=this.device.createBuffer({size:t,usage:this.usage|GPUBufferUsage.COPY_DST,label:this.label})}return this.buffer}},sr=class n{name="webgpu";notes=[];textures=new Map;meshes=new Map;targets=new Map;white;black;nearestClamp;nearestRepeat;spritePipelines;smoothPipelines;scenePipelines=new Map;makeScenePipelines;shadowPipeline;bentPipelines=new Map;makeBentPipelines;bentShadow;makeShadowPipeline;bones;lightsPipeline;brightPipeline;blurPipeline;finishPipeline;compositePipelines;linearClamp;filteredClamp;filteredRepeat;shadowSampler;shadowMap;noShadow;farMap;compositeLayout;sourceLayout;frameLayout;finishLayout;stepGroups;finishUniforms;lightsUniforms;lightsGroup;rects;loose;picture;side="picture";frame=0;spriteUniforms;spriteUniformGroup;frameUniforms;frameGroup;drawUniforms;drawGroup;drawGroupBuffers=[];compositeUniforms;spriteVertices;spriteIndices;outputTexture;outputCleared=!1;outW=0;outH=0;static async create(e,t,r){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not available in this browser");let s=await yo(navigator.gpu.requestAdapter(r?{powerPreference:r}:void 0));if(!s)throw new Error("no WebGPU adapter");let o=await yo(s.requestDevice()),i=navigator.gpu.getPreferredCanvasFormat();o.pushErrorScope("out-of-memory"),o.pushErrorScope("internal"),o.pushErrorScope("validation");let a;try{a=new n(o,i,t)}catch(f){throw o.destroy(),f}let c=[await o.popErrorScope(),await o.popErrorScope(),await o.popErrorScope()].filter(f=>f!==null),u=[];for(let f of a.modules){let p=await f.getCompilationInfo();for(let g of p.messages)g.type==="error"&&u.push(`${f.label}:${g.lineNum}:${g.linePos} ${g.message}`)}if(c.length>0||u.length>0)throw o.destroy(),new Error(`WebGPU pipeline setup failed: ${[...u,...c.map(f=>f.message)].join("; ")}`);let l=e.getContext("webgpu");if(!l)throw o.destroy(),new Error("could not create a WebGPU canvas context");l.configure({device:o,format:i,alphaMode:"opaque",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC}),a.ctx=l;let d=s.info;return a.notes.push(`adapter: ${d?.vendor||"unknown"} ${d?.architecture||""} ${d?.description||""}`.trim()),d?.isFallbackAdapter&&a.notes.push("WebGPU is running on a software fallback adapter"),o.lost.then(({reason:f,message:p})=>{a.destroyed||(a.lostReason=`WebGPU device lost (${f}: ${p})`,t.onLost(a.lostReason))}),a}lostReason;destroyed=!1;modules=[];device;ctx;format;constructor(e,t,r){this.device=e,this.format=t,e.addEventListener("uncapturederror",R=>{r.onError(`WebGPU error: ${R.error.message}`)}),this.nearestClamp=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.nearestRepeat=e.createSampler({lodMaxClamp:0,magFilter:"nearest",minFilter:"nearest",addressModeU:"repeat",addressModeV:"repeat"}),this.linearClamp=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"});let s={magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4};this.filteredClamp=e.createSampler({...s,addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.filteredRepeat=e.createSampler({...s,addressModeU:"repeat",addressModeV:"repeat"}),this.shadowSampler=e.createSampler({magFilter:"linear",minFilter:"linear",compare:"less-equal"});let o=e.createShaderModule({code:go,label:"sprite.wgsl"}),i=e.createShaderModule({code:po,label:"scene3d.wgsl"}),a=e.createShaderModule({code:ho,label:"composite.wgsl"}),c=e.createShaderModule({code:mo,label:"finish.wgsl"});this.modules=[o,i,a,c];let u={module:o,entryPoint:"vs",buffers:[{arrayStride:Se,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"unorm8x4"}]}]},l={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}},d={color:{srcFactor:"src-alpha",dstFactor:"one"},alpha:{srcFactor:"zero",dstFactor:"one"}},f=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),p=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]}),g=e.createPipelineLayout({bindGroupLayouts:[f,p]});this.spritePipelines=[l,d].map((R,P)=>e.createRenderPipeline({label:`sprite-${P}`,layout:g,vertex:u,fragment:{module:o,entryPoint:"fs",targets:[{format:Ae,blend:R}]},primitive:{topology:"triangle-list"}}));let h={arrayStride:tt,attributes:[{shaderLocation:3,offset:0,format:"uint16x4"}]};this.smoothPipelines=[l,d].map((R,P)=>e.createRenderPipeline({label:`sprite-smooth-${P}`,layout:g,vertex:{module:o,entryPoint:"smoothVs",buffers:[...u.buffers??[],h]},fragment:{module:o,entryPoint:"smoothFs",targets:[{format:Ae,blend:R}]},primitive:{topology:"triangle-list"}}));let m=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"comparison"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:6,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"depth"}}]});this.frameLayout=m;let y=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:1,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}}]}),w=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});this.boardTexLayout=w,this.meshTexLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{}}]}),this.drawLayout=y;let b=e.createPipelineLayout({bindGroupLayouts:[m,this.meshTexLayout,y]}),x=e.createPipelineLayout({bindGroupLayouts:[m,w]}),v=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"},{shaderLocation:3,offset:32,format:"unorm8x4"}]}],E=[...v,{arrayStride:8,attributes:[{shaderLocation:4,offset:0,format:"uint8x4"},{shaderLocation:5,offset:4,format:"unorm8x4"}]}],k=(R,P,L)=>e.createRenderPipeline({label:`scene3d-${R}-${P}${L?"-bent":""}`,layout:b,vertex:{module:i,entryPoint:L?"bentVs":"vs",buffers:L?E:v},fragment:{module:i,entryPoint:"fs",targets:[{format:Ae}]},primitive:{topology:"triangle-list",cullMode:R,frontFace:"ccw"},depthStencil:{format:qe,depthWriteEnabled:!0,depthCompare:"less"},multisample:{count:P}});this.makeBentPipelines=R=>[k("back",R,!0),k("none",R,!0)],this.makeScenePipelines=R=>{let P=L=>e.createRenderPipeline({label:`billboard-${R}`,layout:x,vertex:{module:i,entryPoint:"boardVs",buffers:[{arrayStride:Me,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x2"},{shaderLocation:2,offset:20,format:"unorm8x4"}]}]},fragment:{module:i,entryPoint:"boardFs",targets:[{format:Ae,blend:L}]},primitive:{topology:"triangle-list"},depthStencil:{format:qe,depthWriteEnabled:!1,depthCompare:"less"},multisample:{count:R}});return[k("back",R,!1),k("none",R,!1),P(l),P(d)]},this.scenePipelines.set(1,this.makeScenePipelines(1)),this.makeShadowPipeline=R=>e.createRenderPipeline({label:R?"shadow-bent":"shadow",layout:b,vertex:{module:i,entryPoint:R?"bentSeen":"seen",buffers:R?E:v},fragment:{module:i,entryPoint:"cut",targets:[]},primitive:{topology:"triangle-list"},depthStencil:{format:qe,depthWriteEnabled:!0,depthCompare:"less"}}),this.shadowPipeline=this.makeShadowPipeline(!1),this.compositeLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}}]});let _=e.createPipelineLayout({bindGroupLayouts:[this.compositeLayout]}),A={srcFactor:"one",dstFactor:"one-minus-src-alpha"},U=(R,P)=>e.createRenderPipeline({label:`composite-${P}`,layout:_,vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:R,blend:P==="over"?{color:A,alpha:A}:{color:{srcFactor:"dst",dstFactor:"zero"},alpha:{srcFactor:"zero",dstFactor:"one"}}}]},primitive:{topology:"triangle-strip"}}),F=R=>({over:U(R,"over"),light:U(R,"light")});this.compositePipelines={picture:F(Ae),canvas:F(t)},this.sourceLayout=w;let D=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});this.finishLayout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}}]});let O=(R,P)=>e.createRenderPipeline({label:R,layout:e.createPipelineLayout({bindGroupLayouts:[this.sourceLayout,P]}),vertex:{module:c,entryPoint:"corner"},fragment:{module:c,entryPoint:R,targets:[{format:Ae}]},primitive:{topology:"triangle-strip"}});this.brightPipeline=O("bright",D),this.blurPipeline=O("blur",D),this.finishPipeline=O("finish",this.finishLayout);let te=GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST;this.stepGroups=[0,1,2].map(()=>{let R=e.createBuffer({size:16,usage:te});return{buffer:R,group:e.createBindGroup({layout:D,entries:[{binding:0,resource:{buffer:R}}]})}}),this.finishUniforms=e.createBuffer({size:576,usage:te}),this.lightsUniforms=e.createBuffer({size:16,usage:te}),this.lightsGroup=e.createBindGroup({layout:f,entries:[{binding:0,resource:{buffer:this.lightsUniforms}}]}),this.lightsPipeline=e.createRenderPipeline({label:"lights2d",layout:e.createPipelineLayout({bindGroupLayouts:[f]}),vertex:{module:c,entryPoint:"lightVs",buffers:[{arrayStride:28,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"float32x3"}]}]},fragment:{module:c,entryPoint:"lightFs",targets:[{format:Ae,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}]},primitive:{topology:"triangle-list"}}),this.rects=new We(e,GPUBufferUsage.VERTEX,"sprite-rects"),this.loose=new We(e,GPUBufferUsage.VERTEX,"billboards-and-lights"),this.noShadow=e.createTexture({size:[1,1],format:qe,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),this.spriteUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteUniformGroup=e.createBindGroup({layout:f,entries:[{binding:0,resource:{buffer:this.spriteUniforms}}]}),this.spriteTexLayout=p,this.drawUniforms=new We(e,GPUBufferUsage.UNIFORM,"draw-uniforms"),this.bones=new We(e,GPUBufferUsage.STORAGE,"bones"),this.compositeUniforms=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.spriteVertices=new We(e,GPUBufferUsage.VERTEX,"sprite-vertices"),this.spriteIndices=new We(e,GPUBufferUsage.INDEX,"sprite-indices");let X=e.createTexture({size:[1,1],format:Ae,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});e.queue.writeTexture({texture:X},new Uint8Array([255,255,255,255]),{bytesPerRow:4},[1,1]),this.white={texture:X,repeat:!1,sceneGroups:new Map,boardGroups:[]},this.black=e.createTexture({size:[1,1],format:Ae,usage:GPUTextureUsage.TEXTURE_BINDING}),this.frameUniforms=[0,1,2,3].map(()=>e.createBuffer({size:Le,usage:te})),this.frameGroup=this.frameWith(this.noShadow)}spriteTexLayout;boardTexLayout;meshTexLayout;drawLayout;frameWith(e,t=0,r,s,o=this.noShadow){return this.device.createBindGroup({layout:this.frameLayout,entries:[{binding:0,resource:{buffer:this.frameUniforms[t]}},{binding:1,resource:e.createView()},{binding:2,resource:this.shadowSampler},{binding:3,resource:r?.view??this.black.createView()},{binding:4,resource:s?.view??this.black.createView()},{binding:5,resource:this.linearClamp},{binding:6,resource:o.createView()}]})}createTexture(e,t,r,s){let o=s?[t,...er(t)]:[t],i=this.device.createTexture({size:[t.width,t.height],mipLevelCount:o.length,format:Ae,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});o.forEach((a,c)=>{this.device.queue.writeTexture({texture:i,mipLevel:c},a.data,{bytesPerRow:a.width*4},[a.width,a.height])}),this.textures.set(e,{texture:i,repeat:r,sceneGroups:new Map,boardGroups:[]})}destroyTexture(e){this.textures.get(e)?.texture.destroy(),this.textures.delete(e)}createMesh(e,t){let r=this.device.createBuffer({size:t.vertices.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});this.device.queue.writeBuffer(r,0,t.vertices);let s=t.indices instanceof Uint16Array,o=Math.ceil(t.indices.byteLength/4)*4,i=this.device.createBuffer({size:o,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),a=new Uint8Array(o);a.set(new Uint8Array(t.indices.buffer,t.indices.byteOffset,t.indices.byteLength)),this.device.queue.writeBuffer(i,0,a);let c;t.skin&&(c=this.device.createBuffer({size:t.skin.bends.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(c,0,t.skin.bends)),this.meshes.set(e,{vertices:r,indices:i,skin:c,indexFormat:s?"uint16":"uint32",indexCount:t.indices.length})}destroyMesh(e){let t=this.meshes.get(e);t?.vertices.destroy(),t?.indices.destroy(),t?.skin?.destroy(),this.meshes.delete(e)}target(e,t,r){let s=`${e}${t}x${r}`,o=this.targets.get(s);if(o)return this.targets.delete(s),this.targets.set(s,o),o.used=this.frame,o;let{device:i}=this,a=e==="many"?wo:1,{RENDER_ATTACHMENT:c,TEXTURE_BINDING:u}=GPUTextureUsage,l=e==="many"?c:c|u,d=i.createTexture({size:[t,r],format:Ae,sampleCount:a,usage:l}),p=e==="many"||e==="scene"||e==="mirror"||e==="beyond"?i.createTexture({size:[t,r],format:qe,sampleCount:a,usage:c}):void 0,g=d.createView(),h=w=>i.createBindGroup({layout:this.compositeLayout,entries:[{binding:0,resource:{buffer:this.compositeUniforms}},{binding:1,resource:g},{binding:2,resource:w}]}),m=()=>i.createBindGroup({layout:this.sourceLayout,entries:[{binding:0,resource:g},{binding:1,resource:this.linearClamp}]}),y=e==="many"?void 0:{composite:[h(this.nearestClamp),h(this.linearClamp)],finish:m()};o={view:g,color:d,depth:p,groups:y,used:this.frame},this.targets.set(s,o);for(let[w,b]of this.targets){if(this.targets.size<=hu)break;b.used!==this.frame&&(b.color.destroy(),b.depth?.destroy(),this.targets.delete(w))}return o}get cachedTargets(){return this.targets.size}beginFrame(e,t,r){if(!this.ctx)throw new Error("WebGPU backend has no canvas context");this.outW=e,this.outH=t,this.outputTexture=this.ctx.getCurrentTexture(),this.outputCleared=!1,this.picture=r,this.side="picture",this.frame++,this.device.pushErrorScope("validation")}composite(e,t,r,s="over"){let{picture:o}=this;if(o){let i=this.target(this.side,o.width,o.height),a=o.smooth&&t.color.height!==i.color.height;this.lay(e,t,i.view,this.compositePipelines.picture[s],[-1,-1,1,1],a)}else this.lay(e,t,this.canvasView(),this.compositePipelines.canvas[s],r,!1)}canvasView(){if(!this.outputTexture)throw new Error("beginFrame was not called");return this.outputTexture.createView()}lay(e,t,r,s,o,i){this.device.queue.writeBuffer(this.compositeUniforms,0,new Float32Array(o));let a=e.beginRenderPass({colorAttachments:[{view:r,loadOp:this.outputCleared?"load":"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});this.outputCleared=!0,a.setPipeline(s),a.setBindGroup(0,t.groups?.composite[i?1:0]),a.draw(4),a.end()}clearValue(e){if(e===void 0)return{r:0,g:0,b:0,a:0};let[t,r,s,o]=Qt(e);return{r:t*o,g:r*o,b:s*o,a:o}}spritePass({batch:e,width:t,height:r,filter:s,clear:o,textureFor:i,rect:a}){let{header:c}=e,u=this.target("pass",t,r),l=this.device.queue;l.writeBuffer(this.spriteUniforms,0,new Float32Array([c.virtualWidth,c.virtualHeight,s==="smooth"?1:0,0]));let d=this.device.createCommandEncoder({label:"sprites"}),f=d.beginRenderPass({colorAttachments:[{view:u.view,loadOp:"clear",clearValue:this.clearValue(o),storeOp:"store"}]});if(e.indexCount>0){let p=e.vertexCount*Se,g=this.spriteVertices.ensure(p),h=this.spriteIndices.ensure(e.indexCount*4);l.writeBuffer(g,0,e.vertices.buffer,0,p),l.writeBuffer(h,0,e.indices.buffer,0,e.indexCount*4),f.setVertexBuffer(0,g),f.setIndexBuffer(h,"uint32");let m=s!=="none"&&e.rects?this.smoothPipelines:this.spritePipelines;if(s!=="none"&&e.rects){let y=e.vertexCount*tt,w=this.rects.ensure(y);l.writeBuffer(w,0,e.rects.buffer,0,y),f.setVertexBuffer(1,w)}f.setBindGroup(0,this.spriteUniformGroup);for(let y of e.batches){let w=this.textures.get(i(y.atlasId));w&&(w.spriteGroup??=this.device.createBindGroup({layout:this.spriteTexLayout,entries:[{binding:0,resource:w.texture.createView()},{binding:1,resource:this.nearestClamp}]}),f.setPipeline(m[y.blend]??m[0]),f.setBindGroup(1,w.spriteGroup),f.drawIndexed(y.indexCount,1,y.firstIndex))}}f.end(),this.composite(d,u,a),l.submit([d.finish()])}scenePass(e){let t=this.target("scene",e.width,e.height),r=e.antialias?this.target("many",e.width,e.height):void 0,s=r?wo:1,o=this.scenePipelines.get(s);o||(o=this.makeScenePipelines(s),this.scenePipelines.set(s,o));let i=this.device.queue;i.writeBuffer(this.frameUniforms[0],0,e.frameUniforms);let a=Math.max(Ie,e.draws.length*Ie),c=this.drawUniforms.ensure(a),u=e.boneCount*Ue*4,l=this.bones.ensure(u);u>0&&i.writeBuffer(l,0,e.bones.buffer,e.bones.byteOffset,u),(this.drawGroupBuffers[0]!==c||this.drawGroupBuffers[1]!==l)&&(this.drawGroup=this.device.createBindGroup({layout:this.drawLayout,entries:[{binding:0,resource:{buffer:c,size:mt}},{binding:1,resource:{buffer:l}}]}),this.drawGroupBuffers=[c,l]);let d=e.draws.some(A=>A.bent);d&&!this.bentPipelines.has(s)&&this.bentPipelines.set(s,this.makeBentPipelines(s)),d&&e.mirrored&&!this.bentPipelines.has(1)&&this.bentPipelines.set(1,this.makeBentPipelines(1));let[f,p]=this.bentPipelines.get(s)??[];e.draws.length>0&&i.writeBuffer(c,0,e.drawUniforms.buffer,e.drawUniforms.byteOffset,e.draws.length*Ie);let g=this.device.createCommandEncoder({label:"scene3d"}),h=this.frameGroup,m=(A,U,F)=>{let D=g.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:A.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});D.setBindGroup(0,U),d&&(this.bentShadow??=this.makeShadowPipeline(!0)),this.drawMeshes(D,e,O=>O.bent&&this.bentShadow?this.bentShadow:this.shadowPipeline,F),D.end()};if(e.shadowSize>0){let A=this.shadows(e.shadowSize);m(A.texture,this.frameGroup,"sun"),h=A.group}let y=e.shadowSize>0?this.shadows(e.shadowSize).texture:this.noShadow,w=this.noShadow;e.far&&((this.farMap?.width!==e.width||this.farMap.height!==e.height)&&(this.farMap?.destroy(),this.farMap=this.device.createTexture({size:[e.width,e.height],format:qe,usage:this.noShadow.usage})),w=this.farMap,i.writeBuffer(this.frameUniforms[3],0,e.far),m(w,this.frameWith(this.noShadow,3),"far"),h=this.frameWith(y,0,void 0,void 0,w));let b=this.clearValue(e.clear);if(e.mirrored){let{width:A,height:U,here:F,beyond:D}=e.mirrored,[,O,...te]=this.scenePipelines.get(1),[,X]=this.bentPipelines.get(1)??[],R=(P,L,N)=>{let $=this.target(P,A,U);i.writeBuffer(this.frameUniforms[L],0,N);let ie=g.beginRenderPass({colorAttachments:[{view:$.view,loadOp:"clear",clearValue:b,storeOp:"store"}],depthStencilAttachment:{view:$.depth.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});ie.setBindGroup(0,this.frameWith(y,L));let Ne=Xe=>Xe.bent&&X||O;return this.drawMeshes(ie,e,Ne,P),e.billboards&&P==="mirror"&&this.drawBillboards(ie,e.billboards,e,te),ie.end(),$};h=this.frameWith(y,0,R("mirror",1,F),D&&R("beyond",2,D),w)}let x=g.beginRenderPass({colorAttachments:[r?{view:r.view,resolveTarget:t.view,loadOp:"clear",clearValue:b,storeOp:"discard"}:{view:t.view,loadOp:"clear",clearValue:b,storeOp:"store"}],depthStencilAttachment:{view:(r??t).depth.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});x.setBindGroup(0,h);let[v,E,...k]=o,_=A=>A.bent&&f&&p?A.doubleSided?p:f:A.doubleSided?E:v;this.drawMeshes(x,e,_,"here"),e.billboards&&this.drawBillboards(x,e.billboards,e,k),x.end(),this.composite(g,t,e.rect),i.submit([g.finish()])}shadows(e){if(this.shadowMap?.texture.width===e)return this.shadowMap;this.shadowMap?.texture.destroy();let t=this.device.createTexture({size:[e,e],format:qe,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return this.shadowMap={texture:t,group:this.frameWith(t)},this.shadowMap}drawMeshes(e,t,r,s){t.draws.forEach((o,i)=>{let a=this.meshes.get(o.meshHandle);if(!a||!Jt(s,o))return;let c=o.textureHandle&&this.textures.get(o.textureHandle)||this.white,u=t.smooth&&c!==this.white,l=o.glowHandle?this.textures.get(o.glowHandle):void 0,d=(l?o.glowHandle*2:0)+(u?1:0),f=c.sceneGroups.get(d);f||(f=this.device.createBindGroup({layout:this.meshTexLayout,entries:[{binding:0,resource:c.texture.createView()},{binding:1,resource:u?c.repeat?this.filteredRepeat:this.filteredClamp:c.repeat?this.nearestRepeat:this.nearestClamp},{binding:2,resource:(l?.texture??this.black).createView()}]}),c.sceneGroups.set(d,f)),e.setPipeline(r(o)),e.setBindGroup(1,f),e.setBindGroup(2,this.drawGroup,[i*Ie]),e.setVertexBuffer(0,a.vertices),o.bent&&a.skin&&e.setVertexBuffer(1,a.skin),e.setIndexBuffer(a.indices,a.indexFormat),e.drawIndexed(a.indexCount)})}drawBillboards(e,t,r,s){let o=t.vertexCount*Me,i=this.loose.ensure(o);this.device.queue.writeBuffer(i,0,t.vertices.buffer,0,o),e.setVertexBuffer(0,i);let a=r.smooth?1:0;for(let c of t.batches){let u=c.atlasId===0?this.white:this.textures.get(r.textureFor(c.atlasId));u&&(u.boardGroups[a]??=this.device.createBindGroup({layout:this.boardTexLayout,entries:[{binding:0,resource:u.texture.createView()},{binding:1,resource:a?this.linearClamp:this.nearestClamp}]}),e.setPipeline(s[c.blend]??s[0]),e.setBindGroup(1,u.boardGroups[a]),e.draw(c.indexCount,1,c.firstIndex))}}lightsPass(e){let t=this.target("pass",e.width,e.height),r=this.device.queue;r.writeBuffer(this.lightsUniforms,0,new Float32Array([e.virtualWidth,e.virtualHeight,0,0]));let s=this.device.createCommandEncoder({label:"lights2d"}),o=s.beginRenderPass({colorAttachments:[{view:t.view,loadOp:"clear",clearValue:this.clearValue((e.ambient|4278190080)>>>0),storeOp:"store"}]});if(e.vertexCount>0){let i=e.vertexCount*28,a=this.spriteVertices.ensure(i);r.writeBuffer(a,0,e.vertices.buffer,0,i),o.setPipeline(this.lightsPipeline),o.setBindGroup(0,this.lightsGroup),o.setVertexBuffer(0,a),o.draw(e.vertexCount)}o.end(),this.composite(s,t,e.rect,"light"),r.submit([s.finish()])}finishPass({uniforms:e,glow:t}){let{picture:r,device:s}=this;if(!r)throw new Error("a finish needs a picture");let o=s.queue,i=s.createCommandEncoder({label:"finish"}),a=this.target(this.side,r.width,r.height),c=(f,p,g,h)=>{let m=i.beginRenderPass({colorAttachments:[{view:f.view,loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});m.setPipeline(p),m.setBindGroup(0,g.groups?.finish),m.setBindGroup(1,h),m.draw(4),m.end()};if(!this.outputCleared){let f={r:0,g:0,b:0,a:1};i.beginRenderPass({colorAttachments:[{view:a.view,loadOp:"clear",clearValue:f,storeOp:"store"}]}).end(),this.outputCleared=!0}let u=a;if(t){let f=this.target("glow",t.width,t.height),p=this.target("blur",t.width,t.height),g=(h,m,y,w)=>{let b=this.stepGroups[h];return o.writeBuffer(b.buffer,0,new Float32Array([m,y,w,0])),b.group};c(f,this.brightPipeline,a,g(0,1/t.width,1/t.height,t.threshold)),c(p,this.blurPipeline,f,g(1,t.stride/t.width,0,0)),c(f,this.blurPipeline,p,g(2,0,t.stride/t.height,0)),u=f}this.side=this.side==="picture"?"other":"picture";let l=this.target(this.side,r.width,r.height);o.writeBuffer(this.finishUniforms,0,e);let d=s.createBindGroup({layout:this.finishLayout,entries:[{binding:0,resource:{buffer:this.finishUniforms}},{binding:1,resource:u.view}]});c(l,this.finishPipeline,a,d),o.submit([i.finish()])}async endFrame(e){let t=this.outputTexture;if(!t){await this.device.popErrorScope();return}let r=this.device.createCommandEncoder({label:"end-frame"}),{picture:s}=this;if(s&&this.outputCleared){let p=this.target(this.side,s.width,s.height);this.outputCleared=!1,this.lay(r,p,this.canvasView(),this.compositePipelines.canvas.over,s.rect,s.smooth)}this.outputCleared||r.beginRenderPass({colorAttachments:[{view:t.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]}).end();let o,i=this.outW,a=this.outH,c=Math.ceil(i*4/256)*256;e&&(o=this.device.createBuffer({size:c*a,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),r.copyTextureToBuffer({texture:t},{buffer:o,bytesPerRow:c},[i,a])),this.device.queue.submit([r.finish()]),this.outputTexture=void 0;let u=await this.device.popErrorScope();if(u)throw o?.destroy(),new Error(`WebGPU validation error during the frame: ${u.message}`);if(!o)return;await o.mapAsync(GPUMapMode.READ);let l=new Uint8Array(o.getMappedRange()),d=new Uint8Array(i*a*4),f=this.format==="bgra8unorm";for(let p=0;p<a;p++)for(let g=0;g<i;g++){let h=p*c+g*4,m=(p*i+g)*4;d[m]=l[h+(f?2:0)],d[m+1]=l[h+1],d[m+2]=l[h+(f?0:2)],d[m+3]=255}return o.unmap(),o.destroy(),{width:i,height:a,data:d}}async isLost(){return this.lostReason||await new Promise(e=>setTimeout(e,mu)),this.lostReason!==void 0}destroy(){this.destroyed=!0,this.device.destroy()}};function vo(n){if(n.length===0)return[0,0,0,0];let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let a=0;a<n.length;a+=9)for(let c=0;c<3;c++){let u=n[a+c];u<e[c]&&(e[c]=u),u>t[c]&&(t[c]=u)}let[r,s,o]=e.map((a,c)=>(a+t[c])/2),i=0;for(let a=0;a<n.length;a+=9)i=Math.max(i,(n[a]-r)**2+(n[a+1]-s)**2+(n[a+2]-o)**2);return[r,s,o,Math.sqrt(i)]}var pu=1.05;function or(n,e,t=new Float32Array(24)){let r=o=>[0,1,2,3].map(i=>[0,1,2,3].reduce((a,c)=>a+n[c*4+o]*e[i*4+c],0)),s=r(3);for(let o=0;o<3;o++){let i=r(o);for(let[a,c]of[1,-1].entries()){let u=s.map((d,f)=>d*(o<2?pu:1)+c*i[f]),l=Math.hypot(u[0],u[1],u[2])||1;t.set(u.map(d=>d/l),(o*2+a)*4)}}return t}function xo(n,e,t){let[r,s,o,i]=e,a=t[0]*r+t[4]*s+t[8]*o+t[12],c=t[1]*r+t[5]*s+t[9]*o+t[13],u=t[2]*r+t[6]*s+t[10]*o+t[14],l=0;for(let f=0;f<12;f+=4){let p=0;for(let g=0;g<12;g+=4)p+=Math.abs(t[f]*t[g]+t[f+1]*t[g+1]+t[f+2]*t[g+2]);l=Math.max(l,p)}let d=i*Math.sqrt(l);for(let f=0;f<24;f+=4)if(n[f]*a+n[f+1]*c+n[f+2]*u+n[f+3]<-d)return!1;return!0}var gu=/swiftshader|llvmpipe|softpipe|basic render|software/i,sn=n=>gu.test(n);function So(n){let e=n.trim().replace(/, or similar$/,""),t=/^ANGLE \((.*)\)$/s.exec(e)?.[1],s=(t===void 0?e:t.split(", ")[1]??t).replace(/^ANGLE Metal Renderer: /,"").replace(/\s*\(0x[\da-f]+\)/gi,"").replace(/\s+Direct3D.*$/,"").replace(/\/PCIe.*$/,"").replace(/\((R|TM)\)/g,"").replace(/\s+/g," ").trim();return/[a-z]{2}/i.test(s)&&!/^(WebKit WebGL|Mozilla|Generic Renderer)$/i.test(s)?s:void 0}var nt=n=>!/Windows/.test(n);function on(n){try{let e=document.createElement("canvas").getContext("webgl2",n?{powerPreference:n}:{});if(!e)return;let t=e.getExtension("WEBGL_debug_renderer_info"),r=String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER));return e.getExtension("WEBGL_lose_context")?.loseContext(),So(r)}catch{return}}function Eo(n,e,t,r,s,o=!1){let i=s[0]>0&&s[1]>0?s[0]/s[1]:t/r,a=Math.min(e/r,n/(r*i))+1e-9,c=a>=1&&!o,u=c?Math.floor(a):a-1e-9,l=Math.round(r*u),d=Math.round(r*u*i);return{x:Math.floor((n-d)/2),y:Math.floor((e-l)/2),width:d,height:l,scale:u,integer:c}}var ir={light:{maxLines:1080,shadows:!0,glow:!0,antialias:!0,mirrorLines:360,rays:!1,contact:!1,finer:1,lamps:8},full:{maxLines:1440,shadows:!0,glow:!0,antialias:!0,mirrorLines:540,rays:!0,contact:!0,finer:1,lamps:16},top:{maxLines:2160,shadows:!0,glow:!0,antialias:!0,mirrorLines:1080,rays:!0,contact:!0,finer:2,lamps:16}},yu=4096,wu=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];function Ao(n){return n.kind===de.Scene3D?n.offset+128:n.kind===de.Sprites2D||n.kind===de.Lights2D?n.offset:void 0}var vu=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],gt=class n{resources=new tr;limits;atlasGrids=new Map;batcher=new jt;frameUniforms=new Float32Array(Le/4);farUniforms=new Float32Array(Le/4);mirrorUniforms=[new Float32Array(Le/4),new Float32Array(Le/4)];drawUniforms=new Float32Array(0);draw=Ms();rests=new Map;balls=new Map;bones=new Float32Array(0);boards=new Kt;finishUniforms=new Float32Array(576/4);sceneDraws=[];warnedKinds=new Set;drawn=0;backend;diagnostics;canvas;onWarning;shown;fit=!1;quality={...ir.full};constructor(e,t,r,s,o){this.backend=e,this.diagnostics=t,this.canvas=r,this.onWarning=s,this.limits=o}static async create(e,t={}){let r=t.backend??"auto",s=[],o=d=>{s.push(d),(t.onWarning??(f=>console.warn(`retro32: ${f}`)))(d)},i={onError:o,onLost:d=>{o(d),t.onLost?.(d)}},a=t.card&&nt(navigator.userAgent)?t.card:void 0,c,u;if(r!=="webgl2")try{c=await sr.create(e,i,a)}catch(d){if(u=d instanceof Error?d.message:String(d),r==="webgpu")throw new Error(`WebGPU was requested but failed: ${u}`);o(`WebGPU unavailable (${u}); falling back to WebGL2`)}c||(c=rr.create(e,i,a));let l={requested:r,backend:c.name,notes:c.notes,warnings:s};return u!==void 0&&(l.fallbackReason=u),new n(c,l,e,o,t.limits??{})}get lost(){return this.backend.lostReason}isLost(){return this.backend.isLost()}hasResource(e,t){return this.resources.has(e,t)}idle(e,t){return Math.max(0,this.drawn-(this.resources.get(e,t)?.used??0))}get resourceCount(){return this.resources.size}get cachedTargets(){return this.backend.cachedTargets}createAtlas(e,t){tn(t.image),t.grid&&co(t.grid,t.image);let r=this.resources.prepare("atlas",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,!1,!1),this.resources.commit(r),this.atlasGrids.set(e,t.grid)}destroyAtlas(e){let t=this.resources.destroy("atlas",e);this.backend.destroyTexture(t.handle),this.atlasGrids.delete(e)}atlasFrame(e,t){let r=this.atlasGrids.get(e);if(!r)throw new j(`atlas ${e} has no grid`);let s=uo(r,t);if(!s)throw new j(`atlas ${e} has no frame ${t}`);return s}createTexture(e,t){tn(t.image);let r=this.resources.prepare("texture",e,t.image.width,t.image.height);this.backend.createTexture(r.handle,t.image,t.repeat,!0),this.resources.commit(r)}destroyTexture(e){this.backend.destroyTexture(this.resources.destroy("texture",e).handle)}createMesh(e,t){ao(t);let r=this.resources.prepare("mesh",e,0,0);this.backend.createMesh(r.handle,t),this.resources.commit(r),t.skin?this.rests.set(e,t.skin.rest.slice()):this.balls.set(e,vo(t.vertices))}destroyMesh(e){this.backend.destroyMesh(this.resources.destroy("mesh",e).handle),this.rests.delete(e),this.balls.delete(e)}letGo(e,t){let{handle:r}=this.resources.letGo(e,t);if(e==="mesh"){this.backend.destroyMesh(r),this.rests.delete(t),this.balls.delete(t);return}this.backend.destroyTexture(r),e==="atlas"&&this.atlasGrids.delete(t)}resetSession(){for(let e of this.resources.entries())e.kind==="mesh"?this.backend.destroyMesh(e.handle):this.backend.destroyTexture(e.handle);this.atlasGrids.clear(),this.rests.clear(),this.balls.clear(),this.fit=!1,this.resources.resetSession()}get picture(){return this.shown}plan(e,t,r){let s,o={width:0,height:0},i=!1,a=!1;for(let w of e.passes){w.kind===de.Finish&&(a=!0);let b=Ao(w);if(b===void 0)continue;s??=w,w.flags&je.Window&&(i=!0);let x={width:e.view.getUint16(b,!0),height:e.view.getUint16(b+2,!0)};x.width*x.height>o.width*o.height&&(o=x)}let c=s&&Ao(s);if(c===void 0)return{rect:[-1,-1,1,1],window:{width:t,height:r},picture:void 0};let[u,l,d,f]=[0,2,4,6].map(w=>e.view.getUint16(c+w,!0)),p=Eo(t,r,u,l,[d,f],this.fit||i);this.shown=p;let g=[p.x/t*2-1,1-(p.y+p.height)/r*2,(p.x+p.width)/t*2-1,1-p.y/r*2],h=Math.min(1,this.quality.maxLines/Math.max(1,p.height),4096/Math.max(1,p.width)),m={width:Math.max(1,Math.round(p.width*h)),height:Math.max(1,Math.round(p.height*h))},y=a||i&&h<1?{...i?m:o,rect:g,smooth:i}:void 0;return{rect:g,window:m,picture:y}}drawScene(e,t,r,s,o){let i=this.resources,a=(t.flags&je.Smooth)!==0,c=Array.from({length:Math.min(r.lightCount,this.quality.lamps)},(b,x)=>Fs(e,t,x));r.shadowSize=this.quality.shadows?Math.max(r.shadowSize,Math.min(r.shadowSize*this.quality.finer,yu)):0,Ws(r,this.frameUniforms,s.width,s.height,c,this.quality.rays);let u=Qr(r),l={here:or(r.projection,r.view),sun:u?or(vu,this.frameUniforms.subarray(pt,pt+16)):void 0,mirror:or(r.projection,Jr(r.view,r.wet.height))},d=0,f=Ie/4;this.drawUniforms.length<r.count*f&&(this.drawUniforms=new Float32Array(Math.max(16,r.count)*f)),this.sceneDraws.length=0;let p=!1,g=!1,h=!1,m=Ls(e,t),y=0;for(let b=0;b<r.count;b++){Us(e,t,b,this.draw);let x=Xr(this.draw.flags),v=x===void 0?void 0:this.rests.get(this.draw.meshId);if(Xs(this.draw,this.drawUniforms,b*f,y),x!==void 0&&v){let U=y+v.length/16;if(this.bones.length<U*Ue){let F=new Float32Array(Math.max(64,U*2)*Ue);F.set(this.bones),this.bones=F}js(m,x,v,this.bones,y*Ue),y=U}let E=(this.draw.flags&he.OtherSide)!==0;E?g=!0:this.draw.skin&255&&(h=!0),this.draw.flags&he.Window&&(p=!0);let k=this.balls.get(this.draw.meshId),_=U=>!k||!U||xo(U,k,this.draw.model),A={here:_(l.here),sun:_(l.sun),mirror:_(l.mirror)};!E&&!A.here&&d++,this.sceneDraws.push({meshHandle:i.get("mesh",this.draw.meshId)?.handle??0,textureHandle:this.draw.textureId?i.get("texture",this.draw.textureId)?.handle??0:0,bent:v!==void 0,doubleSided:(this.draw.flags&he.DoubleSided)!==0,casts:(this.draw.flags&he.Unlit)===0,glowHandle:this.draw.glowId?i.get("texture",this.draw.glowId)?.handle??0:0,beyond:E,seen:A})}Vs(this.frameUniforms,e.frame%216e3/60,p&&g);let w=this.quality.contact&&h&&(r.flags&_e.PixelLight)!==0&&(r.flags&_e.Lighting)!==0;return this.frameUniforms[47]=w?1:0,w&&zs(this.frameUniforms,this.farUniforms),this.backend.scenePass({...s,clear:t.flags&je.ClearColor?t.clearRgba:void 0,frameUniforms:this.frameUniforms,drawUniforms:this.drawUniforms,draws:this.sceneDraws,bones:this.bones,boneCount:y,billboards:this.boards.build(e,t,r,b=>i.get("atlas",b),a),textureFor:b=>i.get("atlas",b)?.handle??0,smooth:a,antialias:this.quality.antialias&&(r.flags&_e.Antialias)!==0,shadowSize:u?r.shadowSize:0,far:w?this.farUniforms:void 0,mirrored:r.wet.strength>0||p?this.mirrored(r.wet.height,s,p&&g):void 0,rect:o}),d}mirrored(e,t,r){let s=Math.min(t.height,Math.max(t.height/2,270),this.quality.mirrorLines),o={width:Math.max(1,Math.round(t.width*s/t.height)),height:Math.max(1,Math.round(s))},[i,a]=this.mirrorUniforms;return Zr(this.frameUniforms,i,e,o,!1),r&&Zr(this.frameUniforms,a,e,o,!0),{...o,here:i,beyond:r?a:void 0}}drawLights(e,t,r,s){let o=Cs(e,t),i=new Float32Array(o.count*6*7),a=Math.cos(-o.rotation),c=Math.sin(-o.rotation),u=0;for(let p=0;p<o.count;p++){let g=Os(e,t,p),h=(g.x-o.cameraX)*o.zoom,m=(g.y-o.cameraY)*o.zoom,y=h*a-m*c+o.virtualWidth/2,w=h*c+m*a+o.virtualHeight/2,b=g.radius*o.zoom,[x,v,E]=ye(g.color);for(let[k,_]of wu)i.set([y+k*b,w+_*b,k,_,x*g.intensity,v*g.intensity,E*g.intensity],u),u+=7}let{virtualWidth:l,virtualHeight:d,ambient:f}=o;return this.backend.lightsPass({...r,virtualWidth:l,virtualHeight:d,ambient:f,vertices:i,vertexCount:o.count*6,rect:s}),o.count}drawFinish(e,t,{width:r,height:s,smooth:o}){let i=Gs(e,t),a=this.quality.glow&&i.glow>0,c=this.finishUniforms.fill(0);c.set([a?i.glow:0,i.vignette,i.grain,i.fade]),c.set([i.palette.length,i.paletteMode,i.paletteDither,i.seed&65535],4),c.set(ye(i.fadeColor),8),c.set([r,s,o?Math.max(1,Math.round(s/360)):1,i.bars],12),i.palette.forEach((l,d)=>{c.set(ye(l),16+d*4)});let u;if(a){let l=Math.max(1,Math.min(Math.ceil(s/2),270,Math.ceil(8/Math.max(.01,i.glowSize))));u={width:Math.max(1,Math.round(r*l/s)),height:l,stride:i.glowSize*l/8,threshold:i.glowThreshold}}this.backend.finishPass({uniforms:c,glow:u})}async render(e,t={}){let r=performance.now();if(this.drawn=r,this.backend.lostReason)return{ok:!1,error:this.backend.lostReason,lost:!0};let s=this.resources,o,i=Es(e,{hasResource:(m,y)=>{let w=s.get(m,y);return w?(w.used=r,!0):(o={kind:m,id:y},!1)},atlasSize:m=>s.get("atlas",m),meshBones:m=>(this.rests.get(m)?.length??0)/16,limits:this.limits});if(!i.ok)return{ok:!1,error:i.error,...o?{missing:o}:{}};let a=i.packet,c=this.canvas.width,u=this.canvas.height,l={passes:0,skippedPasses:0,sprites:0,spriteBatches:0,spritesCulled:0,draws3d:0,culled3d:0,billboards:0,lights:0,cpuMs:0},d,{rect:f,window:p,picture:g}=this.plan(a,c,u);this.backend.beginFrame(c,u,g);try{for(let m of a.passes){let y=(m.flags&je.Window)!==0,w=(b,x)=>y?p:{width:b,height:x};if(m.kind===de.Sprites2D){let x=(m.flags&je.Smooth)!==0?"smooth":y?"sharp":"none",v=this.batcher.build(a,m,k=>s.get("atlas",k),x!=="none"),E=v.header;this.backend.spritePass({batch:v,...w(E.virtualWidth,E.virtualHeight),filter:x,clear:m.flags&je.ClearColor?m.clearRgba:void 0,textureFor:k=>s.get("atlas",k)?.handle??0,rect:f}),l.sprites+=E.count,l.spriteBatches+=v.batches.length,l.spritesCulled+=v.culled,l.passes++}else if(m.kind===de.Scene3D){let b=_s(a,m);l.culled3d+=this.drawScene(a,m,b,w(b.internalWidth,b.internalHeight),f),l.draws3d+=b.count,l.billboards+=b.billboardCount,l.lights+=b.lightCount,l.passes++}else if(m.kind===de.Lights2D){let b=m.offset;l.lights+=this.drawLights(a,m,w(a.view.getUint16(b,!0),a.view.getUint16(b+2,!0)),f),l.passes++}else m.kind===de.Finish?(g&&this.drawFinish(a,m,g),l.passes++):(l.skippedPasses++,this.warnedKinds.has(m.kind)||(this.warnedKinds.add(m.kind),this.onWarning(`${vs[m.kind]} is not implemented yet; pass skipped`)))}}catch(m){d=m}l.cpuMs=performance.now()-r;let h;try{h=await this.backend.endFrame(t.capture===!0&&d===void 0)}catch(m){d??=m}if(d!==void 0){let m=d instanceof Error?d.message:String(d);return await this.isLost()?{ok:!1,error:m,lost:!0}:(this.onWarning(`frame ${a.frame} failed: ${m}`),{ok:!1,error:m})}return h?{ok:!0,stats:l,pixels:h}:{ok:!0,stats:l}}destroy(){this.backend.destroy()}};var Po=4294967295,xu=36/4;function ko(n,e){let t=new ArrayBuffer(n.length*36),r=new Float32Array(t),s=new Uint32Array(t);return n.forEach((o,i)=>{let a=i*xu;r.set([o.p[0],o.p[1],o.p[2],o.n[0],o.n[1],o.n[2],o.uv[0],o.uv[1]],a),s[a+8]=o.color>>>0}),{vertices:r,indices:n.length>65535?new Uint32Array(e):new Uint16Array(e)}}function To(n=[]){let e=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]],t=[],r=[];return e.forEach(([s,o,i],a)=>{let c=n[a]??Po,u=(d,f)=>[0,1,2].map(p=>(s[p]+o[p]*d+i[p]*f)*.5),l=t.length;t.push({p:u(-1,-1),n:s,uv:[0,1],color:c},{p:u(1,-1),n:s,uv:[1,1],color:c},{p:u(1,1),n:s,uv:[1,0],color:c},{p:u(-1,1),n:s,uv:[0,0],color:c}),r.push(l,l+1,l+2,l,l+2,l+3)}),ko(t,r)}function Ro(n=8,e=8){let t=[],r=[],s=n+1;for(let o=0;o<=n;o++)for(let i=0;i<=n;i++)t.push({p:[i/n-.5,0,o/n-.5],n:[0,1,0],uv:[i/n*e,o/n*e],color:Po});for(let o=0;o<n;o++)for(let i=0;i<n;i++){let a=o*s+i;r.push(a,a+s,a+s+1,a,a+s+1,a+1)}return ko(t,r)}var we=class{data;width;height;constructor(e,t){this.width=e,this.height=t,this.data=new Uint8Array(e*t*4)}set(e,t,r){e<0||t<0||e>=this.width||t>=this.height||this.data.set(r,(t*this.width+e)*4)}rect(e,t,r,s,o){let i=Math.round(e),a=Math.round(t);for(let c=0;c<s;c++)for(let u=0;u<r;u++)this.set(i+u,a+c,o)}ellipse(e,t,r,s,o){for(let i=Math.floor(t-s);i<=Math.ceil(t+s);i++)for(let a=Math.floor(e-r);a<=Math.ceil(e+r);a++){let c=(a+.5-e)/r,u=(i+.5-t)/s;c*c+u*u<=1&&this.set(a,i,o)}}get(e,t){return this.data[(t*this.width+e)*4+3]}outline(e,t,r,s,o){let i=[];for(let a=t;a<t+s;a++)for(let c=e;c<e+r;c++){if(this.get(c,a)!==0)continue;[[1,0],[-1,0],[0,1],[0,-1]].some(([l,d])=>{let f=c+l,p=a+d;return f>=e&&p>=t&&f<e+r&&p<t+s&&this.get(f,p)!==0})&&i.push([c,a])}for(let[a,c]of i)this.set(a,c,o)}},_o=[24,16,40,255],an=[248,196,144,255],Mo=[64,40,120,255],Uo=[228,52,60,255],Fo=[160,28,52,255],Su=[40,40,56,255],Do=[56,96,200,255],Bo=[72,48,32,255],ge=[255,255,255,255];function Io(){let n=new we(128,32),e=[[-3,3],[0,0],[3,-3],[0,0]],t=[0,-1,0,-1];for(let r=0;r<4;r++){let s=r*32,o=t[r],[i,a]=e[r];n.rect(s+12+i,21+o,3,7,Do),n.rect(s+17+a,21+o,3,7,Do),n.rect(s+11+i,28,4,3,Bo),n.rect(s+17+a,28,4,3,Bo),n.rect(s+11,12+o,10,9,Uo),n.rect(s+11,12+o,2,9,Fo),n.rect(s+11,19+o,10,2,Su),n.rect(s+8-i/1.5,13+o,3,7,Uo),n.rect(s+21+a/1.5,13+o,3,7,Fo),n.rect(s+8-i/1.5,20+o,3,2,an),n.rect(s+21+a/1.5,20+o,3,2,an),n.rect(s+12,4+o,8,8,an),n.rect(s+11,2+o,10,4,Mo),n.rect(s+11,5+o,2,3,Mo),n.set(s+18,7+o,_o),n.rect(s+13,3+o,6,1,ge),n.outline(s,0,32,32,_o)}return n}function Co(){let n=new we(64,16),e=[72,200,88,255],t=[40,140,72,255],r=[148,92,52,255],s=[108,64,40,255];n.rect(0,0,16,16,r),n.rect(0,0,16,4,e);for(let o=0;o<16;o+=3)n.set(o,4,t);for(let[o,i]of[[3,8],[10,11],[6,13],[13,7]])n.rect(o,i,2,1,s);n.rect(16,0,16,16,r);for(let[o,i]of[[18,2],[26,5],[21,9],[29,12],[17,14]])n.rect(o,i,2,1,s);for(let o=0;o<16;o++){let i=Math.round(8+6*Math.sin(o/16*Math.PI));n.rect(32+o,16-i,1,i,ge)}for(let o=0;o<8;o++)n.set(55,4+o,ge),n.set(52+o,7,ge);return n.rect(54,6,3,3,ge),n.set(55,2,[255,255,255,160]),n.set(55,13,[255,255,255,160]),n.set(50,7,[255,255,255,160]),n.set(61,7,[255,255,255,160]),n}function Oo(){let n=new we(32,32),e=[196,136,64,255],t=[132,84,40,255],r=[92,56,28,255];n.rect(0,0,32,32,e);for(let s=0;s<32;s+=8)n.rect(0,s,32,1,t);n.rect(0,0,32,3,r),n.rect(0,29,32,3,r),n.rect(0,0,3,32,r),n.rect(29,0,3,32,r);for(let s=3;s<29;s++)n.set(s,s,r),n.set(s+1,s,r);for(let[s,o]of[[1,1],[30,1],[1,30],[30,30]])n.set(s,o,[220,220,220,255]);return n}function Go(){let n=new we(16,16),e=[90,160,110,255],t=[60,110,90,255];for(let r=0;r<16;r++)for(let s=0;s<16;s++)n.set(s,r,s>>3^r>>3?e:t);for(let r=0;r<16;r++)n.set(r,0,[120,190,130,255]);return n}var No=[24,16,40,255],$o=[248,200,56,255],Lo=[200,136,32,255],un=[255,240,160,255];function Wo(){let n=new we(160,32),e=[72,200,88,255],t=[136,232,112,255],r=[40,140,72,255],s=[148,92,52,255],o=[108,64,40,255],i=[180,120,72,255];n.rect(0,0,32,32,s);for(let g of[15,23,31])n.rect(0,g,32,1,o);for(let[g,h]of[[16,9],[8,16],[24,16],[0,24],[16,24]])n.rect(g,h,1,7,o);for(let[g,h]of[[4,12],[21,11],[12,19],[28,20],[5,27],[22,28]])n.rect(g,h,2,1,i);n.rect(0,0,32,6,e),n.rect(0,0,32,1,t);let a=[2,1,3,1,2,0,1,2];for(let g=0;g<32;g++){let h=a[g%8];n.rect(g,6,1,h,e),n.set(g,6+h,r)}let c=[150,150,170,255];n.rect(32,0,32,32,c),n.rect(32,0,32,2,[200,200,215,255]),n.rect(32,0,2,32,[200,200,215,255]),n.rect(32,30,32,2,[90,90,110,255]),n.rect(62,0,2,32,[90,90,110,255]);for(let g=0;g<6;g++)n.set(44+g,10+(g>>1),[110,110,130,255]);let u=[164,104,56,255],l=[120,72,36,255];n.rect(64,3,32,8,u),n.rect(64,7,32,1,l),n.rect(64,3,1,8,l),n.rect(80,3,1,8,l),n.rect(64,11,32,1,[92,56,28,255]),n.rect(64,0,32,3,e),n.rect(64,0,32,1,t);for(let g=64;g<96;g+=2)n.set(g,3,r);let d=[40,140,72,255],f=[72,184,88,255];n.ellipse(106,25,8,7,d),n.ellipse(118,25,8,7,d),n.ellipse(112,21,9,8,d),n.rect(99,26,26,6,d),n.ellipse(110,19,4,3,f),n.ellipse(104,24,3,2,f),n.ellipse(119,23,3,2,f),n.outline(96,0,32,32,No);let p=[200,220,248,255];return n.ellipse(144,21,12,3,p),n.ellipse(138,18,7,5,ge),n.ellipse(150,18,7,5,ge),n.ellipse(144,13,8,7,ge),n.outline(128,0,32,32,[112,144,216,255]),n}function Vo(){let n=new we(64,16),e=[6.5,4.5,1.5,4.5];for(let t=0;t<4;t++){let r=t*16+8,s=e[t];n.ellipse(r,8,s,7,Lo),s>2&&n.ellipse(r,8,s-1.25,5.75,$o),t===0&&n.rect(r-1,5,2,6,Lo),(t===0||t===1)&&n.rect(Math.round(r-s/2),4,1,4,un),t===3&&n.rect(Math.round(r+s/2)-1,4,1,4,un),n.outline(t*16,0,16,16,[88,48,0,255])}return n}function zo(){let n=new we(64,48),e=[232,56,56,255],t=[255,128,112,255],r=[176,32,48,255];for(let s=0;s<2;s++){let o=s*32;n.rect(o+3,6,2,42,[232,232,240,255]),n.rect(o+4,6,1,42,[150,150,170,255]),n.ellipse(o+4,4,2.5,2.5,$o),n.set(o+3,3,un);let i=a=>Math.round(1.5*Math.sin(a/21*Math.PI*2+s*Math.PI)*(a/21));for(let a=0;a<22;a++){let c=7+i(a);n.rect(o+5+a,c,1,14,e),n.set(o+5+a,c,t),n.set(o+5+a,c+13,r)}n.ellipse(o+16,14+i(11),3,3,ge),n.outline(o,0,32,48,No)}return n}var Eu="0123456789/!-: ABCDEFGHIJKLMNOPQRSTUVWXYZ",Au={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],"/":[0,1,2,4,8,16,0],"!":[4,4,4,4,4,0,4],"-":[0,0,0,31,0,0,0],":":[0,12,12,0,12,12,0]," ":[0,0,0,0,0,0,0],A:[14,17,17,17,31,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[28,18,17,17,17,18,28],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,17,10,4,4,4],Z:[31,1,2,4,8,16,31]},Ho=[32,32,56,255];function ln(n,e,t,r,s,o,i){let a=Au[e];if(!a)throw new Error(`no glyph for ${JSON.stringify(e)}`);for(let[c,u]of[[s,()=>i],[0,o]])a.forEach((l,d)=>{for(let f=0;f<5;f++)l>>4-f&1&&n.rect(t+f*s+c,r+d*s+c,s,s,u(d))})}function cn(n,e,t,r,s,o){[...e].forEach((i,a)=>{ln(n,i,t+(a*8+1)*s,r,s,o,Ho)})}function Xo(){let n=new we(128,24);return[...Eu].forEach((e,t)=>{ln(n,e,t%16*8+1,Math.floor(t/16)*8,1,()=>ge,Ho)}),n}function jo(){let n=new we(96,64),e=t=>t<4?[255,232,120,255]:[255,176,32,255];return[..."CLEAR!"].forEach((t,r)=>{ln(n,t,r*16+2,0,2,e,[64,32,16,255])}),cn(n,"PRESS ENTER",-1,16,1,()=>ge),cn(n,"GEMS",-1,32,1,()=>ge),cn(n,"COINS",-1,48,1,()=>ge),n}function Ko(){let n=new we(128,16),e=r=>{let s=Math.min(1,Math.max(0,r));return s*s*(3-2*s)};return[(r,s)=>e(1-Math.hypot(r,s)),(r,s)=>Math.max(Math.abs(r),Math.abs(s))<.5?1:0,(r,s)=>e(1.4*(1-5*Math.abs(r*s)-.9*Math.hypot(r,s))),(r,s)=>.75*Math.max(...[[-.3,.2],[.35,.15],[0,-.3]].map(([o,i])=>e(1.5*(1-Math.hypot(r-o,s-i)/.65)))),(r,s)=>Math.abs(r)<.13&&Math.abs(s)<.8?1-.5*Math.max(0,-s):0,(r,s)=>Math.hypot(r*1.9-s*.5,s)<.75?Math.abs(r-s*.25)<.07?.6:1:0,(r,s)=>Math.hypot(r,s)<.8&&[0,1,2].some(o=>Math.abs(r*Math.sin(o*Math.PI/3)-s*Math.cos(o*Math.PI/3))<.1)?1:0,(r,s)=>e(1-Math.abs(Math.hypot(r,s)-.7)/.25)].forEach((r,s)=>{for(let o=0;o<16;o++)for(let i=0;i<16;i++)n.set(s*16+i,o,[255,255,255,Math.round(255*r((i-7.5)/8,(o-7.5)/8))])}),n}var Yo=[7,12],bt=16,Pu=[["ABCDEFGHIJKLM",`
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
....... ..... ..... ..... .... ....... .... ..... #... ..... .. ....... ....... . ..... .... ...... .....`]],ku={grave:["#.",".#"],acute:[".#","#."],circumflex:[".#.","#.#"],tilde:[".#.#","#.#."],dots:["#.#"],ring:[".#.","#.#",".#."],caron:["#.#",".#."],breve:["#..#",".##."],double:["#.#","#.#"],dot:["#"]},qo={cedilla:[".#","#."],ogonek:["#.",".#"],comma:["#","#"]},Tu=[["grave","\xC0A\xC8E\xCCI\xD2O\xD9U\xE0a\xE8e\xEC\u0131\xF2o\xF9u"],["acute","\xC1A\xC9E\xCDI\xD3O\xDAU\xDDY\xE1a\xE9e\xED\u0131\xF3o\xFAu\xFDy\u0106C\u0107c\u0143N\u0144n\u015AS\u015Bs\u0179Z\u017Az"],["circumflex","\xC2A\xCAE\xCEI\xD4O\xDBU\xE2a\xEAe\xEE\u0131\xF4o\xFBu"],["tilde","\xC3A\xD1N\xD5O\xE3a\xF1n\xF5o"],["dots","\xC4A\xCBE\xCFI\xD6O\xDCU\xE4a\xEBe\xEF\u0131\xF6o\xFCu\xFFy"],["ring","\xC5A\xE5a\u016EU\u016Fu"],["cedilla","\xC7C\xE7c\u015ES\u015Fs"],["ogonek","\u0104A\u0105a\u0118E\u0119e"],["caron","\u010CC\u010Dc\u010ED\u011AE\u011Be\u0147N\u0148n\u0158R\u0159r\u0160S\u0161s\u0164T\u017DZ\u017Ez"],["breve","\u011EG\u011Fg"],["double","\u0150O\u0151o\u0170U\u0171u"],["dot","\u0130I\u017BZ\u017Cz"],["comma","\u0218S\u0219s\u021AT\u021Bt"]];function Ru(){let n=new Map([[" ",{width:3,pixels:[]}]]);for(let[e,t]of Pu){let s=t.trim().split(`
`).map(o=>o.split(" "));[...e].forEach((o,i)=>{let a=[];s.forEach((c,u)=>{[...c[i]??""].forEach((l,d)=>{l==="#"&&a.push([d,u])})}),n.set(o,{width:s[0]?.[i]?.length??0,pixels:a})})}for(let[e,t]of Tu){let r=[...t];for(let s=0;s<r.length;s+=2){let[o,i]=[r[s],r[s+1]],a=n.get(i);if(!a)throw new Error(`no letter "${i}" to make "${o}" from`);let c=Object.hasOwn(qo,e),u=c?qo[e]:ku[e],l=u[0]?.length??0,d=Math.min(...a.pixels.map(y=>y[1])),f=Math.max(a.width,l),p=Math.floor((f-a.width)/2),g=e==="ogonek"?f-l:Math.floor((f-l+(e==="acute"||e==="cedilla"?1:0))/2),h=c?7:Math.max(-3,d-1-u.length),m=a.pixels.map(([y,w])=>[y+p,w]);u.forEach((y,w)=>{[...y].forEach((b,x)=>{b==="#"&&m.push([x+Math.min(g,f-l),w+h])})}),n.set(o,{width:f,pixels:m})}}return n}var dn=Ru(),yt=[...dn.keys()].sort((n,e)=>n.codePointAt(0)-e.codePointAt(0)),ch={cell:Yo,columns:bt,frames:yt.length},uh={chars:yt.join(""),widths:yt.map(n=>dn.get(n).width),spacing:1,lineHeight:12};function Zo(){let[n,e]=Yo,[t,r]=[bt*n,Math.ceil(yt.length/bt)*e],s=new Uint8Array(t*r*4);return yt.forEach((o,i)=>{let[a,c]=[i%bt*n,Math.floor(i/bt)*e+3];for(let[u,l]of dn.get(o).pixels){let d=((c+l)*t+a+u)*4;s.fill(255,d,d+4)}}),{width:t,height:r,data:s}}var _u=4294967295,Jo=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],Mu=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],Uu=(n,e)=>n[0]*e[0]+n[1]*e[1]+n[2]*e[2],Fu=n=>{let e=Math.hypot(n[0],n[1],n[2]);return[n[0]/e,n[1]/e,n[2]/e]};function Qo(n,e,t){return Fu(Mu(Jo(e,n),Jo(t,n)))}function ei(n){let e=36/4,t=new ArrayBuffer(n.length*3*36),r=new Float32Array(t),s=new Uint32Array(t);n.forEach((i,a)=>{let c=Qo(i.p[0],i.p[1],i.p[2]);for(let u=0;u<3;u++){let l=(a*3+u)*e,d=i.p[u],f=i.uv?.[u]??[0,0];r.set([d[0],d[1],d[2],c[0],c[1],c[2],f[0],f[1]],l),s[l+8]=_u}});let o=new Uint16Array(n.length*3);for(let i=0;i<o.length;i++)o[i]=i;return{vertices:r,indices:o}}function ti(){let n=[0,1,0],e=[0,-1,0],t=[0,1,2,3].map(s=>[.6*Math.cos(s*Math.PI/2),0,.6*Math.sin(s*Math.PI/2)]),r=[];for(let s=0;s<4;s++){let o=t[s],i=t[(s+1)%4];for(let a of[n,e]){let c=[a,o,i],u=[(a[0]+o[0]+i[0])/3,(a[1]+o[1]+i[1])/3,(a[2]+o[2]+i[2])/3];Uu(Qo(...c),u)<0&&(c=[a,i,o]),r.push({p:c})}}return ei(r)}function ri(n=16){let e=[0,0,0],t=o=>{let i=o/n*Math.PI*2;return[.5*Math.cos(i),0,.5*Math.sin(i)]},r=o=>[.5+o[0],.5+o[2]],s=[];for(let o=0;o<n;o++){let i=[e,t(o+1),t(o)];s.push({p:i,uv:[r(i[0]),r(i[1]),r(i[2])]})}return ei(s)}var cr=class extends Error{name="ModelFileError"},st={bytes:16777216,vertices:2e5,triangles:2e5,bones:128},Du=1179937895,Bu=1313821514,Lu=5130562,Iu=1048576,ni=5126,Cu=5121,ar=5123,si=5125,Ce=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),C=n=>new cr(`this is not a model file of retro32 (${n}): bring in the glTF file again, which writes it as it has to be`);function Ou(n){if(n.length<20)throw C("it is too short");let e=new DataView(n.buffer,n.byteOffset,n.byteLength);if(e.getUint32(0,!0)!==Du)throw C("it does not begin like a GLB file");if(e.getUint32(4,!0)!==2)throw C("it is not version 2");if(e.getUint32(8,!0)!==n.length)throw C("its length is not what it says");let t=e.getUint32(12,!0);if(e.getUint32(16,!0)!==Bu||t%4!==0||t>n.length-20)throw C("its first part is damaged");let r;try{r=new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,20+t))}catch{throw C("its first part is not text")}let s=20+t;if(s===n.length)return{text:r,numbers:new Uint8Array(0)};if(n.length-s<8)throw C("its second part is damaged");let o=e.getUint32(s,!0);if(e.getUint32(s+4,!0)!==Lu||o>n.length-s-8)throw C("its second part is damaged");return{text:r,numbers:n.subarray(s+8,s+8+o)}}var fn=class{accessors;views;numbers;constructor(e,t){this.accessors=Array.isArray(e.accessors)?e.accessors:[],this.views=Array.isArray(e.bufferViews)?e.bufferViews:[],this.numbers=t}count(e){let t=typeof e=="number"?this.accessors[e]:void 0,r=Ce(t)?t.count:void 0;if(typeof r!="number"||!Number.isInteger(r)||r<1||r>st.triangles*3)throw C("a list has no proper length");return r}bytes(e,t,r,s,o){let i=this.count(e),a=this.accessors[e],c=a.componentType;if(!t.includes(c)||a.type!==r||(a.normalized??!1)!==o||a.sparse!==void 0||(a.byteOffset??0)!==0)throw C("a list is of another kind");let u=typeof a.bufferView=="number"?this.views[a.bufferView]:void 0;if(!Ce(u)||(u.buffer??0)!==0||u.byteStride!==void 0)throw C("a list is not where it has to be");let[l,d]=[u.byteOffset??0,u.byteLength],f=i*s*(c===ni||c===si?4:c===ar?2:1);if(typeof l!="number"||!Number.isInteger(l)||l<0||d!==f||l+f>this.numbers.length)throw C("a list goes beyond the end of the file");return{kind:c,data:new DataView(this.numbers.buffer,this.numbers.byteOffset+l,f)}}floats(e,t,r){let{data:s}=this.bytes(e,[ni],t,r,!1),o=new Float32Array(s.byteLength/4);for(let i=0;i<o.length;i++){let a=s.getFloat32(i*4,!0);if(!Number.isFinite(a))throw C("it has a number that is none");o[i]=a}return o}small(e,t){let{data:r}=this.bytes(e,[Cu],"VEC4",4,t);return new Uint8Array(r.buffer,r.byteOffset,r.byteLength)}};function oi(n){if(n.length>st.bytes)throw new cr(`a model file has at most ${st.bytes/1048576} MB`);let{text:e,numbers:t}=Ou(n);if(e.length>Iu)throw C("its first part is too long");let r;try{r=JSON.parse(e)}catch{throw C("its first part cannot be read")}if(!Ce(r)||!Ce(r.asset)||r.asset.version!=="2.0")throw C("it is not glTF 2.0");if(r.extensionsRequired!==void 0)throw C("it needs an extension");let s=r.meshes,[o]=Array.isArray(s)?s:[],[i,...a]=Ce(o)&&Array.isArray(o.primitives)?o.primitives:[];if(!Array.isArray(s)||s.length!==1||!Ce(i)||a.length>0||(i.mode??4)!==4||!Ce(i.attributes))throw C("it does not have one mesh of triangles");let c=new fn(r,t),{POSITION:u,NORMAL:l,TEXCOORD_0:d,COLOR_0:f,JOINTS_0:p,WEIGHTS_0:g}=i.attributes,h=c.count(u);if(h>st.vertices)throw C(`it has more than ${st.vertices} corners`);if([l,d,f,...p===void 0?[]:[p,g]].some(P=>c.count(P)!==h))throw C("its lists are not equally long");let[m,y,w]=[c.floats(u,"VEC3",3),c.floats(l,"VEC3",3),c.floats(d,"VEC2",2)],b=c.small(f,!0),x=36/4,v=new Float32Array(h*x),E=new Uint8Array(v.buffer);for(let P=0;P<h;P++)v.set(m.subarray(P*3,P*3+3),P*x),v.set(y.subarray(P*3,P*3+3),P*x+3),v.set(w.subarray(P*2,P*2+2),P*x+6),E.set(b.subarray(P*4,P*4+4),P*36+32);let k=c.bytes(i.indices,[ar,si],"SCALAR",1,!1),_=c.count(i.indices);if(_%3!==0)throw C("its last triangle is not whole");let A=k.kind===ar?new Uint16Array(_):new Uint32Array(_);for(let P=0;P<_;P++){let L=k.kind===ar?k.data.getUint16(P*2,!0):k.data.getUint32(P*4,!0);if(L>=h)throw C("a triangle has a corner that is not there");A[P]=L}if(p===void 0)return{mesh:{vertices:v,indices:A},bones:[]};let U=Array.isArray(r.skins)?r.skins[0]:void 0,F=Array.isArray(r.nodes)?r.nodes:[];if(!Ce(U)||!Array.isArray(U.joints)||U.joints.length<1||U.joints.length>st.bones)throw C("it bends, and has no bones");let D=U.joints.map(P=>{let L=typeof P=="number"?F[P]:void 0;if(!Ce(L)||typeof L.name!="string"||L.name===""||L.name.length>128)throw C("a bone has no name");return L.name});if(new Set(D).size!==D.length)throw C("two bones have one name");if(c.count(U.inverseBindMatrices)!==D.length)throw C("its bones have no place");let O=c.floats(U.inverseBindMatrices,"MAT4",16),[te,X]=[c.small(p,!1),c.small(g,!0)],R=new Uint8Array(h*8);for(let P=0;P<h;P++){let L=0;for(let N=0;N<4;N++){let[$,ie]=[te[P*4+N],X[P*4+N]];if($>=D.length)throw C("a corner hangs from a bone that is not there");R[P*8+N]=$,R[P*8+4+N]=ie,L+=ie}if(L!==255)throw C("a corner does not hang from its bones as a whole")}return{mesh:{vertices:v,indices:A,skin:{bends:R,rest:O}},bones:D}}var hn=[137,80,78,71,13,10,26,10],ii={0:1,2:3,3:1,4:2,6:4},Gu=new Uint32Array(256).map((n,e)=>{let t=e;for(let r=0;r<8;r++)t=t&1?3988292384^t>>>1:t>>>1;return t>>>0});function ai(n,e,t){let r=4294967295;for(let s=e;s<t;s++)r=Gu[(r^n[s])&255]^r>>>8;return(r^4294967295)>>>0}var ci=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],ui=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],li=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],di=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];function fi(n,e,t){let r=Math.abs(e-t),s=Math.abs(n-t),o=Math.abs(n+e-2*t);return r<=s&&r<=o?n:s<=o?e:t}function hi(n){let e=1,t=0;for(let r=0;r<n.length;){for(let s=Math.min(r+3800,n.length);r<s;r++)e+=n[r],t+=e;e%=65521,t%=65521}return(t<<16|e)>>>0}function Nu(){return new Promise(n=>{let{port1:e,port2:t}=new MessageChannel;e.onmessage=()=>{e.close(),n()},t.postMessage(0)})}async function ur(n,e){let t=performance.now();for(;;){let r=n.next();if(r.done)return r.value;if(!(performance.now()-t<=5)){if(await Nu(),!e())throw new Error("the game was closed");t=performance.now()}}}var z=class extends Error{name="PngError"},bi={side:2048,bytes:17825792},$u={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]},Wu=[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]],vt=(n,e)=>(n[e]<<24|n[e+1]<<16|n[e+2]<<8|n[e+3])>>>0,Vu=n=>hn.every((e,t)=>n[t]===e);function yi(n,e){if(e+12>n.length)throw new z("The picture file ends too early; it is damaged or was not copied completely.");let t=vt(n,e),r=e+12+t;if(r>n.length)throw new z("The picture file ends too early; it is damaged or was not copied completely.");let s=String.fromCharCode(...n.subarray(e+4,e+8));if(!/^[A-Za-z]{4}$/.test(s)||ai(n,e+4,r-4)!==vt(n,r-4))throw new z("The picture file is damaged (a checksum does not match).");return{type:s,start:e,end:r,data:n.subarray(e+8,r-4)}}function wi(n,e){if(!Vu(n))throw new z("This is not a PNG picture.");if(n.length>e.bytes)throw new z(`The picture file is ${n.length} bytes; the most is ${e.bytes} (${Math.floor(e.bytes/1024)} KB).`);let t=yi(n,hn.length),r=t.data;if(t.type!=="IHDR"||r.length!==13)throw new z("The picture file does not start with its size, as a PNG has to.");let[s,o]=[vt(r,0),vt(r,4)],[i,a,c,u,l]=r.subarray(8);if(s<1||o<1)throw new z("The picture has no size.");if(s>e.side||o>e.side)throw new z(`The picture is ${s}x${o} pixels; the most is ${e.side}x${e.side}.`);if(!$u[a]?.includes(i)||c!==0||u!==0||l>1)throw new z("The picture file says it is of a kind that PNG does not have.");return{chunk:t,header:{width:s,height:o,depth:i,colour:a,interlaced:l===1}}}function vi(n){let{width:e,height:t}=wi(n,bi).header;return{width:e,height:t}}function zu(n,e){let{chunk:t,header:r}=wi(n,e),s=[t],o=[],i,a;for(let l=t.end,d=t.type;;){let f=yi(n,l),p=f.type==="PLTE"||f.type==="tRNS"||f.type==="IDAT"||f.type==="IEND";if(!p&&(f.type.charCodeAt(0)&32)===0)throw new z(`The picture file needs something this editor does not know ("${f.type}").`);if(f.type==="IDAT"){if(o.length>0&&d!=="IDAT")throw new z("The picture file is damaged (its data is in pieces).");o.push(f.data)}else if(f.type==="PLTE"){if(i||o.length>0||f.data.length===0||f.data.length%3!==0||f.data.length>768)throw new z("The picture file is damaged (its palette is wrong).");i=f.data}else if(f.type==="tRNS"){if(a||o.length>0)throw new z("The picture file is damaged (its transparency is wrong).");a=f.data}if(p&&s.push(f),f.type==="IEND")break;d=f.type,l=f.end}let{colour:c}=r;if(o.length===0)throw new z("The picture file has no picture in it.");if(c===3&&!i)throw new z("The picture file is damaged (its palette is missing).");if(a&&(c===0?a.length!==2:c===2?a.length!==6:c!==3||a.length*3>(i?.length??0)))throw new z("The picture file is damaged (its transparency is wrong).");let u=o[0];if(o.length>1){u=new Uint8Array(o.reduce((d,f)=>d+f.length,0));let l=0;for(let d of o)u.set(d,l),l+=d.length}return{...r,palette:i,alpha:a,packed:u,keep:s}}function*xi(n,e=bi){let t=zu(n,e),{width:r,height:s,depth:o,colour:i}=t,a=o*ii[i],c=(t.interlaced?Wu:[[0,0,1,1]]).map(([g,h,m,y])=>({x:g,y:h,dx:m,dy:y,w:Math.ceil((r-g)/m),h:Math.ceil((s-h)/y)})).filter(g=>g.w>0&&g.h>0),u=c.reduce((g,h)=>g+h.h*(1+Math.ceil(h.w*a/8)),0),l=yield*qu(t.packed,u),d=new Uint8Array(r*s*4),f=Math.max(1,a>>3),p=0;for(let g of c){let h=Math.ceil(g.w*a/8),m=new Uint8Array(h);for(let y=0;y<g.h;y++){y%mi===mi-1&&(yield),m=Hu(l,p+y*(h+1),m,f);let w=p+y*(h+1)+1;Xu(t,l,w,g.w,d,((g.y+y*g.dy)*r+g.x)*4,g.dx*4)}p+=g.h*(h+1)}return{width:r,height:s,data:d}}var mi=64,pi=65536;function Hu(n,e,t,r){let s=t.length,o=n.subarray(e+1,e+1+s),i=n[e];if(i===1)for(let a=r;a<s;a++)o[a]=o[a]+o[a-r];else if(i===2)for(let a=0;a<s;a++)o[a]=o[a]+t[a];else if(i===3)for(let a=0;a<s;a++)o[a]=o[a]+((a<r?0:o[a-r])+t[a]>>1);else if(i===4)for(let a=0;a<s;a++){let c=a<r?0:o[a-r],u=t[a];o[a]=o[a]+fi(c,u,a<r?0:t[a-r])}else if(i!==0)throw new z("The picture file is damaged (a line has an unknown filter).");return o}function Xu(n,e,t,r,s,o,i){let{depth:a,colour:c,palette:u,alpha:l}=n,d=a===16,f=c===0||c===2?l:void 0,p=t,g=o,h=(y,w,b,x)=>{s[g]=y,s[g+1]=w,s[g+2]=b,s[g+3]=x,g+=i};if(c===0||c===3){if(!d){let y=(1<<a)-1,w=f?(f[0]<<8|f[1])&65535:-1;for(let b=0;b<r;b++){let x=b*a,v=e[t+(x>>3)]>>8-a-(x&7)&y;if(c===0){let E=v*255/y;h(E,E,E,v===w?0:255)}else{let E=v*3;if(!u||E>=u.length)throw new z("The picture file is damaged (it uses a colour that is not in its palette).");h(u[E],u[E+1],u[E+2],l&&v<l.length?l[v]:255)}}return}for(let y=0;y<r;y++,p+=2){let w=e[p];h(w,w,w,f&&w===f[0]&&e[p+1]===f[1]?0:255)}return}let m=d?2:1;if(c===4){for(let y=0;y<r;y++,p+=2*m){let w=e[p];h(w,w,w,e[p+m])}return}if(c===6){for(let y=0;y<r;y++,p+=4*m)h(e[p],e[p+m],e[p+2*m],e[p+3*m]);return}for(let y=0;y<r;y++,p+=3*m){let w=f!==void 0;for(let b=0;f&&w&&b<3;b++)w=d?e[p+2*b]===f[2*b]&&e[p+2*b+1]===f[2*b+1]:f[2*b]===0&&e[p+b]===f[2*b+1];h(e[p],e[p+m],e[p+2*m],w?0:255)}}var ce=()=>new z("The picture file is damaged (its data cannot be unpacked)."),lr=9,ju=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];function wt(n){let e=new Uint16Array(16);for(let c of n)e[c]=e[c]+1;e[0]=0;let t=new Uint16Array(16),r=new Uint16Array(16),s=1,o=0;for(let c=1,u=0,l=0;c<16;c++){if(s=s*2-e[c],s<0)throw ce();u=u+e[c-1]<<1,t[c]=u,r[c]=l,l+=e[c],o=l}if(s>0&&o>1)throw ce();let i=new Uint16Array(o),a=new Uint16Array(1<<lr);for(let c=0;c<n.length;c++){let u=n[c];if(u===0)continue;let l=t[u];if(t[u]=l+1,i[r[u]]=c,r[u]=r[u]+1,u>lr)continue;let d=0;for(let f=0;f<u;f++)d|=(l>>f&1)<<u-1-f;for(;d<1<<lr;d+=1<<u)a[d]=c<<4|u}return{fast:a,count:e,symbols:i}}var gi;function Ku(){return gi??={lengths:wt(new Uint8Array(288).map((n,e)=>e<144?8:e<256?9:e<280?7:8)),distances:wt(new Uint8Array(32).fill(5))},gi}var pn=class{bytes;at;hold=0;have=0;constructor(e,t){this.bytes=e,this.at=t}fill(){for(;this.have<=16;)this.hold|=(this.at<this.bytes.length?this.bytes[this.at]:0)<<this.have,this.at++,this.have+=8}drop(e){if(this.hold>>>=e,this.have-=e,this.at-(this.have>>3)>this.bytes.length)throw ce()}take(e){this.fill();let t=this.hold&(1<<e)-1;return this.drop(e),t}symbol(e){this.fill();let t=e.fast[this.hold&(1<<lr)-1];if(t!==0)return this.drop(t&15),t>>4;for(let r=1,s=0,o=0,i=0;r<16;r++){s|=this.hold>>r-1&1;let a=e.count[r];if(s-o<a)return this.drop(r),e.symbols[i+s-o];i+=a,o=o+a<<1,s<<=1}throw ce()}bytesOf(e){let t=this.wholeByte();if(t+e>this.bytes.length)throw ce();return this.at=t+e,this.bytes.subarray(t,t+e)}wholeByte(){return this.at-=this.have>>3,this.hold=0,this.have=0,this.at}};function*qu(n,e){let[t=0,r=0]=n;if(n.length<6||(t&15)!==8||t>>4>7||(t*256+r)%31!==0||(r&32)!==0)throw ce();let s=new Uint8Array(e),o=new pn(n,2),i=0,a=pi;for(let c=!1;!c;){i>=a&&(yield,a=i+pi),c=o.take(1)===1;let u=o.take(2);if(u===0){let[d,f,p,g]=o.bytesOf(4),h=d|f<<8;if((h^65535)!==(p|g<<8))throw ce();if(i+h>e)throw mn();s.set(o.bytesOf(h),i),i+=h;continue}if(u===3)throw ce();let l=u===1?Ku():Yu(o);for(;;){let d=o.symbol(l.lengths);if(d<256){if(i>=e)throw mn();s[i++]=d;continue}if(d===256)break;let f=ui[d-257];if(f===void 0)throw ce();let p=ci[d-257]+o.take(f),g=o.symbol(l.distances),h=di[g];if(h===void 0)throw ce();let m=li[g]+o.take(h);if(m>i)throw ce();if(i+p>e)throw mn();for(let y=i+p;i<y;i++)s[i]=s[i-m]}}if(i!==e)throw new z("The picture file is damaged (part of the picture is missing).");if(hi(s)!==vt(o.bytesOf(4),0))throw ce();return s}var mn=()=>new z("The picture file is damaged (it holds more than the size of the picture says).");function Yu(n){let[e,t,r]=[n.take(5)+257,n.take(5)+1,n.take(4)+4];if(e>286||t>30)throw ce();let s=new Uint8Array(19);for(let a=0;a<r;a++)s[ju[a]]=n.take(3);let o=wt(s),i=new Uint8Array(e+t);for(let a=0;a<e+t;){let c=n.symbol(o);if(c<16){i[a++]=c;continue}if(c===16&&a===0)throw ce();let u=c===16?i[a-1]:0,l=c===16?3+n.take(2):c===17?3+n.take(3):11+n.take(7);if(a+l>e+t)throw ce();i.fill(u,a,a+l),a+=l}if(i[256]===0)throw ce();return{lengths:wt(i.subarray(0,e)),distances:wt(i.subarray(e))}}var fr=["cube","sphere","cylinder","cone","capsule"],Zu=8,gn=(n,e,t)=>n+(e-n)*t,ot=(n,e)=>[n[0]-e[0],n[1]-e[1],n[2]-e[2]],Si=(n,e)=>[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],dr=n=>Math.hypot(n[0],n[1],n[2]),Ai=n=>{let e=dr(n);return e>0?[n[0]/e,n[1]/e,n[2]/e]:[0,1,0]};function Ei(n){let e=t=>Number.parseInt(n.slice(t,t+2),16);return[e(1),e(3),e(5),n.length>7?e(7):255]}var bn=class{corners=[];indices=[];add(e){let t=e.filter((o,i)=>dr(ot(o.p,e[(i+1)%e.length].p))>1e-9);if(t.length<3)return;let r=Pi(t);if(dr(r)<1e-12)return;let s=this.corners.length;for(let o of t)this.corners.push({p:o.p,uv:o.uv,n:o.n??Ai(r)});for(let o=2;o<t.length;o++)this.indices.push(s,s+o-1,s+o)}pack(e,t=[]){let r=Ei(t[0]??"#ffffff"),s=t[1]===void 0?r:Ei(t[1]),o=36/4,i=new ArrayBuffer(this.corners.length*36),a=new Float32Array(i),c=new Uint8Array(i);return this.corners.forEach(({p:u,n:l,uv:d},f)=>{a.set([...u,...l,...d],f*o);let p=Math.min(Math.max(u[1]/e+.5,0),1);for(let g=0;g<4;g++)c[f*36+32+g]=Math.round(gn(s[g],r[g],p))}),{vertices:a,indices:new Uint16Array(this.indices)}}};function Pi([n,e,t,r]){return!n||!e||!t?[0,0,0]:r?Si(ot(t.p,n.p),ot(r.p,e.p)):Si(ot(e.p,n.p),ot(t.p,n.p))}function yn(n,e={}){let{size:t=[1,1,1],segments:r=Zu,smooth:s=!1,colors:o}=e,i=e.taper??(n==="cone"?[0,0]:[1,1]),[,a]=t,c=(l,d,f)=>{let p=d+.5;return[l*t[0]*gn(1,i[0],p),d*a,f*t[2]*gn(1,i[1],p)]},u=new bn;return n==="cube"?Ju(u,c):tl(u,c,Qu(n,t,r),r,s),u.pack(a,o)}function Ju(n,e){let t=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]];for(let[r,s,o]of t){let i=(a,c)=>{let[u,l,d]=[0,1,2].map(f=>(r[f]+s[f]*a+o[f]*c)/2);return{p:e(u,l,d),uv:[(a+1)/2,(1-c)/2]}};n.add([i(-1,-1),i(1,-1),i(1,1),i(-1,1)])}}function Qu(n,[e,t,r],s){if(n==="cylinder"||n==="cone")return[{y:-.5,width:0},{y:-.5,width:1,edge:!0},{y:.5,width:1,edge:!0},{y:.5,width:0}];let o=Math.max(1,Math.round(s/4)),i=n==="sphere"?.5:Math.min(Math.min(e,r)/2/t,.5),a=[];for(let u=0;u<=o;u++){let l=u/o*(Math.PI/2);a.push({y:-.5+i*(u===o?1:1-Math.cos(l)),width:u===0?0:Math.sin(l)})}let c=a.map(({y:u,width:l})=>({y:-u,width:l})).reverse();return[...a,...i<.5?c:c.slice(1)]}function el(n){let e=Array.from({length:n},(i,a)=>{let c=(a-.5)/n*Math.PI*2;return[Math.sin(c),-Math.cos(c)]}),t=i=>{let a=e.map(l=>l[i]),[c,u]=[Math.min(...a),Math.max(...a)];return l=>(l-c)/(u-c)-.5},[r,s]=[t(0),t(1)],o=e.map(i=>[r(i[0]),s(i[1])]);return[...o,o[0]]}function tl(n,e,t,r,s){let o=el(r),i=t.map(({y:h,width:m})=>o.map(([y,w])=>e(y*m,h,w*m))),a=h=>t[h].y===t[h+1].y,c=i.slice(1).map((h,m)=>a(m)?0:dr(ot(h[0],i[m][0]))),u=c.reduce((h,m)=>h+m,0),l=i.map((h,m)=>1-c.slice(0,m).reduce((y,w)=>y+w,0)/u),d=(h,m)=>{let y=(w,b)=>{let x=i[w][b],[v,E]=o[b],{width:k}=t[w];return{p:x,uv:a(h)?[.5+v*k,.5+E*k*(h===0?-1:1)]:[1-b/r,l[w]]}};return[y(h,m+1),y(h,m),y(h+1,m),y(h+1,m+1)]},f=t.length-1,p=Array.from({length:f},(h,m)=>Array.from({length:r},(y,w)=>Pi(d(m,w)))),g=(h,m,y)=>{let w=t[h].edge?[y]:[h-1,h].filter(v=>v>=0&&v<f),b=[0,0,0],x=t[h].width===0;for(let v of w)for(let E of x?o.slice(1).keys():[(m+r-1)%r,m%r]){let k=p[v][E];for(let _=0;_<3;_++)b[_]=b[_]+k[_]}return Ai(b)};for(let h=0;h<f;h++)for(let m=0;m<r;m++){let y=d(h,m);if(s)for(let[w,[b,x]]of[[h,m+1],[h,m],[h+1,m],[h+1,m+1]].entries())y[w].n=g(b,x,h);n.add(y)}}var ki=n=>n.grid?.frames??n.rects?.length??0;function Ti(n,e){if(n.grid){let{cell:a,columns:c,frames:u}=n.grid,[l,d]=n.grid.origin??[0,0],f=l+Math.min(c,u)*a[0],p=d+Math.ceil(u/c)*a[1];return f<=e.width&&p<=e.height?void 0:`${u} frames of ${a[0]}x${a[1]}, ${c} to a row, starting at ${l},${d}, need ${f}x${p} pixels`}let t=(n.rects??[]).findIndex(([a,c,u,l])=>a+u>e.width||c+l>e.height);if(t<0)return;let[r,s,o,i]=n.rects[t];return`frame ${t} (${o}x${i} at ${r},${s}) reaches ${r+o}x${s+i}`}function Ri(n,e){let t=new Map(Object.entries(e).map(([s,o])=>[Number.parseInt(s.slice(1),16),Number.parseInt(o.slice(1),16)])),r=n.data.slice();for(let s=0;s<r.length;s+=4){let o=t.get(r[s]<<16|r[s+1]<<8|r[s+2]);o!==void 0&&(r[s]=o>>16,r[s+1]=o>>8&255,r[s+2]=o&255)}return{...n,data:r}}var ve=n=>({type:"image",create:n}),it=n=>({type:"mesh",create:n}),wn=new Map([["builtin:hero",ve(Io)],["builtin:tiles",ve(Co)],["builtin:level",ve(Wo)],["builtin:coin",ve(Vo)],["builtin:flag",ve(zo)],["builtin:font",ve(Xo)],["builtin:letters",ve(Zo)],["builtin:banner",ve(jo)],["builtin:particles",ve(Ko)],["builtin:crate",ve(Oo)],["builtin:checker",ve(Go)],["builtin:cube",it(()=>To())],["builtin:plane",it(()=>Ro(16,16))],["builtin:gem",it(ti)],["builtin:disc",it(()=>ri(16))],...fr.filter(n=>n!=="cube").map(n=>[`builtin:${n}`,it(()=>yn(n))])]);function rl(n){return fr.find(e=>n===`builtin:${e}`)}function nl({source:n,shape:e}){let t=wn.get(n);if(t?.type!=="mesh")throw new Error(t?"is an image, not a mesh":`there is no mesh "${n}"`);if(!e)return t.create();let r=rl(n);if(!r)throw new Error(`${n} has no shape to change; these have: ${fr.map(s=>`builtin:${s}`).join(", ")}`);return yn(r,e)}function sl(n,{bones:e}){let t=n.joints??[];if(!(t.length===e.length&&t.every((r,s)=>r===e[s])))return`the model bends with ${e.length} bones, and the project names ${t.length===e.length?"others":t.length}: bring the figure in again`}function _i(n){let e=n.length+1;return n.map((t,r)=>[r+1,...t.kind==="atlas"?Object.keys(t.palettes??{}).map(()=>e++):[]])}function Mi(n,e,[t=0,...r],{picture:s,model:o}){let i=`asset "${e.id}" (${e.source})`,a=s?ve(()=>s):o?it(()=>o.mesh):wn.get(e.source);if(!a&&e.source.startsWith("assets/"))throw new Error(`${i}: the ${e.kind==="mesh"?"model":"picture"} is not there`);if(!a)throw new Error(`${i}: unknown source; built-in sources are ${[...wn.keys()].join(", ")}`);try{if(e.kind==="mesh"){let d=o&&sl(e,o);if(d)throw new Error(d);let f=o?o.mesh:nl(e);return n.createMesh(t,f),f.vertices.byteLength+f.indices.byteLength+(f.skin?.bends.byteLength??0)}if(a.type!=="image")throw new Error(`is a mesh, not an image for a ${e.kind}`);if(e.kind!=="atlas"){let d=a.create();return n.createTexture(t,{image:d,repeat:e.repeat??!0}),Math.ceil(d.data.byteLength*4/3)}if(ki(e)===0)throw new Error("atlas has no frames (a grid or a list of rects)");let c=a.create(),u=Ti(e,c);if(u)throw new Error(`${u}, and the picture is ${c.width}x${c.height}`);n.createAtlas(t,{image:c});let l=Object.keys(e.palettes??{}).sort();return l.forEach((d,f)=>{n.createAtlas(r[f],{image:Ri(c,e.palettes?.[d]??{})})}),c.data.byteLength*(1+l.length)}catch(c){throw new Error(`${i}: ${c instanceof Error?c.message:String(c)}`)}}function Ui(n){if(n.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(n))return;let e=atob(n),t=new Uint8Array(e.length);for(let r=0;r<e.length;r++)t[r]=e.charCodeAt(r);return t}var hr=class{stepMs;maxStepsPerFrame;paused=!1;timeScale=1;droppedMs=0;accumulator=0;last;pendingSingle=0;constructor(e){if(!(e.stepHz>0))throw new RangeError(`stepHz must be positive, got ${e.stepHz}`);if(!(e.maxStepsPerFrame>=1))throw new RangeError(`maxStepsPerFrame must be at least 1, got ${e.maxStepsPerFrame}`);this.stepMs=1e3/e.stepHz,this.maxStepsPerFrame=Math.floor(e.maxStepsPerFrame)}advance(e){let t=this.last;if(this.last=e,t===void 0)return{steps:0,alpha:1};if(this.paused){let o=this.pendingSingle;return this.pendingSingle=0,{steps:o,alpha:1}}let r=Math.max(0,e-t)*Math.max(0,this.timeScale);this.accumulator+=r;let s=Math.floor((this.accumulator+1e-6)/this.stepMs);return this.accumulator=Math.max(0,this.accumulator-s*this.stepMs),s>this.maxStepsPerFrame&&(this.droppedMs+=(s-this.maxStepsPerFrame)*this.stepMs,s=this.maxStepsPerFrame),{steps:s,alpha:Math.min(1,this.accumulator/this.stepMs)}}stepOnce(){this.paused&&this.pendingSingle++}resetTiming(){this.last=void 0,this.accumulator=0}};var J={gone:0,there:1,pressed:2},ol=8,Bi=127,Li=.2,il=.5,at={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,Select:8,Start:9,LS:10,RS:11,DPadUp:12,DPadDown:13,DPadLeft:14,DPadRight:15,Home:16},al={LeftStick:[0,1],RightStick:[2,3]};function xn(n,e){return Object.hasOwn(n,e)?n[e]:void 0}var Sn={move:{axis:{left:["ArrowLeft","KeyA"],right:["ArrowRight","KeyD"],up:["ArrowUp","KeyW"],down:["ArrowDown","KeyS"]},gamepad:["LeftStick","DPad"]},look:{axis:{left:["KeyJ"],right:["KeyL"],up:["KeyI"],down:["KeyK"]},gamepad:["RightStick"]},jump:{keys:["Space","KeyZ"],gamepad:["A"]},attack:{keys:["KeyX"],gamepad:["X"]},interact:{keys:["KeyE"],gamepad:["Y"]},confirm:{keys:["Enter"],gamepad:["Start"]},cancel:{keys:["Backspace"],gamepad:["B"]},pause:{keys:["KeyP","Escape"],gamepad:["Select"]}},cl=/^(Key[A-Z]|Digit\d|Arrow(Left|Right|Up|Down)|F\d{1,2}|Numpad\w+|(Shift|Control|Alt|Meta)(Left|Right)|Space|Enter|Escape|Tab|Backspace|Delete|Insert|Home|End|Page(Up|Down)|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|ContextMenu|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl\w+|Lang\d|Convert|NonConvert|KanaMode)$/,Ii=n=>n==="move"||n==="look";function Ci(n){return Object.keys(n?.actions??Sn).filter(e=>!Ii(e))}function En(n){return n?.pointer===!0||Object.entries(n?.actions??{}).some(([e,t])=>!Ii(e)&&t.pointer===!0)}function An(n){return En(n.settings?.input)?"game":[...(n.scenes??[]).flatMap(t=>t.entities??[]),...n.prefabs??[]].some(t=>t.components?.DialoguePlayer!==void 0)&&"dialogue"}function Oi(n,e,t){for(let r of e)cl.test(r)||t.push(`${n}: "${r}" is not the name of a key, so it does nothing (names are like KeyW, ArrowUp, Space)`)}function Fi(n,e,t){let r={left:[],right:[],up:[],down:[]};if(e?.keys&&e.keys.length>0)if(e.keys.length===4){let[i,a,c,u]=e.keys;r.left.push(i),r.right.push(a),r.up.push(c),r.down.push(u)}else t.push(`${n}: "keys" needs exactly four entries (left, right, up, down) and was ignored; use "axis" for per-direction keys`);for(let i of["left","right","up","down"])r[i].push(...e?.axis?.[i]??[]);Oi(n,Object.values(r).flat(),t);let s=[],o=!1;for(let i of e?.gamepad??[]){let a=xn(al,i);a?s.push(a):i==="DPad"?o=!0:t.push(`${n}: gamepad "${i}" is not LeftStick, RightStick or DPad and was ignored`)}return{left:new Set(r.left),right:new Set(r.right),up:new Set(r.up),down:new Set(r.down),sticks:s,dpad:o}}function Gi(n,e=En(n)&&"game"){let t=n?.actions??Sn,r=[],s=[];for(let a of Ci(n)){let c=t[a]??{},u=[];for(let l of c.gamepad??[]){let d=xn(at,l);d===void 0?r.push(`${a}: gamepad "${l}" is not a standard gamepad button and was ignored`):u.push(d)}Oi(a,c.keys??[],r),s.push({name:a,bit:s.length,keys:new Set(c.keys??[]),pads:u,pointer:c.pointer===!0})}if(s.length>32)throw new Error(`${s.length} button actions; at most 32 fit the step input`);let[o,i]=[Fi("move",t.move,r),Fi("look",t.look,r)];return{buttons:s,move:o,look:i,pointer:e,warnings:r}}function vn(n){return Number.isFinite(n)?Math.round(Math.max(-1,Math.min(1,n))*Bi):0}function Ni(n,e,t=Li){let r=Math.hypot(n,e);if(!(r>t))return[0,0];let s=Math.min(1,(r-t)/(1-t))/r;return[n*s,e*s]}function mr(){try{return navigator.getGamepads?.()??[]}catch{return[]}}var Di=(n,e,t)=>{let r=0;for(let s of t)e.has(s)?r=1:n.has(s)&&(r=-1);return r},xt=class{bindings;onPress;held=new Set;keyBits=new Map;axisKeys=new Set;latched=0;padButtons=0;padMove=[0,0];padLook=[0,0];padDpad=[0,0];touchButtons=0;touchMove=[0,0];pointer=[0,0,J.gone];pointerEdges=[];pointerBits=0;gamepads;constructor(e,t={}){this.bindings=Gi(e,t.pointer),this.gamepads=t.gamepads??mr;for(let r of this.bindings.buttons){for(let s of r.keys)this.keyBits.set(s,(this.keyBits.get(s)??0)|1<<r.bit);r.pointer&&(this.pointerBits|=1<<r.bit)}for(let r of[this.bindings.move,this.bindings.look])for(let s of[r.left,r.right,r.up,r.down])for(let o of s)this.axisKeys.add(o)}isBound(e){return this.keyBits.has(e)||this.axisKeys.has(e)}keyDown(e){if(!this.held.has(e)){this.held.add(e);let t=this.keyBits.get(e)??0;this.latched|=t,this.notify(t)}return this.isBound(e)}keyUp(e){return this.held.delete(e),this.isBound(e)}clearLatched(){this.latched=0,this.pointerEdges=[]}releaseKeys(){this.held.clear()}releaseAll(){this.releaseKeys(),this.latched=0,this.touchButtons=0,this.touchMove=[0,0],this.pointer=[this.pointer[0],this.pointer[1],J.gone],this.pointerEdges=[]}setTouchButton(e,t){let r=1<<e;t&&!(this.touchButtons&r)&&(this.latched|=r,this.notify(r)),this.touchButtons=t?this.touchButtons|r:this.touchButtons&~r}setPointer(e,t,r){let s=this.pointer[2]===J.pressed!=(r===J.pressed);this.pointer=[e,t,r],!(!s||!this.bindings.pointer)&&(this.pointerEdges.push(this.pointer),this.pointerEdges.length>ol&&this.pointerEdges.splice(0,2),r===J.pressed&&this.notify(this.pointerBits))}setTouchMove(e,t){this.touchMove=[e,t]}poll(){let e=this.gamepads().find(i=>i?.connected===!0);if(!e){this.padButtons=0,this.padMove=[0,0],this.padLook=[0,0],this.padDpad=[0,0];return}let t=i=>{let a=e.buttons[i];return a!==void 0&&(a.pressed||a.value>il)},r=0;for(let i of this.bindings.buttons)i.pads.some(t)&&(r|=1<<i.bit);let s=r&~this.padButtons;this.latched|=s,this.padButtons=r,this.notify(s);let o=i=>{let a=0,c=0;for(let[u,l]of i.sticks){let[d,f]=Ni(e.axes[u]??0,-(e.axes[l]??0));a+=d,c+=f}return[a,c]};this.padMove=o(this.bindings.move),this.padLook=o(this.bindings.look),this.padDpad=[(t(at.DPadRight)?1:0)-(t(at.DPadLeft)?1:0),(t(at.DPadUp)?1:0)-(t(at.DPadDown)?1:0)]}sample(){let e=this.padButtons|this.touchButtons,t=this.pointerEdges.shift()??this.pointer;for(let i of this.held)e|=this.keyBits.get(i)??0;let r=(e|this.latched)>>>0;this.latched=0;let[s,o]=[this.axis(this.bindings.move,this.padMove,this.touchMove),this.axis(this.bindings.look,this.padLook,[0,0])];return this.bindings.pointer?{buttons:r,move:s,look:o,pointer:t}:{buttons:r,move:s,look:o}}axis(e,t,r){let s=this.held,o=Di(e.left,e.right,s)+t[0]+r[0],i=Di(e.down,e.up,s)+t[1]+r[1];return e.dpad&&(o+=this.padDpad[0],i+=this.padDpad[1]),[vn(o),vn(i)]}notify(e){if(!(!e||!this.onPress))for(let t of this.bindings.buttons)e&1<<t.bit&&this.onPress(t.name)}},ul={ArrowLeft:"\u2190",ArrowRight:"\u2192",ArrowUp:"\u2191",ArrowDown:"\u2193"},Pn=n=>xn(ul,n)??n.replace(/^Key/,"").replace(/^Digit/,"");function $i(n){let e=n.settings.render2d;return[e?.virtualWidth??320,e?.virtualHeight??240]}function Wi(n,e,t){let r=n.getBoundingClientRect(),s=e.picture()??{x:0,y:0,width:n.width,height:n.height},o=((t.clientX-r.left)/(r.width||1)*n.width-s.x)/(s.width||1),i=((t.clientY-r.top)/(r.height||1)*n.height-s.y)/(s.height||1),a=(c,u)=>Math.min(u-1,Math.max(0,Math.floor(c*u)));return{x:a(o,e.size[0]),y:a(i,e.size[1]),inside:o>=0&&o<1&&i>=0&&i<1}}function Vi(n,e,t,r){let{x:s,y:o}=Wi(n,t,r);e.setPointer(s,o,J.pressed),e.setPointer(s,o,J.gone)}function zi(n,e,t){let r,s=[0,0],o=m=>{let y=Wi(n,t,m);return s=[y.x,y.y],y},i=m=>{r!==void 0&&e.setPointer(s[0],s[1],J.gone);let{x:y,y:w}=o(m);r=m.pointerId;try{n.setPointerCapture(m.pointerId)}catch{}e.setPointer(y,w,J.pressed)},a=m=>{let{x:y,y:w,inside:b}=o(m);r=void 0,e.setPointer(y,w,m.pointerType==="mouse"&&b&&m.type!=="pointercancel"?J.there:J.gone)},c=m=>{m.button===0&&(n.focus({preventScroll:!0}),i(m))},u=m=>{if(m.pointerType==="mouse"&&m.button===0){m.buttons&1?i(m):m.pointerId===r&&a(m);return}if(r!==void 0&&m.pointerId!==r||r===void 0&&m.pointerType!=="mouse")return;let{x:y,y:w,inside:b}=o(m);r!==void 0?e.setPointer(y,w,J.pressed):e.setPointer(y,w,b?J.there:J.gone)},l=m=>{m.pointerId===r&&a(m)},d=m=>{r===void 0&&m.pointerType==="mouse"&&e.setPointer(s[0],s[1],J.gone)},f=()=>{r=void 0},p=m=>{m.pointerType!=="mouse"&&m.preventDefault()},g=n.style.touchAction;n.style.touchAction="none";let h=[["pointerdown",c],["pointermove",u],["pointerup",l],["pointercancel",l],["pointerleave",d],["contextmenu",p]];for(let[m,y]of h)n.addEventListener(m,y);return window.addEventListener("blur",f),()=>{for(let[m,y]of h)n.removeEventListener(m,y);window.removeEventListener("blur",f),n.style.touchAction=g,e.setPointer(s[0],s[1],J.gone)}}function Hi(n){let[e,t,r]=n.pointer??[0,0,J.gone];return[n.buttons|0,n.move[0],n.move[1],n.look[0],n.look[1],e,t,r]}var Xi={time:350,way:10};function pr(n,e){return Object.assign(n.style,e),n}function ji(n,e,t={}){let r=t.radius??56,s=t.actions??e.bindings.buttons.filter(h=>h.name!=="pause").map(h=>h.name),o=e.bindings.buttons.filter(h=>s.includes(h.name)).slice(0,3),i=pr(document.createElement("div"),{position:"absolute",inset:"0",pointerEvents:"none",userSelect:"none",touchAction:"none"});i.className="r32-touch";let a=pr(document.createElement("div"),{position:"absolute",left:"0",top:"0",bottom:"0",width:"50%",pointerEvents:"auto",touchAction:"none"}),c=pr(document.createElement("div"),{position:"absolute",width:"48px",height:"48px",margin:"-24px 0 0 -24px",borderRadius:"50%",background:"rgba(255,255,255,0.35)",border:"2px solid rgba(255,255,255,0.7)",display:"none"});a.appendChild(c);let u=-1,l=[0,0],d=0,f=!1,p=(h,m)=>{c.style.left=`${h}px`,c.style.top=`${m}px`};a.addEventListener("pointerdown",h=>{if(u!==-1)return;u=h.pointerId,a.setPointerCapture(h.pointerId);let m=a.getBoundingClientRect();l=[h.clientX-m.left,h.clientY-m.top],d=h.timeStamp,f=!0,c.style.display="block",p(l[0],l[1]),h.preventDefault()}),a.addEventListener("pointermove",h=>{if(h.pointerId!==u)return;let m=a.getBoundingClientRect(),y=(h.clientX-m.left-l[0])/r,w=(h.clientY-m.top-l[1])/r,b=Math.hypot(y,w);b*r>Xi.way&&(f=!1),b>1&&(y/=b,w/=b),p(l[0]+y*r,l[1]+w*r),e.setTouchMove(y,-w)});let g=h=>{h.pointerId===u&&(u=-1,c.style.display="none",e.setTouchMove(0,0),f&&h.type==="pointerup"&&h.timeStamp-d<Xi.time&&t.onTap?.(h))};return a.addEventListener("pointerup",g),a.addEventListener("pointercancel",g),i.appendChild(a),o.forEach((h,m)=>{let y=pr(document.createElement("div"),{position:"absolute",right:`${16+m%2*72}px`,bottom:`${16+m*44}px`,width:"64px",height:"64px",borderRadius:"50%",background:"rgba(255,255,255,0.3)",border:"2px solid rgba(255,255,255,0.7)",color:"#fff",font:"12px system-ui, sans-serif",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",touchAction:"none"});y.textContent=t.label?.(h.name)??h.name;let w=()=>e.setTouchButton(h.bit,!1);y.addEventListener("pointerdown",b=>{y.setPointerCapture(b.pointerId),e.setTouchButton(h.bit,!0),b.preventDefault()}),y.addEventListener("pointerup",w),y.addEventListener("pointercancel",w),i.appendChild(y)}),n.appendChild(i),()=>{e.setTouchMove(0,0);for(let h of o)e.setTouchButton(h.bit,!1);i.remove()}}var Ye=()=>matchMedia("(pointer: coarse)").matches;function kn(n,e,t,r,s={}){let{canvas:o}=e,{pointer:i}=t.bindings,a={size:$i(r),picture:()=>e.picture},c=[];return i&&c.push(zi(o,t,a)),i!=="game"&&(s.always||Ye())&&c.push(ji(n,t,{...s.actions&&{actions:s.actions.filter(u=>u!=="pause")},...s.label&&{label:s.label},...i&&{onTap:u=>Vi(o,t,a,u)}})),()=>{for(let u of c.splice(0))u()}}var ll=["Space","Enter","NumpadEnter"];function Ki(n,e=window){let t=o=>{let i=o.target;return i===null?!1:i.tagName==="BUTTON"||i.tagName==="SUMMARY"?ll.includes(o.code):i.tagName==="INPUT"||i.tagName==="SELECT"||i.tagName==="TEXTAREA"||i.isContentEditable===!0},r=o=>{o.metaKey&&n.releaseKeys(),!(t(o)||o.ctrlKey||o.metaKey||o.altKey)&&n.keyDown(o.code)&&o.preventDefault()},s=o=>{n.keyUp(o.code)&&!t(o)&&o.preventDefault()};return e.addEventListener("keydown",r),e.addEventListener("keyup",s),()=>{e.removeEventListener("keydown",r),e.removeEventListener("keyup",s)}}var St=class{clock;port;screen;input;opts;running=!1;generation=0;settled=Promise.resolve();raf=0;dirty=!0;held=!1;detach=[];constructor(e,t,r,s={}){this.port=e,this.screen=t,this.input=r,this.opts=s,this.clock=new hr({stepHz:e.stepHz,maxStepsPerFrame:e.maxStepsPerFrame});let o=s.pauseAction===void 0?"pause":s.pauseAction;r.onPress=o?i=>{i===o&&this.setPaused(!this.clock.paused)}:void 0}get paused(){return this.clock.paused}setPaused(e){this.clock.paused!==e&&(this.clock.paused=e,this.input.clearLatched(),this.quiet(),this.opts.onPauseChange?.(e))}hold(e){this.held!==e&&(this.held=e,this.input.clearLatched(),this.clock.resetTiming(),this.dirty=!0,this.quiet())}quiet(){this.opts.sound?.setPaused(!this.running||this.clock.paused||this.held||document.visibilityState==="hidden")}stepOnce(){this.clock.stepOnce()}requestRedraw(){this.dirty=!0}async frame(e){this.input.poll();let{steps:t,alpha:r}=this.clock.advance(e),s=[];for(let u=0;u<t;u++)s.push(this.input.sample());let o=t===0&&this.clock.paused&&!this.dirty,i=await this.port.advance(s,o?void 0:r);i.scene!==void 0&&(this.screen.enter?.(i.scene),this.opts.sound?.enter?.(i.scene)),i.heard&&this.opts.sound?.hear(i.heard),i.record!==void 0&&this.opts.onRecord?.(i.record);let a={steps:t,alpha:r,tick:i.tick,packetBytes:0,stats:void 0,stepMs:i.stepMs,packetMs:i.packetMs};if(!i.packet)return a;a.packetBytes=i.packet.byteLength;let c=await this.screen.render(i.packet);if(c.ok)a.stats=c.stats,this.dirty=!1;else if(!c.lost)throw new Error(`frame rejected: ${c.error}`);return a}start(){if(this.running)return;this.running=!0;let e=++this.generation,t=()=>this.running&&this.generation===e;this.clock.resetTiming(),this.quiet(),this.dirty=!0;let r=async i=>{if(!t()||(await this.settled,!t()))return;if(this.held){this.raf=requestAnimationFrame(r);return}let a=this.frame(i);this.settled=a.then(()=>{},()=>{});try{let c=await a;if(!t())return;this.opts.onFrame?.(c)}catch(c){if(!t())return;this.stop(),this.opts.onError?.(c instanceof Error?c:new Error(String(c)));return}t()&&(this.raf=requestAnimationFrame(r))};this.raf=requestAnimationFrame(r);let s=()=>{this.input.releaseAll(),this.clock.resetTiming(),this.quiet()},o=()=>this.input.releaseAll();document.addEventListener("visibilitychange",s),window.addEventListener("blur",o),this.detach.push(Ki(this.input),()=>document.removeEventListener("visibilitychange",s),()=>window.removeEventListener("blur",o))}stop(){this.running=!1,this.generation++,this.quiet(),cancelAnimationFrame(this.raf);for(let e of this.detach.splice(0))e();this.input.releaseAll()}};var xe={from:440,at:0,attack:.005,hold:0,fall:.2,volume:.5,duty:.5};var ct=600;var dl=6,fl=4,Tn=n=>n.loop??(n.group==="music"||n.group==="ambience");var Rn=n=>60/(n.tempo*(n.steps??fl)),_n=n=>n.flatMap(e=>e.split(" ").filter(t=>t!==""&&t!=="|")),qi=n=>Math.max(...n.tracks.map(e=>_n(e.notes).length))*Rn(n),hl={C:0,D:2,E:4,F:5,G:7,A:9,B:11},ml={"":0,"#":1,b:-1,t:.5,d:-.5},pl=/^(?:x|([A-G])([#btd]?)([0-8]))([!?]?)$/;function gl(n){let e=pl.exec(n);if(!e)return;let t=e[4]==="!"?1.3:e[4]==="?"?.6:1;return e[1]===void 0?{loudness:t}:{pitch:(hl[e[1]]??0)+(ml[e[2]??""]??0)+(Number(e[3])-4)*12,loudness:t}}function Yi(n){if(n==="-"||n===".")return[];let e=n.split(",").map(gl);return e.length<=dl&&e.every(t=>t!==void 0)?e:void 0}var re=class extends Error{name="SoundFileError"},gr=n=>new DataView(n.buffer,n.byteOffset,n.byteLength),ue=(n,e,t)=>[...t].every((r,s)=>n[e+s]===r.charCodeAt(0)),ta=(...n)=>{let e=new Uint8Array(n.reduce((r,s)=>r+s.length,0)),t=0;for(let r of n)e.set(r,t),t+=r.length;return e},Zi=64,br=class{format="wav";kind=0;channels=0;rate=0;bits=0;from=0;to=0;size=0;at=12;about=[0,0];get width(){return this.bits/8*this.channels}get samples(){return this.from?Math.floor((this.to-this.from)/this.width):0}get seconds(){return this.from?this.samples/this.rate:0}read(e,t){let r=gr(e);for(;!this.from&&this.at+8<=e.length;){let s=r.getUint32(this.at+4,!0),o=this.at+8;if(ue(e,this.at,"data"))this.check(),this.from=o,this.size=s;else{if(o+s>e.length&&!t)return;if(ue(e,this.at,"fmt ")&&s>=16&&o+16<=e.length){let i=r.getUint16(o,!0);this.kind=i===65534&&s>=26&&o+26<=e.length?r.getUint16(o+24,!0):i,this.channels=r.getUint16(o+2,!0),this.rate=r.getUint32(o+4,!0),this.bits=r.getUint16(o+14,!0),this.about=[this.at,Math.min(e.length,o+s)]}this.at=o+s+s%2}}if(this.from)this.to=Math.min(e.length,this.from+this.size);else if(t)throw new re("There is no sound in the WAV file.")}check(){let{kind:e,bits:t,channels:r,rate:s}=this;if(!this.about[1])throw new re("The WAV file does not say what is in it.");if(!(e===1&&[8,16,24,32].includes(t))&&!(e===3&&[32,64].includes(t)))throw new re("This kind of WAV file cannot be read. Save it with 16 bits (PCM).");if(r<1||r>8||s<1e3||s>384e3)throw new re("The WAV file is damaged.")}cut(e,t,r){let s=Math.max(0,Math.floor(t*this.rate)-Zi),o=Math.min(this.samples,Math.ceil(r*this.rate)+Zi),i=e.subarray(this.from+s*this.width,this.from+o*this.width),a=e.subarray(...this.about),c=ta(new Uint8Array(12),a,new Uint8Array(8),i),u=gr(c),l=(d,f,p)=>{[...f].forEach((g,h)=>{u.setUint8(d+h,g.charCodeAt(0))}),u.setUint32(d+4,p,!0)};return l(0,"RIFF",c.length-8),[..."WAVE"].forEach((d,f)=>{u.setUint8(8+f,d.charCodeAt(0))}),l(12+a.length,"data",i.length),{file:c,begins:s/this.rate,ends:o/this.rate}}},bl=[44100,48e3,32e3],Ji={first:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],later:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]},Qi=529,ea={frames:10,bytes:1024};function Et(n,e){let[t=0,r=0,s=0,o=0]=n.subarray(e,e+4);if(t!==255||(r&224)!==224)return;let i=r>>3&3,a=bl[s>>2&3],c=(i===3?Ji.first:Ji.later)[s>>4];if(i===1||(r>>1&3)!==1||!a||!c)return;let u=i===3,l=u?a:i===2?a/2:a/4,d=o>>6===3;return{bytes:Math.floor((u?144:72)*c*1e3/l)+(s>>1&1),samples:u?1152:576,rate:l,channels:d?1:2,side:u?d?17:32:d?9:17}}function yl(n,e){let t=0;for(;ue(n,t,"ID3")&&t+10<=n.length;){let r=n.subarray(t+6,t+10).reduce((s,o)=>s*128+(o&127),0);t+=10+r+((n[t+5]??0)&16?10:0)}for(let r=t+65536;t<r;t++){if(t+4>n.length&&!e)return;if(t>=n.length)break;let s=Et(n,t);if(s){if(t+s.bytes+4>n.length&&!e)return;if(t+s.bytes>=n.length||Et(n,t+s.bytes))return t}}return-1}var yr=class{format="mp3";from=0;to=0;head;frames=[];samples=0;before=0;around=0;even=!0;over=!1;get rate(){return this.head?.rate??0}get channels(){return this.head?.channels??0}get seconds(){return this.head?Math.max(0,this.samples-(this.over?this.around:this.before))/this.head.rate:0}read(e,t){if(!this.head){let s=yl(e,t);if(s===void 0)return;if(this.head=s<0?void 0:Et(e,s),!this.head)throw new re("This is not an MP3 file, or it is damaged.");this.from=s,this.to=s+this.note(e,s,this.head)}let{head:r}=this;for(;this.to<e.length&&(t||this.to+9<=e.length);){let s=Et(e,this.to);if(s){if(this.to+s.bytes>e.length&&!t||this.to+s.bytes>e.length+1)break;this.frames.push(this.to),this.even&&=s.rate===r.rate&&s.samples===r.samples,this.samples+=s.samples*(r.rate/s.rate),this.to=Math.min(e.length,this.to+s.bytes)}else{if(ue(e,this.to,"TAG")||ue(e,this.to,"APETAGEX")||ue(e,this.to,"LYRICS"))break;this.to++}}this.over=t}note(e,t,r){let s=t+4+r.side;if(ue(e,t+36,"VBRI"))return r.bytes;if(!ue(e,s,"Xing")&&!ue(e,s,"Info"))return 0;let o=e[s+7]??0,i=s+8+(o&1?4:0)+(o&2?4:0)+(o&4?100:0)+(o&8?4:0),[a=0,c=0,u=0]=e.subarray(i+21,i+24);if(e[i]){let l=a*16+(c>>4);this.before=l+Qi,this.around=l+Math.max(Qi,(c&15)*256+u)}return r.bytes}cut(e,t,r){let{head:s,frames:o,before:i}=this;if(!s||!this.even)throw new re("The frames of this MP3 file are of different kinds.");let a=f=>(f*s.rate+i)/s.samples,c=Math.min(o.length,Math.ceil(a(r))),u=Math.min(c-1,Math.max(0,Math.floor(a(t)))),[l,d]=[u,o[u]??0];for(;u>0&&(l-u<ea.frames||d-o[u]<ea.bytes);)u--;return{file:e.slice(o[u],o[c]??this.to),begins:(u*s.samples-i)/s.rate,ends:(c*s.samples-i)/s.rate}}},wl=.3,vl=120;function xl(n,e){let t=n>>3,r=t<12?[10,20,40,60][t%4]:t<16?[10,20][t%2]:[2.5,5,10,20][t%4],s=[1,2,2,e&63][n&3];return(r??20)*s/1e3}var Mn=class{format="ogg";codec;channels=0;rate=0;most=0;serial;skip=0;longest=0;packets=0;whole=0;begins=!0;at=0;head=0;pages=[];get ends(){return this.pages.at(-1)?.ends??0}get seconds(){return this.rate?Math.max(0,this.ends-this.skip)/this.rate:0}read(e,t){let r="The OGG file is damaged.",s=gr(e);for(;this.at<e.length;){let{at:o}=this,i=o+27<=e.length&&o+27+e[o+26]<=e.length;if(!i&&!t)break;if(!i||!ue(e,o,"OggS")){if(this.packets>2)break;throw new re(r)}let a=e.subarray(o+27,o+27+e[o+26]),c=o+27+a.length+a.reduce((d,f)=>d+f,0);if(c>e.length)break;let u=s.getUint32(o+14,!0);if(this.serial!==void 0&&u!==this.serial)throw new re("The OGG file holds more than one piece of sound. Save it as one.");this.serial=u;let l=o+27+a.length;for(let d of a)this.begins&&d>0&&(this.packets===0?this.identify(e,l):this.most+=this.codec==="opus"?xl(e[l],e[l+1]??0):this.longest/2/this.rate,this.packets++),this.begins=d<255,this.begins&&this.whole++,l+=d;if(!this.head)this.whole>=(this.codec==="opus"?2:3)&&(this.head=c);else{let d=s.getInt32(o+10,!0),f=d>=0?d*2**32+s.getUint32(o+6,!0):0;this.pages.push({at:o,ends:Math.max(this.ends,f),most:this.most})}this.at=c}if(t&&!this.codec)throw new re(r);if(this.most>3*Math.max(this.seconds,ct))throw new re(`The OGG file unpacks to more than ${ct/60} minutes.`)}identify(e,t){let r=gr(e);if(ue(e,t,"OpusHead"))this.codec="opus",this.channels=e[t+9]??0,this.rate=48e3,this.skip=t+12<=e.length?r.getUint16(t+10,!0):0;else if(ue(e,t+1,"vorbis")&&e[t]===1&&t+30<=e.length)this.codec="vorbis",this.channels=e[t+11]??0,this.rate=r.getUint32(t+12,!0),this.longest=2**(e[t+28]>>4);else throw new re("This OGG file holds something else than Vorbis or Opus sound.");if(this.channels<1||this.channels>8||this.rate<8e3||this.rate>192e3)throw new re("The OGG file is damaged.")}cut(e,t,r){let{pages:s,rate:o,skip:i}=this,a=h=>h*o+i,c=a(t-wl),u=0;for(;u+1<s.length&&s[u].ends<=c;)u++;let l=u;for(;l+1<s.length&&s[l].ends<a(r);)l++;let[d,f]=[s[l],s[u-1]];if(!d||d.most-(f?.most??0)>vl)throw new re("A page of this OGG file holds too much.");let p=ta(e.subarray(0,this.head),e.subarray(s[u]?.at,s[l+1]?.at??this.at)),g=(d.ends-i)/o;return u===0?{file:p,begins:0,ends:g}:{file:p,ends:g}}};function Sl(n){return ue(n,0,"RIFF")&&ue(n,8,"WAVE")?"wav":ue(n,0,"OggS")?"ogg":ue(n,0,"ID3")||Et(n,0)?"mp3":void 0}var ra=12;function wr(n){let e=Sl(n);if(!e)throw new re("This is not a WAV, MP3 or OGG file.");return e==="wav"?new br:e==="mp3"?new yr:new Mn}var At=(n,e,t)=>n<t?n:e+(n-e)%Math.max(.001,t-e),vr=class{context;source;seconds;from;since;speed;constructor(e,t,r,{at:s,place:o,pitch:i,loopFrom:a,onOver:c}){this.context=e,this.seconds=t.duration,this.from=o,this.since=s,this.speed=i;let u=e.createBufferSource();u.buffer=t,u.playbackRate.value=i,a!==void 0&&(u.loop=!0,u.loopStart=a,u.loopEnd=t.duration),u.connect(r),u.onended=()=>{u.disconnect(),c()},u.start(s,a===void 0?o:At(o,a,t.duration)),this.source=u}place(e){return this.from+(e-this.since)*this.speed}left(){return this.source.loop?Number.POSITIVE_INFINITY:(this.seconds-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){let t=this.context.currentTime;this.from=this.place(t),this.since=t,this.speed=e,this.source.playbackRate.cancelScheduledValues(t),this.source.playbackRate.setTargetAtTime(e,t,.012)}stop(e){this.source.stop(e)}};var sa=20,oa=2,El=[0,1.5,4.5],ia=6,Pt=.01,Al=8,Pl=4,kl=3,ut=.03,xr=n=>Pt/Math.max(1,n),na=(n,e)=>Math.ceil(n*e-.001),Un=n=>El[n]??4.5+(n-2)*ia,Tl=n=>n<1.5?0:n<4.5?1:2+Math.floor((n-4.5)/ia),Sr=class{voices=new Set;loaded;context;events;abort=new AbortController;file=new Uint8Array(0);length=0;parts;complete=!1;over=!1;pieces=new Map;wanted=new Set;working=new Set;constructor(e,t,r){this.context=e,this.events=r,this.loaded=this.load(t)}get bytes(){let e=this.file.length;for(let{buffer:t}of this.pieces.values())e+=t.length*t.numberOfChannels*4;return e}get ready(){return this.pieces.size>0}get unpacking(){return this.working.size>0}get end(){return this.complete?Math.round((this.parts?.seconds??0)*this.context.sampleRate):void 0}piece(e){let{sampleRate:t}=this.context,r=Tl(e/t+2*Pt),s=this.pieces.get(r);if(!s){this.wanted.add(r),this.unpack(r);return}return this.pieces.delete(r),this.pieces.set(r,s),{...s,until:Math.round(Un(r+1)*t)}}get closed(){return this.over}close(){this.over=!0,this.abort.abort(),this.pieces.clear(),this.wanted.clear(),this.file=new Uint8Array(0)}async load(e){try{let t=await e(r=>this.take(r),this.abort.signal);if(this.closed)return;this.length===0&&t&&this.take(new Uint8Array(t)),this.file=this.file.slice(0,this.length),this.look(!0)}catch(t){this.fail(t)}}take(e){if(this.closed||this.complete)return;let t=this.length+e.length;if(t>this.file.length){let r=new Uint8Array(Math.max(t,2*this.file.length));r.set(this.file),this.file=r}this.file.set(e,this.length),this.length=t,this.look(!1)}look(e){let t=this.file.subarray(0,this.length);if((e||t.length>=ra)&&(this.parts??=wr(t)),this.parts?.read(t,e),this.complete=e,e&&this.end===0)throw new Error("there is no sound in the file");for(let r of this.wanted)this.unpack(r);if(e)for(let r of this.voices)r.fill();this.events.onGrow()}fail(e){if(!this.closed){this.close();for(let t of[...this.voices])t.stop(this.context.currentTime+ut);this.events.onFail(e instanceof Error?e:new Error(String(e)))}}async unpack(e){let{parts:t,complete:r,context:s}=this,o=Math.max(0,Un(e)-2*Pt),i=Un(e+1)+Pt;if(!(!t?.rate||this.closed||this.working.has(e)||t.seconds<i&&!r)&&(this.wanted.delete(e),!(o>=t.seconds))){this.working.add(e);try{let a=t.cut(this.file.subarray(0,this.length),o,Math.min(i,t.seconds)),c=await s.decodeAudioData(a.file.buffer);if(this.closed)return;let{sampleRate:u}=s,{begins:l,ends:d}=a,f=l!==void 0&&Math.abs((d-l)*u-c.length)<2,p=Math.round(f?l*u:d*u-c.length);if(p>o*u+2)throw new Error("this browser leaves something out when it unpacks a part of the file");this.pieces.set(e,{buffer:c,first:p});let g=1+kl*Math.max(1,this.voices.size);for(let h of this.pieces.keys()){if(this.pieces.size<=g)break;h!==0&&this.pieces.delete(h)}}catch(a){this.fail(a);return}finally{this.working.delete(e)}for(let a of this.voices)a.fill();this.events.onGrow(),this.events.onReady()}}},Er=class{context;sound;out;loopFrom;onOver;parts=[];from;when;far;soft;speed;constructor(e,t,r,{at:s,place:o,pitch:i,loopFrom:a,onOver:c}){let{sampleRate:u}=e;this.context=e,this.sound=t,this.out=r,this.loopFrom=a===void 0?void 0:Math.round(a*u),this.onOver=c,this.far=Math.round(o*u),this.from=this.far,this.when=Math.round(s*u),this.soft=this.far>0,this.speed=i,t.voices.add(this),this.fill()}place(e){let{sampleRate:t}=this.context,r=e*t,s=this.parts[0]?.place??this.far;for(let o of this.parts)o.when<=r&&(s=o.place+(Math.min(r,o.until)-o.when)*o.pitch);return s/t}left(){let{end:e}=this.sound;return this.loopFrom!==void 0||e===void 0?Number.POSITIVE_INFINITY:(e/this.context.sampleRate-this.place(this.context.currentTime))/this.speed}get pitch(){return this.speed}set pitch(e){this.speed=e;let{sampleRate:t,currentTime:r}=this.context,s=na(r+ut,t),o=this.parts.find(c=>c.until>s);if(!o)return;let i=Math.max(s,Math.ceil(o.when)),a=o.from+(i-o.when)*o.pitch;this.from=e===1?Math.round(a):a,this.far=o.place+this.from-o.from,this.when=i,this.soft=o.soft||i>o.when;for(let c of[...this.parts])c.when>=i?this.drop(c):c===o&&this.leave(c,i);this.fill()}stop(e){this.from=void 0;let{sampleRate:t}=this.context;for(let r of[...this.parts])r.when>=e*t?this.drop(r):r.source.stop(e);this.parts.length===0&&this.finish()}fill(){let{context:e,sound:t,parts:r,loopFrom:s}=this,{sampleRate:o,currentTime:i}=e;for(;this.from!==void 0&&(r.length<2||r.length<Pl&&this.when<(i+Al)*o);){let{end:a}=t;if(a!==void 0&&this.from>=a&&(this.from=s===void 0?void 0:Math.round(At(this.from,s<a?s:0,a)),this.from===void 0))break;let c=this.from,u=t.piece(c);if(!u)break;let l=a!==void 0&&a<=u.until+Pt*o,d=l?a:u.until;this.when<(i+ut/4)*o&&(this.when=na(i+ut,o));let f=(d-c)/this.speed;this.begin({when:this.when,until:this.when+f,from:c,place:this.far,pitch:this.speed,soft:this.soft},u,l),this.when+=f,this.far+=d-c,this.soft=!l,this.from=d}this.from===void 0&&r.length===0&&this.finish()}begin(e,t,r){let{context:s}=this,{sampleRate:o}=s,i=s.createBufferSource();i.buffer=t.buffer,i.playbackRate.value=e.pitch;let a=s.createGain(),[c,u,l]=[e.when/o,e.until/o,xr(e.pitch)];e.soft&&(a.gain.setValueAtTime(0,c),a.gain.linearRampToValueAtTime(1,c+l)),r||(a.gain.setValueAtTime(1,u),a.gain.linearRampToValueAtTime(0,u+l)),i.connect(a).connect(this.out),i.start(c,Math.max(0,e.from-t.first)/o),i.stop(r?u:u+l);let d={...e,source:i,loudness:a};i.onended=()=>{this.drop(d),this.fill()},this.parts.push(d)}drop(e){e.source.onended=null,e.source.stop(),e.source.disconnect(),e.loudness.disconnect();let t=this.parts.indexOf(e);t>=0&&this.parts.splice(t,1)}leave(e,t){let{sampleRate:r}=this.context,s=xr(this.speed),{gain:o}=e.loudness,i=e.soft?Math.min(1,(t-e.when)/r/xr(e.pitch)):1;o.cancelScheduledValues(e.when/r+(i<1?0:xr(e.pitch))+1e-6),i<1?o.linearRampToValueAtTime(i,t/r):o.setValueAtTime(1,t/r),o.linearRampToValueAtTime(0,t/r+s),e.until=t,e.source.stop(t/r+s)}finish(){this.sound.voices.delete(this)&&this.onOver(this.sound.closed)}};var K=32e3,Rl=16,_l=.02;function Ml(n){let e=n*2654435769>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/2147483648-1)}function Fn(n,e){if(n<e){let t=n/e;return t+t-t*t-1}if(n>1-e){let t=(n-1)/e;return t*t+t+t+1}return 0}var Ar=class{a=0;b=0;g=0;d=0;highPass;constructor(e){this.highPass=e}tune(e){this.g=Math.tan(Math.PI*Math.min(e,K*.49)/K),this.d=1/(1+this.g*(this.g+Math.SQRT2))}run(e){let t=(e-(this.g+Math.SQRT2)*this.a-this.b)*this.d,r=this.g*t+this.a,s=this.g*r+this.b;return this.a=this.g*t+r,this.b=this.g*r+s,this.highPass?t:s}},Dn=class{line;at=0;ring;constructor(e,t,r){let s=Math.ceil(K/e)+3;this.line=new Float32Array(s),this.ring=t;let o=0,i=0;for(let a=0;a<s;a++){let c=r();this.line[a]=(c+o)/2,o=c,i+=this.line[a]}for(let a=0;a<s;a++)this.line[a]=this.line[a]-i/s}run(e){let{line:t}=this,r=K/e,s=r-.5,o=Math.floor(s),i=s-o,a=f=>t[(this.at-f+2*t.length)%t.length],c=a(o)*(1-i)+a(o+1)*i,u=a(o+1)*(1-i)+a(o+2)*i,l=10**(-3*r/(K*this.ring)),d=(c+u)/2*l;return t[this.at]=d,this.at=(this.at+1)%t.length,d}};function Ul(n,e,t,r,s){let o=e.at??xe.at,i=e.attack??xe.attack,a=e.fall??xe.fall,c=s&&r.held!==void 0?Math.max(0,r.held-o-i):e.hold??xe.hold,u=e.volume??xe.volume,l=e.duty??xe.duty,d=i+c+a,f=Math.round(d*K);if(f===0)return;let p=Math.round(o*K),g=e.wave==="noise"?1:2**((r.semitones??0)/12),h=K/2,m=Math.min(h,Math.max(1,(e.from??xe.from)*g)),y=Math.min(h,Math.max(1,e.to===void 0?m:e.to*g)),w=(y/m)**(1/f),[b,x]=e.vibrato??[0,0],v=Ml(t),E=e.low===void 0&&e.lowTo===void 0?void 0:new Ar(!1),k=e.low??h,_=e.lowTo??k,A=e.high===void 0?void 0:new Ar(!0);A?.tune(e.high??10);let U=e.wave==="string"?new Dn(Math.min(m,y)*2**(-(x??0)/12),Math.max(.01,c+a),v):void 0,F=m,D=1,O=0,te=0,X=v();for(let R=0;R<f;R++){let P=R/K;R%Rl===0&&(x&&(D=2**(x*Math.sin(2*Math.PI*(b??0)*P)/12)),E?.tune(k*(_/k)**(R/f)));let L=Math.min(h,F*D);F*=w;let N=L/K,$;switch(e.wave){case"sine":$=Math.sin(2*Math.PI*O);break;case"triangle":$=1-4*Math.abs((O+.25)%1-.5);break;case"saw":$=2*O-1-Fn(O,N);break;case"square":$=(O<l?1:-1)+Fn(O,N)-Fn((O+1-l)%1,N)-(2*l-1);break;case"string":$=U.run(L);break;case"noise":$=te+(X-te)*O;break}O+=N,O>=1&&(O-=Math.floor(O),te=X,X=v()),E&&($=E.run($)),A&&($=A.run($));let ie=P<i?P/i:1;if(U)ie=Math.min(ie,(d-P)/_l,1);else if(P>i+c){let Xe=Math.max(0,(d-P)/a);ie=Xe*Xe}let Ne=p+R;Ne<n.length&&(n[Ne]=n[Ne]+$*ie*u)}}function Fl(n){let e=0;for(let t of n)e=Math.max(e,Math.abs(t));return e}function aa(n){let e=Math.max(...n.map(Fl));if(!(e<=1))for(let t of n)for(let r=0;r<t.length;r++)t[r]=t[r]/e}function ca(n,e={}){let t=n.sustain===!0,r=Math.max(...n.layers.map(o=>{let i=o.at??xe.at,a=o.attack??xe.attack,c=t&&e.held!==void 0?Math.max(0,e.held-i-a):o.hold??xe.hold;return i+a+c+(o.fall??xe.fall)})),s=new Float32Array(Math.max(1,Math.ceil(r*K)));return n.layers.forEach((o,i)=>{Ul(s,o,i+1,e,t)}),Dl(s,n),aa([s]),s}function Dl(n,{rate:e=K,bits:t=16}){if(e<K){let r=0,s=0;for(let o=0;o<n.length;o++)o>=s&&(r=n[o],s+=K/e),n[o]=r}if(t<16){let r=2**(t-1);for(let s=0;s<n.length;s++)n[s]=Math.round(n[s]*r)/r}}function*Bl(n,e){let t=Math.max(1,Math.round(qi(n)*K)),r=Rn(n)*K,s=new Float32Array(t),o=new Float32Array(t),i=e===void 0?0:t-Math.min(t-1,Math.round(e*K)),a=new Map,c=n.tracks.map(l=>({...l,words:_n(l.notes)})),u=Math.max(...c.map(l=>l.words.length));for(let{instrument:l,words:d,volume:f=1,pan:p=0}of c){let g=n.instruments[l];if(!g||d.length===0)continue;let h=Math.cos((p+1)*Math.PI/4)*f,m=Math.sin((p+1)*Math.PI/4)*f;for(let y=0;y<u;y++){let w=Yi(d[y%d.length])??[];if(w.length===0)continue;let b=1;for(;y+b<u&&d[(y+b)%d.length]==="-";)b++;let x=Math.round((y+y%2*(n.swing??0))*r);for(let{pitch:v=0,loudness:E}of w){let k=`${l} ${v}${g.sustain?` ${b}`:""}`,_=a.get(k);_||(_=ca(g,{semitones:v,held:b*r/K}),a.set(k,_));let A=h*E,U=m*E,F=x;for(let D of _){if(F>=t){if(i===0)break;F-=i}s[F]=s[F]+D*A,o[F]=o[F]+D*U,F++}yield}}}return aa([s,o]),[s,o]}function*ua(n,e){return n.tone?[ca(n.tone)]:n.tune?yield*Bl(n.tune,e?n.loopFrom??0:void 0):[]}function la(n){let e=wr(n);e.read(n,!0);let{format:t,seconds:r,channels:s,rate:o,codec:i}=e;if(!(r>=.01))throw new re("There is no sound in the file.");if(r>ct)throw new re(`A sound may take ${ct/60} minutes at most, and this one takes ${Math.ceil(r/60)}.`);return{format:t,seconds:r,channels:t==="wav"?Math.min(2,s):s,rate:o,...i?{codec:i}:{}}}var Ll=64*1024*1024,da=n=>n?.kind==="sound",fa=n=>(n.seconds??0)>=sa&&(n.seconds??0)-(n.loopFrom??0)>=oa,Pr=class{context;assets;opts;ready=new Map;longs=new Map;inOne=new Map;broken=new Set;wanted=[];maybe=[];next=[];named=new Set;working=!1;closed=!1;waiting=new Map;onReady;constructor(e,t,r){this.context=e,this.assets=t,this.opts=r}asset(e){let t=this.assets[e-1];return da(t)?t:void 0}get bytes(){let e=0;for(let t of this.ready.values())e+=t.length*t.numberOfChannels*4;for(let t of this.longs.values())e+=t.bytes;return e}get size(){return this.ready.size+[...this.longs.values()].filter(e=>e.ready).length}long(e){let t=this.asset(e);if(!t||!fa(t)||this.closed||this.inOne.has(e))return;let r=this.longs.get(e);return r?this.longs.delete(e):r=new Sr(this.context,(s,o)=>this.opts.read(t.source,s,o),{onGrow:()=>this.makeRoom(),onReady:()=>this.onReady?.(),onFail:s=>{this.inOne.set(e,s.message),this.longs.delete(e),this.onReady?.()}}),this.longs.set(e,r),r}get(e){this.expect(this.asset(e));let t=this.ready.get(e);return t?(this.ready.delete(e),this.ready.set(e,t)):this.asset(e)&&!this.broken.has(e)&&!this.wanted.includes(e)&&(this.wanted.push(e),this.work()),t}expect(e){let t=e&&this.opts.lines?.after(e.id);if(!t||t.length===0)return;let r=t.map(s=>this.assets.findIndex(o=>o.id===s)+1).filter(s=>s>0&&!this.ready.has(s)&&!this.broken.has(s));r.length===0||r.every((s,o)=>s===this.next[o])||(this.next=r,this.work())}load(e){let t=this.get(e);return t||!this.asset(e)||this.broken.has(e)||this.closed?Promise.resolve(t):new Promise(r=>{this.waiting.set(e,[...this.waiting.get(e)??[],r])})}prepare(e=[],t=[]){let r=new Map(t.map((l,d)=>[l,d])),s=l=>{let d=e.indexOf(l.id);return d>=0?d-e.length:Tn(l)||l.tune?1:0},o=this.assets.flatMap((l,d)=>da(l)?[{sound:d+1,rank:s(l),place:r.get(l.id)??t.length,long:fa(l)}]:[]).sort((l,d)=>l.rank-d.rank||l.place-d.place||l.sound-d.sound);t.length>0&&this.forget(o.filter(l=>l.rank>=0).map(l=>l.sound)),this.named=new Set(o.filter(l=>l.rank<0).map(l=>l.sound));let{lines:i}=this.opts,a=({id:l,group:d})=>i!==void 0&&d==="voice"&&(!r.has(l)||i.has(l)&&!i.openings.has(l)),c=o.filter(l=>!this.ready.has(l.sound)&&!a(this.asset(l.sound)));this.maybe=c.filter(l=>!l.long).map(l=>l.sound),this.work();let u=c.filter(l=>l.long&&l.rank<1);for(let l of u)l.rank<0&&this.long(l.sound)?.piece(0);this.readAhead(u.map(l=>l.sound))}forget(e){for(let t of[...e].reverse()){if(this.bytes<this.memory/2)return;let r=this.longs.get(t);r?.voices.size===0&&(r.close(),this.longs.delete(t)),this.ready.delete(t)}}async readAhead(e){for(let t of e){if(this.closed||this.bytes>=this.memory/2)break;let r=this.long(t);r?.piece(0),await r?.loaded}}close(){this.closed=!0,this.wanted=[],this.maybe=[],this.next=[],this.ready.clear();for(let e of this.longs.values())e.close();this.longs.clear();for(let[e]of this.waiting)this.answer(e,void 0)}get memory(){return this.opts.memory??Ll}makeRoom(e){let[t]=[...this.longs.keys()].slice(-1);for(let[r,s]of this.longs){if(this.bytes<=this.memory)return;r===t||s.voices.size>0||(s.close(),this.longs.delete(r))}for(let[r]of this.ready){if(this.bytes<=this.memory||r===e)break;this.ready.delete(r)}}answer(e,t){let r=this.waiting.get(e)??[];this.waiting.delete(e);for(let s of r)s(t)}async work(){if(!this.working){for(this.working=!0;!this.closed;){let e=this.wanted.length>0,t=!e&&this.next.length>0,r=this.wanted.shift()??this.next.shift()??this.maybe.shift();if(r===void 0)break;let s=this.asset(r);if(!(!s||this.ready.has(r)||this.broken.has(r))){if(!e&&!t&&this.bytes>=this.memory/2){this.maybe=[];continue}try{let o=await this.make(s);if(this.closed)break;this.ready.set(r,o),!e&&!t&&!this.named.has(r)&&!this.wanted.includes(r)&&this.bytes>this.memory&&this.ready.delete(r),this.makeRoom(r);let i=this.inOne.get(r);i&&this.opts.onProblem?.(`the sound "${s.id}" is played as a whole, which takes more memory: ${i}`),this.answer(r,o);let a=this.wanted.indexOf(r);a>=0&&this.wanted.splice(a,1),(e||a>=0)&&this.onReady?.()}catch(o){this.broken.add(r),this.opts.onProblem?.(`the sound "${s.id}" cannot be played: ${o instanceof Error?o.message:String(o)}`),this.answer(r,void 0)}}}this.working=!1}}async make(e){if(!e.tone&&!e.tune){let s=await this.opts.read(e.source);if(!s)throw new Error("there is no file");return la(new Uint8Array(s)),await this.context.decodeAudioData(s)}let t=await ur(ua(e,Tn(e)),()=>!this.closed),r=this.context.createBuffer(t.length,t[0]?.length??1,K);return t.forEach((s,o)=>{r.copyToChannel(s,o)}),r}};var Ve=(n,e,t)=>Math.min(t,Math.max(e,n||0));function ha(n){let e=[];for(let t=2;t+7<=n.length&&e.length<32;t+=7){let[r,s,o,i,a,c,u]=n.slice(t,t+7);e.push({id:Ve(r,0,4294967295),sound:Ve(s,0,65535),time:Ve(o,0,86400),loudness:Ve(i,0,4),side:Ve(a,-1,1),pitch:Ve(c,.05,16),loops:((u||0)&1)!==0,inRoom:((u||0)&2)!==0})}return{echo:{seconds:Ve(n[0],0,10),amount:Ve(n[1],0,1)},voices:e}}var Il=.012,Bn=.02,Cl=.06,Ol=.25,Gl=3,Nl=.15,$l=.005,pa=4,ma=n=>Math.min(1,Math.max(0,n));function Wl(){let e=new Float32Array(4097);for(let t=0;t<4097;t++){let r=(t/4096*2-1)*pa,s=Math.abs(r);e[t]=s<=.7?r:Math.sign(r)*(.7+.3*Math.tanh((s-.7)/.3))}return e}function Vl(n,e){let t=n.sampleRate,r=Math.max(1,Math.round(e*t)),s=n.createBuffer(2,r,t),o=Math.min(r-1,Math.round(.012*t)),i=324508639;for(let a=0;a<2;a++){let c=s.getChannelData(a),u=0;for(let l=o;l<r;l++){i^=i<<13,i^=i>>>17,i^=i<<5;let d=l/r,f=.75-.65*d;u+=(i/2147483648-u)*f,c[l]=u*10**(-3*d)}}return s}var kr=class{context;live;bank;running;clock;voices=new Map;heard={echo:{seconds:0,amount:0},voices:[]};since=0;began=new Map;stood=0;stoodSince;together;out;room;level=1;wishes={};closed=!1;onScene;constructor(e,t,r={}){this.context=e,this.live=typeof AudioContext<"u"&&e instanceof AudioContext?e:void 0,this.bank=t,this.running=r.running??(()=>e.state==="running"),this.clock=r.now??(()=>performance.now()/1e3),this.together=e.createGain(),this.together.gain.value=1/pa;let s=e.createWaveShaper();s.curve=Wl(),this.out=e.createGain(),this.together.connect(s).connect(this.out).connect(e.destination),t.onReady=()=>this.follow()}get volume(){return this.level}set volume(e){this.level=ma(e),this.stoodSince===void 0&&this.soft(this.out.gain,this.level)}get levels(){return this.wishes}set levels(e){this.wishes=e;for(let t of this.heard.voices){let r=this.voices.get(t.id);r&&this.adjust(r,t)}}get playing(){return[...this.voices].filter(([,e])=>!e.over).map(([e])=>e)}tap(e){this.out.connect(e)}enter(e){this.onScene?.(e)}hear(e){if(this.closed)return;this.heard=ha(e),this.since=this.time();let{voices:t}=this.heard;for(let r of t)this.began.has(r.id)||this.began.set(r.id,this.since-r.time/r.pitch);for(let r of this.began.keys())t.some(s=>s.id===r)||this.began.delete(r);this.follow()}setPaused(e){if(this.closed||e===(this.stoodSince!==void 0))return;let{live:t}=this;e?(this.stoodSince=this.clock(),this.soft(this.out.gain,0),t&&setTimeout(()=>{this.stoodSince!==void 0&&!this.closed&&t.suspend()},Bn*2e3)):(this.stood+=this.clock()-(this.stoodSince??0),this.stoodSince=void 0,this.soft(this.out.gain,this.level),this.wake())}wake(){this.closed||this.stoodSince!==void 0||(this.running()||!this.live?this.follow():this.live.resume().then(()=>this.follow(),()=>{}))}close(){this.closed=!0,this.onScene=void 0,this.bank.onReady=void 0;for(let t of this.voices.values())this.end(t);this.voices.clear(),this.soft(this.out.gain,0);let{out:e}=this;setTimeout(()=>e.disconnect(),200)}time(){return(this.stoodSince??this.clock())-this.stood}loudnessOf(e){return e.loudness*ma(this.wishes[this.bank.asset(e.sound)?.group??"effects"]??1)}soft(e,t){let r=this.context.currentTime;e.cancelScheduledValues(r),e.setTargetAtTime(t,r,Il)}follow(){if(this.closed||!this.running())return;this.setRoom(this.heard.echo);let e=new Set;for(let t of this.heard.voices){e.add(t.id);let r=this.voices.get(t.id);r?this.adjust(r,t):this.start(t)}for(let[t,r]of this.voices)e.has(t)||(this.voices.delete(t),r.over||this.leave(r))}start(e){let{bank:t,context:r}=this,s=t.asset(e.sound),o=t.long(e.sound),i=o?void 0:t.get(e.sound);if(!s||!o&&!i)return;let a=i?.duration??s.seconds??0,c=e.loops?Math.min(s.loopFrom??0,a):void 0,u=this.began.get(e.id)??this.since,l=this.time()-u,d=r.currentTime,f=e.loops||o?d+ut:d,p=e.loops?this.joined(e,u,f):l<=Cl?0:e.time+(this.time()-this.since)*e.pitch;if(!e.loops&&(p>=a||l>Ol&&a<Gl)||(p<1e-4&&(p=0),o&&!o.piece(Math.round((c===void 0?p:At(p,c,a))*r.sampleRate))))return;let g=r.createGain(),h=r.createStereoPanner();h.pan.value=e.side,g.gain.value=p>0?0:this.loudnessOf(e),p>0&&this.soft(g.gain,this.loudnessOf(e)),g.connect(h).connect(this.together);let m;e.inRoom&&(m=r.createGain(),h.connect(m),this.room&&m.connect(this.room.echo));let y={at:f,place:p,pitch:e.pitch,loopFrom:c,onOver:b=>{w.over=!0,g.disconnect(),h.disconnect(),m?.disconnect(),!(!b||this.voices.get(e.id)!==w)&&(this.voices.delete(e.id),this.follow())}},w={loudness:g,side:h,toRoom:m,loops:e.loops,began:u,over:!1};w.voice=o?new Er(r,o,g,y):new vr(r,i,g,y),this.voices.set(e.id,w)}joined(e,t,r){for(let s of this.voices.values())if(s.loops&&!s.over&&s.voice.pitch===e.pitch&&Math.abs(s.began-t)<$l)return s.voice.place(r);return 0}adjust(e,t){e.over||(this.soft(e.loudness.gain,this.loudnessOf(t)),this.soft(e.side.pan,t.side),e.voice.pitch!==t.pitch&&(e.voice.pitch=t.pitch))}leave(e){e.voice.left()>Nl&&this.end(e)}end(e){if(e.over)return;let t=this.context.currentTime;e.loudness.gain.cancelScheduledValues(t),e.loudness.gain.setTargetAtTime(0,t,Bn/4),e.voice.stop(t+Bn*1.5)}setRoom({seconds:e,amount:t}){let{context:r,room:s}=this,o=Math.round(e*10)/10;if(s&&(t<=0||o!==s.seconds)){let c=r.currentTime;s.loudness.gain.cancelScheduledValues(c),s.loudness.gain.setTargetAtTime(0,c,.1);for(let u of this.voices.values())u.over||u.toRoom?.disconnect();setTimeout(()=>{s.echo.disconnect(),s.loudness.disconnect()},1e3),this.room=void 0}if(t<=0||o<=0)return;if(this.room){this.soft(this.room.loudness.gain,t);return}let i=r.createConvolver();i.buffer=Vl(r,o);let a=r.createGain();a.gain.value=t,i.connect(a).connect(this.together);for(let c of this.voices.values())c.over||c.toRoom?.connect(i);this.room={echo:i,loudness:a,seconds:o}}};var zl=["equals","notEquals","gt","gte","lt","lte"];var cm=zl.map(n=>`"${n}"`).join(", ");function*kt(n,e=""){for(let[t,r]of n.entries()){let s=`${e}/${t}`;if(yield{step:r,pointer:s},r.type==="choose")for(let[o,i]of r.choices.entries())yield*kt(i.steps??[],`${s}/choices/${o}/steps`);r.type==="if"&&(yield*kt(r.then,`${s}/then`),yield*kt(r.else??[],`${s}/else`))}}var ga=3,Tr=class{openings;next=new Map;constructor(e){let t=new Set,r=new Map;for(let s of e?.dialogues??[]){for(let i of s.passages){let a={voices:[],goes:[]},c=u=>{u!==void 0&&a.goes.push(u.includes("/")?u:`${s.id}/${u}`)};for(let{step:u}of kt(i.steps))if(u.type==="say"&&u.voice!==void 0&&a.voices.push(u.voice),u.type==="go"&&c(u.to),u.type==="choose")for(let l of u.choices)c(l.go);r.set(`${s.id}/${i.id}`,a)}let o=r.get(`${s.id}/${s.passages[0]?.id}`)?.voices[0];o!==void 0&&t.add(o)}for(let{voices:s,goes:o}of r.values()){let i=o.flatMap(a=>r.get(a)?.voices[0]??[]);s.forEach((a,c)=>{let u=s.slice(c+1,c+1+ga),l=u.length<ga?i:[];this.next.set(a,[...new Set([...this.next.get(a)??[],...u,...l])])})}this.openings=t}after(e){return this.next.get(e)??[]}has(e){return this.next.has(e)}};var ba=n=>n.assets?.some(e=>e.kind==="sound")??!1;function Rr(n){return new Set((n.assets??[]).flatMap(e=>e.kind==="sound"?[e.group??"effects"]:[]))}var Tt=class{context;player;bank;project;map;scene;onProblem;loudness=1;wishes={};constructor(e){this.onProblem=e}get volume(){return this.loudness}set volume(e){this.loudness=e,this.player&&(this.player.volume=e)}get levels(){return this.wishes}set levels(e){this.wishes=e,this.player&&(this.player.levels=e)}open(e,t,r,s=e.entryScene){this.project!==e&&this.close(),this.player?.close(),this.player=void 0,this.project=e,this.map=r;let o=ba(e)?this.start():void 0;if(o)return this.bank||(this.bank=new Pr(o,e.assets??[],{read:t,onProblem:this.onProblem,lines:new Tr(e.story)})),this.enter(s),this.player=new kr(o,this.bank),this.player.onScene=i=>this.enter(i),this.player.volume=this.loudness,this.player.levels=this.wishes,this.player}enter(e){if(!this.bank||e===this.scene)return;this.scene=e;let t=this.project?.scenes?.find(s=>s.id===e),r=[t?.sound?.music,t?.sound?.ambience].filter(s=>s!==void 0);this.bank.prepare(r,this.map?[...this.map.needs(e),...this.map.after(e)]:[])}wake(){this.player?.wake()}close(){this.player?.close(),this.bank?.close(),this.player=void 0,this.bank=void 0,this.scene=void 0,this.project=void 0}start(){if(this.context)return this.context;try{this.context=new AudioContext({sampleRate:K,latencyHint:"interactive"})}catch(t){this.onProblem(`this browser plays no sound: ${t instanceof Error?t.message:String(t)}`);return}let e=()=>this.wake();for(let t of["pointerdown","pointerup","keydown","touchend"])window.addEventListener(t,e,{capture:!0,passive:!0});return this.context.addEventListener("statechange",e),this.context}};function Ln(n){let e=JSON.parse(n);if(typeof e!="object"||e===null||typeof e.id!="string"||typeof e.settings!="object"||e.settings===null)throw new Error("not a retro32 project file");return e}var Hl=64*1024*1024,Xl=192*1024*1024,ya=5e3,wa=4,va=n=>n instanceof Error?n.message:String(n),Rt=class{assets;handles;places;map;opts;fit;renderer;here=new Set;files=new Map;order=[];needed=0;asked=new Set;failed=new Map;sizes=new Map;full=!1;working=!1;later;waiting=[];scene;constructor(e,t,r,s){this.assets=e.assets??[],this.handles=_i(this.assets),this.places=new Map(this.assets.map((o,i)=>[o.id,i])),this.fit=e.settings.render2d?.scaling==="fit",this.map=t,this.opts=s,this.scene=r,this.plan()}static filesOf(e,t,r){let s=t.needs(r);return[...new Set((e.assets??[]).flatMap(o=>s.has(o.id)&&o.kind!=="sound"&&xa(o)?[o.source]:[]))]}get bytes(){return[...this.here].reduce((e,t)=>e+this.size(t),0)}get held(){return[...this.here].map(e=>this.assets[e].id)}async into(e){this.renderer=e,this.here.clear(),this.failed.clear(),this.full=!1,e.fit=this.fit,await this.wait(this.order.slice(0,this.needed))}enter(e){e!==this.scene&&(this.scene=e,this.plan(),this.failed.clear(),this.full=!1,this.makeRoom(0,this.needed),this.work())}close(){clearTimeout(this.later),this.renderer=void 0,this.here.clear(),this.files.clear();for(let{fail:e}of this.waiting.splice(0))e(new Error("the game was closed"))}async fetch(e){let t=this.handles.findIndex(s=>s.includes(e.id));if(!this.assets[t])throw new Error(`the picture has ${e.kind} ${e.id}, which is no asset of the project`);this.asked.add(t),this.failed.delete(t),await this.wait([t])}plan(){let e=r=>[...r].flatMap(s=>{let o=this.places.get(s),i=o===void 0?void 0:this.assets[o]?.kind;return o===void 0||i==="script"||i==="sound"?[]:[o]}),t=e(this.map.needs(this.scene));this.needed=t.length,this.order=[...t,...e(this.map.after(this.scene))],this.asked.clear()}wait(e){return new Promise((t,r)=>{this.waiting.push({places:e,ok:t,fail:r}),this.answer(),this.work()})}answer(){this.waiting=this.waiting.filter(({places:e,ok:t,fail:r})=>{let s=e.map(o=>this.failed.get(o)).find(o=>o!==void 0);if(s)r(s);else if(e.every(o=>this.here.has(o)||this.full&&!this.isUrgent(o)))t();else return!0;return!1})}next(e,t=this.full){let r=[],s=c=>{!this.here.has(c)&&!this.failed.has(c)&&!r.includes(c)&&r.push(c)};for(let c of[...this.asked,...this.order.slice(0,this.needed)])s(c);let o=t?0:this.most,i=[...this.sizes.values()],a=i.reduce((c,u)=>c+u,0)/Math.max(1,i.length);for(let c=this.needed;c<this.order.length&&r.length<e&&o>0;c++){let u=this.order[c];o-=this.sizes.get(u)??a,o>=0&&s(u)}return r.slice(0,e)}get most(){return this.opts.ahead??Hl}isUrgent(e){return this.asked.has(e)||this.order.indexOf(e)<this.needed}async work(){if(!this.working){for(this.working=!0;;){let e=this.next(wa),[t]=e,{renderer:r}=this;if(t===void 0||!r)break;for(let s of e)this.file(this.assets[s])?.catch(()=>{});try{await this.make(r,t)}catch(s){if(r!==this.renderer)continue;let o=s instanceof Error?s:new Error(String(s));this.failed.set(t,o),this.isUrgent(t)||this.opts.onProblem?.(va(s))}this.answer()}this.working=!1,this.forgetFiles()}}file(e){if(!xa(e))return;let t=this.files.get(e.source);return t||(t=this.opts.read(e.source),this.files.set(e.source,t),t.catch(()=>this.files.delete(e.source))),t}async make(e,t){let r=this.assets[t],s=await this.file(r),o=()=>e===this.renderer&&!this.here.has(t);if(!o())return;let i=s&&this.opts.unpack?.(r.source,s),a=s?jl(r,s,i):0;this.sizes.set(t,a);let c=this.order.indexOf(t);if(c<this.needed&&!this.asked.has(t)&&this.sum(0,this.needed)+a>Xl&&(this.needed=c),!this.makeRoom(a,c)&&!this.isUrgent(t)){this.full=this.later!==void 0;return}let u=s&&await this.unpack(r,s,o,i);if(!o())return;let l=Mi(e,r,this.handles[t],u??{});this.sizes.set(t,l+(s?.length??0)),this.here.add(t)}async unpack(e,t,r,s){try{return s?{picture:await s.picture()}:e.source.endsWith(".glb")?{model:oi(t)}:{picture:await ur(xi(t),r)}}catch(o){throw new Error(`${e.source}: ${va(o)}`)}}sum(e,t){return this.order.slice(e,t).reduce((r,s)=>r+this.size(s),0)}size(e){return this.here.has(e)?this.sizes.get(e)??0:0}makeRoom(e,t){let{most:r}=this,s=this.sum(this.needed)+(t<this.needed?0:e);for(let o=this.order.length-1;s>r&&o>=Math.max(t+1,this.needed);o--){let i=this.order[o];if(this.here.has(i)){if(this.idle(i)<ya){this.lookAgain();continue}s-=this.size(i),this.letGo(i)}}return s<=r}lookAgain(){this.later??=setTimeout(()=>{this.later=void 0,this.full=!1,this.makeRoom(0,this.needed),this.work()},ya+100)}idle(e){let{kind:t}=this.assets[e];return Math.min(...this.handles[e].map(r=>this.renderer?.idle(t,r)??0))}letGo(e){let{kind:t}=this.assets[e];for(let r of this.handles[e])this.renderer?.letGo(t,r);this.here.delete(e),this.forgetFiles()}forgetFiles(){if(this.working)return;let e=new Set([...this.here,...this.next(wa,!1)].map(t=>this.assets[t].source));for(let t of this.files.keys())e.has(t)||this.files.delete(t)}},xa=n=>n.source.startsWith("assets/");function jl(n,e,t){if(n.source.endsWith(".glb"))return e.length*2;let{width:r,height:s}=t??vi(e),o=r*s*4;return e.length+(n.kind==="atlas"?o*(1+Object.keys(n.palettes??{}).length):Math.ceil(o*4/3))}var In=n=>typeof n=="object"&&n!==null&&!Array.isArray(n),_t=n=>Array.isArray(n)?n.filter(In):[],Mt=class{scenes;project;scripts;names=new Map;found=new Map;words=new Map;art;constructor(e,t=new Map){this.project=e,this.scripts=t;let r=(a,c)=>{typeof a=="string"&&this.names.set(a,[...this.names.get(a)??[],c])},s=_t(this.project.assets);for(let a of s){let c=String(a.id);r(c,{kind:a.kind==="script"?"script":"asset",id:c,data:a})}let o=In(this.project.story)?this.project.story:{};for(let a of[this.project.prefabs,o.characters,o.dialogues,this.project.cinematics])for(let c of _t(a))r(c.id,{kind:"part",data:c});let i=_t(this.project.scenes).map(a=>String(a.id));for(let a of i)r(a,{kind:"scene",id:a});this.scenes=i,this.art=s.filter(a=>a.kind!=="script"&&a.group!=="voice").map(a=>String(a.id))}needs(e){return this.read(e).assets}next(e){return[...this.read(e).scenes]}after(e){let t=this.needs(e),r=new Set([e]),s=[e];for(let i=0;i<s.length;i++)for(let a of this.next(s[i]))r.has(a)||(r.add(a),s.push(a));let o=new Set;for(let i of[...s.slice(1),...this.scenes.filter(a=>!r.has(a))])for(let a of this.needs(i))t.has(a)||o.add(a);for(let i of this.art)t.has(i)||o.add(i);return[...o]}read(e){let t=this.found.get(e);if(t)return t;t={assets:new Set,scenes:new Set},this.found.set(e,t);let r=new Set,s=i=>{if(typeof i=="string")o(i);else if(Array.isArray(i)){if(typeof i[0]=="number"&&typeof i[i.length-1]=="number")return;for(let a of i)s(a)}else if(In(i))for(let a of Object.values(i))s(a)},o=i=>{for(let a of this.names.get(i)??[])if(!r.has(a)){if(r.add(a),a.kind==="scene"){a.id!==e&&t.scenes.add(a.id);continue}if(a.kind==="script")for(let c of this.wordsOf(a.id))o(c);a.kind==="asset"&&t.assets.add(a.id),s(a.data)}};s(_t(this.project.scenes).find(i=>i.id===e));for(let i of _t(this.project.cinematics))i.scene===e&&s(i);return t}wordsOf(e){let t=this.words.get(e);return t||(t=[...new Set((this.scripts.get(e)??"").split(/["'`]/))].filter(r=>this.names.has(r)),this.words.set(e,t)),t}};var On="The browser took the graphics away and does not give them back. The game waits where it is. Close other tabs or programs that draw a lot, then try again.";var Kl=[0,250,500,1e3,2e3,4e3],Sa=1e4,Cn={within:6e4,webgpu:2,any:5},Ea=n=>n instanceof Error?n.message:String(n);function ql(){return new Promise(n=>{let e=()=>{document.visibilityState!=="hidden"&&(document.removeEventListener("visibilitychange",e),n())};document.addEventListener("visibilitychange",e),e()})}function Pa(n){let e=window.devicePixelRatio||1,{width:t,height:r}=n.getBoundingClientRect(),s=[t,r].map(o=>Math.max(1,Math.round(o*e)));n.width!==s[0]&&(n.width=s[0]),n.height!==s[1]&&(n.height=s[1])}var Ut=class n{canvas;renderer;state="shown";why="";opts;backend;art;closed=!1;losses=[];wanted;drawing=new Set;waiting=[];constructor(e,t,r){this.canvas=e,this.renderer=t,this.opts=r,this.backend=r.backend??"auto"}static async create(e,t){let r,s=await Aa(e,t.backend??"auto",t,(o,i)=>{r&&r.renderer===o&&r.lose(i)});return r=new n(e,s,t),s.lost&&r.lose(s.lost),r}set quality(e){this.wanted=e,this.renderer.quality={...e}}async show(e){if(e!==this.art&&this.art?.close?.(),this.art=e,this.state==="shown"){let{renderer:t}=this;try{t.resetSession(),await e.into(t);return}catch(r){if(this.state==="shown"&&!await t.isLost())throw r;t===this.renderer&&this.lose(Ea(r))}}this.state==="gone"&&this.retry(),await this.back()}enter(e){this.art?.enter?.(e)}async render(e,t){let r=!1,s;try{for(;;){let{art:o}=this,i=await this.draw(e,t);if(i.ok||!i.missing||!o?.fetch)return i;s??=setTimeout(()=>{r=!0,this.opts.onWait?.(!0)},150);try{await o.fetch(i.missing)}catch(a){if(this.closed||o!==this.art)return i;let c=a instanceof Error?a:new Error(String(a));if(!this.opts.onMissing)return{ok:!1,error:c.message};await this.opts.onMissing(c)}}}finally{clearTimeout(s),r&&this.opts.onWait?.(!1)}}async draw(e,t){if(this.state!=="shown")return{ok:!1,error:this.why,lost:!0};let{renderer:r}=this,s;try{let o=await new Promise((i,a)=>{s=i,this.drawing.add(i),r.render(e,t).then(i,a)});return!o.ok&&o.lost&&r===this.renderer&&this.lose(o.error),o}finally{s&&this.drawing.delete(s)}}async capture(e){for(;;){let t=await this.render(e,{capture:!0});if(t.ok&&t.pixels)return{pixels:t.pixels,stats:t.stats};if(t.ok||!t.lost)throw new Error(t.ok?"the renderer returned no pixels":t.error);await this.back()}}back(){return this.state==="shown"?Promise.resolve():this.state==="gone"?Promise.reject(new Error(this.why)):new Promise((e,t)=>this.waiting.push({ok:e,fail:t}))}retry(){this.state!=="gone"||this.closed||(this.losses=[],this.again())}fit(){Pa(this.canvas)}get picture(){return this.renderer.picture}destroy(){this.closed=!0,this.state="gone",this.why="the screen was closed";for(let{fail:e}of this.waiting.splice(0))e(new Error(this.why));this.renderer.destroy()}set(e,t){if(this.state=e,this.why=t,e!=="shown")for(let r of this.drawing)r({ok:!1,error:t,lost:!0});if(e==="shown")for(let{ok:r}of this.waiting.splice(0))r();if(e==="gone")for(let{fail:r}of this.waiting.splice(0))r(new Error(t));this.opts.onState?.(e,t)}lose(e){if(this.state!=="shown"||this.closed)return;let t=performance.now();this.losses=[...this.losses.filter(r=>t-r<Cn.within),t],this.renderer.diagnostics.backend==="webgpu"&&this.backend==="auto"&&this.losses.length>=Cn.webgpu&&(this.backend="webgl2",this.opts.onWarning?.(`WebGPU was lost ${this.losses.length} times within a minute; WebGL2 takes its place`)),this.losses.length>Cn.any?this.set("gone",e):this.again(e)}async again(e=this.why){let t=e;this.set("away",t);for(let r of Kl){if(await new Promise(s=>setTimeout(s,r)),await ql(),this.closed)return;try{await this.renew(),this.closed||this.set("shown","");return}catch(s){t=Ea(s),this.opts.onWarning?.(`the graphics did not come back: ${t}`)}}this.closed||this.set("gone",t)}async renew(){let e=this.canvas,t=document.activeElement===e,r=e.cloneNode(!1);e.replaceWith(r),this.renderer.destroy(),this.canvas=r,t&&r.focus({preventScroll:!0}),this.opts.onCanvas?.(r);let s=await Aa(r,this.backend,this.opts,(o,i)=>{this.renderer===o&&this.lose(i)});if(this.closed){s.destroy();return}this.renderer=s,this.wanted&&(s.quality={...this.wanted});for(let o;o!==this.art;)o=this.art,s.resetSession(),await o?.into(s);if(s.lost)throw new Error(s.lost)}};function Aa(n,e,t,r){let s;return new Promise((o,i)=>{let a=!1,c=setTimeout(()=>{a=!0,i(new Error(`the browser did not make the graphics in ${Sa/1e3} seconds`))},Sa),u=l=>{s&&r(s,l)};t.make(n,{backend:e,card:t.card,...t.onWarning?{onWarning:t.onWarning}:{},onLost:u}).then(l=>{clearTimeout(c),s=l,a?l.destroy():o(l)},l=>{clearTimeout(c),i(l)})})}var ka=n=>typeof n=="object"&&n!==null?n:{};function _r(n){let e;try{e=JSON.parse(n)}catch{return}let{scene:t,point:r,steps:s}=ka(ka(e).saved);if(!(typeof t!="string"||t===""))return{scene:t,point:typeof r=="string"?r:"",steps:typeof s=="number"?s:0}}var W={callsPerStep:2e4,stepBudgetMs:250,slowCallbackMs:40,watchdogMs:1500,initWatchdogMs:1e4,logLinesPerSecond:200,logLineChars:500,logLinesPerFrame:100,messagesPerSecond:600,packetBytes:8*1024*1024,textChars:64*1024,statusChars:4096,scriptBytes:256*1024,totalScriptBytes:1024*1024,stepsPerFrame:16,scripts:256,editProjectChars:16777216,recordChars:262144,editMapChars:2*1024*1024,editMapsTotalChars:8*1024*1024,editPictures:600,editPictureBytes:17*1024*1024,editSounds:600,editSoundBytes:8388608,editAssetsTotalBytes:256*1024*1024};var Gn=["Transform2D","Transform3D","SpriteRenderer","SpriteAnimator","Camera2D","Collider2D","CharacterController2D","MeshRenderer","Camera3D","Light","Collider3D","CharacterController3D","AnimationPlayer","Script","Tilemap2D","Parallax2D","Text2D","DialoguePlayer","Bone","SoundSource"];var Nn=class extends Error{name="ProtocolError"};function le(n,e){throw new Nn(`${n||"message"}: ${e}`)}var Ua=n=>{if(typeof n!="object"||n===null||Array.isArray(n))return!1;let e=Object.getPrototypeOf(n);return e===Object.prototype||e===null},ee=(n=W.textChars)=>(e,t)=>typeof e!="string"?le(t,`must be a string, found ${typeof e}`):e.length>n?le(t,`must be at most ${n} characters`):e;var I=(n,e)=>(t,r)=>typeof t!="number"||!Number.isInteger(t)?le(r,"must be an integer"):t<n||t>e?le(r,`must be between ${n} and ${e}`):t,Mr=(n,e)=>(t,r)=>typeof t!="number"||!Number.isFinite(t)?le(r,"must be a finite number"):t<n||t>e?le(r,`must be between ${n} and ${e}`):t,lt=(n,e)=>typeof n=="boolean"?n:le(e,"must be true or false"),Q=(...n)=>(e,t)=>typeof e=="string"&&n.includes(e)?e:le(t,`must be one of ${n.join(", ")}`),Fe=(n,e)=>(t,r)=>{if(!Array.isArray(t))return le(r,"must be an array");if(t.length>e)return le(r,`must have at most ${e} items`);let s=[];for(let o=0;o<t.length;o++)s.push(n(t[o],`${r}/${o}`));return s},Fa=n=>(e,t)=>e instanceof ArrayBuffer?e.byteLength>n?le(t,`must be at most ${n} bytes`):e:le(t,"must be an ArrayBuffer"),B=n=>(e,t)=>e===void 0?void 0:n(e,t),Ta=n=>(e,t)=>e===null?null:n(e,t);function H(n){let e=Object.keys(n);return Object.assign((r,s)=>{if(!Ua(r))return le(s,"must be an object");for(let i of Object.keys(r))if(!e.includes(i))return le(`${s}/${i}`,"is not an allowed property");let o={};for(let i of e){let a=n[i],c=Object.hasOwn(r,i)?r[i]:void 0,u=a(c,`${s}/${i}`);u!==void 0&&(o[i]=u)}return o},{fields:e})}function Da(n){return Object.assign((t,r)=>{if(!Ua(t))return le(r,"must be an object");let s=Object.hasOwn(t,"type")?t.type:void 0;return typeof s!="string"||!Object.hasOwn(n,s)?le(`${r}/type`,`must be one of ${Object.keys(n).join(", ")}`):n[s](t,r)},{variants:n})}var $n=ee(128),Yl=H({kind:Q("script","api","limit","load","timeout","worker"),message:ee(2e3),script:B($n),file:B(ee(256)),line:B(I(0,1e7)),column:B(I(0,1e7)),callback:B($n),entity:B(I(0,4294967295)),stack:B(ee(4e3))}),Ra=H({level:Q("info","warn","error"),text:ee(W.logLineChars+8),tick:B(I(0,4294967295))}),_a=H({id:ee(64),url:B(ee(300)),code:B(ee(W.scriptBytes)),map:B(ee(2*1024*1024))}),Ba=ee(W.recordChars),Zl=H({saved:Ta(H({scene:ee(128),point:ee(128),steps:I(0,Number.MAX_SAFE_INTEGER)})),problem:Ta(H({id:Q("damaged","newer","foreign","gone"),message:ee(500)})),notes:Fe(ee(300),20)}),Jl=Q("new","saved","wait"),Ma=Q(...Gn),Wn=H({entities:B(lt),ids:B(Fe(I(1,4294967295),64)),name:B(ee(128)),tag:B(ee(128)),has:B(Ma),fields:B(Fe(Ma,Gn.length)),after:B(I(0,4294967295)),limit:B(I(1,500)),vars:B(lt),status:B(lt),sounds:B(lt),events:B(H({since:I(0,4294967295),limit:B(I(1,200))}))}),Ql=8,zm=Da({init:H({type:Q("init"),wasm:Fa(16*1024*1024),project:ee(W.editProjectChars),scripts:Fe(_a,W.scripts),limits:B(H({watchdogMs:B(I(1,6e5)),stepBudgetMs:B(I(1,6e5)),callsPerStep:B(I(1,1e7))})),record:B(Ba),begin:B(Jl)}),begin:H({type:Q("begin"),seq:I(1,2147483647),goOn:lt}),frame:H({type:Q("frame"),seq:I(1,2147483647),inputs:Fe(I(-2147483648,4294967295),W.stepsPerFrame*Ql),alpha:B(Mr(0,1))}),query:H({type:Q("query"),seq:I(1,2147483647),what:Q("hash","worldHash","status")}),inspect:H({type:Q("inspect"),seq:I(1,2147483647),query:Wn}),reload:H({type:Q("reload"),seq:I(1,2147483647),scripts:Fe(_a,W.scripts)}),shutdown:H({type:Q("shutdown")})}),La=Da({ready:H({type:Q("ready"),stepHz:I(1,1e3),maxSteps:I(1,100),abi:I(0,1e3),packetVersion:ee(16),scripts:I(0,W.scripts),warnings:Fe(ee(500),50),record:B(Zl)}),begun:H({type:Q("begun"),seq:I(1,2147483647),goesOn:lt}),frame:H({type:Q("frame"),seq:I(1,2147483647),tick:I(0,4294967295),stepMs:Mr(0,1e9),packetMs:Mr(0,1e9),packet:B(Fa(W.packetBytes)),scene:B($n),heard:B(Fe(Mr(-1e9,1e9),226)),record:B(Ba),logs:Fe(Ra,W.logLinesPerFrame),droppedLogs:I(0,2147483647)}),answer:H({type:Q("answer"),seq:I(1,2147483647),value:ee()}),reloaded:H({type:Q("reloaded"),seq:I(1,2147483647),scripts:I(0,W.scripts)}),error:H({type:Q("error"),seq:I(0,2147483647),diagnostic:Yl}),log:H({type:Q("log"),logs:Fe(Ra,W.logLinesPerFrame),droppedLogs:I(0,2147483647)})});function Vn(n,e){try{return{ok:!0,value:n(e,"")}}catch(t){return{ok:!1,error:t instanceof Error?t.message:String(t)}}}var Ft=class{stamps=[];perSecond;now;constructor(e,t){this.perSecond=e,this.now=t}allow(){let e=this.now();for(;this.stamps.length>0&&this.stamps[0]<e-1e3;)this.stamps.shift();return this.stamps.length>=this.perSecond?!1:(this.stamps.push(e),!0)}};var oe=class extends Error{name="WorkerFailure";diagnostic;constructor(e){super(e.message),this.diagnostic=e}},ed=3,Ia=4,Ur=class n{stepHz=60;maxStepsPerFrame=5;tick=0;info;terminated;failure;worker;opts;pending=new Map;seq=0;limiter;stray=0;logLimiter;now;constructor(e){this.opts=e,this.now=e.now??(()=>performance.now()),this.limiter=new Ft(W.messagesPerSecond,this.now),this.logLimiter=new Ft(W.logLinesPerSecond,this.now),this.worker=e.spawn(),this.worker.onmessage=t=>this.receive(t.data),this.worker.onerror=t=>{t.preventDefault(),this.terminate({kind:"worker",message:`the script Worker failed${t.message?`: ${t.message}`:""}`})},this.worker.onmessageerror=()=>this.terminate({kind:"worker",message:"the script Worker sent a message that could not be read"})}static async create(e){let t=new n(e);try{let s=await t.request(0,"init",e.initWatchdogMs??W.initWatchdogMs,()=>{let{wasm:a,project:c,scripts:u,limits:l,record:d,begin:f}=e,p={type:"init",wasm:a,project:c,scripts:u,limits:l,record:d,begin:f};t.worker.postMessage(p,[e.wasm])});if(s.type!=="ready")throw new oe({kind:"worker",message:`the Worker answered init with "${s.type}"`});let{type:o,...i}=s;return t.info=i,t.stepHz=s.stepHz,t.maxStepsPerFrame=s.maxSteps,t}catch(r){throw t.dispose(),r}}request(e,t,r,s){return this.terminated?Promise.reject(new oe(this.terminated)):new Promise((o,i)=>{let a=Ia,c=()=>setTimeout(()=>{let l=this.pending.get(e);if(l&&--a>0){l.timer=c();return}this.terminate({kind:"timeout",message:`the scripts did not answer within ${r} ms (an endless loop?); the Worker was ended`})},r/Ia),u=c();this.pending.set(e,{type:t,resolve:o,reject:i,timer:u});try{s()}catch(l){clearTimeout(u),this.pending.delete(e),i(new oe({kind:"worker",message:`could not send to the Worker: ${l instanceof Error?l.message:String(l)}`}))}})}next(){return this.seq=this.seq>=2147483646?1:this.seq+1,this.seq}async advance(e,t){if(this.failure)throw new oe(this.failure);if(e.length>W.stepsPerFrame)throw new oe({kind:"limit",message:`a frame asked for ${e.length} steps; the limit is ${W.stepsPerFrame}`});let r=this.next(),s=[];for(let f of e)s.push(...Hi(f));let o=await this.request(r,"frame",this.opts.watchdogMs??W.watchdogMs,()=>{let f={type:"frame",seq:r,inputs:s,alpha:t};this.worker.postMessage(f)});if(o.type!=="frame")throw new oe({kind:"worker",message:`the Worker answered a frame with "${o.type}"`});this.tick=o.tick,(o.logs.length>0||o.droppedLogs>0)&&this.opts.onLog?.(o.logs,o.droppedLogs);let{tick:i,scene:a,heard:c,record:u,stepMs:l,packetMs:d}=o;return{tick:i,packet:o.packet?new Uint8Array(o.packet):void 0,scene:a,heard:c,record:u,stepMs:l,packetMs:d}}async begin(e){let t=this.next(),r=await this.request(t,"begin",this.opts.initWatchdogMs??W.initWatchdogMs,()=>{let s={type:"begin",seq:t,goOn:e};this.worker.postMessage(s)});if(r.type!=="begun")throw new oe({kind:"worker",message:`the Worker answered begin with "${r.type}"`});return r.goesOn}async query(e){let t=this.next(),r=await this.request(t,"query",this.opts.watchdogMs??W.watchdogMs,()=>{let s={type:"query",seq:t,what:e};this.worker.postMessage(s)});if(r.type!=="answer")throw new oe({kind:"worker",message:`the Worker answered a query with "${r.type}"`});return r.value}async inspect(e){let t=Vn(Wn,e);if(!t.ok)throw new oe({kind:"api",message:`inspect: ${t.error}`});let r=this.next(),s=await this.request(r,"inspect",this.opts.watchdogMs??W.watchdogMs,()=>{let o={type:"inspect",seq:r,query:e};this.worker.postMessage(o)});if(s.type!=="answer")throw new oe({kind:"worker",message:`the Worker answered an inspect request with "${s.type}"`});return s.value}async reload(e){let t=this.next(),r=await this.request(t,"reload",this.opts.initWatchdogMs??W.initWatchdogMs,()=>{let s={type:"reload",seq:t,scripts:e};this.worker.postMessage(s)});if(r.type!=="reloaded")throw new oe({kind:"worker",message:`the Worker answered a reload with "${r.type}"`});return this.failure=void 0,r.scripts}dispose(){this.terminated||this.terminate({kind:"worker",message:"the game was closed"},!1)}receive(e){if(this.terminated)return;let t=Vn(La,e);if(!t.ok){this.terminate({kind:"worker",message:`the script Worker sent an invalid message and was ended (${t.error})`});return}let r=t.value;switch(r.type){case"log":if(this.flooding())return;this.acceptLogs(r.logs,r.droppedLogs);return;case"error":{let s=this.pending.get(r.seq)?.type;r.diagnostic.kind==="load"&&s==="reload"||r.diagnostic.kind==="api"&&s==="inspect"||(this.failure=r.diagnostic);let i=r.seq===0&&!this.pending.has(0)?[...this.pending.keys()]:[r.seq],a=!1;for(let c of i)a=this.settle(c,r)||a;if(!a){if(this.flooding())return;this.opts.onFailure?.(r.diagnostic,!1)}return}case"ready":!this.settle(0,r)&&!this.flooding()&&this.strayMessage("ready");return;case"frame":case"answer":case"reloaded":case"begun":!this.settle(r.seq,r)&&!this.flooding()&&this.strayMessage(r.type);return}}flooding(){return this.limiter.allow()?!1:(this.terminate({kind:"limit",message:`the script Worker sent more than ${W.messagesPerSecond} messages in a second that nobody asked for; it was ended`}),!0)}settle(e,t){let r=this.pending.get(e);if(!r)return!1;let s={frame:"frame",query:"answer",inspect:"answer",reload:"reloaded",init:"ready",begin:"begun"}[r.type];return t.type!=="error"&&t.type!==s?(this.terminate({kind:"worker",message:`the script Worker answered ${r.type==="inspect"||r.type==="init"?"an":"a"} ${r.type} request with "${t.type}" and was ended`}),!0):(this.pending.delete(e),clearTimeout(r.timer),t.type==="error"?r.reject(new oe(t.diagnostic)):r.resolve(t),!0)}strayMessage(e){++this.stray>ed&&this.terminate({kind:"worker",message:`the script Worker sent unrequested "${e}" messages and was ended`})}acceptLogs(e,t){let r=[],s=t;for(let o of e)this.logLimiter.allow()?r.push(o):s++;this.opts.onLog?.(r,s)}terminate(e,t=!0){if(this.terminated)return;this.terminated=e,this.worker.onmessage=null,this.worker.onerror=null,this.worker.onmessageerror=null,this.worker.terminate();let r=new oe(e);for(let[s,o]of this.pending)clearTimeout(o.timer),o.reject(r),this.pending.delete(s);t&&this.opts.onFailure?.(e,!0)}};var Pe=n=>{let e=document.getElementById(n);if(!e)throw new Error(`the page has no element "${n}"`);return e};function M(n,e,...t){let r=document.createElement(n);return e!==""&&(r.className=e),r.append(...t.filter(s=>s!==void 0&&s!==!1)),r}function q(n,e,t){let r=M("button",e,n);return r.type="button",r.addEventListener("click",t),r}var Ca="http://www.w3.org/2000/svg",td={menu:"M9 5v14M15 5v14",keys:"M3 7h18v10H3zM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8",picture:"M3.500 5h17v14h-17zM3.500 16l5-5 4 4 3-2.500 5 4M15.500 8.500h.01",sound:"M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",language:"M3.5 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c-5 4.500-5 12.500 0 17M12 3.500c5 4.500 5 12.500 0 17",full:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"};function Dt(n){let e=document.createElementNS(Ca,"svg");e.setAttribute("viewBox","0 0 24 24"),e.setAttribute("aria-hidden","true");let t=document.createElementNS(Ca,"path");return t.setAttribute("d",td[n]),e.append(t),e}var me=class extends Error{name="FileTrouble";trouble;path;constructor(e,t,r){super(r),this.trouble=e,this.path=t}},rd=[1e3,3e3,9e3],Oa=n=>n instanceof Error?n.message:String(n),Fr=class{base;build;wait;constructor(e,t,r=s=>new Promise(o=>{setTimeout(o,s)})){this.base=e,this.build=t,this.wait=r}async read(e,t){for(let r=0;;r++){let s=0,o=[];try{await this.pour(e,c=>{o.push(c),s+=c.length,t?.(c.length)});let i=new Uint8Array(s),a=0;for(let c of o)i.set(c,a),a+=c.length;return i}catch(i){t?.(-s);let a=rd[r];if(!(i instanceof me)||i.trouble!=="connection"||a===void 0)throw i;await this.wait(a)}}}async pour(e,t,r){let s=await this.ask(e,r),o=s.body?.getReader();if(!o)return t(new Uint8Array(await s.arrayBuffer()));try{for(;;){let{done:i,value:a}=await o.read();if(i)return;t(a)}}catch(i){throw r?.aborted?i:new me("connection",e,Oa(i))}}async ask(e,t){let r;try{r=await fetch(new URL(`${e}?v=${this.build}`,this.base),t?{signal:t}:{})}catch(s){throw t?.aborted?s:new me("connection",e,Oa(s))}if(r.ok)return r;throw new me(r.status>=500||r.status===429?"connection":"missing",e,`the website answered ${r.status}`)}},Dr=class{page;constructor(e){this.page=e}async read(e,t){let r=[...this.page.querySelectorAll("script[data-file]")].find(o=>o.dataset.file===e);if(!r)throw new me("missing",e,"it is not in this file");let s=Ui(r.textContent??"");if(!s)throw new me("damaged",e,"a part of it is missing");return t?.(s.length),s}async pour(e,t){t(await this.read(e))}};var Ze={core:"core.wasm",worker:"worker.js",game:"game.json"};var Ga=n=>`scripts/${n}.js`;var zn=["light","full","top"],Lr=["strong","saving"];var Na=n=>typeof n=="number"&&n>=0&&n<=1,Br=class{trouble;record;wishes;store;names;onTrouble;timer;due=!1;constructor(e,t,r){this.names={record:`retro32/${e}/record`,wishes:`retro32/${e}/wishes`},this.onTrouble=r,this.store=this.open(t),this.record=this.store?.getItem(this.names.record)??void 0,this.wishes=this.readWishes()}keep(e){this.record=e,this.due=!0,this.timer===void 0&&this.write()}flush(){clearTimeout(this.timer),this.timer=void 0,this.due&&this.write()}setWishes(e){Object.assign(this.wishes,e),this.put(this.names.wishes,JSON.stringify(this.wishes))}open(e){try{let t=e(),r=`${this.names.record}/try`;t.setItem(r,"x");let s=t.getItem(r);if(t.removeItem(r),s==="x")return t}catch(t){if($a(t))return this.trouble="full",e()}this.trouble="refused"}write(){this.due=!1,this.timer=setTimeout(()=>{this.timer=void 0,this.due&&this.write()},400),this.record!==void 0&&this.put(this.names.record,this.record)}put(e,t){let r=this.trouble;if(this.store)try{this.store.setItem(e,t),this.trouble=void 0}catch(s){this.trouble=$a(s)?"full":"refused"}this.trouble&&this.trouble!==r&&this.onTrouble?.(this.trouble)}readWishes(){let e;try{e=JSON.parse(this.store?.getItem(this.names.wishes)??"{}")}catch{return{}}let{volume:t,levels:r,language:s,picture:o,card:i}=typeof e=="object"&&e!==null?e:{},a={};Na(t)&&(a.volume=t);let c=zn.find(l=>l===o);c&&(a.picture=c);let u=Lr.find(l=>l===i);return u&&(a.card=u),typeof r=="object"&&r!==null&&(a.levels=Object.fromEntries(Object.entries(r).filter(([,l])=>Na(l)))),typeof s=="string"&&(a.language=s),a}},$a=n=>n instanceof DOMException&&(n.name==="QuotaExceededError"||n.name==="NS_ERROR_DOM_QUOTA_REACHED");var Hn=[{name:"Music",groups:["music"]},{name:"Effects",groups:["effects","interface"]},{name:"Voices",groups:["voice"]},{name:"Surroundings",groups:["ambience"]}],Je={words:{loading:"Loading",slow:"This takes longer than usual. The connection may be slow.",play:"Play",goOn:"Go on",newGame:"New game",keys:"Keys",sound:"Sound",picture:"Picture",language:"Language",full:"Full screen",notFull:"Leave full screen",paused:"Paused",title:"Back to the title",back:"Back",done:"Done",menu:"Menu",saved:"Saved",everything:"Everything",again:"Try again",details:"For whoever made this game",copy:"Copy",copied:"Copied",away:"The browser has lost the picture and is getting it back\u2026"},picture:{light:"Light, for phones",full:"Normal",top:"Top, for a strong graphics card"},card:{now:"Drawn by: {name}",none:"This browser draws without a graphics card, and that is slow. Its settings may have hardware acceleration switched off.",windows:"Does your computer have two graphics cards? Windows chooses. Open Settings, System, Display, Graphics. Add your browser there and set it to High performance. Then close the browser and open it again.",which:"Graphics card, if your computer has two",strong:"The strong one",saving:"The one that saves the battery",next:"This counts the next time you open the game."},loudness:{Music:"Music",Effects:"Effects",Voices:"Voices",Surroundings:"Surroundings"},ask:{newGame:{title:"Start a new game?",text:"It begins from the start. The game that you have saved is replaced as soon as the new one saves.",yes:"New game",no:"Keep my game"},leave:{title:"Back to the title?",text:"What you did since the game was saved last is lost.",yes:"Back to the title",no:"Stay"}},problem:{missing:{title:"A part of the game is missing",text:"The website does not have all files of this game. That is a mistake of the website or of whoever put the game there, not yours. Try again later."},connection:{title:"The game could not be loaded",text:"The connection broke off. Check that you are online, then try again."},damaged:{title:"A part of the game is damaged",text:"One of its files is not what it should be. Try again, and if that does not help, get the game anew from where you have it."},folder:{title:"This game needs a website",text:"You opened it from a folder, and there a browser does not let a page read the other files of the game. Ask whoever gave it to you for the single file, or for a link."},graphics:{title:"This browser cannot draw the game",text:"The game needs WebGL 2 or WebGPU. Use a current version of Chrome, Edge, Firefox or Safari, and check that hardware acceleration is switched on in its settings."},start:{title:"The game could not start",text:"Load the page again. If it happens again, try another browser and tell whoever made the game."},stopped:{title:"The game has stopped",text:"Something in the game went wrong. What it has saved is still there."},picture:{title:"The picture is gone",text:On}},keep:{refused:"This browser keeps nothing for this page, as in a private window. A saved game is lost when you close it.",full:"This browser has no room left, so your game could not be saved. It is lost when you close this page."},record:{damaged:"Your saved game is damaged and cannot be used.",newer:"Your saved game is from a newer version of this game. Load the page again to get that version.",foreign:"The saved game here belongs to another game.",gone:"Your saved game is from an older version of this game, and the place where you saved is not in it any more."},time:{less:"less than a minute played",minute:["{n} minute","{n} minutes"],hour:["{n} hour","{n} hours"],both:"{h} and {m}",played:"{t} played"},keys:{Enter:"Enter \u21B5",Space:"Space",Shift:"Shift",Escape:"Esc",tap:"Click or tap",pointer:"Mouse or finger",or:"or",readOn:"Read on",play:"Play"},actions:{move:"Move",look:"Look",jump:"Jump",attack:"Attack",interact:"Interact",confirm:"Confirm",cancel:"Cancel",pause:"Pause"},by:"by {name}",old:"This game needs JavaScript and a current version of Chrome, Edge, Firefox or Safari. If you have opened it from a folder on your computer: it only runs on a website. Ask for the single file instead."};function Wa(n,{time:e}=Je){let t=Math.round(n/60);if(t<1)return e.less;let r=([c,u],l)=>(l===1?c:u).replace("{n}",String(l)),[s,o]=[Math.floor(t/60),t%60],a=s>0&&o>0?e.both.replace("{h}",r(e.hour,s)).replace("{m}",r(e.minute,o)):s>0?r(e.hour,s):r(e.minute,o);return e.played.replace("{t}",a)}var nd=n=>{let e=n.replace(/([a-z])([A-Z0-9])/g,"$1 $2").toLowerCase();return e.charAt(0).toUpperCase()+e.slice(1)},Xn=(n,{actions:e}=Je)=>Object.hasOwn(e,n)?e[n]:nd(n);function Va(n,e,t=Je){let{keys:r}=t,s={Enter:r.Enter,Space:r.Space,ShiftLeft:r.Shift,ShiftRight:r.Shift,Escape:r.Escape},o=u=>s[u]??Pn(u),i=u=>Xn(u,t),a=u=>e?.includes(u)??!0,c=[];for(let u of["move","look"]){if(!a(u))continue;let l=[n[u].left,n[u].up,n[u].down,n[u].right].map(p=>[...p]),d=Math.max(...l.map(p=>p.length)),f=Array.from({length:d},(p,g)=>l.flatMap(h=>h[g]===void 0?[]:[o(h[g])]));f.length>0&&c.push({what:i(u),ways:f})}for(let u of n.buttons){if(!a(u.name))continue;let l=[...new Set([...u.keys].map(o))].map(d=>[d]);u.pointer&&l.push([r.tap]),l.length>0&&c.push({what:i(u.name),ways:l})}return n.pointer==="dialogue"?c.push({what:r.readOn,ways:[[r.tap]]}):n.pointer&&!n.buttons.some(u=>u.pointer)&&c.push({what:r.play,ways:[[r.pointer]]}),c}var za=n=>n.toLowerCase().split("-")[0];function Ha(n,e,t){let r=n.find(s=>s.id===e);if(r)return r;for(let s of t){let o=n.find(i=>i.id===s.toLowerCase())??n.find(i=>za(i.id)===za(s));if(o)return o}return n[0]}function Ir(n){try{let e=new Intl.DisplayNames([n],{type:"language",languageDisplay:"standard",fallback:"none"}).of(n);return e===void 0?n:e.charAt(0).toLocaleUpperCase(n)+e.slice(1)}catch{return n}}var Xa=16,ja=n=>n.replace(/\.png$/,".webp"),sd=n=>Math.ceil(n/Xa)*Xa;function od({width:n,height:e,data:t},[r,s,o]){let i=sd(s);if(n!==r||e!==(o?i+s:s))throw new Error("it is not the picture that belongs here");if(!o)return{width:r,height:s,data:t};let a=r*4,c=t.slice(0,s*a);for(let u=0;u<c.length;u+=4){let l=t[i*a+u+1];c[u+3]=l<8?0:l>247?255:l}return{width:r,height:s,data:c}}async function Ka(n,e){let t=await createImageBitmap(new Blob([n],{type:"image/webp"}),{colorSpaceConversion:"none"}),{width:r,height:s}=t,o=document.createElement("canvas");o.width=r,o.height=s;let i=o.getContext("2d",{willReadFrequently:!0});if(!i)throw new Error("the browser gives no place to unpack it");i.drawImage(t,0,0),t.close();let{data:a}=i.getImageData(0,0,r,s);return o.width=0,od({width:r,height:s,data:new Uint8Array(a.buffer)},e)}var qa={begin:6e4,frame:1e4},Ya={loading:15e3,nothing:2e4},id=400,ne=JSON.parse(Pe("game").textContent??""),ft=ne.inPage?new Dr(document):new Fr(document.baseURI,ne.build),Qn=Pe("stage"),ad=Pe("fingers"),ke=Pe("title"),Be=Pe("start"),Oe=Pe("pause"),De=Pe("over"),Lt=Pe("note"),T=Je,Ct,ze,Te,se,dt,G=new Br(ne.key,()=>localStorage,n=>Wr(T.keep[n],8e3)),Ot=new Tt(n=>console.warn(n)),Za;function Wr(n,e){clearTimeout(Za),Lt.textContent=n,Lt.hidden=!1,Za=setTimeout(()=>{Lt.hidden=!0},e)}var He=n=>n instanceof oe?cc(n.diagnostic):n instanceof Error?`${n.name}: ${n.message}`:String(n),cc=n=>[`${n.kind}: ${n.message}`,n.script&&`script ${n.script}`,n.stack].filter(Boolean).join(`
`);function es({title:n,text:e},t){let r=`${document.title}, ${ne.build}
${t}
${navigator.userAgent}`;return[M("h2","",n),M("p","",e),...t===""?[]:[M("details","",M("summary","",T.words.details),M("pre","",r))]]}var Gr=class extends Error{name="NoGraphics"};function uc(n){return n instanceof me?T.problem[n.trouble]:n instanceof Gr?T.problem.graphics:T.problem.start}var Yn,Nr;function Ge(n,e){De.hidden&&(Yn=document.activeElement instanceof HTMLElement?document.activeElement:void 0),De.replaceChildren(M("div","panel",...n)),De.hidden=!1,Nr=e;for(let t of[Qn,ke,Oe])t.inert=!0;(De.querySelector(".first")??De.querySelector("button"))?.focus()}function Re(){if(!De.hidden){De.hidden=!0,Nr=void 0;for(let n of[Qn,ke,Oe])n.inert=!1;Yn?.isConnected&&Yn.focus({preventScroll:!0})}}function lc(n,e){let t=()=>se?.begun?Vr():Re();Ge([M("h2","",n.title),M("p","",n.text),M("div","column",q(n.no,"first",t),q(n.yes,"second",e))],t)}function cd(n){let e=se?.mapper;if(!e)return;let t=Va(e.bindings,ne.actions,T).flatMap(({what:r,ways:s})=>[M("dt","",r),M("dd","",...s.flatMap((o,i)=>[i>0&&M("span","or",T.keys.or),M("span","way",...o.map(a=>M("kbd","",a)))]))]);Ge([M("h2","",T.words.keys),M("dl","keys",...t),M("div","column",q(T.words.back,"first",n))],n)}var Ja=n=>n*n,ud={strong:"high-performance",saving:"low-power"},dc=G.wishes.card&&nt(navigator.userAgent)?ud[G.wishes.card]:void 0,Qa,fc=()=>G.wishes.picture??(Ye()?"light":"full");function ts(){Te.quality=ir[fc()],Ot.volume=Ja(G.wishes.volume??1);let n=G.wishes.levels??{};Ot.levels=Object.fromEntries(Hn.flatMap(({name:e,groups:t})=>t.map(r=>[r,Ja(n[e]??1)])))}function ec(n,e,t){let r=M("input","");return Object.assign(r,{type:"range",min:"0",max:"100",step:"5",value:String(Math.round(e*100))}),r.addEventListener("input",()=>{t(Number(r.value)/100),ts()}),M("label","",M("span","",n),r)}function ld(n){let e=fc(),t=r=>q(T.picture[r],r===e?"first":"second",()=>{G.setWishes({picture:r}),ts(),n()});Ge([M("h2","",T.words.picture),M("div","column",...zn.map(t)),...dd()],n)}function dd(){Qa??={name:on(dc)};let{name:n}=Qa,e=n===void 0?[]:[M("p","place",sn(n)?T.card.none:T.card.now.replace("{name}",n))];if(Ye())return e;if(!nt(navigator.userAgent))return[...e,M("p","place",T.card.windows)];let t=M("p","place","");t.setAttribute("role","status");let r=o=>{let i=q(T.card[o],"second",()=>{G.setWishes({card:o});for(let[a,c]of Lr.entries())s[a]?.setAttribute("aria-pressed",String(c===o));t.textContent=T.card.next});return i.setAttribute("aria-pressed",String(G.wishes.card===o)),i},s=Lr.map(r);return[...e,M("p","place",T.card.which),M("div","column",...s),t]}function fd(n){let e=Rr(ze.project),t=Hn.filter(s=>s.groups.some(o=>e.has(o))),r=G.wishes.levels??{};Ge([M("h2","",T.words.sound),M("div","sliders",ec(T.words.everything,G.wishes.volume??1,s=>G.setWishes({volume:s})),...t.length>1?t.map(({name:s})=>ec(T.loudness[s],r[s]??1,o=>G.setWishes({levels:{...G.wishes.levels,[s]:o}}))):[]),M("div","column",q(T.words.back,"first",n))],n)}var rs=document,tc=document.documentElement,ns=()=>(document.fullscreenElement??rs.webkitFullscreenElement??null)!==null,hd=()=>document.fullscreenEnabled||rs.webkitFullscreenEnabled===!0,$r=!1;async function md(){$r=!ns();try{if(!$r)await(document.exitFullscreen?.()??rs.webkitExitFullscreen?.());else{await(tc.requestFullscreen?.({navigationUI:"hide"})??tc.webkitRequestFullscreen?.());let{render2d:n}=ze.project.settings,e=(n?.virtualWidth??4)>(n?.virtualHeight??3),{orientation:t}=window.screen;Ye()&&await t?.lock?.(e?"landscape":"portrait")}}catch{}}function pd(){let n=q("","tool",()=>{md()}),e=()=>n.replaceChildren(Dt("full"),ns()?T.words.notFull:T.words.full);return e(),document.addEventListener("fullscreenchange",e),document.addEventListener("webkitfullscreenchange",e),n}function gd(){let n=t=>{Re(),t!==Ct?.id&&(G.setWishes({language:t}),ss(),as())},e=({id:t})=>{let r=q(Ir(t),t===Ct?.id?"first":"second",()=>n(t));return r.lang=t,r};Ge([M("h2","",T.words.language),M("div","column",...(ne.languages??[]).map(e))],Re)}function bd({id:n}){let e=q(Ir(n),"tool",gd);return e.prepend(Dt("language")),e.setAttribute("aria-label",`${T.words.language}: ${Ir(n)}`),e}function hc(n,...e){let t=(r,s)=>{let o=q(T.words[r],"tool",()=>s(n));return o.prepend(Dt(r)),o};return M("div","tools",!Ye()&&t("keys",cd),Rr(ze.project).size>0&&t("sound",fd),ze.text.includes('"Camera3D"')&&t("picture",ld),hd()&&pd(),...e)}function mc(){let{saved:n=null,problem:e=null}=se?.port.info?.record??{},t=[e&&T.record[e.id],G.trouble&&T.keep[G.trouble]].filter(i=>typeof i=="string"),r=()=>lc(T.ask.newGame,()=>{jn(!1)}),s=n&&ze.project.scenes?.find(i=>i.id===n.scene)?.name,o=se?.port.stepHz??60;Be.replaceChildren(...t.map(i=>M("p","news",i)),M("div","row",n?q(T.words.goOn,"first",()=>{jn(!0)}):q(T.words.play,"first",e?.id==="newer"?r:()=>{jn(!1)}),n!==null&&q(T.words.newGame,"second",r)),...n?[M("p","place",[s,Wa(n.steps/o,T)].filter(Boolean).join(" \xB7 "))]:[],hc(Re,Ct!==void 0&&(ne.languages?.length??0)>1&&bd(Ct))),ke.hidden=!1,Oe.hidden=!0,Re(),Be.querySelector(".first")?.focus({preventScroll:!0})}var yd=n=>{for(let e of n)(e.level==="error"||e.level==="warn"?console.warn:console.debug)(`${e.level}: ${e.text}`)};function wd(n){let e=G.record===void 0?void 0:_r(G.record),t=_r(n);G.keep(n),t&&(t.steps!==e?.steps||t.scene!==e.scene||t.point!==e.point)&&!G.trouble&&Wr(T.words.saved,1600)}function pc({scenes:n,entryScene:e}){let t=G.record===void 0?void 0:_r(G.record)?.scene;return n?.some(r=>r.id===t)&&t?t:e}async function gc(){let{project:n,core:e,scripts:t,text:r,worker:s,map:o,art:i}=ze,a=pc(n);i.enter(a);let c,u=await Ur.create({spawn:()=>new Worker(s,{name:"game"}),wasm:e.slice(0),project:r,scripts:t,record:G.record,begin:"wait",initWatchdogMs:qa.begin,watchdogMs:qa.frame,onLog:yd,onFailure:f=>Zn(c,cc(f))}),l=new xt(n.settings.input,{pointer:An(n)}),d=new St(u,Te,l,{sound:Ot.open(n,async(f,p,g)=>{if(!p)return(await ft.read(f)).buffer;await ft.pour(f,p,g)},o,a),onFrame:()=>{ke.hidden||rc()},onPauseChange:f=>f?Vr():rc(),onRecord:wd,onError:f=>Zn(c,He(f))});c={port:u,host:d,mapper:l,begun:!1,over:!1},se=c}async function jn(n){Ot.wake();let e=se;if(!(!e||e.begun)){e.begun=!0,Re();for(let t of Be.querySelectorAll("button"))t.disabled=!0;try{await e.port.begin(n)}catch(t){Zn(e,He(t));return}dt=bc(e.mapper),os(),e.host.start()}}var bc=n=>kn(ad,Te,n,ze.project,{actions:ne.actions,label:e=>Xn(e,T)});function rc(){ke.hidden=!0,Oe.hidden=!1,Re(),Te.canvas.focus({preventScroll:!0})}function Vr(){let n=()=>se?.host.setPaused(!1);Ge([M("h2","",T.words.paused),M("div","column",q(T.words.goOn,"first",n),q(T.words.title,"second",()=>lc(T.ask.leave,()=>{yc()}))),hc(Vr)],n)}async function yc(){ss(),Be.replaceChildren(M("p","wait",T.words.loading)),ke.hidden=!1,Re();try{await gc(),mc()}catch(n){is(n)}}function ss(){let n=se;se=void 0,n&&(n.over=!0,n.host.stop(),dt?.(),dt=void 0,Ot.player?.close(),n.port.dispose(),G.flush())}function Zn(n,e){if(!n||n.over||n!==se)return;console.error(e),ss(),Oe.hidden=!0;let t=()=>{yc()};Ge([...es(T.problem.stopped,e),M("div","column",q(T.words.title,"first",t))],t)}var nc,Kn=!1,wc=!1;function os(){se?.host.hold(Te.state!=="shown"||wc)}function vd(n){wc=n,os(),n?Wr(`${T.words.loading}\u2026`,6e4):Lt.hidden=!0}function xd(n){return console.warn(n),new Promise(e=>{let t=q(T.words.again,"first",()=>{Re(),e()});Ge([...es(uc(n),He(n)),M("div","column",t)],()=>{})})}function Sd(n){if(os(),clearTimeout(nc),n==="gone")Kn=!0,Ge([M("h2","",T.problem.picture.title),M("p","",T.problem.picture.text),M("div","column",q(T.words.again,"first",()=>Te.retry()))],()=>{});else if(n==="away")nc=setTimeout(()=>Wr(T.words.away,2e4),id);else{if(Lt.hidden=!0,!Kn)return;Kn=!1,se?.host.paused?Vr():Re()}}var It=new Map,vc=n=>ne.small&&Object.hasOwn(ne.small,n)?ne.small[n]:void 0;async function Ed(n){let e=vc(n)?ja(n):n,t=It.get(e)??ft.read(e);return It.delete(e),t}function Ad(n,e){let t=vc(n);return t&&{width:t[0],height:t[1],picture:()=>Ka(e,t)}}var Cr=n=>new TextDecoder().decode(n),Or=(n,e="something else is in it")=>new me("damaged",n,e);async function Pd(){let[n,...e]=ne.languages??[];if(!n)return;let t=Ha([n,...e],G.wishes.language,navigator.languages),r;if(t.file!==void 0)try{r=JSON.parse(Cr(await ft.read(t.file)))}catch(s){throw s instanceof me?s:Or(t.file,He(s))}return Ct=t,T=r?.page??Je,kd(t),r?.lines}function kd({id:n,title:e,about:t}){document.documentElement.lang=n,document.title=e,Pe("view").setAttribute("aria-label",e),Oe.setAttribute("aria-label",T.words.menu);let r=(s,o)=>{let i=ke.querySelector(s);i&&o!==void 0&&(i.textContent=o)};r("h1",e),r("#about",t),r("#by",ne.by&&T.by.replace("{name}",ne.by))}var qn=new Map,sc=0,oc;async function Td(n,e){let t=new Set(ne.languages?.map(h=>h.file)),r=Object.keys(ne.files).filter(h=>!h.startsWith("assets/")&&!t.has(h)),s=ne.first??[],o=[...r,...s].reduce((h,m)=>h+(ne.files[m]??0),0),i=h=>{sc+=h,n(Math.min(1,sc/Math.max(1,o)))},a=async h=>{let m=qn.get(h);return m||(m=ft.read(h,i),qn.set(h,m),m.catch(()=>qn.delete(h))),[h,await m]};for(let h of s){if(It.has(h))continue;let m=ft.read(h,i);It.set(h,m),m.catch(()=>It.delete(h))}let c=new Map(await Promise.all(r.map(a))),u=c.get(Ze.core);if(u?.[0]!==0||u[1]!==97)throw Or(Ze.core);let l=Cr(c.get(Ze.game)),d;try{d=Ln(l)}catch(h){throw Or(Ze.game,He(h))}e&&(d=bs(d,e),l=JSON.stringify(d));let f=(d.assets??[]).filter(h=>h.kind==="script").map(({id:h})=>({id:h,code:Cr(c.get(Ga(h)))})),p=new Mt(d,new Map(f.map(h=>[h.id,h.code]))),g=new Rt(d,p,pc(d),{read:Ed,unpack:Ad,onProblem:h=>console.warn(h)});try{await Te.show(g)}catch(h){throw h instanceof me?h:Or(Ze.game,He(h))}return oc??=URL.createObjectURL(new Blob([Cr(c.get(Ze.worker))],{type:"text/javascript"})),{core:u.buffer,worker:oc,text:l,project:d,scripts:f,map:p,art:g}}function Rd(){let n=M("progress","");n.max=1,n.value=0;let e=M("p","wait",T.words.loading);e.setAttribute("role","status");let t=M("p","wait","");Be.replaceChildren(e,n,t);let r=performance.now(),s=r,o=setInterval(()=>{let i=performance.now();i-r>Ya.loading&&t.textContent===""&&(t.textContent=T.words.slow),i-s>Ya.nothing&&!Be.querySelector("button")&&Be.append(q(T.words.again,"second",()=>location.reload()))},1e3);return{share(i){s=performance.now(),n.value=i,e.textContent=`${T.words.loading} ${Math.floor(i*100)} %`},end:()=>clearInterval(o)}}var Bt=!ne.inPage&&location.protocol==="file:";function is(n){Bt||console.error(n);let e=q(T.words.again,"first",()=>n instanceof me?void as():location.reload());Be.replaceChildren(M("div","problem",...es(Bt?T.problem.folder:uc(n),Bt?"":He(n))),...Bt?[]:[e]),Be.querySelector(".problem")?.setAttribute("role","alert"),ke.hidden=!1,Re(),Be.querySelector("button")?.focus()}async function _d(){try{let n=await Ut.create(Pe("view"),{make:gt.create,card:dc,onWarning:e=>console.warn(e),onState:Sd,onWait:vd,onMissing:xd,onCanvas:e=>{Te.fit(),!(!dt||!se)&&(dt(),dt=bc(se.mapper),De.hidden&&e.focus({preventScroll:!0}))}});return n.fit(),n}catch(n){throw new Gr(He(n))}}async function as(){let n=Rd();try{let e=Pd();e.then(()=>n.share(0),()=>{}),Te??=await _d(),ze=await Td(n.share,await e),ts(),await gc(),mc()}catch(e){is(e)}finally{n.end()}}function zr(){se?.begun&&ke.hidden&&se.host.setPaused(!0)}Oe.append(Dt("menu"));Oe.setAttribute("aria-label",T.words.menu);Oe.addEventListener("click",zr);document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&(zr(),G.flush())});window.addEventListener("pagehide",()=>G.flush());var xc=()=>{ns()||!$r||($r=!1,zr())};document.addEventListener("fullscreenchange",xc);document.addEventListener("webkitfullscreenchange",xc);new ResizeObserver(()=>{Te&&(Te.fit(),se?.host.requestRedraw())}).observe(Qn);var ic;window.addEventListener("pointermove",n=>{n.pointerType==="mouse"&&(document.body.classList.remove("still"),clearTimeout(ic),ic=setTimeout(()=>document.body.classList.add("still"),2500))});var ac=new Set,Sc=()=>De.hidden?ke.hidden?void 0:ke:De;function Ec(){requestAnimationFrame(Ec);let n=Sc(),e=new Set(mr().flatMap(s=>s?.buttons.flatMap((o,i)=>o.pressed?[i]:[])??[])),t=[...e].filter(s=>!ac.has(s));if(ac=e,!n||t.length===0)return;(t.includes(12)||t.includes(14))&&Jn(n,-1),(t.includes(13)||t.includes(15))&&Jn(n,1);let r=document.activeElement;(t.includes(0)||t.includes(9))&&r instanceof HTMLButtonElement&&r.click()}function Jn(n,e){let t=[...n.querySelectorAll("button:enabled, input, summary")],r=t.indexOf(document.activeElement);t[(r+e+t.length)%t.length]?.focus()}window.addEventListener("keydown",n=>{let e=Sc();if(!e){n.code==="Escape"&&!se?.mapper.isBound("Escape")&&zr();return}if(n.code==="Escape"&&Nr)n.preventDefault(),n.stopImmediatePropagation(),Nr();else if(!(n.target instanceof HTMLInputElement)){let t={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[n.code];t!==void 0&&Jn(e,t)}});Bt?is(void 0):(Ec(),as());})();
