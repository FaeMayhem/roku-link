function about() as Object
    return { id: "graves", name: "Grave Robbers", unit: "Dug up", back: "bg_turf.jpg", how: "Petunia needs specimens. Creep through the burying ground, one step a tap, and dig up every mound. Then back to the gate." + Chr(10) + "Keep out of the watchman's light. The yew trees hide you." }
end function

sub begin()
    m.night = 1
    setLives(3)
    yard()
end sub

function cx(c as Integer) as Integer
    return 120 + c * 120
end function

function cy(r as Integer) as Integer
    return 210 + r * 120
end function

sub yard()
    wipe()
    m.wall = {}
    m.hide = {}
    m.mounds = []
    spots = []
    for r = 1 to 5 step 2
        for c = 1 to 13 step 2: spots.Push([c, r]): end for
    end for
    shuffle(spots)
    for i = 0 to 3
        s = spots[i]
        m.hide[st(s[0]) + "," + st(s[1])] = true
        spr("g_yew", 116, 126, cx(s[0]) - 58, cy(s[1]) - 72)
    end for
    for i = 4 to 17
        s = spots[i]
        m.wall[st(s[0]) + "," + st(s[1])] = true
        spr("g_grave" + st(i mod 4), 116, 116, cx(s[0]) - 58, cy(s[1]) - 66)
    end for
    spr("g_gate", 116, 126, cx(0) - 58, cy(3) - 66)
    n = 3 + m.night
    if n > 8 then n = 8
    tries = 0
    while m.mounds.Count() < n and tries < 400
        tries = tries + 1
        c = 3 + Rnd(11)
        r = Rnd(7) - 1
        ok = (c mod 2 = 0 or r mod 2 = 0)
        for each o in m.mounds
            if Abs(o.c - c) + Abs(o.r - r) < 3 then ok = false
        end for
        if ok then m.mounds.Push({ c: c, r: r, node: spr("g_mound", 100, 54, cx(c) - 50, cy(r) - 8), done: false })
    end while
    m.left = m.mounds.Count()
    m.me = { c: 0, r: 3, node: spr("petunia_normal", 118, 124, 0, 0) }
    m.men = []
    count = 1
    if m.night > 2 then count = 2
    if m.night > 5 then count = 3
    for i = 1 to count
        c = 14 - (i - 1) * 4
        r = [0, 6, 2][i - 1]
        light = spr("g_light", 430, 430, 0, 0)
        m.men.Push({ c: c, r: r, dc: -1, dr: 0, light: light, node: spr("v_lamplighter", 138, 144, cx(c) - 69, cy(r) - 84), t: 0.5 * i })
    end for
    home()
    say("Night " + st(m.night) + ". " + st(m.left) + " to dig up.")
end sub

sub home()
    m.me.c = 0
    m.me.r = 3
    m.me.node.translation = [cx(0) - 59, cy(3) - 78]
    m.me.node.uri = pic("petunia_normal")
    m.safe = 1.2
end sub

function open(c as Integer, r as Integer) as Boolean
    if c < 0 or c > 14 or r < 0 or r > 6 then return false
    return not m.wall.DoesExist(st(c) + "," + st(r))
end function

sub press(k as String)
    c = m.me.c
    r = m.me.r
    if k = "left" then c = c - 1
    if k = "right" then c = c + 1
    if k = "up" then r = r - 1
    if k = "down" then r = r + 1
    if not open(c, r) or (c = m.me.c and r = m.me.r) then return
    m.me.c = c
    m.me.r = r
    glide(m.me.node, cx(c) - 59, cy(r) - 78, 0.13)
    hid = m.hide.DoesExist(st(c) + "," + st(r))
    m.me.node.opacity = 1
    if hid then m.me.node.opacity = 0.35
    for each o in m.mounds
        if not o.done and o.c = c and o.r = r then
            o.done = true
            o.node.opacity = 0.35
            m.left = m.left - 1
            what = ["heart", "brain", "skull", "liver", "kidneys", "lungs", "stomach", "eyeball"][Rnd(8) - 1]
            pop("s_" + what, cx(c), cy(r) - 50, 100)
            sfx("catch")
            setScore(m.score + 1)
            m.me.node.uri = pic("petunia_happy")
            if m.left = 0 then
                say("That's the lot. Back to the gate!")
            else
                say("One " + what + ". " + st(m.left) + " to go.")
            end if
        end if
    end for
    if m.left = 0 and c = 0 and r = 3 then
        sfx("win")
        m.night = m.night + 1
        if m.lives < 4 then setLives(m.lives + 1)
        yard()
    end if
end sub

sub cue(what as String, arg as Dynamic)
end sub

sub frame(dt as Float)
    if m.safe > 0 then m.safe = m.safe - dt
    pace = 0.66 - m.night * 0.03
    if pace < 0.4 then pace = 0.4
    hid = m.hide.DoesExist(st(m.me.c) + "," + st(m.me.r))
    for each w in m.men
        w.t = w.t - dt
        if w.t <= 0 then
            w.t = pace
            ways = []
            for each d in [[1, 0], [-1, 0], [0, 1], [0, -1]]
                if open(w.c + d[0], w.r + d[1]) and w.c + d[0] > 1 and not (d[0] = 0 - w.dc and d[1] = 0 - w.dr) then
                    ways.Push(d)
                    ' he mostly keeps going the way he was going, and drifts toward you later on
                    if d[0] = w.dc and d[1] = w.dr then ways.Append([d, d])
                    if m.night > 2 and not hid and (d[0] * (m.me.c - w.c) + d[1] * (m.me.r - w.r)) > 0 then ways.Push(d)
                end if
            end for
            if ways.Count() = 0 then ways.Push([0 - w.dc, 0 - w.dr])
            d = ways[Rnd(ways.Count()) - 1]
            w.dc = d[0]
            w.dr = d[1]
            if open(w.c + w.dc, w.r + w.dr) then
                w.c = w.c + w.dc
                w.r = w.r + w.dr
            end if
            glide(w.node, cx(w.c) - 69, cy(w.r) - 84, pace)
        end if
        p = w.node.translation
        w.light.translation = [p[0] + 69 - 215, p[1] + 84 - 215]
        q = m.me.node.translation
        dx = q[0] + 59 - p[0] - 69
        dy = q[1] + 78 - p[1] - 84
        if m.safe <= 0 and not hid and dx * dx + dy * dy < 26500 then
            m.safe = 2
            m.me.node.uri = pic("petunia_surprised")
            if hurt("Caught in the light!") then
                over("The watchman has you", "You dug up " + st(m.score) + " specimens in " + st(m.night) + " nights.")
                return
            end if
            home()
            return
        end if
    end for
end sub
