import type { ShaderPatch } from '../lib/patch-material';

/**
 * Bends the sleeves without pinching them. The usual way averages the bones' matrices, which
 * squeezes a sleeve to half its width at a sharp elbow. This blends the bones as dual quaternions
 * instead (Kavan et al., 2007), so the sleeve stays round.
 */
const FUNCTIONS = `
#ifdef USE_SKINNING
vec4 boneTurn( mat3 m ) {
	float trace = m[0][0] + m[1][1] + m[2][2];
	float s;
	if ( trace > 0.0 ) {
		s = sqrt( trace + 1.0 ) * 2.0;
		return vec4( ( m[1][2] - m[2][1] ) / s, ( m[2][0] - m[0][2] ) / s, ( m[0][1] - m[1][0] ) / s, 0.25 * s );
	} else if ( m[0][0] > m[1][1] && m[0][0] > m[2][2] ) {
		s = sqrt( 1.0 + m[0][0] - m[1][1] - m[2][2] ) * 2.0;
		return vec4( 0.25 * s, ( m[1][0] + m[0][1] ) / s, ( m[2][0] + m[0][2] ) / s, ( m[1][2] - m[2][1] ) / s );
	} else if ( m[1][1] > m[2][2] ) {
		s = sqrt( 1.0 + m[1][1] - m[0][0] - m[2][2] ) * 2.0;
		return vec4( ( m[1][0] + m[0][1] ) / s, 0.25 * s, ( m[2][1] + m[1][2] ) / s, ( m[2][0] - m[0][2] ) / s );
	}
	s = sqrt( 1.0 + m[2][2] - m[0][0] - m[1][1] ) * 2.0;
	return vec4( ( m[2][0] + m[0][2] ) / s, ( m[2][1] + m[1][2] ) / s, 0.25 * s, ( m[0][1] - m[1][0] ) / s );
}
void addBone( mat4 bone, float weight, vec4 first, inout vec4 turn, inout vec4 shift ) {
	mat4 local = bindMatrixInverse * bone * bindMatrix;
	vec4 r = normalize( boneTurn( mat3( local ) ) );
	vec3 t = local[3].xyz;
	vec4 d = vec4( 0.5 * ( r.w * t + cross( t, r.xyz ) ), -0.5 * dot( t, r.xyz ) );
	float k = dot( r, first ) < 0.0 ? -weight : weight;
	turn += k * r;
	shift += k * d;
}
void blendBones( mat4 a, mat4 b, mat4 c, mat4 d, vec4 weight, out vec4 turn, out vec4 shift ) {
	turn = vec4( 0.0 );
	shift = vec4( 0.0 );
	vec4 first = normalize( boneTurn( mat3( bindMatrixInverse * a * bindMatrix ) ) );
	addBone( a, weight.x, first, turn, shift );
	addBone( b, weight.y, first, turn, shift );
	addBone( c, weight.z, first, turn, shift );
	addBone( d, weight.w, first, turn, shift );
	float size = length( turn );
	turn /= size;
	shift /= size;
}
vec3 turnBy( vec4 turn, vec3 v ) {
	return v + 2.0 * cross( turn.xyz, cross( turn.xyz, v ) + turn.w * v );
}
vec3 moveBy( vec4 turn, vec4 shift, vec3 p ) {
	return turnBy( turn, p ) + 2.0 * ( turn.w * shift.xyz - shift.w * turn.xyz + cross( turn.xyz, shift.xyz ) );
}
#endif
`;

const NORMAL = `
#ifdef USE_SKINNING
	vec4 normalTurn, normalShift;
	blendBones( boneMatX, boneMatY, boneMatZ, boneMatW, skinWeight, normalTurn, normalShift );
	objectNormal = turnBy( normalTurn, objectNormal );
#endif`;

const POSITION = `
#ifdef USE_SKINNING
	vec4 pointTurn, pointShift;
	blendBones( boneMatX, boneMatY, boneMatZ, boneMatW, skinWeight, pointTurn, pointShift );
	transformed = moveBy( pointTurn, pointShift, transformed );
#endif`;

export const keepVolume: ShaderPatch = {
  key: 'keep-volume',
  apply(shader) {
    shader.vertexShader = shader.vertexShader
      .replace('#include <skinning_pars_vertex>', `#include <skinning_pars_vertex>\n${FUNCTIONS}`)
      .replace('#include <skinnormal_vertex>', NORMAL)
      .replace('#include <skinning_vertex>', POSITION);
  },
};
