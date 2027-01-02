function about() as Object
    return { id: "seance", name: "Séance", unit: "Round", back: "bg_seance.jpg", how: "The candles light themselves, one after another. Light them again in the same order, with the arrows." + Chr(10) + "OK if you need to see it once more." }
end function

sub begin()
    m.c = []
    for each p in [["left", 460, 470], ["up", 880, 250], ["right", 1300, 470], ["down", 880, 660]]
        dark = spr("g_candle0", 160, 260, p[1], p[2])
        lit = spr("g_candle1", 160, 260, p[1], p[2])
        lit.visible = false
        m.c.Push({ k: p[0], dark: dark, lit: lit })
    end for
    m.ghost = spr("petunia_normal", 190, 200, 865, 300)
    m.ghost.visible = false
    spr("g_ball", 200, 218, 860, 470)
    m.seq = []
    m.peeks = 1
    setLives(3)
    m.busy = true
    later(0.8, "more")
end sub

sub show()
    m.busy = true
    m.at = 0
    gap = 0.72 - m.seq.Count() * 0.03
    if gap < 0.38 then gap = 0.38
    t = 0.3
    for each i in m.seq
        later(t, "lit", i)
        later(t + gap * 0.7, "dark", i)
        t = t + gap
    end for
    later(t + 0.1, "listen")
    say("Watch the candles.")
end sub

sub light(i as Integer, on as Boolean)
    m.c[i].lit.visible = on
    m.c[i].dark.visible = not on
    if on then sfx("n" + st(i))
end sub

sub cue(what as String, arg as Dynamic)
    if what = "more" then
        m.seq.Push(Rnd(4) - 1)
        show()
    else if what = "lit" then
        light(arg, true)
    else if what = "dark" then
        light(arg, false)
    else if what = "listen" then
        m.busy = false
        say("Now you.")
    else if what = "again" then
        show()
    else if what = "fade" then
        m.ghost.visible = false
    end if
end sub

sub press(k as String)
    if m.busy then return
    if k = "OK" then
        if m.peeks > 0 then
            m.peeks = m.peeks - 1
            show()
        else
            say("No more peeking this round.")
        end if
        return
    end if
    for i = 0 to 3
        if m.c[i].k = k then
            light(i, true)
            later(0.25, "dark", i)
            if m.seq[m.at] = i then
                m.at = m.at + 1
                if m.at = m.seq.Count() then finish()
            else
                m.busy = true
                for j = 0 to 3: light(j, false): end for
                if hurt("The candles blow out.") then
                    over("The line goes dead", "You held the circle for " + st(m.score) + " rounds.")
                else
                    later(1.4, "again")
                end if
            end if
            return
        end if
    end for
end sub

sub finish()
    m.busy = true
    m.peeks = 1
    setScore(m.score + 1)
    wait = 1.1
    if m.score mod 4 = 0 then
        who = ["petunia", "atticus", "celandine"][(m.score \ 4 - 1) mod 3]
        m.ghost.uri = pic(who + "_happy")
        m.ghost.visible = true
        m.ghost.translation = [865, 330]
        glide(m.ghost, 865, 130, 1.4)
        sfx("win")
        say(["Somebody came through. Petunia says hello.", "Atticus is here. He wants to know who moved his hat.", "Celandine says it's going to be a clear night."][(m.score \ 4 - 1) mod 3])
        later(2.8, "fade")
        wait = 3.0
    else
        say("The table hums.")
    end if
    later(wait, "more")
end sub

sub frame(dt as Float)
end sub
