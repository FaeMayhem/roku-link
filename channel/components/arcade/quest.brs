' The Hat and the Moth Market: a story with choices, dice and a character. The words are in quest.json.
function about() as Object
    return { calm: true, id: "quest", name: "The Moth Market", unit: "Candles", back: "bg_dark.jpg", how: "A story for a winter night. Boston, 1889. A ghost has lost his hat, and you have until sunup." + Chr(10) + "Choose who you are, then choose what you do. Risky things take two dice plus what you're good at. It remembers your place, so stop whenever you like." }
end function

sub begin()
    tableStart()
    m.book = ParseJson(ReadAsciiFile("pkg:/components/arcade/quest.json"))
    m.s = { at: "", who: -1, w: 6, have: {}, roll: invalid, seen: 0 }
    m.saved = invalid
    if m.prefs.Exists("quest") then m.saved = ParseJson(m.prefs.Read("quest"))
    if m.saved <> invalid then m.s.at = "?"
    show()
end sub

function stats() as Object
    return ["Nerve", "Wits", "Charm", "Hands"]
end function

function statOf(n as String) as Integer
    return { nerve: 0, wits: 1, charm: 2, hands: 3 }[n]
end function

sub show()
    fresh()
    if m.s.at = "?" then
        im("k_paper", 1240, 700, 340, 150)
        para("There's a bookmark in this. Carry on from where you stopped?", 420, 200, 1080, 240, 60, "center", "0x2A1408FF")
        btn("resume", "Carry on", 660, 500, 600, "main")
        btn("anew", "Start from the beginning", 660, 630, 600, "main")
        setScore(0)
        ready()
        return
    end if
    if m.s.who < 0 then
        tx("Who are you tonight?", 0, 50, 1920, 84, "center", "0xF2C35AFF")
        for i = 0 to 3
            c = m.book.call[i]
            x = 70 + i * 450
            im("k_paper", 430, 780, x, 180)
            im(c.i, 230, 240, x + 100, 210)
            tx(c.n, x, 470, 430, 60, "center", "0x8D2434FF")
            para(c.d, x + 40, 545, 350, 130, 36, "center", "0x2A1408FF")
            for j = 0 to 3
                tx(stats()[j], x + 90, 690 + j * 58, 180, 40, "left", "0x2A1408FF")
                bold("+" + st(c.s[j]), x + 250, 690 + j * 58, 90, 40, "right", "0x8D2434FF")
            end for
            opt("c" + st(i), c.n + ": " + c.d, x, 180, 430, 780)
        end for
        setScore(6)
        ready()
        return
    end if
    me = m.book.call[m.s.who]
    d = m.book.n[m.s.at]
    b = m.lay.CreateChild("Poster")
    b.loadSync = true
    b.width = 1920
    b.height = 1080
    b.uri = "pkg:/images/" + d.b
    slab(m.lay, 0, 0, 640, 1080, "0x0D0B1088")
    ' who's here
    n = d.p.Count()
    for i = 0 to n - 1
        size = 420
        if n > 1 then size = 290
        k = d.p[i]
        w = size
        h = size
        if k.Left(3) = "ves" or k = "g_hat" then h = Int(size * 0.64)
        if k = "ves_run_l2" or k = "ves_run_r2" or k = "ves_up1" then h = Int(size * 0.5)
        if k = "k_queen" then h = Int(size * 1.25)
        if k = "k_stone" then
            w = 560
            h = 360
            if n > 1 then
                w = 330
                h = 212
            end if
        end if
        if k = "g_candle0" then w = Int(size * 0.66)
        x = 320 - w / 2
        y = 290 - h / 2
        if n > 1 then
            x = 170 + i * 300 - w / 2
            y = 250 + i * 60 - h / 2
        end if
        q = im(k, w, h, x, y)
        ' he gets fainter as the night goes on
        if k = "g_bald" then q.opacity = 0.9
        if k = "g_bald" and (m.s.at = "q3" or m.s.at = "q1") then q.opacity = 0.4
    end for
    ' you
    tx(me.n, 40, 600, 560, 50, "center", "0xF2C35AFF")
    for j = 0 to 3
        tx(stats()[j] + " +" + st(me.s[j]), 70 + (j mod 2) * 270, 668 + (j \ 2) * 50, 250, 38, "left", "0xF0E2C0FF")
    end for
    for i = 0 to 7
        if i < m.s.w then im("g_candle1", 52, 78, 90 + i * 60, 778)
    end for
    got = ""
    for each k in ["dust", "matches", "scalpel", "breath", "rowan", "folded"]
        if m.s.have[k] <> invalid then
            if got <> "" then got = got + ", "
            got = got + m.book.thing[k]
        end if
    end for
    if got <> "" then para("You have: " + got, 40, 866, 560, 110, 34, "center", "0xC9BCA0FF")
    im("k_paper", 1240, 960, 650, 24)
    if m.s.roll <> invalid then
        r = m.s.roll
        tx(r.head, 690, 110, 1160, 52, "center", "0x2A1408FF")
        im("k_die_" + st(r.a), 190, 190, 1010, 220)
        im("k_die_" + st(r.b), 190, 190, 1250, 220)
        tx(st(r.a) + " and " + st(r.b) + ", and " + st(r.s) + " for your " + LCase(r.n) + ", makes", 690, 460, 1160, 50, "center", "0x2A1408FF")
        ink = "0xA3313FFF"
        t = "Not enough"
        if r.ok then
            ink = "0x2F7A4FFF"
            t = "You did it"
        end if
        bold(st(r.a + r.b + r.s), 690, 530, 1160, 110, "center", ink)
        tx(t + ". You needed " + st(r.t) + ".", 690, 670, 1160, 54, "center", ink)
        btn("on", "Go on", 1060, 800, 420, "main")
        ready()
        return
    end if
    size = 46
    if d.t.Len() > 300 then size = 42
    para(d.t, 700, 50, 1140, 440, size, "left", "0x2A1408FF")
    o = []
    for i = 0 to d.c.Count() - 1
        if allowed(d.c[i]) then o.Push(i)
    end for
    gap = 110
    if o.Count() < 4 then gap = 124
    for j = 0 to o.Count() - 1
        c = d.c[o[j]]
        y = 500 + j * gap
        if o.Count() > 4 then y = 496 + j * 90
        t = c.l
        if c.roll <> invalid then t = t + "  (" + stats()[statOf(c.roll[0])] + ")"
        h = 92
        if o.Count() > 4 then h = 78
        slab(m.lay, 700, y, 1140, h, "0x15100DFF")
        slab(m.lay, 704, y + 4, 1132, h - 8, "0x6A3FB0FF")
        tx(t, 700, y + (h - 52) \ 2, 1140, 42, "center", "0xFFFFFFFF")
        opt("o" + st(o[j]), t, 700, y, 1140, h)
    end for
    m.score = m.s.w
    m.right.text = ""
    ready()
