function about() as Object
    return { quick: true, id: "bites", name: "Two Bites", unit: "Fed", back: "game_room.jpg", how: "Every cat wants a certain number of bites, and not one more. Press OK to whisk the dish away at the right moment." + Chr(10) + "Watch for sniffing. Sniffing doesn't count." }
end function

sub begin()
    m.cast = {}
    for each n in ["cat", "ves", "yin"]
        m.cast[n] = { l: reel(frames(n + "_l", 8), 374, 240), r: reel(frames(n + "_r", 8), 374, 240), eat: reel([n + "_eat0", n + "_eat1"], 374, 240) }
    end for
    m.dish = spr("dish", 150, 66, 620, 934)
    m.name = words(m.field, "", 1120, 330, 700, 60, "center")
    m.sign = words(m.field, "", 1120, 410, 700, 84, "center")
    m.sign.color = "0xF2C35AFF"
    setLives(3)
    guest()
end sub

sub guest()
    n = m.score
    who = ["cat", "yin", "ves"][n mod 3]
    if n > 5 then who = ["cat", "yin", "ves"][Rnd(3) - 1]
    m.want = 2
    if who = "yin" then m.want = 1
    if who = "ves" then m.want = 3
    if n > 8 and Rnd(3) = 1 then m.want = 1 + Rnd(4)
    m.who = who
    m.c = m.cast[who]
    m.name.text = "Tommy wants"
    if who = "ves" then m.name.text = "Vesalius wants"
    if who = "yin" then m.name.text = "Princess Pretty Paws wants"
    m.sign.text = ["one bite", "two bites", "three bites", "four bites", "five bites"][m.want - 1]
    m.state = "in"
    m.x = 1940.0
    m.f = 0.0
    m.bites = 0
    m.t = 0.0
    m.down = false
    m.dish.visible = true
    m.dish.translation = [620, 934]
    say("")
end sub

sub nextBeat()
    quick = 1 - m.score * 0.035
    if quick < 0.5 then quick = 0.5
    if m.down or m.beats = invalid then
        m.down = false
        m.sniff = (m.score > 1 and Rnd(3) = 1)
        m.t = (0.45 + Rnd(50) / 100) * quick
        m.beats = 1
    else if m.sniff then
        ' a dip of the nose that isn't a bite
        m.sniff = false
        m.dip = 0.14
        m.t = (0.4 + Rnd(40) / 100) * quick
    else
        m.down = true
        m.bites = m.bites + 1
        sfx("tap")
        m.t = 0.5 * quick
        if m.bites > m.want then
            m.state = "sick"
            miss(["One bite too many. That's going on the rug.", "Too much! Look at that face."][Rnd(2) - 1])
        end if
    end if
end sub

sub miss(why as String)
    m.state = "out"
    flip(m.c.eat, -1, 0, 0)
    if hurt(why) then
        over("Dinner's over", "You fed " + st(m.score) + " cats exactly right.")
        return
    end if
    glide(m.dish, -220, 934, 0.3)
end sub

sub press(k as String)
    if k <> "OK" then return
    if m.state <> "eat" then return
    if m.bites = m.want and not m.down then
        m.state = "out"
        flip(m.c.eat, -1, 0, 0)
        glide(m.dish, -220, 934, 0.25)
        sfx("catch")
        setScore(m.score + 1)
        pop("g_star1", 760, 840, 130)
        say(["Exactly right.", "And away.", "Perfect. Gone without a thank you."][Rnd(3) - 1])
    else if m.down then
        miss("There was still a nose in it!")
    else
        miss("Still hungry. You'll hear about this at 4 a.m.")
    end if
end sub

sub cue(what as String, arg as Dynamic)
end sub

sub frame(dt as Float)
    if m.state = "in" then
        m.x = m.x - 620 * dt
        m.f = m.f + dt * 15
        flip(m.c.l, Int(m.f) mod 8, m.x, 766)
        if m.x <= 660 then
            m.x = 660
            flip(m.c.l, -1, 0, 0)
            m.state = "eat"
            m.beats = invalid
            m.dip = 0
            m.down = false
            m.sniff = false
            nextBeat()
        end if
    else if m.state = "eat" then
        m.t = m.t - dt
        if m.dip > 0 then m.dip = m.dip - dt
        i = 1
        if m.down or m.dip > 0 then i = 0
        flip(m.c.eat, i, m.x, 766)
        if m.t <= 0 then nextBeat()
    else if m.state = "out" then
        m.x = m.x + 760 * dt
        m.f = m.f + dt * 17
        flip(m.c.r, Int(m.f) mod 8, m.x, 766)
        if m.x > 1940 then
            flip(m.c.r, -1, 0, 0)
            guest()
        end if
    end if
end sub
