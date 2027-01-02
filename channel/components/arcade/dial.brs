function about() as Object
    return { id: "dial", name: "Tune the Radio", unit: "Voices", back: "bg_dial.jpg", how: "There are voices hidden in the static. Left and right turn the dial a little, up and down turn it a lot." + Chr(10) + "When the words come clear, press OK to catch them, before the tubes burn down." }
end function

function voices() as Object
    return ["The soup is on the third stair. Do not ask about the second.", "This is the lighthouse. We have your shoes.", "Seven. Nine. Nine. Cat. Seven. Nine.", "Would the owner of the small coffin please come to the front desk.", "It is raining inside the clock again.", "Good evening from under the floor.", "Mother, if you can hear this, I have taken up the cello.", "The next train calls at Salem, Salem, and Salem.", "Attention all moths. The lamp is a trick.", "And now, an hour of somebody breathing.", "I have been on hold since 1911.", "Atticus, this is your hat. I am happy here.", "Do not adjust your set. Do not look behind it either.", "Today's weather: yes.", "We interrupt this broadcast to say hello to Tommy.", "The dentist will see you now. He has always seen you.", "Lost: one skeleton. Answers to Gerald.", "If you are receiving this, please put the kettle on.", "There is no such station. You are listening to no such station.", "Goodnight, all seven of you. Six. Goodnight, all six."]
end function

sub begin()
    m.say2 = voices()
    shuffle(m.say2)
    m.used = 0
    m.glow = []
    m.needle = slab(m.field, 960, 796, 610, 9, "0xA3202AFF")
    m.needle.scaleRotateCenter = [0, 4.5]
    spr("g_bub_gold", 90, 90, 915, 755)
    m.text = words(m.field, "", 160, 880, 1600, 54, "center")
    for i = 0 to 11: m.glow.Push(slab(m.field, 690 + i * 46, 600, 34, 26, "0x4A2C10FF")): end for
    m.bar = slab(m.field, 360, 975, 1200, 16, "0xFF9A35FF")
    m.f = 105
    m.night = 0
    m.t = 0.0
    m.busy = false
    setLives(4)
    band()
end sub

sub band()
    m.night = m.night + 1
    m.spots = []
    while m.spots.Count() < 3
        f = 57 + Rnd(96)
        ok = (Abs(f - m.f) > 9)
        for each s in m.spots
            if Abs(s.f - f) < 13 then ok = false
        end for
        if ok then
            m.spots.Push({ f: f, line: m.say2[m.used mod m.say2.Count()], off: false })
            m.used = m.used + 1
        end if
    end while
    m.full = 75.0 - m.night * 5
    if m.full < 35 then m.full = 35.0
    m.time = m.full
    m.width = 9.0 - m.night * 0.6
    if m.width < 4 then m.width = 4.0
    turn()
    say("Three voices out there tonight.")
end sub

sub turn()
    a = 3.14159 * (1.08 + 0.84 * (m.f - 55) / 100)
    m.needle.rotation = 0 - a
    garble()
end sub

' how well each is coming in, 0 to 1
function near() as Object
    best = { c: 0.0, s: invalid }
    for each s in m.spots
        if not s.off then
            c = 1 - Abs(s.f - m.f) / m.width
            if c > best.c then
                best.c = c
                best.s = s
            end if
        end if
    end for
    return best
end function

sub garble()
    b = near()
    line = "the sea, or something like it"
    if b.s <> invalid then line = b.s.line
    junk = "~.:- *"
    o = ""
    for i = 1 to Len(line)
        ch = Mid(line, i, 1)
        if b.c < 0.99 and ch <> " " and Rnd(100) / 100 > b.c * 0.95 then ch = Mid(junk, Rnd(6), 1)
        o = o + ch
    end for
    m.text.text = o
    n = Int(b.c * 12 + 0.5)
    for i = 0 to 11
        c = "0x4A2C10FF"
        if i < n then c = "0xFF7A20FF"
        if n >= 12 then c = "0x3FA050FF"
        m.glow[i].color = c
    end for
end sub

sub press(k as String)
    if m.busy then return
    d = 0
    if k = "left" then d = -1
    if k = "right" then d = 1
    if k = "down" then d = -6
    if k = "up" then d = 6
    if d <> 0 then
        m.f = m.f + d
        if m.f < 55 then m.f = 55
        if m.f > 155 then m.f = 155
        sfx("fizz")
        turn()
        return
    end if
    b = near()
    if b.s <> invalid and b.c > 0.99 then
        b.s.off = true
        sfx("win")
        setScore(m.score + 1)
        m.busy = true
        say("Got it, at " + st(m.f) + ".")
        later(3.2, "on")
    else
        if hurt("Only static. That's one tube gone.") then over("Off the air", "You caught " + st(m.score) + " voices.")
    end if
end sub

sub cue(what as String, arg as Dynamic)
    if what <> "on" then return
    m.busy = false
    left = 0
    for each s in m.spots
        if not s.off then left = left + 1
    end for
    if left = 0 then
        band()
    else
        m.time = m.time + 10
        if m.time > m.full then m.time = m.full
        garble()
        say(st(left) + " still out there.")
    end if
end sub

sub frame(dt as Float)
    if m.busy then return
    m.t = m.t + dt
    if m.t > 0.35 then
        m.t = 0
        garble()
    end if
    m.time = m.time - clk(dt)
    m.bar.width = 1200 * m.time / m.full
    if m.time <= 0 then
        m.time = m.full
        if hurt("The tubes went dark. Warming up some more.") then over("Off the air", "You caught " + st(m.score) + " voices.")
    end if
end sub
