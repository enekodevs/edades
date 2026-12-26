import{Dt as e,Qn as t,in as n,sn as r}from"./three.core-OiWjKYOJ.js";var i={value:1},a=.45,o=(e,t)=>e+a*Math.max(0,Math.min(1,t)),s=e=>e[0]%1>1e-4,c=Object.freeze([0,1e6,0]),l=`#include <begin_vertex>
	vEstadoEd = vec4( 0.0 );
	vCorteEd = -1e3;
	#if defined( USE_INSTANCING ) && defined( USE_INSTANCING_COLOR )
	{
		mat4 aMundoEd = modelMatrix * instanceMatrix;
		vec3 sitioEd = ( aMundoEd * vec4( transformed, 1.0 ) ).xyz;
		vec3 filaEd = vec3( aMundoEd[ 0 ].y, aMundoEd[ 1 ].y, aMundoEd[ 2 ].y );
		float bajaEd = max( 0.0, sitioEd.y - instanceColor.y );
		vCorteEd = max( -1e3, sitioEd.y - bajaEd - instanceColor.y );
		if ( instanceColor.x - 4.0 * step( 3.5, instanceColor.x ) > 1.5 ) {
			float altoEd = max( 0.0, sitioEd.y - instanceColor.z );
			float ondaEd = sin( sitioEd.x * 0.13 + 1.7 ) * sin( sitioEd.z * 0.16 + 0.6 );
			bajaEd += min( 7.0, altoEd * altoEd * 0.0045 ) * ( 0.45 + 0.55 * ondaEd );
		}
		transformed -= filaEd * ( bajaEd / max( dot( filaEd, filaEd ), 1e-6 ) );
		vEstadoEd = vec4( sitioEd.x, sitioEd.y - instanceColor.z, sitioEd.z, instanceColor.x );
	}
	#endif`,u=`#include <color_vertex>
	#ifdef USE_INSTANCING_COLOR
		vColor = vec4( 1.0 );
		#ifdef USE_COLOR_ALPHA
			vColor *= color;
		#elif defined( USE_COLOR )
			vColor.rgb *= color;
		#endif
	#endif`,d=`#include <common>
	varying vec4 vEstadoEd;
	varying float vCorteEd;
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
	}`,f=`#include <color_fragment>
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
	if ( sinLuzEd > 0.5 ) diffuseColor.rgb *= vec3( 0.26, 0.29, 0.36 ) * mix( 1.0, 0.55, smoothstep( 0.35, 0.75, max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) ) );`,p=new WeakSet,m=e=>p.has(e),h=e=>(p.add(e),e),g=new WeakSet;function _(e){if(!e?.isMeshStandardMaterial||m(e))return e;h(e),g.add(e);let n=e.onBeforeCompile,r=e.customProgramCacheKey.bind(e),a=n===t.prototype.onBeforeCompile?``:r();return e.onBeforeCompile=(t,r)=>{n.call(e,t,r),t.uniforms.detalleDano=i,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec4 vEstadoEd;
varying float vCorteEd;`).replace(`#include <color_vertex>`,u).replace(`#include <begin_vertex>`,l),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,d).replace(`#include <color_fragment>`,f)},e.customProgramCacheKey=()=>`${a}|estado-edificio-v2`,e}var v=`diffuseColor.a = 1.0 - ${.5.toFixed(2)} * clamp( ( vEstadoEd.w - floor( vEstadoEd.w + 0.25 ) ) / ${a.toFixed(2)}, 0.0, 1.0 );
	#include <opaque_fragment>`,y=new WeakMap;function b([e,t],n){for(let r of[e,t]){let{onBeforeCompile:i,customProgramCacheKey:a}=r;r.copy(n),Object.assign(r,{onBeforeCompile:i,customProgramCacheKey:a,name:`${n.name}-abierto`,transparent:!0,forceSinglePass:!0,depthWrite:r===e,colorWrite:r===t}),r.needsUpdate=!0}t.userData.versionOrigen=n.version}function x(e){if(!g.has(e))return null;let t=y.get(e);if(!t){t=[e.clone(),e.clone()];for(let n of t)n.onBeforeCompile=(t,n)=>{e.onBeforeCompile(t,n),t.fragmentShader=t.fragmentShader.replace(`#include <opaque_fragment>`,v)},n.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|abierto-v1`,h(n);b(t,e),y.set(e,t),e.addEventListener(`dispose`,()=>{y.delete(e);for(let e of t)e.dispose()})}else if(t[1].userData.versionOrigen!==e.version)b(t,e);else for(let n of t)n.color.copy(e.color),n.emissive.copy(e.emissive),n.emissiveIntensity=e.emissiveIntensity;return t}var S=.9,C=1-.5*S,w=new WeakMap;function T(e){let t=w.get(e);if(t)return t;t=[e.clone(),e.clone()];for(let n of t)n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|sobre-niebla`,Object.assign(n,{name:`${e.name}-sobre-niebla`,transparent:!0,opacity:C,forceSinglePass:!0,depthWrite:n===t[0],colorWrite:n===t[1]}),m(e)&&h(n);return w.set(e,t),e.addEventListener(`dispose`,()=>{w.delete(e);for(let e of t)e.dispose()}),t}var E=24;function D(t,n,i,a=!1){let o=x(n)??(a?T(n):null);if(!o)return null;let s=k(new r(t,o[1],i)),c=new r(t,o[0],0);c.instanceMatrix=s.instanceMatrix,c.instanceColor=s.instanceColor,Object.defineProperty(c,"count",{get:()=>s.count}),c.raycast=()=>{},c.name=`abierto-fondo`;for(let t of[s,c])t.frustumCulled=!1,t.matrixAutoUpdate=!1,t.instanceMatrix.setUsage(e);return c.renderOrder=a?52:E,s.renderOrder=c.renderOrder+1,s.add(c),s}function O(e){let t=D(e.geometry,e.material,1);return t?(t.clear(),t.castShadow=!1,t.receiveShadow=e.receiveShadow,t.userData.clave=e.userData?.clave,t):null}function k(t){let r=t.instanceMatrix.count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i.set(c,e*3);return t.instanceColor=new n(i,3).setUsage(e),t}export{o as a,s as c,x as d,O as f,S as i,m as l,c as n,_ as o,k as p,C as r,h as s,i as t,D as u};