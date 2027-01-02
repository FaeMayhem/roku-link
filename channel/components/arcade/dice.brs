' Knucklebones: five bone dice, three rolls, nine lines, and Atticus.
function about() as Object
    return { calm: true, id: "dice", name: "Knucklebones", unit: "You", back: "bg_cloth.jpg", how: "Dice against Atticus. Roll five, keep the ones you like, and roll the rest up to twice more. Then fill in one line on the card." + Chr(10) + "Nine lines each, and every line gets used once, even if it scores nothing. Highest total wins." }
end function

function lines() as Object
    return [["Threes", "add up your threes"], ["Fours", "add up your fours"], ["Fives", "add up your fives"], ["Sixes", "add up your sixes"], ["Three alike", "adds all five"], ["Full coffin", "three and two: 25"], ["Staircase", "four in a row: 30"], ["Four alike", "scores 40"], ["Odds and ends", "adds all five"]]
end function

function worth(d as Object, i as Integer) as Integer
    c = [0, 0, 0, 0, 0, 0, 0]
    sum = 0
    for each n in d
        c[n] = c[n] + 1
        sum = sum + n
    end for
    most = 0
    two = false
    three = false
    chain = 0
    long = 0
    for n = 1 to 6
        if c[n] > most then most = c[n]
        if c[n] = 2 then two = true
        if c[n] = 3 then three = true
        if c[n] > 0 then chain = chain + 1 else chain = 0
        if chain > long then long = chain
    end for
    if i < 4 then return c[i + 3] * (i + 3)
    if i = 4 and most >= 3 then return sum
    if i = 5 and ((two and three) or most = 5) then return 25
    if i = 6 and long >= 4 then return 30
    if i = 7 and most >= 4 then return 40
    if i = 8 then return sum
    return 0
end function

sub begin()
    tableStart()
    a = []
    b = []
    for i = 0 to 8
        a.Push(-1)
        b.Push(-1)
    end for
    m.s = { d: [1, 2, 3, 4, 5], k: [false, false, false, false, false], r: 0, a: a, b: b, h: [] }
    say("You first. Roll them.")
    show()
end sub

function total(a as Object) as Integer
    n = 0
    for each v in a
        if v > 0 then n = n + v
    end for
    return n
end function

sub show()
    fresh()
    for i = 0 to 4
        x = 90 + i * 180
        q = im("k_die_" + st(m.s.d[i]), 150, 150, x, 120)
        if m.s.r = 0 then
            q.opacity = 0.35
        else if m.s.k[i] then
            tx("kept", x, 282, 150, 38, "center", "0xF2C35AFF")
        end if
        if m.s.r > 0 and m.s.r < 3 then
            w = "Keep the "
            if m.s.k[i] then w = "Let go of the "
            opt("d" + st(i), w + st(m.s.d[i]), x, 120, 150, 205, "main", "k_die_" + st(m.s.d[i]))
        end if
    end for
    if m.s.r = 0 then
        btn("roll", "Roll", 340, 370, 400, "draw")
    else if m.s.r < 3 then
        btn("roll", "Roll the others (" + st(3 - m.s.r) + " left)", 240, 370, 600, "draw")
    else
        tx("Now choose a line.", 90, 380, 870, 46, "center", "0xF0E2C0FF")
    end if
    face = "atticus_normal"
    if total(m.s.b) > total(m.s.a) then face = "atticus_happy"
    im(face, 260, 274, 110, 640)
    tx("Atticus rolled", 400, 650, 560, 42, "left", "0xF0E2C0FF")
    for i = 0 to m.s.h.Count() - 1: im("k_die_" + st(m.s.h[i]), 96, 96, 400 + i * 108, 712): end for
    if m.s.h.Count() = 0 then tx("nothing yet. He's blowing on them.", 400, 720, 580, 38, "left", "0xC9BCA0FF")
    im("k_paper", 840, 930, 1020, 40)
    tx("You", 1500, 66, 150, 42, "center", "0x8D2434FF")
    tx("Atticus", 1660, 66, 160, 42, "center", "0x8D2434FF")
    l = lines()
    for i = 0 to 8
        y = 126 + i * 80
        tx(l[i][0], 1070, y, 420, 46, "left", "0x2A1408FF")
        tx(l[i][1], 1072, y + 46, 420, 26, "left", "0x6B4A2AFF")
        if m.s.a[i] >= 0 then
            bold(st(m.s.a[i]), 1500, y + 8, 150, 42, "center", "0x2A1408FF")
        else if m.s.r > 0 then
            bold(st(worth(m.s.d, i)), 1500, y + 8, 150, 42, "center", "0x9A7FC8FF")
            opt("l" + st(i), l[i][0] + ": " + st(worth(m.s.d, i)), 1056, y, 600, 76, "lines")
        end if
        if m.s.b[i] >= 0 then bold(st(m.s.b[i]), 1660, y + 8, 160, 42, "center", "0x2A1408FF")
    end for
    tx("Total", 1070, 862, 420, 50, "left", "0x8D2434FF")
    bold(st(total(m.s.a)), 1500, 864, 150, 46, "center", "0x8D2434FF")
    bold(st(total(m.s.b)), 1660, 864, 160, 46, "center", "0x8D2434FF")
    setScore(total(m.s.a))
    ready()
