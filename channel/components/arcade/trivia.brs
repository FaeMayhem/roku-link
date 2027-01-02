' Ten questions, four answers each, no clock. The questions are in trivia.json.
sub begin()
    tableStart()
    all = ParseJson(ReadAsciiFile("pkg:/components/arcade/trivia.json"))[m.game.id]
    w = range(all.Count())
    shuffle(w)
    m.q = []
    for i = 0 to 9: m.q.Push(all[w[i]]): end for
    m.s = { i: 0, n: 0, said: -1, o: [0, 1, 2, 3] }
    shuffle(m.s.o)
    say("No clock. Ten questions.")
    show()
end sub

sub show()
    fresh()
    q = m.q[m.s.i]
    im("k_paper", 1380, 940, 40, 30)
    tx("Question " + st(m.s.i + 1) + " of 10", 90, 66, 1280, 38, "center", "0xA3742EFF")
    para(q.q, 110, 110, 1240, 230, 54, "center", "0x2A1408FF")
    for i = 0 to 3
        a = m.s.o[i]
        y = 360 + i * 104
        if m.s.said >= 0 then y = 350 + i * 76
        c = "0x6A3FB0FF"
        if m.s.said >= 0 then
            c = "0x8A8294FF"
            if a = 0 then c = "0x2F7A4FFF"
            if a = m.s.said and a <> 0 then c = "0xA3313FFF"
        end if
        h = 90
        if m.s.said >= 0 then h = 66
        slab(m.lay, 130, y, 1200, h, c)
        t = q.a[a]
        tx(t, 130, y + (h - 52) \ 2, 1200, 42, "center", "0xFFFFFFFF")
        if m.s.said < 0 then opt("a" + st(a), t, 130, y, 1200, h)
    end for
    face = "petunia_normal"
    if m.s.said >= 0 then
        if m.s.said = 0 then face = "petunia_happy" else face = "petunia_surprised"
        para(q.w, 110, 664, 1240, 200, 40, "center", "0x2A1408FF")
        t = "Next question"
        if m.s.i = 9 then t = "How did I do?"
        btn("next", t, 490, 870, 480, "main")
    end if
    im(face, 380, 400, 1480, 300)
    bold(st(m.s.n) + " right", 1440, 740, 460, 60, "center", "0xF2C35AFF")
    setScore(m.s.n)
    ready()
end sub

sub choose(id as String)
    if id = "next" then
        if m.s.i = 9 then
            n = m.s.n
            t = "Petunia will lend you a book."
            if n > 3 then t = "Petunia says you may hold the lamp."
            if n > 6 then t = "Petunia says you may hold the scalpel."
            if n = 10 then t = "Petunia has resigned. It's your laboratory now."
            over(st(n) + " out of 10", t)
            return
        end if
        m.s.i = m.s.i + 1
        m.s.said = -1
        shuffle(m.s.o)
        say("")
    else
        m.s.said = Int(Val(id.Mid(1)))
        if m.s.said = 0 then
            m.s.n = m.s.n + 1
            sfx("win")
            say(["Quite right.", "Correct.", "She's delighted.", "Exactly so."][Rnd(4) - 1])
        else
            sfx("no")
            say("Not that one. It's the green one.")
        end if
    end if
    show()
end sub

sub cue(what as String, arg as Dynamic)
end sub
