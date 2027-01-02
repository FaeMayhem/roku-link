function about() as Object
    return { quick: true, id: "lantern", name: "The Lantern", unit: "Tunnels", back: "bg_stone.jpg", how: "You're under the house with one lantern, and it's burning down. Find the key, then the door." + Chr(10) + "Oil brightens it. Rats blow it out." }
end function

sub begin()
    m.deep = 0
    setLives(3)
    dig()
end sub

function gx(c as Integer) as Integer
    return 176 + c * 112
end function

function gy(r as Integer) as Integer
    return 92 + r * 112
end function

sub dig()
    wipe()
    m.deep = m.deep + 1
    ' carve the passages, then knock a few walls through so there's more than one way round
    w = []
    for r = 0 to 8
        row = []
        for c = 0 to 14: row.Push(1): end for
        w.Push(row)
    end for
    stack = [[1, 1]]
    w[1][1] = 0
    while stack.Count() > 0
        p = stack[stack.Count() - 1]
        ways = []
        for each d in [[0, 2], [0, -2], [2, 0], [-2, 0]]
            r = p[0] + d[0]
            c = p[1] + d[1]
            if r > 0 and r < 8 and c > 0 and c < 14 then
                if w[r][c] = 1 then ways.Push(d)
            end if
        end for
        if ways.Count() = 0 then
            stack.Pop()
        else
            d = ways[Rnd(ways.Count()) - 1]
            w[p[0] + d[0] \ 2][p[1] + d[1] \ 2] = 0
            w[p[0] + d[0]][p[1] + d[1]] = 0
            stack.Push([p[0] + d[0], p[1] + d[1]])
        end if
    end while
    for i = 1 to 40
        r = Rnd(7)
        c = Rnd(13)
        if w[r][c] = 1 and i < 30 then
            if (w[r][c - 1] = 0 and w[r][c + 1] = 0 and w[r - 1][c] = 1 and w[r + 1][c] = 1) or (w[r - 1][c] = 0 and w[r + 1][c] = 0 and w[r][c - 1] = 1 and w[r][c + 1] = 1) then w[r][c] = 0
        end if
    end for
    m.w = w
    for r = 0 to 8
        c = 0
        while c < 15
            n = 0
            while c + n < 15
                if w[r][c + n] = 0 then exit while
                n = n + 1
            end while
            if n > 0 then
                slab(m.field, gx(c) - 56, gy(r) - 56, n * 112, 112, "0x4E4658FF")
                slab(m.field, gx(c) - 56, gy(r) + 40, n * 112, 16, "0x2A2532FF")
            end if
            c = c + n + 1
        end while
    end for
    m.me = { r: 1, c: 1, node: invalid }
    m.taken = { "1,1": true }
    m.door = item("g_door", 104, 104, 9)
    n = 1 + m.deep \ 2
    if n > 3 then n = 3
    m.keys = []
    for i = 1 to n: m.keys.Push(item("g_key", 90, 60, 4)): end for
    m.need = n
    m.oil = []
    for i = 1 to 3: m.oil.Push(item("g_oil", 64, 80, 2)): end for
    m.rats = []
    n = 1 + m.deep
    if n > 6 then n = 6
    for i = 1 to n
        t = item("g_rat", 92, 64, 6)
        t.t = Rnd(10) / 10
        t.dr = 0
        t.dc = 1
        m.rats.Push(t)
    end for
    m.me.node = spr("petunia_normal", 110, 116, gx(1) - 55, gy(1) - 66)
    m.dark = spr("g_dark", 3840, 2160, 0, 0)
    m.edge = []
    for i = 0 to 3: m.edge.Push(slab(m.field, 0, 0, 10, 10, "0x06050AFF")): end for
    m.glow = 1.0
    m.safe = 1.0
    say("Tunnel " + st(m.deep) + ". Mind your head.")
    shade()
end sub

