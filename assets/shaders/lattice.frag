void mainImage(out vec4 O, vec2 F)
{
    vec3 p = vec3(.7, 0, -4),
        d = normalize(vec3(
            F + F - iResolution.xy,
            iResolution.y)),
        q,
        f,
        h,
        e,
        t,
        N;
    vec4 C = vec4(0, 1, 2, 3),
        A = vec4(0);
    float i = 1.,        L = 80.,
        w = 1.,
        r = 4.,
        s,
        a,
        c = cos(iTime),
        k = sin(iTime);
    for (; i < L && r > .4; i++)
    {
        r = length(p);
        a = length(p.xz);
        q = vec3(
            log(r),
            acos(p.y / r),
            atan(p.z, p.x)) * 1.91;
        q.z += q.x;
        q.x -= iTime * .4775;
        f = fract(q) - .5;
        q = abs(f);
        s = r * .2 * (min(min(
            length(q.xy),
            length(q.yz)),
            length(q.xz)) - .1);
        h = normalize(p + .03);
        if (s < .002)
        {
            if (L < 80.)
            {
                break;
            }
            f *= step(q, max(q.yzx, q.zxy));
            e = p / r;
            t = vec3(-p.z, .0, p.x) / a;
            N = normalize(
                (f.x + f.z) * e
                + f.y * cross(e, t)
                + f.z * r / a * t);
            e = mix(h * dot(h, d), d, c)
                - cross(h, d) * k;
            w = .15 + .75 * pow(
                clamp(1. + dot(e, N), .0, 1.),
                3.);
            A = (1. + cos(r + C))
                * (1. - i / L);
            d = reflect(
                d,
                mix(h * dot(h, N), N, c)
                    + cross(h, N) * k);
            p += N * r * .02;
            L = 40.;
            i = 1.;
        }
        else
        {
            d = normalize(
                d - p * s / r / r / r);
            p += s * (
                mix(h * dot(h, d), d, c)
                - cross(h, d) * k);
        }
    }
    O = mix(
        A,
        (1. + cos(r + C))
            * step(.4, r)
            * (1. - i / L),
        w);
}
