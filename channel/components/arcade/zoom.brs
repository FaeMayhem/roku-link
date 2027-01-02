function about() as Object
    return { quick: true, id: "zoom", name: "Tommy's Zoomies", unit: "Yards", back: "bg_run.jpg", how: "It's three in the morning and Tommy has to run. OK or up to jump." + Chr(10) + "Vesalius is right behind. Catnip gives you a bit more room." }
end function

sub begin()
    m.wall = []
    i = 0
    for each n in [["petunia_normal", 150, 158], ["g_clock", 110, 130], ["atticus_normal", 150, 158], ["g_web", 130, 130], ["celandine_normal", 150, 158]]
        x = i * 480.0 + 300
        e = slab(m.field, 0, 0, 218, 228, "0xA3742EFF")
        r = slab(m.field, 0, 0, 190, 200, "0x2A1F30FF")
        m.wall.Push({ x: x, pic: spr(n[0], n[1], n[2], 0, 0), r: r, e: e, w: n[1], h: n[2] })
        i = i + 1
    end for
    m.things = []
    for j = 0 to 3
        m.things.Push({ on: false, x: 0.0, w: 0, h: 0, y: 0, good: false, node: spr("g_stool", 170, 150, -400, 0) })
    end for
    m.ves = reel(frames("ves_run_r", 6), 374, 240)
    m.tom = reel(frames("cat_run_r", 6), 374, 240)
    m.y = 0.0
    m.v = 0.0
    m.f = 0.0
    m.far = 0.0
    m.safe = 0.0
    m.back2 = -330.0
    m.gap = 1.2
    m.hold = 0.0
    setLives(3)
    say("Go!")
end sub

sub press(k as String)
    if k = "OK" or k = "up" then m.hold = 0.18
end sub

sub cue(what as String, arg as Dynamic)
end sub

sub frame(dt as Float)
    pace = 640 + m.far * 0.011
    if pace > 1250 then pace = 1250
    m.far = m.far + pace * dt
    n = Int(m.far / 110)
    if n <> m.score then
        m.score = n
        m.right.text = "Yards  " + st(n)
        if n mod 25 = 0 then tell()
    end if
    for each w in m.wall
        w.x = w.x - pace * 0.45 * dt
        if w.x < -260 then w.x = w.x + 2400
        w.r.translation = [w.x - 95, 300]
        w.e.translation = [w.x - 109, 286]
        w.pic.translation = [w.x - w.w / 2, 400 - w.h / 2]
    end for
    ' a press just before landing still counts
    if m.hold > 0 then
        m.hold = m.hold - dt
        if m.y <= 0 then
            m.v = 1330
            m.y = 1
            m.hold = 0
            sfx("hop")
        end if
    end if
    if m.y > 0 then
        m.v = m.v - 3300 * dt
        m.y = m.y + m.v * dt
        if m.y < 0 then m.y = 0
    end if
    m.f = m.f + dt * (11 + pace / 160)
    i = Int(m.f) mod 6
    if m.y > 0 then i = 0
    flip(m.tom, i, 480, 770 - m.y)
    m.tom.pics[i].opacity = 1
    if m.safe > 0 then
        m.safe = m.safe - dt
        if Int(m.safe * 10) mod 2 = 0 then m.tom.pics[i].opacity = 0.45
    end if
    near = -330 + (3 - m.lives) * 150
    m.back2 = m.back2 + (near - m.back2) * 2 * dt
    flip(m.ves, Int(m.f * 0.9) mod 6, m.back2, 770)
    m.gap = m.gap - dt
    if m.gap <= 0 then
        m.gap = (900 + Rnd(700)) / pace
        for each t in m.things
            if not t.on then
                t.on = true
                t.x = 1960
                t.good = (Rnd(6) = 1)
                k = [["g_stool", 170, 150, 993], ["g_books", 170, 130, 993], ["yin_loaf0", 250, 125, 985], ["gerald_ok0", 216, 101, 993], ["dish", 150, 66, 995]][Rnd(5) - 1]
                if t.good then k = ["p_sprig", 140, 80, 720]
                t.node.uri = pic(k[0])
                t.w = k[1]
                t.h = k[2]
                t.y = k[3] - k[2]
                t.node.width = t.w
                t.node.height = t.h
                t.node.visible = true
                exit for
            end if
        end for
    end if
    for each t in m.things
        if t.on then
            t.x = t.x - pace * dt
            t.node.translation = [t.x, t.y]
            if t.x < -300 then t.on = false
            if t.x < 740 and t.x + t.w > 590 then
                if t.good then
                    if m.y > 90 then
                        t.on = false
                        t.node.visible = false
                        sfx("catch")
                        if m.lives < 3 then setLives(m.lives + 1)
                        say("Catnip! Oh, he's gone.")
                    end if
                else if m.safe <= 0 and m.y < t.h - 46 then
                    m.safe = 1.3
                    sfx("hit")
                    if hurt(["Into the furniture!", "Smooth.", "He meant to do that."][Rnd(3) - 1]) then
                        over("Vesalius has him", "Tommy ran " + st(m.score) + " yards. They're both going round again.")
                        return
                    end if
                end if
            end if
        end if
    end for
end sub
