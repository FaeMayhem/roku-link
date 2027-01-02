function about() as Object
    return { quick: true, id: "bones", name: "Put Him Back Together", unit: "Skeletons", back: "bg_lab.jpg", how: "You took the doctor's skeleton apart, and he's on his way back. Arrows choose where each bone goes, OK puts it there." + Chr(10) + "Left and right bones fit either side. A wrong guess costs you time." }
end function

function plan() as Object
    return [
        { k: "skull", x: 870, y: 160, w: 118, h: 110 }, { k: "ribcage", x: 870, y: 302, w: 142, h: 172 }, { k: "spine", x: 870, y: 430, w: 52, h: 98 }, { k: "pelvis", x: 870, y: 538, w: 142, h: 114 }
        { k: "humerus", x: 765, y: 300, w: 34, h: 140 }, { k: "humerus", x: 975, y: 300, w: 34, h: 140 }, { k: "forearm", x: 745, y: 440, w: 38, h: 130 }, { k: "forearm", x: 995, y: 440, w: 38, h: 130 }
        { k: "hand", x: 730, y: 552, w: 52, h: 84 }, { k: "hand", x: 1010, y: 552, w: 52, h: 84 }, { k: "femur", x: 815, y: 668, w: 44, h: 170 }, { k: "femur", x: 925, y: 668, w: 44, h: 170 }
        { k: "shin", x: 812, y: 832, w: 44, h: 152 }, { k: "shin", x: 928, y: 832, w: 44, h: 152 }, { k: "foot", x: 800, y: 950, w: 38, h: 88 }, { k: "foot", x: 940, y: 950, w: 38, h: 88 }
    ]
end function

sub begin()
    m.round = 0
    setLives(2)
    skeleton()
end sub

sub skeleton()
    wipe()
    m.round = m.round + 1
    m.slots = plan()
    for each s in m.slots
        s.full = false
        s.node = spr("n_" + s.k, s.w, s.h, s.x - s.w / 2, s.y - s.h / 2)
        s.node.blendColor = "0x0A0C12FF"
        s.node.opacity = 0.6
    end for
    words(m.field, "Next", 60, 180, 380, 50, "center")
    m.names = words(m.field, "", 60, 690, 380, 44, "center")
    m.ring = spr("g_sel", 190, 190, 0, 0)
    m.doc = spr("v_doctor-hunt", 190, 198, 1680, 162)
    m.order = range(m.slots.Count())
    shuffle(m.order)
    m.full = 70.0 - m.round * 7
    if m.full < 30 then m.full = 30.0
    m.time = m.full
    m.cur = 1
    m.piece = invalid
    m.busy = false
    deal()
    aim()
    say("Be quick. He's only in the next street.")
end sub

sub deal()
    if m.piece <> invalid then m.field.removeChild(m.piece)
    m.piece = invalid
    if m.order.Count() = 0 then return
    s = m.slots[m.order[0]]
    m.kind = s.k
    w = s.w * 1.7
    h = s.h * 1.7
    m.piece = spr("n_" + s.k, w, h, 250 - w / 2, 460 - h / 2)
    m.piece.scaleRotateCenter = [w / 2, h / 2]
    m.piece.rotation = (Rnd(12) - 6) * 0.25
    say2 = { skull: "the skull", ribcage: "the ribs", spine: "some spine", pelvis: "the hips", humerus: "an upper arm", forearm: "a forearm", hand: "a hand", femur: "a thigh bone", shin: "a shin", foot: "a foot" }
    m.names.text = say2[s.k]
end sub

sub aim()
    s = m.slots[m.cur]
    w = s.w + 44
    h = s.h + 36
    m.ring.width = w
    m.ring.height = h
    m.ring.translation = [s.x - w / 2, s.y - h / 2]
end sub

sub press(k as String)
    if m.busy then return
    if k <> "OK" then
        i = toward(m.slots, m.slots[m.cur].x, m.slots[m.cur].y, k)
        if i >= 0 then
            m.cur = i
            aim()
        end if
        return
    end if
    s = m.slots[m.cur]
    if s.full or s.k <> m.kind then
        m.time = m.time - 4
        sfx("smash")
        say(["That's not where that goes.", "He'd walk in circles.", "No. Although it's an improvement."][Rnd(3) - 1])
        return
    end if
    s.full = true
    s.node.blendColor = "0xFFFFFFFF"
    s.node.opacity = 1
    sfx("catch")
    m.order.Shift()
    ' the one you filled might have been the other side of the pair
    for i = 0 to m.order.Count() - 1
        if m.order[i] = m.cur then
            for j = 0 to m.slots.Count() - 1
                if m.slots[j].k = s.k and not m.slots[j].full then m.order[i] = j
            end for
        end if
    end for
    deal()
    if m.order.Count() = 0 then
        m.busy = true
        m.ring.visible = false
        setScore(m.score + 1)
        sfx("win")
        arc(m.slots[9].node, m.slots[9].x + 20, 250, 0.4, 0)
        arc(m.slots[7].node, m.slots[7].x + 10, 300, 0.4, 0)
        say("He's so pleased he waved. Act natural.")
        later(3.0, "next")
    end if
end sub

sub cue(what as String, arg as Dynamic)
    if what = "next" then skeleton()
end sub

sub frame(dt as Float)
    if m.busy then return
    m.time = m.time - clk(dt)
    k = m.time / m.full
    if k < 0 then k = 0
    m.doc.translation = [1310 + 380 * k, 162 + Sin(m.time * 6) * 5]
    if m.time <= 0 then
        m.busy = true
        if hurt("The doctor's back!") then
            over("You're dismissed", "You finished " + st(m.score) + " skeletons. He's counting the ribs.")
            return
        end if
        m.round = m.round - 1
        later(1.8, "next")
    end if
end sub
