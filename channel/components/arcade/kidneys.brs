' Got Any Kidneys? Go Fish against Petunia and Atticus.
function about() as Object
    return { calm: true, id: "kidneys", name: "Got Any Kidneys?", unit: "Your sets", back: "bg_cloth.jpg", how: "Go Fish, with organs. Pick something you've already got, then pick who to ask. If they have any they must hand them over. If not, you draw from the jar." + Chr(10) + "Four of a kind makes a set. Most sets wins. Petunia cheats at nothing else, so assume she isn't." }
end function

function organs() as Object
    return [["brains", "s_brain"], ["eyeballs", "s_eyeball"], ["hearts", "s_heart"], ["kidneys", "s_kidneys"], ["livers", "s_liver"], ["lungs", "s_lungs"], ["skulls", "s_skull"], ["stomachs", "s_stomach"], ["hands", "n_hand"], ["feet", "n_foot"], ["rib cages", "n_ribcage"], ["pelvises", "n_pelvis"]]
end function

function whoIs(p as Integer) as String
    return ["You", "Petunia", "Atticus"][p]
end function

sub begin()
    tableStart()
    k = []
    for i = 0 to 47: k.Push(i mod 12): end for
    shuffle(k)
    h = []
    for p = 0 to 2
        a = []
        for i = 0 to 11: a.Push(0): end for
        for i = 1 to 6
            c = k.Pop()
            a[c] = a[c] + 1
        end for
        h.Push(a)
    end for
    m.s = { h: h, k: k, b: [[], [], []], turn: 0, stage: "kind", kind: 0, note: "You first. What are you collecting?", mem: [] }
    for p = 0 to 2: sets(p): end for
    show()
end sub

function hand(p as Integer) as Integer
    n = 0
    for each c in m.s.h[p]: n = n + c: end for
    return n
end function

' lay down any fours
function sets(p as Integer) as String
    t = ""
    for i = 0 to 11
        if m.s.h[p][i] = 4 then
            m.s.h[p][i] = 0
            m.s.b[p].Push(i)
            sfx("win")
            if p = 0 then t = t + " That's all four " + organs()[i][0] + "!" else t = t + " " + whoIs(p) + " has all four " + organs()[i][0] + "."
        end if
    end for
    return t
end function

sub show()
    fresh()
    o = organs()
    for p = 1 to 2
        x = 90
        if p = 2 then x = 1430
        face = "petunia_normal"
        if p = 2 then face = "atticus_normal"
        if m.s.turn = p then face = face.Replace("normal", "happy")
        im(face, 250, 264, x + 75, 40)
        tx(whoIs(p), x, 306, 400, 50, "center", "0xF2C35AFF")
        tx(st(hand(p)) + " in hand", x, 366, 400, 38, "center", "0xF0E2C0FF")
        for i = 0 to m.s.b[p].Count() - 1: im(o[m.s.b[p][i]][1], 76, 76, x + 8 + (i mod 5) * 78, 424 + (i \ 5) * 80): end for
        if m.s.stage = "who" and hand(p) > 0 then opt("p" + st(p), "Ask " + whoIs(p), x + 20, 30, 360, 380)
    end for
    im("k_paper", 880, 380, 520, 50)
    para(m.s.note, 560, 75, 800, 330, 46, "center", "0x2A1408FF")
    tx(st(m.s.k.Count()) + " left in the jar", 520, 440, 880, 38, "center", "0xF0E2C0FF")
    for i = 0 to m.s.b[0].Count() - 1: im(o[m.s.b[0][i]][1], 76, 76, 530 + i * 78, 500): end for
    ' your hand
    have = []
    for i = 0 to 11
        if m.s.h[0][i] > 0 then have.Push(i)
    end for
    x0 = 960 - have.Count() * 78
    for j = 0 to have.Count() - 1
        i = have[j]
        x = x0 + j * 156
        slab(m.lay, x + 4, 620, 148, 230, "0xF7EFDCFF")
        im(o[i][1], 128, 128, x + 14, 640)
        bold("x" + st(m.s.h[0][i]), x + 4, 780, 148, 46, "center", "0x15100DFF")
        if m.s.stage = "kind" then opt("k" + st(i), o[i][0] + " (" + st(m.s.h[0][i]) + ")", x + 4, 620, 148, 230, "main", o[i][1])
    end for
    if m.s.stage = "who" then btn("back", "Ask for something else", 720, 880, 480)
    if m.s.stage = "go" then btn("go", "Go on", 800, 880, 320, "main")
    setScore(m.s.b[0].Count())
    ready()
end sub

