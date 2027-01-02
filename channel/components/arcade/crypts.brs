' Three Crypts: clear the three towers by going one up or one down.
function about() as Object
    return { calm: true, id: "crypts", name: "Three Crypts", unit: "Cards", back: "bg_cloth.jpg", how: "Three towers of cards. Take any uncovered card that's one higher or one lower than the card at the bottom. Kings and aces are neighbors." + Chr(10) + "No clock. Turn a new card when you're stuck, and Undo as often as you like." }
end function

sub begin()
    tableStart()
    m.crypts = 0
    deal(0)
end sub

sub deal(total as Integer)
    d = deck52()
    p = []
    for i = 0 to 27: p.Push(d[i]): end for
    k = []
    for i = 28 to 50: k.Push(d[i]): end for
    m.s = { p: p, k: k, w: d[51], n: total, run: 0 }
    m.past = []
    say("Clear all three. Take your time.")
    show()
end sub

' row and place of each card, in half-cards across
function spot(i as Integer) as Object
    if i < 3 then return [0, 3 + i * 6]
    if i < 9 then return [1, [2, 4, 8, 10, 14, 16][i - 3]]
    if i < 18 then return [2, 1 + (i - 9) * 2]
    return [3, (i - 18) * 2]
end function

function covered(i as Integer) as Boolean
    a = spot(i)
    for j = 0 to 27
        if m.s.p[j] >= 0 then
            b = spot(j)
            if b[0] = a[0] + 1 and Abs(b[1] - a[1]) = 1 then return true
        end if
    end for
    return false
end function

function fits(c as Integer) as Boolean
    g = Abs(rankOf(c) - rankOf(m.s.w))
    return g = 1 or g = 12
end function

sub show()
    fresh()
    for i = 0 to 27
        c = m.s.p[i]
        if c >= 0 then
            a = spot(i)
            x = 129 + a[1] * 84
            y = 40 + a[0] * 92
            if covered(i) then
                im("k_pc_back", 150, 210, x, y)
            else
                cardAt(c, x, y)
                opt("c" + st(i), cardName(c), x, y, 150, 210)
            end if
        end if
    end for
    n = m.s.k.Count()
    for i = 0 to 2
        if n > i * 8 then im("k_pc_back", 150, 210, 700 - i * 8, 640 - i * 6)
    end for
    tx(st(n) + " left", 660, 866, 220, 38, "center", "0xF0E2C0FF")
    cardAt(m.s.w, 885, 640)
    if n > 0 then opt("draw", "Turn a card (" + st(n) + " left)", 700, 640, 150, 210, "draw")
    btn("hint", "Hint", 1180, 650, 260)
    if m.past.Count() > 0 then btn("undo", "Undo", 1180, 760, 260)
    if n = 0 and goodOne() < 0 then btn("new", "New crypts", 1480, 650, 300, "main")
    setScore(m.s.n)
    ready()
end sub

function goodOne() as Integer
    for i = 0 to 27
        if m.s.p[i] >= 0 and fits(m.s.p[i]) then
            if not covered(i) then return i
        end if
    end for
    return -1
end function

sub choose(id as String)
    if id = "draw" then
        keep()
        m.s.w = m.s.k.Pop()
        m.s.run = 0
        sfx("tap")
        say("")
        show()
        if m.s.k.Count() = 0 and goodOne() < 0 then say("Nothing fits and the pile's empty. Undo, or ask for new crypts.")
    else if id = "hint" then
        i = goodOne()
        if i >= 0 then
            say("Try the " + cardSay(m.s.p[i]) + ".")
        else if m.s.k.Count() > 0 then
            say("Nothing fits. Turn a card.")
        else
            say("There's nothing left to play here.")
        end if
    else if id = "new" then
        over("The crypts are shut", "You cleared " + st(m.s.n) + " cards and " + st(m.crypts) + " sets of crypts.")
    else
        i = Int(Val(id.Mid(1)))
        if not fits(m.s.p[i]) then
            sfx("no")
            say("The " + cardSay(m.s.p[i]) + " won't go on the " + cardSay(m.s.w) + ". One up or one down.")
            return
        end if
        keep()
        m.s.w = m.s.p[i]
        m.s.p[i] = -1
        m.s.n = m.s.n + 1
        m.s.run = m.s.run + 1
        sfx("n" + st(m.s.run mod 4))
        gone = true
        for each c in m.s.p
            if c >= 0 then gone = false
        end for
        if gone then
            m.crypts = m.crypts + 1
            sfx("win")
            t = m.s.n
            deal(t)
            say("All three open! Here are three more.")
            return
        end if
        if m.s.run = 5 then
            say("Five in a row. Petunia's impressed.")
        else if m.s.run = 9 then
            say("Nine in a row. She's put her tea down.")
        else
            say("")
        end if
        show()
        if m.s.k.Count() = 0 and goodOne() < 0 then say("Nothing fits and the pile's empty. Undo, or ask for new crypts.")
    end if
end sub

sub cue(what as String, arg as Dynamic)
end sub
