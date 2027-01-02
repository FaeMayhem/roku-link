' Petunia's Mahjong: take matching pairs of loose tiles until the table's bare.
function about() as Object
    return { calm: true, id: "mahjong", name: "Petunia's Mahjong", unit: "Pairs", back: "bg_cloth.jpg", how: "Find two tiles that match and take them away. A tile is loose if nothing's on top of it and its left or right side is free." + Chr(10) + "Your phone shows only the loose ones. Every table can be finished, and Petunia has something to say about the pieces." }
end function

function faces() as Object
    return [["brain", "s_brain"], ["eyeball", "s_eyeball"], ["heart", "s_heart"], ["kidneys", "s_kidneys"], ["liver", "s_liver"], ["lungs", "s_lungs"], ["skull", "s_skull"], ["stomach", "s_stomach"], ["key", "g_key"], ["bat", "g_bat"], ["rat", "g_rat"], ["hat", "g_hat"], ["blue bottle", "g_bottle1"], ["gold bottle", "g_bottle3"], ["candle", "p_candle"], ["bone hand", "n_hand"], ["teacup", "p_tea"], ["feather", "p_feather"]]
end function

function chat() as Object
    return ["She says hers is in a jar somewhere.", "She says they're better with company.", "She's fond of a good heart. She has several.", "She says you only need the one.", "She says that's the heaviest thing in the drawer.", "She says they float. She's checked.", "She says she knew him.", "She asks if anyone's having the rest of that.", "She's been looking for that key since March.", "She says he's called Edmund.", "She says don't tell the cats.", "She says Atticus is looking for that.", "She says don't drink it.", "She says you can drink that one.", "She says put it back lit.", "She shook it, to be polite.", "She says that's her cup.", "She says that's off her good hat."]
end function

' every place on the table: column, row (in half tiles) and how high
function places() as Object
    o = []
    for r = 0 to 3
        for c = 0 to 11: o.Push([c * 2, r * 2, 0]): end for
    end for
    for r = 0 to 2
        for c = 0 to 5: o.Push([6 + c * 2, 1 + r * 2, 1]): end for
    end for
    for r = 0 to 1
        for c = 0 to 2: o.Push([9 + c * 2, 2 + r * 2, 2]): end for
    end for
    return o
end function

function loose(i as Integer, t as Object) as Boolean
    if t[i] < 0 then return false
    a = m.spots[i]
    left = false
    right = false
    for j = 0 to 71
        if t[j] >= 0 and j <> i then
            b = m.spots[j]
            dy = Abs(b[1] - a[1])
            if b[2] = a[2] + 1 and Abs(b[0] - a[0]) < 2 and dy < 2 then return false
            if b[2] = a[2] and dy < 2 then
                if b[0] = a[0] - 2 then left = true
                if b[0] = a[0] + 2 then right = true
            end if
        end if
    end for
    return not (left and right)
end function

' deal by taking a full table apart in pairs, so it can always be undone the same way
function dealOut(which as Object, kinds as Object) as Object
    for go = 1 to 60
        t = []
        for i = 0 to 71: t.Push(-1): end for
        for each i in which: t[i] = 0: end for
        f = []
        for i = 0 to 71: f.Push(-1): end for
        stuck = false
        for each k in kinds
            free = []
            for each i in which
                if loose(i, t) then free.Push(i)
            end for
            if free.Count() < 2 then
                stuck = true
                exit for
            end if
            shuffle(free)
            f[free[0]] = k
            f[free[1]] = k
            t[free[0]] = -1
            t[free[1]] = -1
        end for
        if not stuck then return f
    end for
    return invalid
end function

sub begin()
    tableStart()
    m.spots = places()
    m.tables = 0
    lay(0)
end sub

sub lay(n as Integer)
    k = []
    for i = 0 to 35: k.Push(i mod 18): end for
    shuffle(k)
    f = dealOut(range(72), k)
    m.s = { t: f, a: -1, n: n }
    m.past = []
    m.hint = []
    say("Any two alike. No hurry, she's got nowhere to be.")
    show()
end sub