' p asks q for kind i. Returns what happened; if it worked, p goes again
function asks(p as Integer, q as Integer, i as Integer) as String
    o = organs()[i][0]
    n = m.s.h[q][i]
    m.s.mem.Push([p, i])
    if m.s.mem.Count() > 5 then m.s.mem.Shift()
    t = whoIs(p) + " asked " + whoIs(q) + " for " + o + ". "
    if p = 0 then t = ""
    if q = 0 then t = whoIs(p) + " asked for your " + o + ". "
    if n > 0 then
        m.s.h[q][i] = 0
        m.s.h[p][i] = m.s.h[p][i] + n
        sfx("catch")
        m.s.again = true
        if p = 0 then
            t = whoIs(q) + " hands over " + howMany(n) + ". Go again."
        else if q = 0 then
            t = t + "You gave up " + howMany(n) + ". Another turn for " + whoIs(p) + "."
        else
            t = t + "Got " + howMany(n) + ", and goes again."
        end if
    else
        m.s.again = false
        sfx("no")
        said = ["Not one.", "None whatever.", "Go fish."][Rnd(3) - 1]
        if p = 0 then t = whoIs(q) + " says: " + said + " " else t = t + said + " "
        if m.s.k.Count() > 0 then
            c = m.s.k.Pop()
            m.s.h[p][c] = m.s.h[p][c] + 1
            if p = 0 then
                t = t + "You drew from the jar and got " + organs()[c][0] + "."
                if c = i then
                    m.s.again = true
                    t = t + " Just what you asked for! Go again."
                end if
            else if c = i then
                m.s.again = true
                t = t + "But the jar had one, so " + whoIs(p) + " goes again."
            end if
        end if
    end if
    return t + sets(p)
end function

function howMany(n as Integer) as String
    return ["none", "one", "two", "three"][n]
end function

' an empty hand fills from the jar; no jar and you're out
sub refill(p as Integer)
    if hand(p) > 0 then return
    for i = 1 to 5
        if m.s.k.Count() > 0 then
            c = m.s.k.Pop()
            m.s.h[p][c] = m.s.h[p][c] + 1
        end if
    end for
    z = sets(p)
end sub

sub pass()
    done = 0
    for p = 0 to 2: done = done + m.s.b[p].Count(): end for
    if done = 12 then
        a = m.s.b[0].Count()
        b = m.s.b[1].Count()
        c = m.s.b[2].Count()
        setScore(a)
        w = "You, Petunia and Atticus: " + st(a) + ", " + st(b) + " and " + st(c) + "."
        if a > b and a > c then
            over("You win", w + " Petunia wants to see your sleeves.")
        else if a >= b and a >= c then
            over("A tie", w + " Nobody's speaking.")
        else if b > c then
            over("Petunia wins", w + " She's very gracious about it for a minute.")
        else if c > b then
            over("Atticus wins", w + " He's tipping his hat to everyone.")
        else
            over("Ghosts win", w + " They're insufferable.")
        end if
        return
    end if
    if not m.s.again then m.s.turn = (m.s.turn + 1) mod 3
    for g = 1 to 3
        refill(m.s.turn)
        if hand(m.s.turn) = 0 then m.s.turn = (m.s.turn + 1) mod 3
    end for
    ' somebody has to have someone to ask
    if m.s.turn = 0 then m.s.stage = "kind" else m.s.stage = "go"
end sub

sub choose(id as String)
    if id = "back" then
        m.s.stage = "kind"
        m.s.note = "All right. What are you collecting?"
    else if id.Left(1) = "k" then
        m.s.kind = Int(Val(id.Mid(1)))
        m.s.stage = "who"
        sfx("tap")
        m.s.note = "Who do you want to ask for " + organs()[m.s.kind][0] + "?"
        if hand(1) = 0 and hand(2) = 0 then
            m.s.note = asks(0, 1, m.s.kind)
            pass()
        end if
    else if id.Left(1) = "p" then
        m.s.note = asks(0, Int(Val(id.Mid(1))), m.s.kind)
        pass()
    else if id = "go" then
        p = m.s.turn
        q = 3 - p
        if Rnd(2) = 1 or hand(q) = 0 then q = 0
        if hand(q) = 0 then q = 3 - p
        have = []
        for i = 0 to 11
            if m.s.h[p][i] > 0 then have.Push(i)
        end for
        i = have[Rnd(have.Count()) - 1]
        ' they do listen, mostly
        for each e in m.s.mem
            if e[0] <> p and m.s.h[p][e[1]] > 0 and hand(e[0]) > 0 and Rnd(3) > 1 then
                q = e[0]
                i = e[1]
            end if
        end for
        m.s.note = asks(p, q, i)
        pass()
    end if
    if m.phase = "play" then show()
end sub

sub cue(what as String, arg as Dynamic)
end sub
