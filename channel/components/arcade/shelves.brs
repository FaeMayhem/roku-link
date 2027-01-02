function about() as Object
    return { id: "shelves", name: "Specimen Shelves", unit: "Jars", back: "bg_shelf.jpg", how: "Line up three jars of a kind. Arrows to choose a jar, OK to pick it up, then an arrow to swap it with its neighbor." + Chr(10) + "Thirty moves. No clock. Take your time." }
end function

sub begin()
    slab(m.field, 112, 132, 1696, 846, "0x1A1012FF")
    m.g = []
    m.n = []
    for r = 0 to 5
        g = []
        n = []
        for c = 0 to 7
            k = Rnd(6) - 1
            while (c > 1 and g[c - 1] = k and g[c - 2] = k) or (r > 1 and m.g[r - 1][c] = k and m.g[r - 2][c] = k)
                k = Rnd(6) - 1
            end while
            g.Push(k)
            n.Push(spr("g_jar" + st(k), 112, 118, sx(c), sy(r)))
        end for
        m.g.Push(g)
        m.n.Push(n)
    end for
    m.ring = spr("g_sel", 142, 142, 0, 0)
    m.c = 3
    m.r = 2
    m.held = false
    m.busy = false
    m.moves = 30
    m.chain = 0
    m.count = words(m.field, "30 moves", 112, 490, 300, 54, "center")
    setLives(0)
    aim()
    say("Pick one up.")
end sub

function sx(c as Integer) as Integer
    return 424 + c * 134
end function

function sy(r as Integer) as Integer
    return 152 + r * 136
end function

sub aim()
    m.ring.translation = [sx(m.c) - 15, sy(m.r) - 12]
    m.ring.blendColor = "0xFFFFFFFF"
    if m.held then m.ring.blendColor = "0x80FFB0FF"
end sub

sub press(k as String)
    if m.busy then return
    if k = "OK" then
        m.held = not m.held
        sfx("tap")
        aim()
        return
    end if
    c = m.c
    r = m.r
    if k = "left" then c = c - 1
    if k = "right" then c = c + 1
    if k = "up" then r = r - 1
    if k = "down" then r = r + 1
    if c < 0 or c > 7 or r < 0 or r > 5 then return
    if not m.held then
        m.c = c
        m.r = r
        aim()
        return
    end if
    m.held = false
    m.busy = true
    swap(m.r, m.c, r, c)
    was = [m.r, m.c, r, c]
    m.c = c
    m.r = r
    aim()
    m.chain = 0
    if found().Count() = 0 then
        later(0.25, "undo", was)
    else
        m.moves = m.moves - 1
        m.count.text = st(m.moves) + " moves"
        if m.moves = 1 then m.count.text = "1 move"
        later(0.2, "clear")
    end if
end sub

sub swap(r0 as Integer, c0 as Integer, r1 as Integer, c1 as Integer)
    k = m.g[r0][c0]
    m.g[r0][c0] = m.g[r1][c1]
    m.g[r1][c1] = k
    n = m.n[r0][c0]
    m.n[r0][c0] = m.n[r1][c1]
    m.n[r1][c1] = n
    glide(m.n[r0][c0], sx(c0), sy(r0), 0.16)
    glide(m.n[r1][c1], sx(c1), sy(r1), 0.16)
end sub

function found() as Object
    hit = {}
    for r = 0 to 5
        for c = 0 to 7
            k = m.g[r][c]
            if c < 6 and m.g[r][c + 1] = k and m.g[r][c + 2] = k then
                for i = 0 to 2: hit[st(r * 8 + c + i)] = true: end for
            end if
            if r < 4 and m.g[r + 1][c] = k and m.g[r + 2][c] = k then
                for i = 0 to 2: hit[st((r + i) * 8 + c)] = true: end for
            end if
        end for
    end for
    return hit.Keys()
end function

' is there a swap left that would do anything?
function stuck() as Boolean
    for r = 0 to 5
        for c = 0 to 7
            for each d in [[0, 1], [1, 0]]
                a = r + d[0]
                b = c + d[1]
                if a < 6 and b < 8 then
                    k = m.g[r][c]
                    m.g[r][c] = m.g[a][b]
                    m.g[a][b] = k
                    ok = (found().Count() > 0)
                    k = m.g[r][c]
                    m.g[r][c] = m.g[a][b]
                    m.g[a][b] = k
                    if ok then return false
                end if
            end for
        end for
    end for
    return true
end function

sub cue(what as String, arg as Dynamic)
    if what = "undo" then
        swap(arg[0], arg[1], arg[2], arg[3])
        m.c = arg[1]
        m.r = arg[0]
        aim()
        sfx("no")
        later(0.18, "ready")
    else if what = "ready" then
        m.busy = false
    else if what = "clear" then
        list = found()
        if list.Count() = 0 then
            if m.moves <= 0 then
                over("All shelved", "You put away " + st(m.score) + " jars.")
                return
            end if
            if stuck() then
                say("Nothing left to match. Petunia rearranges the shelves.")
                for r = 0 to 5
                    for c = 0 to 7
                        m.g[r][c] = Rnd(6) - 1
                        m.n[r][c].uri = pic("g_jar" + st(m.g[r][c]))
                    end for
                end for
                later(0.4, "clear")
                return
            end if
            m.busy = false
            return
        end if
        m.chain = m.chain + 1
        sfx("n" + st((m.chain - 1) mod 4))
        for each k in list
            i = Int(Val(k))
            r = i \ 8
            c = i mod 8
            m.g[r][c] = -1
            m.n[r][c].visible = false
        end for
        setScore(m.score + list.Count() * m.chain)
        if list.Count() > 3 then
            m.moves = m.moves + 1
            m.count.text = st(m.moves) + " moves"
            say("Four or more. Have another move.")
        else if m.chain > 1 then
            say("And again!")
        end if
        later(0.16, "drop")
    else if what = "drop" then
        for c = 0 to 7
            gap = 0
            for r = 5 to 0 step -1
                if m.g[r][c] = -1 then
                    gap = gap + 1
                else if gap > 0 then
                    m.g[r + gap][c] = m.g[r][c]
                    m.g[r][c] = -1
                    n = m.n[r + gap][c]
                    m.n[r + gap][c] = m.n[r][c]
                    m.n[r][c] = n
                    glide(m.n[r + gap][c], sx(c), sy(r + gap), 0.22)
                end if
            end for
            for r = gap - 1 to 0 step -1
                m.g[r][c] = Rnd(6) - 1
                n = m.n[r][c]
                n.uri = pic("g_jar" + st(m.g[r][c]))
                n.translation = [sx(c), sy(r - gap) + 30]
                n.visible = true
                glide(n, sx(c), sy(r), 0.22)
            end for
        end for
        later(0.28, "clear")
    end if
end sub

sub frame(dt as Float)
end sub
