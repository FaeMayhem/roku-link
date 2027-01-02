' Where the Sun, Moon and planets really are tonight. Plain school formulas: the JPL table of average orbits
' for the planets, the ten largest terms for the Moon. Good to about a tenth of a degree for the planets and
' a quarter of a degree for the Moon, which is plenty for telling signs.
function wrap(x as Double) as Double
    return x - 360# * floorD(x / 360#)
end function

function floorD(x as Double) as Double
    n# = Fix(x)
    if n# > x then n# = n# - 1
    return n#
end function

function dsin(x as Double) as Double
    return Sin(wrap(x) * 0.017453292519943295#)
end function

function dcos(x as Double) as Double
    return Cos(wrap(x) * 0.017453292519943295#)
end function

' orbits: size, squash, tilt, mean longitude, perihelion, node; then how the last three drift per century
function orbits() as Object
    return {
        mercury: [0.38709927#, 0.20563593#, 7.00497902#, 252.2503235#, 77.45779628#, 48.33076593#, 149472.67411175#, 0.16047689#, -0.12534081#]
        venus: [0.72333566#, 0.00677672#, 3.39467605#, 181.9790995#, 131.60246718#, 76.67984255#, 58517.81538729#, 0.00268329#, -0.27769418#]
        earth: [1.00000261#, 0.01671123#, 0.0#, 100.46457166#, 102.93768193#, 0.0#, 35999.37244981#, 0.32327364#, 0.0#]
        mars: [1.52371034#, 0.0933941#, 1.84969142#, -4.55343205#, -23.94362959#, 49.55953891#, 19140.30268499#, 0.44441088#, -0.29257343#]
        jupiter: [5.202887#, 0.04838624#, 1.30439695#, 34.39644051#, 14.72847983#, 100.47390909#, 3034.74612775#, 0.21252668#, 0.20469106#]
        saturn: [9.53667594#, 0.05386179#, 2.48599187#, 49.95424423#, 92.59887831#, 113.66242448#, 1222.49362201#, -0.41897216#, -0.28867794#]
        uranus: [19.18916464#, 0.04725744#, 0.77263783#, 313.23810451#, 170.9542763#, 74.01692503#, 428.48202785#, 0.40805281#, 0.04240589#]
        neptune: [30.06992276#, 0.00859048#, 1.77004347#, -55.12002969#, 44.96476227#, 131.78422574#, 218.45945325#, -0.32241464#, -0.00508664#]
        pluto: [39.48211675#, 0.2488273#, 17.14001206#, 238.92903833#, 224.06891629#, 110.30393684#, 145.20780515#, -0.04062942#, -0.01183482#]
    }
end function

function place(o as Object, t as Double) as Object
    e# = o[1]
    w# = o[4] + o[7] * t
    nd# = o[5] + o[8] * t
    mm# = wrap(o[3] + o[6] * t - w#)
    ec# = mm# + 57.29577951308232# * e# * dsin(mm#)
    for i = 1 to 8
        ec# = ec# - (ec# - 57.29577951308232# * e# * dsin(ec#) - mm#) / (1 - e# * dcos(ec#))
    end for
    x# = o[0] * (dcos(ec#) - e#)
    y# = o[0] * Sqr(1 - e# * e#) * dsin(ec#)
    p# = w# - nd#
    a# = x# * dcos(p#) - y# * dsin(p#)
    b# = x# * dsin(p#) + y# * dcos(p#)
    return { x: a# * dcos(nd#) - b# * dsin(nd#) * dcos(o[2]), y: a# * dsin(nd#) + b# * dcos(nd#) * dcos(o[2]) }
end function

' the angle of (x, y) in degrees
function bearing(y as Double, x as Double) as Double
    if x = 0 then
        if y > 0 then return 90#
        return 270#
    end if
    a# = Atn(y / x) * 57.29577951308232#
    if x < 0 then a# = a# + 180
    return wrap(a#)
end function

' days since noon on 1 January 2000, in; longitudes around the zodiac, out
function longitudes(d as Double) as Object
    t# = d / 36525#
    o = orbits()
    e = place(o.earth, t#)
    drift# = 1.396971# * t#
    sky = { sun: wrap(bearing(-e.y, -e.x) + drift#) }
    for each n in ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]
        p = place(o[n], t#)
        sky[n] = wrap(bearing(p.y - e.y, p.x - e.x) + drift#)
    end for
    l# = 218.3164477# + 481267.88123421# * t#
    dd# = 297.8501921# + 445267.1114034# * t#
    sm# = 357.5291092# + 35999.0502909# * t#
    mp# = 134.9633964# + 477198.8675055# * t#
    f# = 93.272095# + 483202.0175233# * t#
    l# = l# + 6.288774# * dsin(mp#) + 1.274027# * dsin(2 * dd# - mp#) + 0.658314# * dsin(2 * dd#) + 0.213618# * dsin(2 * mp#) - 0.185116# * dsin(sm#)
    l# = l# - 0.114332# * dsin(2 * f#) + 0.058793# * dsin(2 * dd# - 2 * mp#) + 0.057066# * dsin(2 * dd# - sm# - mp#) + 0.053322# * dsin(2 * dd# + mp#) + 0.045758# * dsin(2 * dd# - sm#)
    sky.moon = wrap(l#)
    return sky
end function

' everything at this second: where each one is, which sign (0 is Aries), and whether it's going backwards
function skyAt(seconds as Dynamic) as Object
    d# = seconds / 86400# - 10957.5#
    now = longitudes(d#)
    soon = longitudes(d# + 0.5#)
    r = { at: now, sign: {}, back: {} }
    for each n in now
        r.sign[n] = Int(now[n] / 30)
        r.back[n] = (dsin(soon[n] - now[n]) < 0)
    end for
    r.phase = wrap(now.moon - now.sun)
    return r
end function

function phaseName(p as Dynamic) as String
    if p < 8 or p > 352 then return "new"
    if p < 82 then return "a waxing crescent"
    if p < 98 then return "at first quarter"
    if p < 172 then return "waxing, nearly full"
    if p < 188 then return "full"
    if p < 262 then return "waning, past full"
    if p < 278 then return "at last quarter"
    return "a waning crescent"
end function

function signs() as Object
    return ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
end function

' the degree of the zodiac coming up over the eastern horizon: d as above, at this latitude and longitude (east is plus)
function rising(d as Double, lat as Double, lon as Double) as Double
    ramc# = wrap(280.46061837# + 360.98564736629# * d + lon)
    eps# = 23.4393# - 0.00000035626# * d
    return bearing(dcos(ramc#), 0 - (dsin(ramc#) * dcos(eps#) + dsin(lat) / dcos(lat) * dsin(eps#)))
end function

' a birth chart. b is [day number since 1970, seconds into that day, latitude, longitude, 1 if the time is known]
function chartOf(b as Object) as Object
    d# = b[0] - 10957.5# + b[1] / 86400#
    c = { at: longitudes(d#), timed: (b[4] = 1) }
    if c.timed then c.at.rising = rising(d#, b[2], b[3])
    return c
end function

' how two places in the sky stand to each other: [name, how far off exact, 0 for together 1 for easy 2 for hard], or invalid
function aspect(a as Double, b as Double, orb as Double) as Dynamic
    g# = wrap(a - b)
    if g# > 180 then g# = 360# - g#
    for each k in [[0, "conjunct", 0], [60, "sextile", 1], [90, "square", 2], [120, "trine", 1], [180, "opposite", 2]]
        off# = Abs(g# - k[0])
        if off# <= orb then return [k[1], off#, k[2]]
    end for
    return invalid
end function

' what today's sky is doing to a birth chart, strongest first: the slow planets to the personal ones count for most
function transits(now as Object, c as Object) as Object
    weight = { pluto: 10, neptune: 9, uranus: 9, saturn: 10, jupiter: 7, mars: 5, sun: 2, venus: 2, mercury: 2 }
    wide = { pluto: 2, neptune: 2, uranus: 2, saturn: 2.5, jupiter: 2, mars: 1.5, sun: 1, venus: 1, mercury: 1 }
    near = { sun: 10, moon: 10, rising: 10, mercury: 6, venus: 7, mars: 7, jupiter: 3, saturn: 4 }
    o = []
    for each t in weight
        for each n in near
            if c.at[n] <> invalid then
                skip = (n = "moon" and not c.timed)
                if not skip then
                    a = aspect(now.at[t], c.at[n], wide[t])
                    if a <> invalid then
                        s = weight[t] + near[n] - a[1] * 3
                        ' a planet coming home is an event in itself
                        if t = n and a[0] = "conjunct" and (t = "saturn" or t = "jupiter") then s = s + 12
                        o.Push({ t: t, n: n, a: a[0], off: a[1], k: a[2], s: s })
                    end if
                end if
            end if
        end for
    end for
    for i = 0 to o.Count() - 2
        for j = i + 1 to o.Count() - 1
            if o[j].s > o[i].s then
                q = o[i]
                o[i] = o[j]
                o[j] = q
            end if
        end for
    end for
    return o
end function
