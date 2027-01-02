function about() as Object
    return { quick: true, id: "dust", name: "Dust the Parlor", unit: "Cobwebs", back: "game_room.jpg", how: "Petunia is cleaning at midnight. Arrows go from cobweb to cobweb, OK three times to dust one." + Chr(10) + "When a cat stirs, stop. If you so much as twitch while an eye is open, you're it." }
end function

sub begin()
    m.cats = []
    for each p in [["yin", 240], ["cat", 770], ["ves", 1290]]
        r = reel([p[0] + "_sleep0", p[0] + "_sleep2", p[0] + "_up0", p[0] + "_big0"], 374, 187)
        z = spr("g_zzz", 90, 80, p[1] + 260, 720)
        b = spr("g_bang", 46, 82, p[1] + 160, 715)
        b.visible = false
        m.cats.Push({ n: p[0], x: p[1], r: r, z: z, b: b, state: "sleep", t: 0.0 })
    end for
    m.night = 0
    setLives(3)
    web()
end sub

sub web()
    m.night = m.night + 1
    if m.webs <> invalid and m.night > 1 then
        for each w in m.webs: m.field.removeChild(w.node): end for
    end if
    if m.night > 1 then
        m.field.removeChild(m.me)
        m.field.removeChild(m.tool)
    end if
    places = [[150, 330], [420, 200], [620, 420], [840, 180], [960, 420], [1160, 220], [1330, 430], [1560, 190], [1760, 380], [300, 560], [1480, 600], [1120, 600]]
    shuffle(places)
    m.webs = []
    n = 5 + m.night
    if n > 11 then n = 11
    for i = 0 to n - 1
        p = places[i]
        m.webs.Push({ x: p[0], y: p[1], hp: 3, off: false, node: spr("g_web", 150, 150, p[0] - 75, p[1] - 75) })
    end for
    m.left = n
    m.me = spr("petunia_normal", 190, 200, 0, 0)
    m.tool = spr("p_duster", 80, 134, 0, 0)
    m.x = 960
    m.y = 620
    m.at = -1
    place(0)
    for each c in m.cats: nod(c): end for
    say("Night " + st(m.night) + ". Quietly.")
end sub

sub place(secs as Float)
    if secs = 0 then
        m.me.translation = [m.x - 190, m.y - 90]
        m.tool.translation = [m.x - 60, m.y - 70]
    else
        glide(m.me, m.x - 190, m.y - 90, secs)
        glide(m.tool, m.x - 60, m.y - 70, secs)
    end if
end sub

sub nod(c as Object)
    c.state = "sleep"
    c.t = 2.2 + Rnd(50) / 10 - m.night * 0.15
    if c.t < 1.4 then c.t = 1.4
    c.z.visible = true
    c.b.visible = false
end sub

sub press(k as String)
    for each c in m.cats
        if c.state = "eye" then
            woke(c)
            return
        end if
    end for
    if k = "OK" then
        if m.at < 0 or m.webs[m.at].off then return
        w = m.webs[m.at]
        w.hp = w.hp - 1
        w.node.opacity = w.hp / 3
        arc(m.tool, m.x - 60, m.y - 70, 0.16, 34)
        sfx("fizz")
        if w.hp <= 0 then
            w.off = true
            sfx("catch")
            m.left = m.left - 1
            setScore(m.score + 1)
            if m.left = 0 then
                sfx("win")
                later(0.9, "web")
                say("Spotless. For now.")
            end if
        end if
        return
    end if
    i = toward(m.webs, m.x, m.y, k)
    if i < 0 then return
    m.at = i
    m.x = m.webs[i].x
    m.y = m.webs[i].y
    place(0.2)
end sub

sub woke(c as Object)
    c.state = "up"
    c.t = 1.5
    c.b.visible = false
    m.me.uri = pic("petunia_surprised")
    line = "Tommy's awake. Claws, teeth, the lot."
    if c.n = "yin" then line = "Kitten slinks off, deeply disappointed in you."
    if c.n = "ves" then line = "Vesalius sits on the duster."
    if hurt(line) then over("Everyone's up", "You dusted " + st(m.score) + " cobwebs.")
end sub

sub cue(what as String, arg as Dynamic)
    if what = "web" then web()
end sub

sub frame(dt as Float)
    for each c in m.cats
        c.t = c.t - dt
        i = 0
        if Int(c.t * 1.2) mod 2 = 0 then i = 1
        if c.state = "stir" then i = 1
        if c.state = "eye" then i = 2
        if c.state = "up" then i = 3
        flip(c.r, i, c.x, 800)
        if c.t <= 0 then
            if c.state = "sleep" then
                c.state = "stir"
                c.t = 0.9 - m.night * 0.05
                if c.t < 0.5 then c.t = 0.5
                c.z.visible = false
                c.b.visible = true
            else if c.state = "stir" then
                c.state = "eye"
                c.t = 1.2 + Rnd(12) / 10
            else
                if c.state = "up" then m.me.uri = pic("petunia_normal")
                nod(c)
            end if
        end if
    end for
end sub
