function about() as Object
    return { id: "night", name: "The Night Shift", unit: "Nights", back: "bg_shelf.jpg", how: "You're minding the collection. Learn the shelves. When the lights go out, a ghost will move one thing." + Chr(10) + "Arrows to the place that's different, then OK. If you've looked long enough, OK puts the lights out." }
end function

sub begin()
    m.pool = [["s_heart", 110, 110], ["s_brain", 116, 116], ["s_skull", 116, 116], ["p_heart-jar", 86, 158], ["p_eyeball-jar", 86, 158], ["p_hand-bones", 98, 158], ["p_raven-perched", 150, 154], ["p_tea", 140, 118], ["p_candle", 126, 149], ["p_cake", 140, 121], ["p_case", 150, 110], ["g_vase", 122, 158], ["g_clock", 132, 156], ["g_books", 170, 130], ["p_nipjar", 118, 150], ["g_ball", 140, 153], ["g_hat", 150, 99], ["g_bottle0", 96, 147], ["g_bottle1", 96, 147], ["g_bottle3", 96, 147], ["p_scope", 170, 98], ["p_yarn", 84, 84]]
    setLives(3)
    shelf()
end sub

sub shelf()
    wipe()
    m.slots = []
    for r = 0 to 2
        for c = 0 to 5
            m.slots.Push({ x: 260 + c * 280, y: 368 + r * 260 - 70, base: 370 + r * 260, k: -1, node: invalid })
        end for
    end for
    bag = range(m.pool.Count())
    shuffle(bag)
    order = range(18)
    shuffle(order)
    n = 5 + m.score
    if n > 15 then n = 15
    for i = 0 to n - 1
        stand(order[i], bag[i])
    end for
    m.spare = bag[n]
    m.full = order[Rnd(n) - 1]
    m.empty = order[n + Rnd(18 - n) - 1]
    m.ring = spr("g_sel", 230, 220, 0, 0)
    m.ring.visible = false
    m.ghost = spr("petunia_happy", 190, 200, 865, 480)
    m.ghost.visible = false
    m.black = slab(m.field, 0, 0, 1920, 1080, "0x050408FF")
    m.black.visible = false
    m.cur = 7
    m.state = "look"
    m.t = 5.0 + n * 0.6
    say("Learn the shelves.")
end sub

sub stand(i as Integer, k as Integer)
    s = m.slots[i]
    p = m.pool[k]
    if s.node = invalid then s.node = spr(p[0], p[1], p[2], 0, 0)
    s.k = k
    s.node.uri = pic(p[0])
    s.node.width = p[1]
    s.node.height = p[2]
    s.node.visible = true
    s.node.translation = [s.x - p[1] / 2, s.base - p[2]]
end sub

sub lightsOut()
    m.state = "dark"
    m.black.visible = true
    sfx("no")
    say("Something giggles.")
    later(0.8, "move")
    later(1.5, "on")
end sub

sub cue(what as String, arg as Dynamic)
    if what = "move" then
        a = m.slots[m.full]
        m.alt = -1
        n = Rnd(4)
        if n = 1 then
            a.node.visible = false
            m.spot = m.full
            m.truth = "It's gone. Petunia's wearing it."
        else if n = 2 then
            k = m.spare
            stand(m.full, k)
            m.spot = m.full
            m.truth = "That wasn't there before."
        else if n = 3 then
            stand(m.empty, m.spare)
            m.spot = m.empty
            m.truth = "One more than there was."
        else
            stand(m.empty, a.k)
            a.node.visible = false
            m.spot = m.empty
            m.alt = m.full
            m.truth = "It moved. They always move."
        end if
        ' anything new has to go behind the dark and the ring
        for each n2 in [m.ring, m.ghost, m.black]
            m.field.removeChild(n2)
            m.field.appendChild(n2)
        end for
    else if what = "on" then
        m.black.visible = false
        m.ring.visible = true
        m.state = "pick"
        aim()
        say("What's different?")
    else if what = "next" then
        shelf()
    end if
end sub

sub aim()
    s = m.slots[m.cur]
    m.ring.translation = [s.x - 115, s.base - 196]
end sub

sub press(k as String)
    if m.state = "look" then
        if k = "OK" then lightsOut()
        return
    end if
    if m.state <> "pick" then return
    if k = "left" and m.cur mod 6 > 0 then m.cur = m.cur - 1
    if k = "right" and m.cur mod 6 < 5 then m.cur = m.cur + 1
    if k = "up" and m.cur > 5 then m.cur = m.cur - 6
    if k = "down" and m.cur < 12 then m.cur = m.cur + 6
    aim()
    if k <> "OK" then return
    m.state = "told"
    ok = (m.cur = m.spot or m.cur = m.alt)
    m.cur = m.spot
    aim()
    s = m.slots[m.spot]
    m.ghost.visible = true
    m.ghost.translation = [s.x - 95, s.base - 330]
    glide(m.ghost, s.x - 95, s.base - 400, 0.8)
    if ok then
        setScore(m.score + 1)
        sfx("win")
        say("Yes. " + m.truth)
    else
        if hurt("No, over here. " + m.truth) then
            over("You're let go", "You lasted " + st(m.score) + " nights. The ghosts gave you a reference.")
            return
        end if
    end if
    later(2.6, "next")
end sub

sub frame(dt as Float)
    if m.state = "look" then
        m.t = m.t - dt
        if m.t <= 0 then lightsOut()
    end if
end sub
