' Tommy's Midnight Snack: a maze where nothing moves until you do.
function about() as Object
    return { calm: true, id: "maze", name: "Tommy's Midnight Snack", unit: "Crumbs", back: "bg_dark.jpg", how: "Tommy is clearing up crumbs in the cellar. The ghosts only want to cuddle him, and he won't have it. They take one step when he takes one step, so stop and think whenever you like." + Chr(10) + "One press runs to the next turning. Catnip makes him brave, and then it's the ghosts who run." }
end function

sub begin()
    m.opts = []
    m.w = 15
    m.h = 9
    m.cw = 120
    m.ch = 100
    m.night = 0
    setLives(5)
    dig()
end sub

' carve a maze, then open up the dead ends so there's always another way round
sub dig()
    m.night = m.night + 1
    if m.night > 1 then
        m.field.removeChild(m.all)
    end if
    m.all = m.field.CreateChild("Group")
    n = m.w * m.h
    m.open = []
    been = []
    for i = 0 to n - 1
        m.open.Push([false, false, false, false])
        been.Push(false)
    end for
    trail = [0]
    been[0] = true
    while trail.Count() > 0
        i = trail[trail.Count() - 1]
        o = []
        for d = 0 to 3
            j = beside(i, d)
            if j >= 0 then
                if not been[j] then o.Push(d)
            end if
        end for
        if o.Count() = 0 then
            z = trail.Pop()
        else
            d = o[Rnd(o.Count()) - 1]
            j = beside(i, d)
            link(i, d)
            been[j] = true
            trail.Push(j)
        end if
    end while
    for i = 0 to n - 1
        if ways(i) = 1 then
            o = []
            for d = 0 to 3
                if beside(i, d) >= 0 and not m.open[i][d] then o.Push(d)
            end for
            if o.Count() > 0 then link(i, o[Rnd(o.Count()) - 1])
        end if
    end for
    for i = 1 to 8
        k = Rnd(n) - 1
        d = Rnd(4) - 1
        if beside(k, d) >= 0 then link(k, d)
    end for
    ' walls
    x0 = 60
    y0 = 92
    c = ["0x5A7FC0FF", "0x8A5CD8FF", "0x4F9A7CFF", "0xB0644AFF"][(m.night - 1) mod 4]
    for i = 0 to n - 1
        x = x0 + (i mod m.w) * m.cw
        y = y0 + (i \ m.w) * m.ch
        if not m.open[i][0] then slab(m.all, x - 4, y - 4, m.cw + 8, 8, c)
        if not m.open[i][3] then slab(m.all, x - 4, y - 4, 8, m.ch + 8, c)
        if i mod m.w = m.w - 1 then slab(m.all, x + m.cw - 4, y - 4, 8, m.ch + 8, c)
        if i \ m.w = m.h - 1 then slab(m.all, x - 4, y + m.ch - 4, m.cw + 8, 8, c)
    end for
    m.food = []
    m.left = 0
    nips = [m.w - 1, n - m.w, n - 1]
    for i = 0 to n - 1
        f = invalid
        if i <> n \ 2 then
            x = x0 + (i mod m.w) * m.cw + m.cw / 2
            y = y0 + (i \ m.w) * m.ch + m.ch / 2
            big = false
            for each q in nips
                if q = i then big = true
            end for
            if big then
                f = { n: put(m.all, "k_nip", 60, 60, x - 30, y - 30), big: true }
            else
                f = { n: put(m.all, "k_crumb", 24, 24, x - 12, y - 12), big: false }
            end if
            m.left = m.left + 1
        end if
        m.food.Push(f)
    end for
    m.ghosts = []
    who = [["Petunia", "petunia_happy"], ["Atticus", "atticus_happy"], ["Celandine", "celandine_happy"]]
    for i = 0 to 2
        g = { name: who[i][0], n: put(m.all, who[i][1], 84, 88, 0, 0), at: nips[i], home: nips[i], was: -1, t: 0 }
        m.ghosts.Push(g)
    end for
    m.cat = put(m.all, "cat_r0", 108, 70, 0, 0)
    m.face = "r"
    m.at = n \ 2
    m.wild = 0
    m.busy = false
    m.dir = -1
    placeAll()
    if m.night = 1 then say("Nothing moves until you do.") else say("Another cellar. More crumbs.")
end sub

function beside(i as Integer, d as Integer) as Integer
    if d = 0 and i >= m.w then return i - m.w
    if d = 1 and i mod m.w < m.w - 1 then return i + 1
    if d = 2 and i < m.w * (m.h - 1) then return i + m.w
    if d = 3 and i mod m.w > 0 then return i - 1
    return -1
end function

sub link(i as Integer, d as Integer)
    m.open[i][d] = true
    m.open[beside(i, d)][(d + 2) mod 4] = true
end sub

function ways(i as Integer) as Integer
    n = 0
    for d = 0 to 3
        if m.open[i][d] then n = n + 1
    end for
    return n
end function

function cx(i as Integer) as Float
    return 60 + (i mod m.w) * m.cw + m.cw / 2
end function

