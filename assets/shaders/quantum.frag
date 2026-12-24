// based on https://x.com/XorDev/status/2135570031555514519
// https://metaglsl3.github.io/Arpe
void mainImage(out vec4 O, vec2 F) {
    vec3 p = vec3(0), q = p, d, r = iResolution;
    vec2 u = (F + F - r.xy) / r.y;
    float i = 1., j = 0., z = 0., c = cos(iTime), s = sin(iTime);
    for (O = vec4(0); i > 0.; i -= .015)
        p = vec3(u, 0),
        z = i - dot(u, u),
        z = p.z += sqrt(max(z, -z / 1e6)),
        p /= 2. + z,
        p.xz *= mat2(c, s, -s, c),
        j = cos(j) * dot(cos(q += p), sin(q.yzx)) / .3,
        O += pow(z * z, .2) * i * pow(cos(j) * .5 + .5, 8.)
           * (sin(i * 10.9 + vec4(0, 1, 2, 3)) + 1.) / 8.;
    O *= O;
    for (i = 1.; i < 5.; i++)
        d = vec3(u * (i * 1.5 + 3.), i * 4.) + vec3(1, 0, .5) * iTime,
        z = dot(cos(d), sin(d.yzx)) / i,
        O += exp(-20. * z * z) * clamp(length(u) - .7, .2, 1.)
           * (sin(i + d.x * .3 + vec4(0, 1, 2, 3)) + 1.) / i / 4.;
}
