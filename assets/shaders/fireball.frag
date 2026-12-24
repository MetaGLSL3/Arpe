void mainImage(out vec4 O, vec2 F) {
    vec4 o = vec4(0), b;
    vec2 v = (F + F - iResolution.xy) / iResolution.y * 1.5 + vec2(2, 7);
    for (float i = 0., z = 0., d, l, f; i++ < 90.;) {
        vec3 p = z * normalize(vec3(F + F, 0) - iResolution.xyy);
        p.z += 8.;
        l = length(p);
        for (d = 0.; d++ < 7.;)
            p += sin(p.yzx * d + iTime) / d;
        z += d = .01 + .15 * abs(l - 4. + .6 * sin(p.x + p.y));
        f = cos(l * 1.2 + p.x * .8 + 1.) + 1.1;
        o += vec4(1, .3 * f, .045 * f * f, 0) * f / d / z;
    }
    O = tanh(min(o / 5e2, 20.));
    for (float k = 0.; k++ < 5.;)
        v += sin(v.yx * k * .8 + iTime * .1 + vec2(0, 2)) / k;
    float s = sin(v.x + v.y) * sin(v.y * .7);
    b = (cos(v.x * .6 + vec4(4, 3, 1.5, 0)) + 1.3) * (.022 + .11 * s * s);
    O += b * (1. - max(O.r, max(O.g, O.b)));
}
