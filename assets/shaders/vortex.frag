void mainImage(out vec4 O, in vec2 F)
{
    vec2 u = (F + F - iResolution.xy) / iResolution.y;
    vec3 d = normalize(vec3(u, -1.6));
    vec3 c = vec3(0.0);
    float z = 0.1 * fract(sin(dot(F, vec2(12.9898, 78.233))) * 43758.5453);
    float t = iTime;

    for (int i = 0; i < 110; i++)
    {
        vec3 p = z * d + vec3(0.0, 0.0, 6.0);
        float l = length(p.xy);
        float a = 1.8 * log(l + 0.3) - 0.25 * t + 0.25 * p.z;
        p.xy *= mat2(cos(a), -sin(a), sin(a), cos(a));

        vec3 q = p;
        for (float n = 1.0; n <= 4.4; n++)
            q += sin(n * p.yzx + t) / n;

        float h = q.z + 1.6 - 2.4 * log(l + 0.25);
        h = sqrt(h * h + 0.01);
        float s = 0.012 + 0.11 * h;
        z += s;

        vec3 warm = vec3(1.0, 0.45, 0.1);
        vec3 cold = vec3(0.06, 0.2, 0.62);
        vec3 k = mix(warm, cold, smoothstep(0.9, 3.0, l + 0.5 * sin(q.x)));
        float w = 0.5 + 0.5 * sin(2.0 * q.x + 1.5 * q.y + 1.0);
        c += k * (0.025 + 2.3 * w * w * w * w) * s / (0.03 + h * h) * exp(-0.12 * z);
        c += vec3(1.0, 0.75, 0.4) * s * 0.35 / (0.12 + l * l * l * 4.0);
    }

    c *= smoothstep(4.2, 0.3, length(u)) * 0.9 + 0.1;
    c = 1.0 - exp(-c * c * sqrt(c) * 0.0022);
    c = pow(c, vec3(0.8)) + vec3(0.004, 0.008, 0.024) * (1.0 - c);
    O = vec4(c, 1.0);
}