sub show()
    fresh()
    fc = faces()
    w = 124
    h = 150
    x0 = 200
    y0 = 90
    ' low ones first, so the high ones sit on top
    left = 0
    for z = 0 to 2
        for i = 0 to 71
            a = m.spots[i]
            k = m.s.t[i]
            if a[2] = z and k >= 0 then
                left = left + 1
                x = x0 + a[0] * w / 2 - z * 9
                y = y0 + a[1] * h / 2 - z * 13
                free = loose(i, m.s.t)
                p = im("k_tile", 126, 162, x, y)
                q = im(fc[k][1], 92, 92, x + 17, y + 26)
                if not free then
                    p.blendColor = "0xB4AFA6FF"
                    q.opacity = 0.75
                end if
                if i = m.s.a then p.blendColor = "0xFFD873FF"
                for each j in m.hint
                    if j = i then p.blendColor = "0x9FE8A8FF"
                end for
                if free then opt("t" + st(i), fc[k][0], x, y, 126, 146, "main", fc[k][1])
            end if
        end for
    end for
    im("petunia_normal", 190, 200, 20, 790)
    btn("hint", "Show me a pair", 330, 880, 330)
    btn("mix", "Mix them up", 690, 880, 300)
    if m.past.Count() > 0 then btn("undo", "Undo", 1020, 880, 240)
    tx(st(left) + " tiles left", 1320, 898, 380, 42, "center", "0xF0E2C0FF")
    setScore(m.s.n)
    m.free = []
    for each o in m.opts
        if o.g = "main" then m.free.Push(Int(Val(o.id.Mid(1))))
    end for
    ready()
end sub

function pair() as Object
    for i = 0 to m.free.Count() - 2
        for j = i + 1 to m.free.Count() - 1
            if m.s.t[m.free[i]] = m.s.t[m.free[j]] then return [m.free[i], m.free[j]]
        end for
    end for
    return []
end function

sub mix()
    which = []
    k = []
    seen = {}
    for i = 0 to 71
        if m.s.t[i] >= 0 then
            which.Push(i)
            q = "k" + st(m.s.t[i])
            if seen[q] = invalid then
                seen[q] = true
            else
                seen.Delete(q)
                k.Push(m.s.t[i])
            end if
        end if
    end for
    shuffle(k)
    f = dealOut(which, k)
    if f = invalid then
        say("These few won't mix any better. Undo might help.")
        return
    end if
    keep()
    m.s.t = f
    m.s.a = -1
    say("She's stirred them with a spoon.")
    show()
end sub

sub choose(id as String)
    m.hint = []
    if id = "hint" then
        m.hint = pair()
        if m.hint.Count() = 2 then
            say("The two green ones: " + faces()[m.s.t[m.hint[0]]][0] + ".")
        else
            say("No pairs loose. Mix them up.")
        end if
        show()
        return
    else if id = "mix" then
        mix()
        return
    end if
    i = Int(Val(id.Mid(1)))
    k = m.s.t[i]
    if m.s.a = i then
        m.s.a = -1
        sfx("tap")
        say("Put back.")
    else if m.s.a < 0 then
        m.s.a = i
        sfx("tap")
        say("The " + faces()[k][0] + ". Now its match.")
    else if m.s.t[m.s.a] = k then
        b = m.s.a
        m.s.a = -1
        keep()
        m.s.t[i] = -1
        m.s.t[b] = -1
        m.s.n = m.s.n + 1
        sfx("n" + st(k mod 4))
        say("Two of those gone. " + chat()[k])
        left = 0
        for each c in m.s.t
            if c >= 0 then left = left + 1
        end for
        if left = 0 then
            sfx("win")
            m.tables = m.tables + 1
            n = m.s.n
            lay(n)
            say("You cleared the whole table. She's laid another.")
            return
        end if
    else
        m.s.a = i
        sfx("tap")
        say("Not a match, so now you're holding the " + faces()[k][0] + ".")
    end if
    show()
    if pair().Count() = 0 then say("No pairs loose. Mix them up, or undo.")
end sub

sub cue(what as String, arg as Dynamic)
end sub
