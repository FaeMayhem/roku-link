function about() as Object
    return { quick: true, id: "hat", name: "Hat Trick", unit: "Hats", back: "bg_grave.jpg", how: "The wind has Atticus's hat. Up and down to follow it. Stay level with the hat to gain on it, and mind the bats and branches." }
end function

function ly(n as Integer) as Integer
    return 250 + n * 150
end function

sub begin()
    m.stones = []
    for i = 0 to 5
        m.stones.Push({ x: i * 380.0, node: spr("g_grave" + st(i mod 4), 150, 150, i * 380, 850) })
    end for
    m.bald = spr("g_bald", 190, 200, 0, 0)
    m.won = spr("atticus_happy", 190, 200, 0, 0)
    m.won.visible = false
    m.hat = spr("g_hat", 136, 90, 0, 0)
    m.hat.scaleRotateCenter = [68, 45]
    m.foes = []
    for i = 0 to 5
        n = spr("g_bat", 140, 90, -300, 0)
        m.foes.Push({ on: false, x: 0.0, lane: 0, node: n, w: 140 })
    end for
    m.me = { lane: 2, y: ly(2) * 1.0, hit: 0.0 }
    m.gap = 900.0
    m.lane = 2
    m.hy = ly(2) * 1.0
    m.gust = 1.5
    m.spawn = 1.5
    m.t = 0.0
    m.rest = 0.0
    setLives(3)
    say("After it!")
end sub

sub press(k as String)
    if k = "up" and m.me.lane > 0 then m.me.lane = m.me.lane - 1
    if k = "down" and m.me.lane < 4 then m.me.lane = m.me.lane + 1
end sub

sub cue(what as String, arg as Dynamic)
    if what = "gust" then
        m.won.visible = false
        m.bald.visible = true
        m.hat.visible = true
        m.gap = 940
        m.rest = 0
        say("And there it goes again.")
        sfx("fizz")
    end if
end sub

sub frame(dt as Float)
    m.t = m.t + dt
    hard = m.score
    pace = 560 + hard * 45
    for each s in m.stones
        s.x = s.x - pace * 0.8 * dt
        if s.x < -200 then s.x = s.x + 2280
        s.node.translation = [s.x, 850]
    end for
    if m.me.hit > 0 then m.me.hit = m.me.hit - dt
    m.me.y = m.me.y + (ly(m.me.lane) - m.me.y) * 12 * dt
    y = m.me.y + Sin(m.t * 5) * 7
    m.bald.translation = [205, y - 105]
    m.won.translation = [205, y - 105]
    m.bald.opacity = 1
    if m.me.hit > 0 and Int(m.t * 10) mod 2 = 0 then m.bald.opacity = 0.4
    if m.rest > 0 then return
    m.gust = m.gust - dt
    if m.gust <= 0 then
        m.gust = 1.9 - hard * 0.08 + Rnd(10) / 10
        if m.gust < 0.8 then m.gust = 0.8
        n = m.lane
        while n = m.lane: n = Rnd(5) - 1: end while
        m.lane = n
    end if
    m.hy = m.hy + (ly(m.lane) - m.hy) * 5 * dt
    if Abs(m.hy - m.me.y) < 80 and m.me.hit <= 0 then
        m.gap = m.gap - 185 * dt
    else
        m.gap = m.gap + (70 + hard * 9) * dt
    end if
    m.hat.translation = [300 + m.gap, m.hy - 45 + Sin(m.t * 7) * 10]
    m.hat.rotation = Sin(m.t * 3.3) * 0.6
    if m.gap < 90 then
        setScore(m.score + 1)
        sfx("win")
        m.hat.visible = false
        m.bald.visible = false
        m.won.visible = true
        m.rest = 1
        for each f in m.foes
            f.on = false
            f.node.translation = [-300, 0]
        end for
        say("Got it. Dignity restored.")
        later(1.8, "gust")
        return
    else if m.gap > 1500 then
        m.gap = 760
        if hurt("It blew clean over the wall. Luckily he has a spare.") then
            over("Bareheaded", "You caught it " + st(m.score) + " times. He'd rather nobody mentioned this.")
            return
        end if
    end if
    m.spawn = m.spawn - dt
    if m.spawn <= 0 then
        m.spawn = 1.25 - hard * 0.06
        if m.spawn < 0.55 then m.spawn = 0.55
        for each f in m.foes
            if not f.on then
                f.on = true
                f.x = 1950
                f.lane = Rnd(5) - 1
                f.w = 140
                f.node.uri = pic("g_bat")
                f.node.height = 90
                if Rnd(3) = 1 then
                    f.w = 210
                    f.node.uri = pic("g_branch")
                    f.node.height = 115
                end if
                f.node.width = f.w
                exit for
            end if
        end for
    end if
    for each f in m.foes
        if f.on then
            f.x = f.x - pace * dt
            f.node.translation = [f.x, ly(f.lane) - 45 + Sin(m.t * 9 + f.lane) * 9]
            if f.x < -240 then f.on = false
            if m.me.hit <= 0 and f.x < 350 and f.x + f.w > 245 and Abs(ly(f.lane) - m.me.y) < 78 then
                m.me.hit = 1.1
                m.gap = m.gap + 260
                sfx("hit")
                say(["Right in the sheet.", "Ow. Excuse me.", "He's fine. He's already dead."][Rnd(3) - 1])
            end if
        end if
    end for
end sub
