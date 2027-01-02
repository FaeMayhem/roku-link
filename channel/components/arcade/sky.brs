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
    for each n in ["mercury", "venus", "mars", "jupiter", "saturn"]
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
