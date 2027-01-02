' Inquest: four people, four places, four objects, and one body. Somebody was in the wrong place.
function about() as Object
    return { calm: true, id: "inquest", name: "Inquest", unit: "Cases closed", back: "game_room.jpg", how: "Baron Blatherwick has been done in again. Four people were in four different places, each carrying one thing. Read the clues, work out who was where the body was found, and say so." + Chr(10) + "A new case every time. If you're stuck, ask Celandine for a nudge." }
end function

function cast() as Object
    return [["Petunia", "petunia_normal"], ["Atticus", "atticus_normal"], ["the Doctor", "v_doctor-hunt"], ["the Lamplighter", "v_lamplighter"]]
end function

function rooms() as Object
    return ["the cellar", "the attic", "the greenhouse", "the pantry"]
end function

function things() as Object
    return ["the teapot", "the umbrella", "the candlestick", "the bone saw"]
end function

function orders() as Object
    o = []
    for a = 0 to 3
        for b = 0 to 3
            for c = 0 to 3
                d = 6 - a - b - c
                if a <> b and a <> c and b <> c then o.Push([a, b, c, d])
            end for
        end for
    end for
    return o
end function

sub begin()
    tableStart()
    m.all = orders()
    newCase(0)
end sub

' kinds of clue: who was in, who wasn't, who had, who hadn't, what was in which place, what wasn't
function holds(q as Object, r as Object, t as Object) as Boolean
    k = q[0]
    if k = 0 then return r[q[1]] = q[2]
    if k = 1 then return r[q[1]] <> q[2]
    if k = 2 then return t[q[1]] = q[2]
    if k = 3 then return t[q[1]] <> q[2]
    for p = 0 to 3
        if t[p] = q[1] then
            if k = 4 then return r[p] = q[2]
            return r[p] <> q[2]
        end if
    end for
    return false
end function

' every arrangement: who was where, and who had what
function worlds() as Object
    o = []
    ' by number: two "for each" over one list trip over each other
    for i = 0 to 23
        for j = 0 to 23: o.Push({ r: m.all[i], t: m.all[j] }): end for
    end for
    return o
end function

function sift(w as Object, q as Object) as Object
    o = []
    for each v in w
        if holds(q, v.r, v.t) then o.Push(v)
    end for
    return o
end function

' how many people it could still be
function suspects(w as Object, body as Integer) as Integer
    s = [0, 0, 0, 0]
    for each v in w
        for p = 0 to 3
            if v.r[p] = body then s[p] = 1
        end for
    end for
    return s[0] + s[1] + s[2] + s[3]
end function

sub newCase(n as Integer)
    full = worlds()
    keepC = invalid
    for go = 1 to 5
        r = m.all[Rnd(24) - 1]
        t = m.all[Rnd(24) - 1]
        body = Rnd(4) - 1
        ' the "nots" first, since they make you think; a plain fact or two if it needs it
        soft = []
        hard = []
        for k = 0 to 5
            for a = 0 to 3
                for b = 0 to 3
                    q = [k, a, b]
                    ' never just say who was, or wasn't, in there
                    plain = (k < 2 and b = body)
                    if not plain then
                        if holds(q, r, t) then
                            if k mod 2 = 1 then soft.Push(q) else hard.Push(q)
                        end if
                    end if
                end for
            end for
        end for
        shuffle(soft)
        shuffle(hard)
        bag = []
        for i = 0 to 3: bag.Push(soft[i]): end for
        bag.Push(hard[0])
        bag.Push(hard[1])
        for i = 4 to soft.Count() - 1: bag.Push(soft[i]): end for
        for i = 2 to hard.Count() - 1: bag.Push(hard[i]): end for
        c = []
        w = full
        for each q in bag
            if suspects(w, body) > 1 then
                d = sift(w, q)
                if d.Count() < w.Count() then
                    w = d
                    c.Push(q)
                end if
            end if
        end for
        ' take out any clue that isn't needed
        for i = c.Count() - 1 to 0 step -1
            v = full
            d = []
            for j = 0 to c.Count() - 1
                if j <> i then
                    d.Push(c[j])
                    v = sift(v, c[j])
                end if
            end for
            if suspects(v, body) = 1 then c = d
        end for
        better = (keepC = invalid)
        if not better and c.Count() <= 7 then better = (c.Count() > keepC.c.Count() or keepC.c.Count() > 7)
        if better then keepC = { r: r, t: t, b: body, c: c }
        if keepC.c.Count() > 3 and keepC.c.Count() < 8 then exit for
    end for
    r = keepC.r
    t = keepC.t
    body = keepC.b
    c = keepC.c
    shuffle(c)
    m.s = { r: r, t: t, b: body, c: c, n: n, x: [], open: true, helped: [] }
    say("Everyone was somewhere different, and everyone had something different.")
    show()