end sub

sub choose(id as String)
    if id = "roll" then
        for i = 0 to 4
            if not m.s.k[i] then m.s.d[i] = Rnd(6)
        end for
        m.s.r = m.s.r + 1
        sfx("bap")
        say("")
        m.selId = "roll"
        if m.s.r = 3 then say("That's all your rolls. Choose a line.")
    else if id.Left(1) = "d" then
        i = Int(Val(id.Mid(1)))
        m.s.k[i] = not m.s.k[i]
        sfx("tap")
    else
        i = Int(Val(id.Mid(1)))
        m.s.a[i] = worth(m.s.d, i)
        sfx("catch")
        t = his()
        m.s.r = 0
        m.s.k = [false, false, false, false, false]
        m.selId = "roll"
        say(t)
        left = 0
        for each v in m.s.a
            if v < 0 then left = left + 1
        end for
        if left = 0 then
            a = total(m.s.a)
            b = total(m.s.b)
            setScore(a)
            if a > b then
                over("You win", st(a) + " to " + st(b) + ". Atticus says the dice are loose in your favor.")
            else if a < b then
                over("Atticus wins", st(b) + " to " + st(a) + ". He's going to mention it at breakfast.")
            else
                over("A tie", st(a) + " each. He wants to go again.")
            end if
            return
        end if
    end if
    show()
end sub

' Atticus keeps whatever he has most of, and takes the best line going
function his() as String
    d = []
    for i = 0 to 4: d.Push(Rnd(6)): end for
    for go = 1 to 2
        c = [0, 0, 0, 0, 0, 0, 0]
        for each n in d: c[n] = c[n] + 1: end for
        big = 1
        for n = 2 to 6
            if c[n] >= c[big] then big = n
        end for
        full = worth(d, 5) = 25 and m.s.b[5] < 0
        stairs = worth(d, 6) = 30 and m.s.b[6] < 0
        if not full and not stairs then
            for i = 0 to 4
                if d[i] <> big then d[i] = Rnd(6)
            end for
        end if
    end for
    pick = -1
    top = -999
    for i = 0 to 8
        if m.s.b[i] < 0 then
            v = worth(d, i)
            ' the odds and ends line is for emergencies
            w = v
            if i = 8 then w = v - 9
            if i < 4 then w = v - (i + 3) * 2 + 4
            if v = 0 then w = -5 - i
            if w > top then
                top = w
                pick = i
            end if
        end if
    end for
    m.s.b[pick] = worth(d, pick)
    m.s.h = d
    return "Atticus took " + st(m.s.b[pick]) + " for " + lines()[pick][0] + ". Your roll."
end function

sub cue(what as String, arg as Dynamic)
end sub
