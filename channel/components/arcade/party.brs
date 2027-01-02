function about() as Object
    return { id: "party", name: "Who's the Ghost?", unit: "Found", back: "bg_party.jpg", how: "It's a costume party, and everyone came in a sheet. One of them isn't wearing a costume." + Chr(10) + "The mirror opens for a moment. Somebody has no reflection. Keep your eye on them." }
end function

sub begin()
    setLives(3)
    guests()
end sub

sub guests()
    wipe()
    n = 3 + m.score \ 2
    if n > 6 then n = 6
    m.count = n
    m.g = []
    m.mirror = []
    for i = 0 to n - 1
        x = spot(i)
        m.mirror.Push(spr("g_sheet", 152, 163, x - 76, 285))
        m.mirror[i].opacity = 0.75
        m.g.Push({ at: i, real: false, node: spr("g_sheet", 190, 204, x - 95, 660) })
    end for
    k = Rnd(n) - 1
    m.g[k].real = true
    m.mirror[k].visible = false
    m.drape = spr("g_drape", 1352, 400, 284, 78)
    m.arrow = spr("g_arrow", 90, 90, 0, 0)
    m.arrow.visible = false
    m.cur = 0
    m.busy = true
    look = 2.4 - m.score * 0.08
    if look < 1.1 then look = 1.1
    later(0.9, "open")
    later(0.9 + look, "close")
    m.swaps = 3 + m.score
    if m.swaps > 14 then m.swaps = 14
    m.pace = 0.62 - m.score * 0.03
    if m.pace < 0.26 then m.pace = 0.26
    later(1.6 + look, "swap")
    say("Look in the mirror.")
end sub

function spot(i as Integer) as Integer
    return 960 + Int((i - (m.count - 1) / 2) * 270)
end function

sub cue(what as String, arg as Dynamic)
    if what = "open" then
        glide(m.drape, 284, -400, 0.35)
        sfx("fizz")
    else if what = "close" then
        glide(m.drape, 284, 78, 0.25)
    else if what = "swap" then
        if m.swaps <= 0 then
            m.busy = false
            m.arrow.visible = true
            aim()
            say("Which one?  Left, right, OK.")
            return
        end if
        m.swaps = m.swaps - 1
        a = Rnd(m.count) - 1
        b = a
        while b = a: b = Rnd(m.count) - 1: end while
        t = m.g[a].at
        m.g[a].at = m.g[b].at
        m.g[b].at = t
        arc(m.g[a].node, spot(m.g[a].at) - 95, 660, m.pace, 60)
        arc(m.g[b].node, spot(m.g[b].at) - 95, 660, m.pace, -60)
        sfx("tap")
        later(m.pace + 0.08, "swap")
    else if what = "next" then
        guests()
    end if
end sub

sub aim()
    m.arrow.translation = [spot(m.cur) - 45, 555]
end sub

sub press(k as String)
    if m.busy then return
    if k = "left" and m.cur > 0 then m.cur = m.cur - 1
    if k = "right" and m.cur < m.count - 1 then m.cur = m.cur + 1
    aim()
    if k <> "OK" then return
    m.busy = true
    m.arrow.visible = false
    who = ["petunia", "atticus", "celandine"][Rnd(3) - 1]
    names = { petunia: "Petunia", atticus: "Atticus", celandine: "Celandine" }
    right = false
    for each g in m.g
        if g.real then
            g.node.uri = pic(who + "_happy")
            glide(g.node, spot(g.at) - 95, 560, 0.8)
            if g.at = m.cur then right = true
        end if
    end for
    if right then
        setScore(m.score + 1)
        sfx("win")
        say("It was " + names[who] + " all along.")
    else
        if hurt("That was somebody's uncle. " + names[who] + " is over there.") then
            over("The party's over", "You found " + st(m.score) + " ghosts.")
            return
        end if
    end if
    later(2.4, "next")
end sub

sub frame(dt as Float)
end sub