end sub

function clueText(q as Object) as String
    p = cast()
    r = rooms()
    t = things()
    k = q[0]
    if k = 0 then return upper(p[q[1]][0]) + " was in " + r[q[2]] + "."
    if k = 1 then return upper(p[q[1]][0]) + " was never in " + r[q[2]] + "."
    if k = 2 then return upper(p[q[1]][0]) + " had " + t[q[2]] + "."
    if k = 3 then return upper(p[q[1]][0]) + " didn't have " + t[q[2]] + "."
    if k = 4 then return "Whoever had " + t[q[1]] + " was in " + r[q[2]] + "."
    return upper(t[q[1]]) + " was not in " + r[q[2]] + "."
end function

function upper(t as String) as String
    return UCase(t.Left(1)) + t.Mid(1)
end function

sub show()
    fresh()
    im("k_paper", 1180, 860, 40, 30)
    tx("The body was in " + rooms()[m.s.b] + ".", 90, 70, 1080, 62, "center", "0x8D2434FF")
    y = 190
    for each q in m.s.c
        bold("-", 100, y, 40, 40, "left", "0x8D2434FF")
        tx(clueText(q), 150, y, 1040, 46, "left", "0x2A1408FF")
        y = y + 84
    end for
    for each h in m.s.helped
        tx("Celandine: " + h, 110, y, 1080, 40, "left", "0x2F6B4AFF")
        y = y + 66
    end for
    p = cast()
    for i = 0 to 3
        x = 1270 + (i mod 2) * 310
        yy = 60 + (i \ 2) * 400
        out = false
        for each z in m.s.x
            if z = i then out = true
        end for
        n = im(p[i][1], 230, 240, x + 30, yy)
        if out then n.opacity = 0.3
        tx(upper(p[i][0]), x, yy + 250, 290, 40, "center", "0xF2C35AFF")
        if not m.s.open then
            tx(rooms()[m.s.r[i]], x, yy + 300, 290, 34, "center", "0xF0E2C0FF")
            tx(things()[m.s.t[i]], x, yy + 340, 290, 34, "center", "0xC9BCA0FF")
        else if not out then
            opt("w" + st(i), "It was " + p[i][0], x, yy - 10, 290, 320)
        end if
    end for
    if m.s.open then
        btn("nudge", "Ask Celandine", 300, 904, 420)
    else
        btn("next", "Next case", 300, 904, 420, "main")
        btn("stop", "That's enough murder", 780, 904, 460)
    end if
    setScore(m.s.n)
    ready()
end sub

sub choose(id as String)
    p = cast()
    if id = "next" then
        newCase(m.s.n)
        return
    else if id = "stop" then
        over("Court's adjourned", "You closed " + st(m.s.n) + " cases. The Baron says he'll be back.")
        return
    else if id = "nudge" then
        ' clear someone who wasn't there
        o = []
        for i = 0 to 3
            known = (m.s.r[i] = m.s.b)
            for each z in m.s.x
                if z = i then known = true
            end for
            if not known then o.Push(i)
        end for
        if o.Count() <= 1 then
            say("She says you've got all the help you need.")
            return
        end if
        i = o[Rnd(o.Count()) - 1]
        m.s.x.Push(i)
        say("Celandine was with " + p[i][0] + " in " + rooms()[m.s.r[i]] + " all evening. Not them.")
        m.s.helped = [upper(p[i][0]) + " was in " + rooms()[m.s.r[i]] + "."]
        sfx("n2")
    else
        i = Int(Val(id.Mid(1)))
        if m.s.r[i] = m.s.b then
            m.s.open = false
            m.s.n = m.s.n + 1
            sfx("win")
            say("It was " + p[i][0] + ", with " + things()[m.s.t[i]] + ". The Baron says it's nothing personal.")
        else
            m.s.x.Push(i)
            sfx("no")
            say("Not " + p[i][0] + ". They were in " + rooms()[m.s.r[i]] + ", with " + things()[m.s.t[i]] + ".")
        end if
    end if
    show()
end sub

sub cue(what as String, arg as Dynamic)
end sub
