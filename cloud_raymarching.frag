// cloud_raymarching.frag
// Original: "Cloud raymarching" by edo_m18 (2019-02-10, cloned from lss3zr)
// Source: https://www.shadertoy.com/view/WslGWl
// License: CC-BY-NC-SA-4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/)
// Modifications for MarmaladeSkies: wired to native 360-degree Tribes 3D camera ray (vRay),
// placed cloud volume overhead in the sky, used elevation-based twilight sky gradient,
// added subtle audio-reactive drift/glow and Tribes horizon fog blending.

#define USE_LIGHT 0

mat3 m = mat3( 0.00,  0.80,  0.60,
              -0.80,  0.36, -0.48,
              -0.60, -0.48,  0.64);

float hash(float n) {
    return fract(sin(n) * 43758.5453);
}

float noise(in vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    float n = p.x + p.y * 57.0 + 113.0 * p.z;

    float res = mix(mix(mix(hash(n +   0.0), hash(n +   1.0), f.x),
                        mix(hash(n +  57.0), hash(n +  58.0), f.x), f.y),
                    mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                        mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
    return res;
}

float fbm(vec3 p) {
    float f;
    f  = 0.5000 * noise(p); p = m * p * 2.02;
    f += 0.2500 * noise(p); p = m * p * 2.03;
    f += 0.1250 * noise(p);
    return f;
}

float scene(in vec3 pos) {
    return 0.1 - length(pos) * 0.05 + fbm(pos * 0.3);
}

mat3 camera(vec3 ro, vec3 ta) {
    vec3 cw = normalize(ta - ro);
    vec3 cp = vec3(0.0, 1.0, 0.0);
    vec3 cu = normalize(cross(cw, cp));
    vec3 cv = cross(cu, cw);
    return mat3(cu, cv, cw);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec3 d = normalize(vRay);
    vec3 rdWorld = normalize(vec3(d.x, d.z, -d.y));

    float t = iTime * 0.6 + uMidTime * 0.2;
    vec2 mo = vec2(t * 0.1, cos(t * 0.25) * 2.0);

    float camDist = 25.0;
    vec3 ta = vec3(0.0, 1.0, 0.0);
    vec3 ro = camDist * normalize(vec3(cos(2.75 - 3.0 * mo.x), 0.7 - 0.35 * (mo.y - 1.0), sin(2.75 - 3.0 * mo.x)));

    // Anchor the cloud cluster overhead in the sky and rigidly rotate Tribes' 3D ray.
    vec3 skyAnchor = normalize(vec3(0.0, 0.55, -0.835));
    vec3 sRight = normalize(cross(skyAnchor, vec3(0.0, 1.0, 0.0)));
    vec3 sUp = cross(sRight, skyAnchor);
    vec3 local = vec3(dot(rdWorld, sRight), dot(rdWorld, sUp), dot(rdWorld, skyAnchor));

    mat3 c = camera(ro, ta);
    vec3 dir = normalize(c * local);

    const int sampleCount = 48;
    float zMax = 40.0;
    float zstep = zMax / float(sampleCount);

    // Quick bounding-sphere test around the cloud mass (radius ~20) so rays looking away skip the loop.
    float b = dot(ro, dir);
    float cDist = dot(ro, ro) - 400.0;
    float disc = b * b - cDist;

    vec4 color = vec4(0.0);
    float T = 1.0;

    if (disc > 0.0 && -b + sqrt(disc) > 0.0) {
        float sqrtD = sqrt(disc);
        float tStart = max(0.0, -b - sqrtD);
        float tEnd = min(zMax, -b + sqrtD);
        zstep = (tEnd - tStart) / float(sampleCount);
        vec3 p = ro + dir * tStart;
        float absorption = 100.0;

        for (int i = 0; i < sampleCount; i++) {
            float density = scene(p);
            if (density > 0.0) {
                float tmp = density / float(sampleCount);
                T *= 1.0 - (tmp * absorption);
                if (T <= 0.01) break;

                float opacity = 50.0;
                float k = opacity * tmp * T;
                color += vec4(1.0) * k * (1.0 + 0.15 * uEnergy + 0.18 * uBeat);
            }
            p += dir * zstep;
        }
    }

    vec3 bg = mix(vec3(0.7, 0.7, 1.0), vec3(0.3, 0.1, 0.8), clamp(d.z * 0.9 + 0.1, 0.0, 1.0));
    vec3 col = color.rgb + bg;

    float fog = exp(-max(d.z, 0.0) * 6.5) * uHorizonBlend;
    col = mix(col, uHazeColor, clamp(fog, 0.0, 1.0));

    fragColor = vec4(col, 1.0);
}
