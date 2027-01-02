' Mixed-Up Pictures: the tarot cards, cut in squares and swapped about.
function about() as Object
    return { calm: true, id: "pictures", name: "Mixed-Up Pictures", unit: "Pictures", back: "bg_cloth.jpg", how: "One of Madame Verdigris's cards has been cut up and put back wrong. Pick two pieces and they change places." + Chr(10) + "A piece in the right spot stays there. Twelve pictures, and they get cut smaller as you go." }
end function

sub begin()
    tableStart()
    w = range(12)
    shuffle(w)
    m.list = w
    cut(0)
end sub

sub cut(n as Integer)
    cols = 3
    rows = 3
    if n > 1 then rows = 4
    if n > 4 then cols = 4
    if n > 7 then rows = 5
    o = range(cols * rows)
    while inPlace(o) > 0
        shuffle(o)
    end while
    m.s = { o: o, a: -1, i: n, n: n, c: cols, r: rows, done: false, peek: false }
    m.past = []
    say("Pick a piece, then the piece to swap it with.")
    show()
end sub

function inPlace(o as Object) as Integer
    n = 0
    for i = 0 to o.Count() - 1
        if o[i] = i then n = n + 1
    end for
    return n
end function

function picture() as String
    return "https://faemayhem.github.io/roku-link/puzzles/p" + st(m.list[m.s.i mod 12]) + ".jpg"
end function

sub show()
    fresh()
    w = 636
    h = 940
    pw = w \ m.s.c
    ph = h \ m.s.r
    x0 = 642
    y0 = 30
    slab(m.lay, x0 - 12, y0 - 12, pw * m.s.c + 24, ph * m.s.r + 24, "0x15100DFF")
    gap = 6
    if m.s.done then gap = 0
    for i = 0 to m.s.o.Count() - 1
        k = m.s.o[i]
        x = x0 + (i mod m.s.c) * pw
        y = y0 + (i \ m.s.c) * ph
        g = m.lay.CreateChild("Group")
        g.translation = [x, y]
        g.clippingRect = [0, 0, pw - gap, ph - gap]
        p = put(g, "", pw * m.s.c, ph * m.s.r, 0 - (k mod m.s.c) * pw, 0 - (k \ m.s.c) * ph)
        p.loadSync = false
        p.uri = picture()
        if not m.s.done then
            if k <> i then
                slab(m.lay, x + 6, y + 6, 56, 50, "0x15100DCC")
                bold(st(i + 1), x + 6, y + 10, 56, 36, "center", "0xFFFFFFFF")
                opt("s" + st(i), st(i + 1), x, y, pw - gap, ph - gap, "cut" + st(m.s.c), "cut|p" + st(m.list[m.s.i mod 12]) + "|" + st(k mod m.s.c) + "|" + st(k \ m.s.c) + "|" + st(m.s.c) + "|" + st(m.s.r) + "|" + st(i))
            end if
            if i = m.s.a then
                e = slab(m.lay, x, y, pw - gap, ph - gap, "0xF2C35A77")
            end if
        end if
    end for
    im("atticus_normal", 250, 264, 120, 620)
    tx("Picture " + st(m.s.i + 1), 60, 80, 520, 64, "center", "0xF2C35AFF")
    tx(st(inPlace(m.s.o)) + " of " + st(m.s.o.Count()) + " in place", 60, 170, 520, 44, "center", "0xF0E2C0FF")
    if m.s.peek then
        q = put(m.lay, "", 300, 444, 1440, 60)
        q.loadSync = false
        q.uri = picture()
    end if
    if m.s.done then
        btn("next", "Next picture", 1400, 620, 400, "main")
        btn("stop", "Put them away", 1400, 740, 400)
    else
        t = "Show me the picture"
        if m.s.peek then t = "Hide the picture"
        btn("peek", t, 1390, 620, 420)
        if m.past.Count() > 0 then btn("undo", "Undo", 1390, 740, 420)
    end if
    setScore(m.s.n)
    ready()
end sub

sub choose(id as String)
    if id = "peek" then
        m.s.peek = not m.s.peek
    else if id = "stop" then
        over("Back in the box", "You put " + st(m.s.n) + " pictures right.")
        return
    else if id = "next" then
        cut(m.s.n)
        return
    else
        i = Int(Val(id.Mid(1)))
        if m.s.a = i then
            m.s.a = -1
            sfx("tap")
            say("Put down.")
        else if m.s.a < 0 then
            m.s.a = i
            sfx("tap")
            say("Piece " + st(i + 1) + ". Swap it with?")
        else
            b = m.s.a
            m.s.a = -1
            keep()
            t = m.s.o[i]
            m.s.o[i] = m.s.o[b]
            m.s.o[b] = t
            if m.s.o[i] = i or m.s.o[b] = b then
                sfx("catch")
                say("That's where that goes.")
            else
                sfx("tap")
                say("Swapped.")
            end if
            if inPlace(m.s.o) = m.s.o.Count() then
                m.s.done = true
                m.s.n = m.s.n + 1
                sfx("win")
                say("There. Good as new.")
            end if
        end if
    end if
    show()
end sub

sub cue(what as String, arg as Dynamic)
end sub
