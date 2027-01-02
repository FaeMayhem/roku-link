' Patience: the one everybody knows. Every legal move is a button.
function about() as Object
    return { calm: true, id: "patience", name: "Patience", unit: "Home", back: "bg_cloth.jpg", how: "The solitaire you know. Build down in red and black, and send each suit home from ace to king." + Chr(10) + "Your phone lists every move you can make, so there's nothing to drag. Turn one card at a time, as many times through as you like." }
end function

sub begin()
    tableStart()
    newDeal()
end sub

sub newDeal()
    d = deck52()
    t = []
    for i = 0 to 6
        a = []
        for j = 1 to i: a.Push(d.Pop()): end for
        t.Push({ d: a, u: [d.Pop()] })
    end for
    m.s = { t: t, f: [0, 0, 0, 0], k: d, w: [] }
    say("Fresh deal.")
    show()
end sub

function colX(i as Integer) as Integer
    return 129 + i * 252
end function

function homeX(s as Integer) as Integer
    return colX(3 + s)
end function

' can c be laid on column i?
function lays(c as Integer, i as Integer) as Boolean
    u = m.s.t[i].u
    if u.Count() = 0 then return rankOf(c) = 12
    z = u[u.Count() - 1]
    return rankOf(z) = rankOf(c) + 1 and isRed(z) <> isRed(c)
end function

function moves() as Object
    o = []
    w = m.s.w
    if w.Count() > 0 then
        c = w[w.Count() - 1]
        if m.s.f[suitOf(c)] = rankOf(c) then o.Push({ id: "wh", c: c, t: cardName(c) + " goes home", x: colX(1), y: 40 })
        open = false
        for i = 0 to 6
            if lays(c, i) and not (open and m.s.t[i].u.Count() = 0) then
                if m.s.t[i].u.Count() = 0 then open = true
                o.Push({ id: "wt" + st(i), c: c, t: cardName(c) + ontoWhat(i), x: colX(1), y: 40 })
            end if
        end for
    end if
    for i = 0 to 6
        u = m.s.t[i].u
        n = u.Count()
        if n > 0 then
            c = u[n - 1]
            if m.s.f[suitOf(c)] = rankOf(c) then o.Push({ id: "h" + st(i), c: c, t: cardName(c) + " goes home", x: colX(i), y: upY(i, n - 1) })
            for j = 0 to n - 1
                useful = (j = 0)
                if j > 0 then useful = (m.s.f[suitOf(u[j - 1])] = rankOf(u[j - 1]))
                if useful then
                    open = false
                    for k = 0 to 6
                        if k <> i and lays(u[j], k) then
                            bare = (m.s.t[k].u.Count() = 0)
                            silly = bare and (open or (j = 0 and m.s.t[i].d.Count() = 0))
                            if bare then open = true
                            if not silly then o.Push({ id: "t" + st(i) + "." + st(j) + "." + st(k), c: u[j], t: cardName(u[j]) + ontoWhat(k), x: colX(i), y: upY(i, j) })
                        end if
                    end for
                end if
            end for
        end if
    end for
    return o
end function

function ontoWhat(i as Integer) as String
    u = m.s.t[i].u
    if u.Count() = 0 then return " to the empty space"
    return " onto " + cardName(u[u.Count() - 1])
end function

' columns squeeze up when they get long
function upY(i as Integer, j as Integer) as Integer
    a = m.s.t[i]
    y = 290 + a.d.Count() * 26
    gap = 66
    n = a.u.Count()
    if n > 1 then
        most = (990 - 210 - y) \ (n - 1)
        if most < gap then gap = most
    end if
    return y + j * gap
end function

