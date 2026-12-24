float h(vec2 v)
{
    for (float i = 1.; i < 6.; i++)
        v += .6 * sin(v.yx * i + iTime * .3) / i;
    return sin(v.x) * sin(v.y);
}

vec3 g(vec2 s)
{
    vec2 u = s * 1.5;
    float a = h(u);
    vec3 n = normalize(vec3(a - h(u + vec2(.01, 0)),
                            a - h(u + vec2(0, .01)),
                            .02)),
         e = reflect(vec3(0, 0, -1), n);
    return mix(vec3(.5, .8, 1), vec3(1, .6, .4), .5 + .5 * e.x)
           * (.05 + .7 * pow(.5 + .5 * sin(7. * e.y + 3. * e.x), 3.))
           + pow(max(dot(e, vec3(.5, .7, .5)), 0.), 30.)
           + mix(vec3(.1, .5, .6), vec3(.9, .2, .1),
                 .5 + .5 * tanh(s.x + e.x))
           * .08 / (.1 + abs(length(s + .4 * n.xy) - .9));
}

void mainImage(out vec4 O, vec2 F)
{
    vec4 k = .3 * cos(iTime * vec4(.5, .5, .8, .8)
                      + vec4(0, 11, 0, 11));
    vec2 s = (F + F - iResolution.xy) / iResolution.y / .7,
         p = s * (1. + k.z)
             * mat2(cos(k.w + vec4(0, 33, 11, 0)))
             + k.xy,
         d = vec2(-1, 1),
         c = p * mat2(1, 1, d / (.6 + .5 * sin(length(5. * p - d)))),
         v = c;
    v *= mat2(cos(log(length(v)) + iTime * .2
                  + vec4(0, 33, 11, 0))) * 5.;
    float i = 0.;
    for (O = vec4(0); i++ < 9.; O += sin(v.xyyx) + 1.)
        v += .7 * sin(v.yx * i + iTime) / i + .5;
    O = 1. - exp(-exp(c.x * vec4(.6, -.4, -1, 0))
        / O
        / (.1 + .1 * pow(length(sin(v / .3) * .2
                                + c * vec2(1, 2)) - 1., 2.))
        / (1. + 7. * exp(.3 * c.y - dot(c, c)))
        / (.03 + abs(length(p) - .7))
        * .2);
    O.rgb += (1. - O.rgb) * O.rgb
             * g(p + .3 * sin(v * .3)) * 1.5;
    vec3 b = vec3(0);
    if (length(p) > .7) for (i = 0.; i++ < 24.;)
        b += g(s + .06 * sqrt(i / 24.) * cos(i * 2.4 + vec2(0, 11)));
    O.rgb += (1. - O.rgb) * b / 24. * .6
             * smoothstep(.7, 1.6, length(p));
}
