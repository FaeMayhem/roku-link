function about() as Object
    return { id: "stars", name: "Celandine's Stars", unit: "Drawn", back: "bg_sky.jpg", how: "Celandine shows you a constellation. When it fades, draw it again: arrows go from star to star, OK joins them." + Chr(10) + "No hurry. Some of these she made up herself." }
end function

function charts() as Object
    return [
        { n: "The Plough", s: "Or the Big Dipper. She says both are fine.", p: [[420, 330], [600, 300], [740, 380], [870, 450], [900, 640], [1180, 650], [1230, 450]], l: [0, 1, 2, 3, 4, 5, 6, 3] }
        { n: "Cassiopeia", s: "A queen who went on about her looks.", p: [[480, 300], [700, 560], [940, 360], [1180, 620], [1420, 340]], l: [0, 1, 2, 3, 4] }
        { n: "The Top Hat", s: "Atticus asked for this one.", p: [[520, 720], [720, 720], [720, 320], [1160, 320], [1160, 720], [1360, 720]], l: [0, 1, 2, 3, 4, 5, 0] }
        { n: "Tommy's Tail", s: "Best seen just after he's knocked something over.", p: [[500, 760], [680, 700], [820, 560], [800, 380], [940, 260], [1120, 300], [1160, 440]], l: [0, 1, 2, 3, 4, 5, 6] }
        { n: "Orion", s: "He's been looking for that belt for years.", p: [[660, 240], [1160, 260], [1000, 500], [920, 530], [840, 560], [700, 820], [1180, 800]], l: [0, 1, 2, 3, 4, 0, 4, 5, 6, 2] }
        { n: "The Teacup", s: "It turns up at about four o'clock.", p: [[600, 340], [1100, 340], [1040, 680], [660, 680], [1320, 420], [1240, 600]], l: [0, 1, 2, 3, 0, 1, 4, 5, 2] }
        { n: "The Coffin", s: "Low in the west. Nobody's in it. She checked.", p: [[860, 200], [1060, 200], [1180, 400], [1060, 840], [860, 840], [740, 400]], l: [0, 1, 2, 3, 4, 5, 0] }
        { n: "The Bathtub", s: "Six hundred light years, and still warm.", p: [[460, 400], [1400, 400], [1300, 660], [580, 660], [520, 800], [1360, 800]], l: [4, 3, 0, 1, 2, 5, 2, 3] }
        { n: "The Moth", s: "It only comes out if you leave the lamp on.", p: [[940, 320], [940, 700], [600, 240], [480, 480], [700, 620], [1280, 240], [1400, 480], [1180, 620]], l: [0, 2, 3, 4, 1, 7, 6, 5, 0, 1] }
        { n: "Princess Pretty Paws", s: "Brightest when she's asleep.", p: [[700, 260], [780, 420], [1100, 420], [1180, 260], [1260, 600], [940, 820], [620, 600]], l: [0, 1, 2, 3, 4, 5, 6, 0] }
    ]
end function

sub begin()
    m.charts = charts()
    m.n = 0
    setLives(0)
    chart()
end sub

sub chart()
    wipe()
    m.g = m.charts[m.n]
    m.lines = []
    m.ghosts = []
    for i = 1 to m.g.l.Count() - 1
        a = m.g.p[m.g.l[i - 1]]
        b = m.g.p[m.g.l[i]]
        m.ghosts.Push(stroke(a[0], a[1], b[0], b[1], 7, "0xB9A8F0C0"))
    end for
    m.stars = []
    for each p in m.g.p
        m.stars.Push({ x: p[0], y: p[1], node: spr("g_star", 80, 80, p[0] - 40, p[1] - 40) })
    end for
    m.ring = spr("g_ring", 110, 110, 0, 0)
    m.ring.visible = false
    m.her = spr("celandine_normal", 190, 200, 80, 800)
    m.leg = 1
    m.slips = 0
    m.cur = m.g.l[0]
    m.busy = true
    m.done = false
    later(2.6 + m.g.l.Count() * 0.25, "hide")
    say("Look carefully.")
end sub

sub cue(what as String, arg as Dynamic)
    if what = "hide" then
        for each g in m.ghosts: g.visible = false: end for
        m.busy = false
        m.stars[m.g.l[m.leg - 1]].node.uri = pic("g_star1")
        m.ring.visible = true
        ring()
        say("Start from the bright one. Arrows, then OK.")
    else if what = "wink" then
        m.her.uri = pic("celandine_normal")
    end if
end sub

sub ring()
    s = m.stars[m.cur]
    m.ring.translation = [s.x - 55, s.y - 55]
end sub

sub press(k as String)
    if m.done then
        if k = "OK" then
            m.n = m.n + 1
            if m.n >= m.charts.Count() then
                over("The whole sky", "You've drawn every constellation she knows.")
            else
                chart()
            end if
        end if
        return
    end if
    if m.busy then return
    if k <> "OK" then
        i = toward(m.stars, m.stars[m.cur].x, m.stars[m.cur].y, k)
        if i >= 0 then
            m.cur = i
            sfx("tap")
        end if
        ring()
        return
    end if
    from = m.g.l[m.leg - 1]
    want = m.g.l[m.leg]
    if m.cur = from then
        ' a reminder
        m.busy = true
        for each g in m.ghosts: g.visible = true: end for
        m.ring.visible = false
        later(1.5, "hide")
        say("Like this.")
        return
    end if
    if m.cur <> want then
        m.slips = m.slips + 1
        sfx("no")
        m.her.uri = pic("celandine_surprised")
        later(0.9, "wink")
        say("Not that one, dear. OK on the bright star shows you again.")
        return
    end if
    a = m.stars[from]
    b = m.stars[want]
    stroke(a.x, a.y, b.x, b.y, 8, "0xFFDF8AE0")
    a.node.uri = pic("g_star")
    b.node.uri = pic("g_star1")
    sfx("n" + st(m.leg mod 4))
    m.leg = m.leg + 1
    if m.leg < m.g.l.Count() then return
    m.done = true
    m.ring.visible = false
    for each s in m.stars: s.node.uri = pic("g_star1"): end for
    m.her.uri = pic("celandine_happy")
    sfx("win")
    setScore(m.score + 1)
    words(m.field, m.g.n, 300, 100, 1320, 80, "center")
    say(m.g.s + "   OK for the next.")
end sub

sub frame(dt as Float)
end sub