sub show()
    fresh()
    home = 0
    for s = 0 to 3
        home = home + m.s.f[s]
        if m.s.f[s] > 0 then
            cardAt(s * 13 + m.s.f[s] - 1, homeX(s), 40)
        else
            slab(m.lay, homeX(s), 40, 150, 210, "0x00000044")
            e = im("k_su_" + st(s), 80, 80, homeX(s) + 35, 105)
            e.opacity = 0.45
        end if
    end for
    if m.s.k.Count() > 0 then im("k_pc_back", 150, 210, colX(0), 40) else slab(m.lay, colX(0), 40, 150, 210, "0x00000044")
    w = m.s.w
    if w.Count() > 0 then cardAt(w[w.Count() - 1], colX(1), 40)
    hidden = 0
    for i = 0 to 6
        a = m.s.t[i]
        hidden = hidden + a.d.Count()
        for j = 0 to a.d.Count() - 1: im("k_pc_back", 150, 210, colX(i), 290 + j * 26): end for
        for j = 0 to a.u.Count() - 1: cardAt(a.u[j], colX(i), upY(i, j)): end for
        if a.d.Count() + a.u.Count() = 0 then slab(m.lay, colX(i), 290, 150, 210, "0x00000033")
    end for
    for each q in moves()
        opt(q.id, q.t, q.x, q.y, 150, 210)
    end for
    if m.s.k.Count() > 0 then
        opt("turn", "Turn a card (" + st(m.s.k.Count()) + " left)", colX(0), 40, 150, 210, "draw")
    else if w.Count() > 0 then
        opt("again", "Turn the pile over", colX(0), 40, 150, 210, "draw")
        tx("again", colX(0), 120, 150, 38, "center", "0xF0E2C0FF")
    end if
    setScore(home)
    if hidden = 0 and m.s.k.Count() + w.Count() = 0 and home < 52 then opt("finish", "Send them all home", homeX(0), 40, 906, 210, "main")
    if m.past.Count() > 0 then opt("undo", "Undo", colX(2) - 30, 60, 200, 80, "tools")
    if m.past.Count() > 0 then slab(m.lay, colX(2) - 30, 60, 200, 80, "0x6A3FB0FF")
    slab(m.lay, colX(2) - 30, 160, 200, 80, "0x6A3FB0FF")
    if m.past.Count() > 0 then tx("Undo", colX(2) - 30, 76, 200, 42, "center", "0xF0E2C0FF")
    opt("new", "New deal", colX(2) - 30, 160, 200, 80, "tools")
    tx("New deal", colX(2) - 30, 176, 200, 42, "center", "0xF0E2C0FF")
    ready()
end sub

sub turnUp(i as Integer)
    a = m.s.t[i]
    if a.u.Count() = 0 and a.d.Count() > 0 then a.u.Push(a.d.Pop())
end sub

sub choose(id as String)
    keep()
    say("")
    if id = "turn" then
        m.s.w.Push(m.s.k.Pop())
        sfx("tap")
    else if id = "again" then
        while m.s.w.Count() > 0: m.s.k.Push(m.s.w.Pop()): end while
        sfx("tap")
    else if id = "new" then
        newDeal()
        say("New cards. Undo brings the old ones back.")
        return
    else if id = "finish" then
        m.s.f = [13, 13, 13, 13]
        for i = 0 to 6: m.s.t[i].u = []: end for
    else if id = "wh" then
        c = m.s.w.Pop()
        m.s.f[suitOf(c)] = m.s.f[suitOf(c)] + 1
        sfx("n" + st(suitOf(c)))
    else if id.Left(2) = "wt" then
        m.s.t[Int(Val(id.Mid(2)))].u.Push(m.s.w.Pop())
        sfx("tap")
    else if id.Left(1) = "h" then
        i = Int(Val(id.Mid(1)))
        c = m.s.t[i].u.Pop()
        m.s.f[suitOf(c)] = m.s.f[suitOf(c)] + 1
        turnUp(i)
        sfx("n" + st(suitOf(c)))
    else
        a = id.Mid(1).Split(".")
        i = Int(Val(a[0]))
        j = Int(Val(a[1]))
        k = Int(Val(a[2]))
        chain = []
        while m.s.t[i].u.Count() > j: chain.Unshift(m.s.t[i].u.Pop()): end while
        for each c in chain: m.s.t[k].u.Push(c): end for
        turnUp(i)
        sfx("tap")
    end if
    show()
    if m.s.f[0] + m.s.f[1] + m.s.f[2] + m.s.f[3] = 52 then
        sfx("win")
        over("Everyone's home", "All four suits, ace to king. Petunia stood up and clapped.")
    end if
end sub

sub cue(what as String, arg as Dynamic)
end sub
