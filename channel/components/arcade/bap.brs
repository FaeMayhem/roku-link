function about() as Object
    return { quick: true, id: "bap", name: "Bap!", unit: "Bapped", back: "game_room.jpg", how: "Ghosts keep popping out of the trunks. You're the paw. Arrows choose a trunk, OK baps." + Chr(10) + "Don't bap Kitten. She'll be upset." }
end function

sub begin()
    m.spots = []
    for i = 0 to 5
        x = 380 + (i mod 3) * 580
        y = 330
        if i > 2 then y = 740
        g = spr("petunia_normal", 190, 200, x - 95, y - 10)
        g.visible = false
        k = spr("yin_sit_r0", 300, 192, x - 140, y)
        k.visible = false
        spr("g_trunk", 320, 200, x - 160, y)
        m.spots.Push({ x: x, y: y, g: g, k: k, up: 0.0, going: 0, t: 0.0, kitten: false, who: "" })
    end for
    m.ring = spr("g_sel", 370, 250, 0, 0)
    m.paw = spr("g_paw", 250, 400, 0, -500)
    m.paw.visible = false
    m.at = 1
    m.wait = 1.0
    m.level = 0
    aim()
    setLives(5)
    say("Here they come.")
end sub

sub aim()
    p = m.spots[m.at]
    m.ring.translation = [p.x - 185, p.y - 22]
end sub

sub press(k as String)
    if k = "left" and m.at mod 3 > 0 then m.at = m.at - 1
    if k = "right" and m.at mod 3 < 2 then m.at = m.at + 1
    if k = "up" and m.at > 2 then m.at = m.at - 3
    if k = "down" and m.at < 3 then m.at = m.at + 3
    aim()
    if k <> "OK" then return
    p = m.spots[m.at]
    m.paw.visible = true
    m.paw.translation = [p.x - 110, p.y - 640]
    glide(m.paw, p.x - 110, p.y - 440, 0.09)
    later(0.16, "lift", p)
    if p.going = 0 or p.up < 0.25 then
        sfx("tap")
        return
    end if
    sfx("bap")
    p.going = -2
    if p.kitten then
        if hurt("That was Kitten! She slinks off without a word.") then over("Oh, Kitten", "You bapped " + st(m.score) + " ghosts first.")
        return
    end if
    p.g.uri = pic(p.who + "_surprised")
    setScore(m.score + 1)
    pop("g_star1", p.x, p.y - 90, 110)
    if m.score mod 10 = 0 then say("They're getting quicker.")
end sub

sub cue(what as String, arg as Dynamic)
    if what = "lift" then glide(m.paw, arg.x - 110, arg.y - 760, 0.14)
    if what = "lift" then later(0.16, "gone")
    if what = "gone" and m.tweens.Count() = 0 then m.paw.visible = false
end sub

sub frame(dt as Float)
    hard = m.score / 10
    m.wait = m.wait - dt
    if m.wait <= 0 then
        gap = 1.5 - hard * 0.13
        if gap < 0.55 then gap = 0.55
        m.wait = gap
        p = m.spots[Rnd(6) - 1]
        if p.going = 0 then
            p.going = 1
            stay = 3.0 - hard * 0.22
            if stay < 1.3 then stay = 1.3
            p.t = stay
            p.kitten = (m.score > 4 and Rnd(6) = 1)
            p.who = ["petunia", "atticus", "celandine"][Rnd(3) - 1]
            p.g.uri = pic(p.who + "_happy")
            p.g.visible = not p.kitten
            p.k.visible = p.kitten
        end if
    end if
    for each p in m.spots
        if p.going <> 0 then
            if p.going = 1 then
                p.up = p.up + dt * 5
                if p.up > 1 then p.up = 1
                p.t = p.t - dt
                if p.t <= 0 then
                    p.going = -1
                    if not p.kitten then
                        if hurt("One got away.") then
                            over("They got away", "You bapped " + st(m.score) + " ghosts.")
                            return
                        end if
                    end if
                end if
            else
                p.up = p.up + p.going * dt * 3
                if p.up <= 0 then
                    p.up = 0
                    p.going = 0
                    p.g.visible = false
                    p.k.visible = false
                end if
            end if
            p.g.translation = [p.x - 95, p.y - 5 - p.up * 158]
            p.k.translation = [p.x - 170, p.y + 5 - p.up * 140]
        end if
    end for
end sub
