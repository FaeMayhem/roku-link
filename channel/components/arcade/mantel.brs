function about() as Object
    return { quick: true, id: "mantel", name: "Cat on the Mantel", unit: "Saved", back: "bg_mantel.jpg", how: "Vesalius is clearing the mantel, one thing at a time. Left and right to get the cushion underneath." }
end function

sub begin()
    m.kinds = [["g_vase", 100, 130], ["g_clock", 110, 130], ["p_heart-jar", 76, 140], ["s_skull", 110, 110], ["p_candle", 110, 130], ["p_tea", 130, 110], ["g_books", 150, 115], ["p_eyeball-jar", 76, 140]]
    m.things = []
    for i = 0 to 4
        t = { lane: i, x: 300 + i * 330, node: spr("g_vase", 100, 130, 0, 0), y: 0.0, v: 0.0, state: "shelf", t: 0.0, w: 0, h: 0 }
        m.things.Push(t)
        stock(t)
    end for
    m.ves = { l: reel(frames("ves_l", 8), 374, 240), r: reel(frames("ves_r", 8), 374, 240), bl: reel(frames("ves_sit_l", 3), 374, 240), br: reel(frames("ves_sit_r", 3), 374, 240), x: 1200.0, goal: 1, state: "walk", t: 0.0, f: 0.0, dir: -1 }
    seat()
    m.me = { lane: 2, node: spr("petunia_normal", 190, 200, 0, 0) }
    m.pad = spr("g_cushion", 230, 90, 0, 0)
    m.me.node.translation = [960 - 95, 745]
    m.pad.translation = [960 - 115, 905]
    setLives(4)
    say("He's looking right at you.")
end sub

sub stock(t as Object)
    k = m.kinds[Rnd(m.kinds.Count()) - 1]
    t.node.uri = pic(k[0])
    t.w = k[1]
    t.h = k[2]
    t.node.width = t.w
    t.node.height = t.h
    t.y = 236 - t.h
    t.v = 0
    t.state = "shelf"
    t.node.rotation = 0
    t.node.scaleRotateCenter = [t.w / 2, t.h / 2]
    t.node.visible = true
    t.node.opacity = 1
    t.node.translation = [t.x - t.w / 2, t.y]
end sub

sub press(k as String)
    n = m.me.lane
    if k = "left" and n > 0 then n = n - 1
    if k = "right" and n < 4 then n = n + 1
    m.me.lane = n
    x = 300 + n * 330
    glide(m.me.node, x - 95, 745, 0.11)
    glide(m.pad, x - 115, 905, 0.11)
end sub

sub cue(what as String, arg as Dynamic)
    if what = "stock" then stock(arg)
    if what = "calm" then m.me.node.uri = pic("petunia_normal")
end sub

' he sits beside it, on whichever side he's coming from
sub seat()
    c = m.ves
    x = m.things[c.goal].x
    c.seat = x - 187 - 150
    if x < c.x + 187 then c.seat = x - 187 + 150
end sub

sub hideVes()
    for each k in ["l", "r", "bl", "br"]: flip(m.ves[k], -1, 0, 0): end for
end sub

sub frame(dt as Float)
    c = m.ves
    hard = m.score / 8
    if c.state = "walk" then
        aim = m.things[c.goal]
        x = c.seat
        pace = (330 + hard * 55) * dt
        gap = x - c.x
        if gap > 0 then c.dir = 1
        if gap < 0 then c.dir = -1
        c.f = c.f + dt * (13 + hard)
        hideVes()
        k = "r"
        if c.dir < 0 then k = "l"
        if Abs(gap) <= pace then
            c.x = x
            c.dir = 1
            if aim.x < c.x + 187 then c.dir = -1
            c.state = "sit"
            c.t = 0.5 - hard * 0.04
            if c.t < 0.18 then c.t = 0.18
        else
            c.x = c.x + Sgn(gap) * pace
        end if
        flip(c[k], Int(c.f) mod 8, c.x, 13)
    else
        c.t = c.t - dt
        k = "br"
        if c.dir < 0 then k = "bl"
        i = 1
        if c.t < 0.12 then i = 2
        hideVes()
        flip(c[k], i, c.x, 13)
        if c.t <= 0 then
            t = m.things[c.goal]
            if t.state = "shelf" then
                t.state = "fall"
                t.v = -140
                sfx("bap")
            end if
            c.state = "walk"
            tries = 0
            last = c.goal
            while tries < 12 and (c.goal = last or m.things[c.goal].state <> "shelf")
                c.goal = Rnd(5) - 1
                tries = tries + 1
            end while
            seat()
        end if
    end if
    for each t in m.things
        if t.state = "fall" then
            t.v = t.v + (620 + hard * 60) * dt
            t.y = t.y + t.v * dt
            t.node.rotation = t.node.rotation + dt * 1.6
            t.node.translation = [t.x - t.w / 2, t.y]
            if t.y + t.h > 900 and m.me.lane = t.lane then
                t.state = "gone"
                t.node.visible = false
                m.me.node.uri = pic("petunia_happy")
                later(0.5, "calm")
                sfx("catch")
                setScore(m.score + 1)
                later(1.4, "stock", t)
            else if t.y + t.h > 985 then
                t.state = "gone"
                t.node.visible = false
                sfx("smash")
                pop("g_smash", t.x, 960, 130)
                m.me.node.uri = pic("petunia_surprised")
                later(0.7, "calm")
                later(1.6, "stock", t)
                if hurt(["That was from Salem.", "He did that on purpose.", "Older than the house, that was.", "He's very pleased with himself."][Rnd(4) - 1]) then
                    over("The mantel is clear", "You saved " + st(m.score) + " things. Vesalius is asleep on the sofa.")
                    return
                end if
            end if
        end if
    end for
end sub
