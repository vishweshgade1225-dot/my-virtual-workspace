import { ShaderChunk } from 'three'

/**
 * The room has several small coloured lights (LED strips, PC glow, lamps). Full PBR for each one
 * on every pixel is what makes integrated GPUs struggle, so point lights use Lambert + normalised
 * Blinn-Phong instead. Side by side the difference is hard to spot; the frame time isn't.
 * It is also a real loop rather than an unrolled one, which keeps first-visit shader compilation short.
 * Must run before any material compiles.
 */
const src = ShaderChunk.lights_fragment_begin
const from = src.indexOf('#pragma unroll_loop_start', src.indexOf('PointLight pointLight;'))
const endTag = '#pragma unroll_loop_end'
const to = src.indexOf(endTag, from) + endTag.length
/** Dev only: `?cold=<number>` defeats the browser's shader cache, to time a true first visit. */
const salt = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('cold')) || 0 : 0

if (from > 0 && src.slice(from, to).includes('getPointLightInfo'))
  ShaderChunk.lights_fragment_begin = `${src.slice(0, from)}
	{
		#ifdef STANDARD
		float pK = 2.0 / max( pow4( material.roughness ), 0.0004 );
		float pN = ( pK + 6.0 ) * ${(0.0398 + salt * 1e-7).toFixed(9)};
		#endif
		for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
			vec3 pL = pointLights[ i ].position - geometryPosition;
			float pD = length( pL );
			pL /= pD;
			vec3 pE = saturate( dot( geometryNormal, pL ) ) * pointLights[ i ].color * getDistanceAttenuation( pD, pointLights[ i ].distance, pointLights[ i ].decay );
			reflectedLight.directDiffuse += pE * BRDF_Lambert( material.diffuseColor );
			#ifdef STANDARD
			float pH = saturate( dot( geometryNormal, normalize( pL + geometryViewDir ) ) );
			reflectedLight.directSpecular += pE * material.specularColorBlended * ( pN * exp2( pK * 1.4427 * ( pH - 1.0 ) ) );
			#endif
		}
	}
${src.slice(to)}`
else if (import.meta.env.DEV) console.warn('three.js changed its light loop: cheapPoints is inactive')
