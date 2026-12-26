import{Dt as e,Qn as t,in as n,sn as r}from"./three.core-OiWjKYOJ.js";var i={value:1},a=.45,o=(e,t)=>e+a*Math.max(0,Math.min(1,t)),s=e=>e[0]%1>1e-4,c=15,l=e=>e>0?8*Math.round(Math.min(1,e)*c):0,u=e=>`outgoingLight += ( diffuseColor.rgb * 1.15 + vec3( 0.12, 0.115, 0.10 ) ) * ${e};`,d=Object.freeze([0,1e6,0]),f=`#include <begin_vertex>
	vEstadoEd = vec4( 0.0 );
	vCorteEd = -1e3;
	vGolpeEd = 0.0;
	#if defined( USE_INSTANCING ) && defined( USE_INSTANCING_COLOR )
	{
		mat4 aMundoEd = modelMatrix * instanceMatrix;
		vec3 sitioEd = ( aMundoEd * vec4( transformed, 1.0 ) ).xyz;
		vec3 filaEd = vec3( aMundoEd[ 0 ].y, aMundoEd[ 1 ].y, aMundoEd[ 2 ].y );
		float bajaEd = max( 0.0, sitioEd.y - instanceColor.y );
		vCorteEd = max( -1e3, sitioEd.y - bajaEd - instanceColor.y );
		float marcaEd = mod( instanceColor.x, 8.0 );
		vGolpeEd = floor( instanceColor.x / 8.0 ) / ${c.toFixed(1)};
		if ( marcaEd - 4.0 * step( 3.5, marcaEd ) > 1.5 ) {
			float altoEd = max( 0.0, sitioEd.y - instanceColor.z );
			float ondaEd = sin( sitioEd.x * 0.13 + 1.7 ) * sin( sitioEd.z * 0.16 + 0.6 );
			bajaEd += min( 7.0, altoEd * altoEd * 0.0045 ) * ( 0.45 + 0.55 * ondaEd );
		}
		transformed -= filaEd * ( bajaEd / max( dot( filaEd, filaEd ), 1e-6 ) );
		vEstadoEd = vec4( sitioEd.x, sitioEd.y - instanceColor.z, sitioEd.z, marcaEd );
	}
	#endif`,p=`#include <color_vertex>
	#ifdef USE_INSTANCING_COLOR
		vColor = vec4( 1.0 );
		#ifdef USE_COLOR_ALPHA
			vColor *= color;
		#elif defined( USE_COLOR )
			vColor.rgb *= color;
		#endif
	#endif`,m=`#include <common>
	varying vec4 vEstadoEd;
	varying float vCorteEd;
	varying float vGolpeEd;
	uniform float detalleDano;
	float azarEd( vec3 p ) {
		p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) );
		p += dot( p, p.yzx + 33.33 );
		return fract( ( p.x + p.y ) * p.z );
	}
	float ruidoEd( vec3 p ) {
		vec3 i = floor( p ), f = fract( p );
		f = f * f * ( 3.0 - 2.0 * f );
		return mix(
			mix( mix( azarEd( i ), azarEd( i + vec3( 1, 0, 0 ) ), f.x ), mix( azarEd( i + vec3( 0, 1, 0 ) ), azarEd( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
			mix( mix( azarEd( i + vec3( 0, 0, 1 ) ), azarEd( i + vec3( 1, 0, 1 ) ), f.x ), mix( azarEd( i + vec3( 0, 1, 1 ) ), azarEd( i + vec3( 1, 1, 1 ) ), f.x ), f.y ),
			f.z );
	}`,h=`#include <color_fragment>
	// La tapa del corte: lo que hay dentro de unos muros a medio subir, en sombra.
	if ( vCorteEd > -0.12 ) diffuseColor.rgb = vec3( 0.050, 0.040, 0.031 ) * ( 0.6 + 0.8 * ruidoEd( vEstadoEd.xyz * vec3( 0.3, 0.0, 0.3 ) ) );
	float sinLuzEd = step( 3.5, vEstadoEd.w );
	float nivelEd = vEstadoEd.w - 4.0 * sinLuzEd;
	if ( nivelEd > 0.5 ) {
		float graveEd = step( 1.5, nivelEd );
		float manchaEd = ruidoEd( vEstadoEd.xyz * 0.085 );
		float finoEd = detalleDano > 0.5 ? ruidoEd( vEstadoEd.xyz * 0.31 + 7.0 ) : 0.5;
		float hollinEd = smoothstep( mix( 0.42, 0.30, graveEd ), mix( 0.64, 0.58, graveEd ), manchaEd * 0.75 + finoEd * 0.25 );
		vec3 quemadoEd = vec3( 0.040, 0.033, 0.028 );
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 0.22 + quemadoEd * 0.5, hollinEd * mix( 0.72, 0.88, graveEd ) );
		diffuseColor.rgb *= mix( 0.92, 0.80, graveEd );
		if ( detalleDano > 0.5 ) {
			// Grietas: donde el ruido cruza su mitad. Más anchas y más seguidas en el grave.
			float vetaEd = abs( ruidoEd( vEstadoEd.xyz * vec3( 0.16, 0.10, 0.16 ) + 19.0 ) - 0.5 );
			float grietaEd = 1.0 - smoothstep( 0.0, mix( 0.022, 0.030, graveEd ), vetaEd + ( finoEd - 0.5 ) * 0.03 );
			diffuseColor.rgb = mix( diffuseColor.rgb, quemadoEd, grietaEd * 0.85 );
			// Huecos en lo alto: cubierta y muros comidos, con el canto quemado.
			float huecoEd = graveEd * smoothstep( 9.0, 20.0, vEstadoEd.y ) * smoothstep( 0.635, 0.665, manchaEd * 0.8 + finoEd * 0.2 );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.010, 0.008, 0.007 ), huecoEd );
		}
	}
	// EDA-654 · sin corriente: oscuro y azulado, y las ventanas y focos (lo claro) se apagan más que el resto.
	if ( sinLuzEd > 0.5 ) diffuseColor.rgb *= vec3( 0.26, 0.29, 0.36 ) * mix( 1.0, 0.55, smoothstep( 0.35, 0.75, max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) ) );`,g=new WeakSet,_=e=>g.has(e),v=e=>(g.add(e),e),y=new WeakSet;function b(e){if(!e?.isMeshStandardMaterial||_(e))return e;v(e),y.add(e);let n=e.onBeforeCompile,r=e.customProgramCacheKey.bind(e),a=n===t.prototype.onBeforeCompile?``:r();return e.onBeforeCompile=(t,r)=>{n.call(e,t,r),t.uniforms.detalleDano=i,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec4 vEstadoEd;
varying float vCorteEd;
varying float vGolpeEd;`).replace(`#include <color_vertex>`,p).replace(`#include <begin_vertex>`,f),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,m).replace(`#include <color_fragment>`,h).replace(`#include <opaque_fragment>`,`${u(`vGolpeEd`)}
	#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${a}|estado-edificio-v3`,e}var x=`diffuseColor.a = 1.0 - ${.5.toFixed(2)} * clamp( ( vEstadoEd.w - floor( vEstadoEd.w + 0.25 ) ) / ${a.toFixed(2)}, 0.0, 1.0 );
	#include <opaque_fragment>`,S=new WeakMap;function C([e,t],n){for(let r of[e,t]){let{onBeforeCompile:i,customProgramCacheKey:a}=r;r.copy(n),Object.assign(r,{onBeforeCompile:i,customProgramCacheKey:a,name:`${n.name}-abierto`,transparent:!0,forceSinglePass:!0,depthWrite:r===e,colorWrite:r===t}),r.needsUpdate=!0}t.userData.versionOrigen=n.version}function w(e){if(!y.has(e))return null;let t=S.get(e);if(!t){t=[e.clone(),e.clone()];for(let n of t)n.onBeforeCompile=(t,n)=>{e.onBeforeCompile(t,n),t.fragmentShader=t.fragmentShader.replace(`#include <opaque_fragment>`,x)},n.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|abierto-v1`,v(n);C(t,e),S.set(e,t),e.addEventListener(`dispose`,()=>{S.delete(e);for(let e of t)e.dispose()})}else if(t[1].userData.versionOrigen!==e.version)C(t,e);else for(let n of t)n.color.copy(e.color),n.emissive.copy(e.emissive),n.emissiveIntensity=e.emissiveIntensity;return t}var T=.9,E=1-.5*T,D=new WeakMap;function O(e){let t=D.get(e);if(t)return t;t=[e.clone(),e.clone()];for(let n of t)n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|sobre-niebla`,Object.assign(n,{name:`${e.name}-sobre-niebla`,transparent:!0,opacity:E,forceSinglePass:!0,depthWrite:n===t[0],colorWrite:n===t[1]}),_(e)&&v(n);return D.set(e,t),e.addEventListener(`dispose`,()=>{D.delete(e);for(let e of t)e.dispose()}),t}var k=24;function A(t,n,i,a=!1){let o=w(n)??(a?O(n):null);if(!o)return null;let s=M(new r(t,o[1],i)),c=new r(t,o[0],0);c.instanceMatrix=s.instanceMatrix,c.instanceColor=s.instanceColor,Object.defineProperty(c,"count",{get:()=>s.count}),c.raycast=()=>{},c.name=`abierto-fondo`;for(let t of[s,c])t.frustumCulled=!1,t.matrixAutoUpdate=!1,t.instanceMatrix.setUsage(e);return c.renderOrder=a?52:k,s.renderOrder=c.renderOrder+1,s.add(c),s}function j(e){let t=A(e.geometry,e.material,1);return t?(t.clear(),t.castShadow=!1,t.receiveShadow=e.receiveShadow,t.userData.clave=e.userData?.clave,t):null}function M(t){let r=t.instanceMatrix.count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i.set(d,e*3);return t.instanceColor=new n(i,3).setUsage(e),t}export{o as a,s as c,A as d,l as f,M as h,T as i,u as l,j as m,d as n,b as o,w as p,E as r,v as s,i as t,_ as u};