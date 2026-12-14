// dive_to_cloud.frag
// Original: "Dive to Cloud" by lise (2016-12-18, referred from 4sXGRM)
// Source: https://www.shadertoy.com/view/ll3SWl
// License: CC-BY-NC-SA-4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/)
// Modifications for MarmaladeSkies: wired to native 360-degree Tribes 3D camera ray (vRay),
// replaced 500-step fixed loop with analytic cloud-slab bounds + adaptive marching + early exit
// for high FPS, added subtle audio-reactive drift/sun glow and Tribes horizon fog blending.

vec3 skytop = vec3(0.05, 0.2, 0.5);
vec3 light = normalize(vec3(0.1, 0.35, 0.9));
vec2 cloudrange = vec2(0.0, 10000.0);

mat3 m = mat3(0.00, 1.60, 1.20, -1.60, 0.72, -0.96, -1.20, -0.96, 1.28);

float hash(float n) {
    return fract(cos(n) * 114514.1919);
}

float noise(in vec3 x) {
    vec3 p = floor(x);
    vec3 f = smoothstep(0.0, 1.0, fract(x));

    float n = p.x + p.y * 10.0 + p.z * 100.0;

    return mix(
        mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
            mix(hash(n + 10.0), hash(n + 11.0), f.x), f.y),
        mix(mix(hash(n + 100.0), hash(n + 101.0), f.x),
            mix(hash(n + 110.0), hash(n + 111.0), f.x), f.y), f.z);
}

float fbm(vec3 p) {
    float f = 0.5000 * noise(p);
    p = m * p;
    f += 0.2500 * noise(p);
    p = m * p;
    f += 0.1666 * noise(p);
    p = m * p;
    f += 0.0834 * noise(p);
    return f;
}

vec3 camera(float time) {
    return vec3(5000.0 * sin(0.35 * time), 4800.0 + 1400.0 * sin(0.2 * time), 2600.0 * time);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec3 d = normalize(vRay);
    // Native 360-degree Tribes world ray converted from Z-up to Y-up.
    vec3 fragAt = normalize(vec3(d.x, d.z, -d.y));

    float time = (iTime * 0.45 + uBassTime * 0.18) + 57.5;
    vec3 campos = camera(time);

    // Analytic intersection with the cloud slab [cloudrange.x, cloudrange.y]
    // so we march only through the clouds instead of 500 blind steps.
    float tMin = 0.0;
    float tMax = 70000.0;
    if (abs(fragAt.y) > 1e-4) {
        float t0 = (cloudrange.x - campos.y) / fragAt.y;
        float t1 = (cloudrange.y - campos.y) / fragAt.y;
        tMin = max(0.0, min(t0, t1));
        tMax = min(tMax, max(t0, t1));
    }

    vec4 sum = vec4(0.0);
    if (tMax > tMin) {
        const int STEPS = 64;
        float depth = tMin;
        float span = tMax - tMin;
        for (int i = 0; i < STEPS; i++) {
            float u0 = float(i) / float(STEPS);
            float u1 = float(i + 1) / float(STEPS);
            // Mildly quadratic spacing: finer near the camera, still reaches far horizon.
            depth = tMin + span * (u0 * 0.55 + u0 * u0 * 0.45);
            float stepScale = ((u1 - u0) * 0.55 + (u1 * u1 - u0 * u0) * 0.45) * (span / 200.0);

            vec3 ray = campos + fragAt * depth;
            if (cloudrange.x < ray.y && ray.y < cloudrange.y) {
                float alpha = smoothstep(0.5, 1.0, fbm(ray * 0.00025));
                if (alpha > 0.001) {
                    // Compensate opacity for larger adaptive step size vs original 200.0 step.
                    float aStep = 1.0 - pow(max(1.0 - alpha, 1e-4), clamp(stepScale * 0.25, 0.25, 2.5));
                    vec3 localcolor = mix(vec3(1.1, 1.05, 1.0), vec3(0.3, 0.3, 0.2), alpha);
                    aStep = (1.0 - sum.a) * aStep;
                    sum += vec4(localcolor * aStep, aStep);
                    if (sum.a > 0.97) break;
                }
            }
        }
    }

    float alpha = smoothstep(0.7, 1.0, sum.a);
    sum.rgb /= sum.a + 0.0001;

    float sundot = clamp(dot(fragAt, light), 0.0, 1.0);
    float sunPulse = 1.0 + 0.12 * uEnergy + 0.16 * uBeat;
    vec3 col = 0.8 * skytop;
    col += 0.47 * vec3(1.6, 1.4, 1.0) * pow(sundot, 350.0) * sunPulse;
    col += 0.4 * vec3(0.8, 0.9, 1.0) * pow(sundot, 2.0);

    sum.rgb -= 0.6 * vec3(0.8, 0.75, 0.7) * pow(sundot, 13.0) * alpha;
    sum.rgb += 0.2 * vec3(1.3, 1.2, 1.0) * pow(sundot, 5.0) * (1.0 - alpha) * sunPulse;

    col = mix(col, sum.rgb, clamp(sum.a, 0.0, 1.0));

    float fog = exp(-max(d.z, 0.0) * 6.5) * uHorizonBlend;
    col = mix(col, uHazeColor, clamp(fog, 0.0, 1.0));

    fragColor = vec4(col, 1.0);
}