function cy(i as Integer) as Float
    return 92 + (i \ m.w) * m.ch + m.ch / 2
end function

sub placeAll()
    m.cat.translation = [cx(m.at) - 54, cy(m.at) - 38]
    for each g in m.ghosts: g.n.translation = [cx(g.at) - 42, cy(g.at) - 46]: end for
end sub

' steps from every square to Tommy
function reach() as Object
    o = []
    for i = 0 to m.w * m.h - 1: o.Push(999): end for
    o[m.at] = 0
    q = [m.at]
    k = 0
    while k < q.Count()
        i = q[k]
        k = k + 1
        for d = 0 to 3
            if m.open[i][d] then
                j = beside(i, d)
                if o[j] = 999 then
                    o[j] = o[i] + 1
                    q.Push(j)
                end if
            end if
        end for
    end while
    return o
end function

sub press(k as String)
    if m.busy then return
    d = -1
    if k = "up" then d = 0
    if k = "right" then d = 1
    if k = "down" then d = 2
    if k = "left" then d = 3
    if d < 0 then return
    if not m.open[m.at][d] then
        sfx("tap")
        return
    end if
    m.dir = d
    m.busy = true
    move()
end sub

sub move()
    d = m.dir
    m.at = beside(m.at, d)
    if d = 1 then m.face = "r"
    if d = 3 then m.face = "l"
    m.cat.uri = pic("cat_" + m.face + st(Rnd(8) - 1))
    glide(m.cat, cx(m.at) - 54, cy(m.at) - 38, 0.15)
    if met() then return
    f = m.food[m.at]
    if f <> invalid then
        m.all.removeChild(f.n)
        m.food[m.at] = invalid
        m.left = m.left - 1
        setScore(m.score + 1)
        if f.big then
            m.wild = 16
            sfx("slurp")
            say("Catnip! Now they're the ones running.")
            for each g in m.ghosts: g.n.uri = pic(LCase(g.name) + "_surprised"): end for
        else
            sfx("tap")
        end if
    end if
    if m.left = 0 then
        sfx("win")
        say("Not a crumb left. He'd like supper now.")
        later(1.8, "next")
        return
    end if
    ' the ghosts take their one step; every fourth they dawdle
    far = reach()
    m.count = 0
    if m.turn = invalid then m.turn = 0
    m.turn = m.turn + 1
    if m.turn mod 4 > 0 then
        for each g in m.ghosts
            o = []
            pick = -1
            score = -9999
            for e = 0 to 3
                if m.open[g.at][e] then
                    j = beside(g.at, e)
                    if j <> g.was or ways(g.at) = 1 then
                        v = 0 - far[j]
                        if m.wild > 0 then v = far[j]
                        if Rnd(100) > 55 + m.night * 5 and m.wild <= 0 then v = Rnd(20) - 20
                        if v > score then
                            score = v
                            pick = j
                        end if
                    end if
                end if
            end for
            if pick >= 0 then
                g.was = g.at
                g.at = pick
                glide(g.n, cx(g.at) - 42, cy(g.at) - 46, 0.15)
            end if
        end for
    end if
    if m.wild > 0 then
        m.wild = m.wild - 1
        if m.wild = 0 then
            say("It's worn off.")
            for each g in m.ghosts: g.n.uri = pic(LCase(g.name) + "_happy"): end for
        end if
    end if
    if met() then return
    later(0.17, "on")
end sub

' has anybody bumped into anybody?
function met() as Boolean
    for each g in m.ghosts
        if g.at = m.at then
            if m.wild > 0 then
                sfx("bap")
                g.at = g.home
                g.was = -1
                glide(g.n, cx(g.at) - 42, cy(g.at) - 46, 0.5)
                setScore(m.score + 10)
                say("Bapped " + g.name + " all the way home.")
            else
                sfx("hit")
                if hurt(g.name + " has him. He's being cuddled. He hates it.") then
                    later(1.6, "end")
                else
                    later(1.8, "again")
                end if
                return true
            end if
        end if
    end for
    return false
end function

sub cue(what as String, arg as Dynamic)
    if what = "on" then
        ' keep running along a plain corridor, unless somebody's close
        back = (m.dir + 2) mod 4
        n = 0
        go = -1
        for d = 0 to 3
            if m.open[m.at][d] and d <> back then
                n = n + 1
                go = d
            end if
        end for
        near = false
        if m.wild <= 0 then
            far = reach()
            for each g in m.ghosts
                if far[g.at] <= 2 then near = true
            end for
        end if
        if n = 1 and not near then
            m.dir = go
            move()
        else
            m.cat.uri = pic("cat_sit_" + m.face + "0")
            m.busy = false
        end if
    else if what = "again" then
        m.at = (m.w * m.h) \ 2
        for each g in m.ghosts
            g.at = g.home
            g.was = -1
        end for
        placeAll()
        m.busy = false
        say("He's wriggled out. Carry on.")
    else if what = "end" then
        over("Thoroughly cuddled", "He got " + st(m.score) + " crumbs, and a bow on his tail.")
    else if what = "next" then
        dig()
        setLives(m.lives)
    end if
end sub

sub frame(dt as Float)
end sub
