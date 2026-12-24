void mainImage(out vec4 O, vec2 F) {
    vec3 p = vec3(.7, 0, -4),
         d = normalize(vec3(F + F - iResolution.xy,
                            iResolution.y)),
         q, h;
    vec4 o = vec4(0);
    float i = 0., z = 0., s = 0.,
          a = .5 * sin(iTime);
    for (; i++ < 90.;) {
        q = vec3(atan(p.y, p.x + 1e-6),
                 p.z / 8. - iTime,
                 length(p.xy) - 9.);
        for (s = 0.; s++ < 9.;)
            q += sin(q.yzx * s + iTime + i * .2) / s;
        z += s = .2 * length(vec4(.2 * cos(6. * q) - .2, q.z));
        o += (cos(q.x + vec4(0, .5, 1, 0)) + 1.) / s / z;
        d = normalize(d + vec3(0, s * .06, 0));
        h = normalize(p + .03);
        p += s * (mix(h * dot(h, d), d, cos(a))
                  - cross(h, d) * sin(a));
    }
    O = tanh(min(o * o / 3e2, 20.));
}