end sub

function allowed(c as Object) as Boolean
    if c.need <> invalid and m.s.have[c.need] = invalid then return false
    if c.no <> invalid and m.s.have[c.no] <> invalid then return false
    if c.lacks <> invalid and m.s.have[c.lacks] <> invalid then return false
    if c.no = "shadow" and m.s.have.sold <> invalid then return false
    return true
end function

sub choose(id as String)
    sfx("tap")
    if id = "resume" then
        m.s = m.saved
    else if id = "anew" then
        m.s.at = ""
    else if id.Left(1) = "c" then
        m.s.who = Int(Val(id.Mid(1)))
        m.s.at = "a1"
    else if id = "on" then
        r = m.s.roll
        m.s.roll = invalid
        arrive(r.to)
    else
        c = m.book.n[m.s.at].c[Int(Val(id.Mid(1)))]
        if c.give <> invalid then m.s.have[c.give] = true
        if c.take <> invalid then m.s.have.Delete(c.take)
        if c.wick <> invalid then
            m.s.w = m.s.w + c.wick
            if m.s.w > 8 then m.s.w = 8
        end if
        if c.roll <> invalid then
            a = Rnd(6)
            b = Rnd(6)
            i = statOf(c.roll[0])
            s = m.book.call[m.s.who].s[i]
            ok = (a + b + s >= c.roll[1])
            m.s.roll = { a: a, b: b, s: s, t: c.roll[1], n: stats()[i], ok: ok, to: c.to, head: c.l + "..." }
            if ok then
                sfx("win")
            else
                ' a miss always costs a little light
                m.s.roll.to = c.roll[2]
                if c.give = "dust" then m.s.have.Delete("dust")
                if c.give = "shadow" then m.s.have.Delete("shadow")
                sfx("no")
            end if
            m.selId = "on"
        else
            arrive(c.to)
        end if
    end if
    if m.phase <> "play" then return
    save()
    show()
end sub

sub arrive(k as String)
    if k.Left(1) = "*" then
        m.prefs.Delete("quest")
        m.prefs.Flush()
        m.score = 0
        over("The end", k.Mid(1) + ". Play it again as somebody else and it goes differently.")
        return
    end if
    if m.s.w <= 0 then
        m.s.w = 0
        k = "dark"
    end if
    m.s.at = k
    m.selId = "o0"
end sub

sub save()
    if m.s.who < 0 or m.s.at = "?" then return
    m.prefs.Write("quest", FormatJson(m.s))
    m.prefs.Flush()
end sub

sub cue(what as String, arg as Dynamic)
end sub
