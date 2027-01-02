function about() as Object
    return { quick: true, id: "race", name: "Zoomies Race", unit: "Wins in a row", back: "bg_track.jpg", how: "Tommy against Vesalius, three laps. Tap left, right, left, right to run, and OK when it says POUNCE." + Chr(10) + "For two: one on the phone, one on the Roku remote. Whoever starts is Tommy." }
end function

sub begin()
    if m.streak = invalid then m.streak = 0
    m.score = m.streak
    m.two = false
    m.run = [lane("cat", 547), lane("ves", 757)]
    m.big = words(m.field, "", 0, 330, 1920, 130, "center")
    m.big.color = "0xFFCF4AFF"
    m.state = "set"
    m.pounce = 0.0
    m.wait = 3.5
    m.brain = 0.0
    setLives(0)
    later(0.3, "say", "Ready")
    later(1.2, "say", "Steady")
    later(2.2, "go")
end sub

function lane(n as String, y as Integer) as Object
    return { n: n, y: y, pics: reel(frames(n + "_run_r", 6), 374, 240), x: -20.0, v: 0.0, f: 0.0, lap: 1, last: "", sign: words(m.field, "Lap 1", 40, y + 20, 200, 40, "left") }
end function

sub cue(what as String, arg as Dynamic)
    if what = "say" then m.big.text = arg
    if what = "go" then
        m.state = "run"
        m.big.text = "Run!"
        sfx("win")
        later(0.9, "say", "")
    else if what = "end" then
        finish()
    end if
end sub

sub press(k as String)
    who = 0
    if m.top.from <> m.starter then
        who = 1
        if not m.two then
            m.two = true
            say("Vesalius is being played by somebody else now.")
        end if
    end if
    tap(m.run[who], k)
end sub

sub tap(r as Object, k as String)
    if m.state <> "run" then return
    if k = "OK" then
        if m.pounce > 0 then
            m.pounce = 0
            r.v = r.v + 420
            m.big.text = ""
            sfx("hop")
            if r.n = "cat" then say("Tommy pounces!") else say("Vesalius pounces!")
        else
            r.v = r.v * 0.6
        end if
    else if k = "left" or k = "right" then
        if k = r.last then
            r.v = r.v * 0.75
        else
            r.v = r.v + 92
        end if
        r.last = k
    end if
end sub

sub frame(dt as Float)
    if m.state = "run" then
        if not m.two then
            ' Vesalius on his own: steadier the more you win
            m.brain = m.brain - dt
            if m.brain <= 0 then
                v = m.run[1]
                m.brain = 0.23 - m.streak * 0.012 + Rnd(6) / 100
                if m.brain < 0.1 then m.brain = 0.1
                k = "left"
                if v.last = "left" then k = "right"
                if m.pounce > 0 and m.pounce < 0.75 and Rnd(5) = 1 then k = "OK"
                tap(v, k)
            end if
        end if
        m.wait = m.wait - dt
        if m.wait <= 0 then
            m.wait = 3.2 + Rnd(30) / 10
            m.pounce = 1.5
            m.big.text = "POUNCE!"
        end if
        if m.pounce > 0 then
            m.pounce = m.pounce - dt
            if m.pounce <= 0 then m.big.text = ""
        end if
    end if
    for i = 0 to 1
        r = m.run[i]
        r.v = r.v - r.v * 1.5 * dt
        r.x = r.x + r.v * dt
        r.f = r.f + dt * (r.v / 42)
        n = Int(r.f) mod 6
        if m.state = "set" then n = 2
        if r.x > 1380 and m.state = "run" then
            if r.lap = 3 then
                m.state = "won"
                m.winner = i
                sfx("win")
                m.big.text = "Tommy wins!"
                if i = 1 then m.big.text = "Vesalius wins!"
                later(2.2, "end")
            else
                r.lap = r.lap + 1
                r.sign.text = "Lap " + st(r.lap)
                r.x = -380
            end if
        end if
        flip(r.pics, n, r.x, r.y)
    end for
end sub

sub finish()
    if m.two then
        if m.winner = 0 then
            over("Tommy wins", "He'll be insufferable. Again?")
        else
            over("Vesalius wins", "He was never in doubt. Again?")
        end if
    else if m.winner = 0 then
        m.streak = m.streak + 1
        m.score = m.streak
        over("Tommy wins", "That's " + st(m.streak) + " in a row.")
    else
        n = m.streak
        m.streak = 0
        m.score = n
        over("Vesalius wins", "Your run of wins ends at " + st(n) + ".")
    end if
end sub