function item(n as String, w as Integer, h as Integer, far as Integer) as Object
    for i = 1 to 600
        r = Rnd(7)
        c = Rnd(13)
        k = st(r) + "," + st(c)
        if m.w[r][c] = 0 and not m.taken.DoesExist(k) and Abs(r - 1) + Abs(c - 1) >= far then
            m.taken[k] = true
            return { r: r, c: c, off: false, node: spr(n, w, h, gx(c) - w / 2, gy(r) - h / 2) }
        end if
    end for
    return { r: 7, c: 13, off: false, node: spr(n, w, h, gx(13) - w / 2, gy(7) - h / 2) }
end function

sub shade()
    p = m.me.node.translation
    x = p[0] + 55
    y = p[1] + 60
    w = 3840 * m.glow
    h = 2160 * m.glow
    m.dark.width = w
    m.dark.height = h
    m.dark.translation = [x - w / 2, y - h / 2]
    l = x - w / 2
    t = y - h / 2
    edge(0, 0, 0, l + 2, 1080)
    edge(1, l + w - 2, 0, 1922 - l - w, 1080)
    edge(2, 0, 0, 1920, t + 2)
    edge(3, 0, t + h - 2, 1920, 1082 - t - h)
end sub

sub edge(i as Integer, x as Dynamic, y as Dynamic, w as Dynamic, h as Dynamic)
    e = m.edge[i]
    e.visible = (w > 0 and h > 0)
    if not e.visible then return
    e.translation = [x, y]
    e.width = w
    e.height = h
end sub

sub press(k as String)
    r = m.me.r
    c = m.me.c
    if k = "left" then c = c - 1
    if k = "right" then c = c + 1
    if k = "up" then r = r - 1
    if k = "down" then r = r + 1
    if m.w[r][c] = 1 or (r = m.me.r and c = m.me.c) then return
    m.me.r = r
    m.me.c = c
    glide(m.me.node, gx(c) - 55, gy(r) - 66, 0.13)
    for each o in m.oil
        if not o.off and o.r = r and o.c = c then
            o.off = true
            o.node.visible = false
            m.glow = m.glow + 0.45
            if m.glow > 1.3 then m.glow = 1.3
            sfx("catch")
            say("Oil. That's better.")
        end if
    end for
    for each o in m.keys
        if not o.off and o.r = r and o.c = c then
            o.off = true
            o.node.visible = false
            m.need = m.need - 1
            sfx("win")
            if m.need = 0 then say("A key! Now the door.") else say("A key. " + st(m.need) + " more.")
        end if
    end for
    if m.door.r = r and m.door.c = c then
        if m.need > 0 then
            sfx("no")
            say("Locked.")
        else
            sfx("win")
            setScore(m.score + 1)
            dig()
        end if
    end if
end sub

sub cue(what as String, arg as Dynamic)
end sub

sub frame(dt as Float)
    if m.safe > 0 then m.safe = m.safe - dt
    m.glow = m.glow - clk(dt) * (0.014 + m.deep * 0.001)
    for each t in m.rats
        t.t = t.t - dt
        if t.t <= 0 then
            t.t = 0.55
            ways = []
            for each d in [[0, 1], [0, -1], [1, 0], [-1, 0]]
                if m.w[t.r + d[0]][t.c + d[1]] = 0 and not (d[0] = 0 - t.dr and d[1] = 0 - t.dc) then ways.Push(d)
            end for
            if ways.Count() = 0 then ways.Push([0 - t.dr, 0 - t.dc])
            d = ways[Rnd(ways.Count()) - 1]
            t.dr = d[0]
            t.dc = d[1]
            if m.w[t.r + d[0]][t.c + d[1]] = 0 then
                t.r = t.r + d[0]
                t.c = t.c + d[1]
            end if
            glide(t.node, gx(t.c) - 46, gy(t.r) - 28, 0.5)
        end if
        if m.safe <= 0 and t.r = m.me.r and t.c = m.me.c then
            m.safe = 1.5
            m.glow = m.glow - 0.28
            sfx("hit")
            say("A rat! It nearly had the flame.")
        end if
    end for
    if m.glow < 0.34 then
        m.glow = 0.95
        if hurt("Pitch black. You find one more match.") then
            over("Lights out", "You got through " + st(m.score) + " tunnels.")
            return
        end if
    end if
    shade()
end sub
