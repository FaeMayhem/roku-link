' Madame Verdigris, a clockwork doll of a fortune teller in a glass box. She has her own brain (oracle.json and sky.brs),
' and she'll also read out whatever the phone sends her.
' ask = "fortune", "one", "three", "deal3" (deal, then wait for the phone to send the reading), "stars",
'       "sign:4", "voice:off", "wait", "ask:some words", "say:some words", "hush"
sub init()
    m.words = ParseJson(ReadAsciiFile("pkg:/components/arcade/oracle.json"))
    m.prefs = CreateObject("roRegistrySection", "prefs")
    m.sign = -1
    if m.prefs.Exists("sign") then m.sign = Int(Val(m.prefs.Read("sign")))
    m.chart = invalid
    if m.prefs.Exists("born") then readBirth(m.prefs.Read("born"))
    m.loud = true
    if m.prefs.Exists("voice") then m.loud = (m.prefs.Read("voice") <> "off")
    m.back = pict(m.top, "", 1920, 1080, 0, 0)
    m.back.uri = "pkg:/images/bg_oracle.jpg"
    m.bust = pict(m.top, "o_bust", 400, 290, 275, 512)
    m.bust.scaleRotateCenter = [200, 290]
    m.skull = m.top.CreateChild("Group")
    m.skull.translation = [305, 158]
    m.skull.scaleRotateCenter = [170, 350]
    pict(m.skull, "o_hair", 340, 420, 0, 0)
    pict(m.skull, "o_mouth", 340, 420, 0, 0)
    m.eyes = pict(m.skull, "o_eyes", 340, 420, 0, 0)
    m.look = 0
    m.jaw = pict(m.skull, "o_jaw", 340, 420, 0, 0)
    pict(m.skull, "o_head", 340, 420, 0, 0)
    m.lids = pict(m.skull, "o_lids", 340, 420, 0, 0)
    m.lids.visible = false
    m.glow = pict(m.top, "o_glow", 420, 420, 265, 490)
    m.glow.opacity = 0
    m.ball = pict(m.top, "g_ball", 180, 196, 385, 606)
    pict(m.top, "o_hands", 960, 1080, 0, 0)
    pict(m.top, "o_front", 960, 1080, 0, 0)
    m.bulbs = [pict(m.top, "o_bulbs0", 960, 1080, 0, 0), pict(m.top, "o_bulbs1", 960, 1080, 0, 0)]
    m.bulbs[1].visible = false
    pict(m.top, "o_panel", 900, 920, 960, 50)
    m.table = m.top.CreateChild("Group")
    m.body = writing(m.top, "", 1020, 300, 780, 46, "center", "0x2A1408FF")
    m.body.wrap = true
    m.foot = writing(m.top, "", 960, 994, 900, 27, "center", "0xC9BCA0FF")
    m.foot2 = writing(m.top, "", 960, 1030, 900, 27, "center", "0x8A7C66FF")
    m.cards = []
    m.drawn = []
    m.kind = ""
    m.full = ""
    m.shown = 0.0
    m.serial = 0
    m.mode = "idle"
    m.pick = false
    m.t = 0
    m.hold = 0
    m.wait = 0
    m.after = ""
    m.arg = ""
    m.sounds = {}
    m.voice = m.top.CreateChild("Voice")
    m.voice.observeField("voices", "onVoices")
    m.voice.control = "RUN"
    m.idle = CreateObject("roTimespan")
    m.ticker = m.top.CreateChild("Timer")
    m.ticker.duration = 0.05
    m.ticker.repeat = true
    m.ticker.observeField("fire", "onTick")
    m.ticker.control = "start"
    m.nap = m.top.CreateChild("Timer")
    m.nap.duration = 420
    m.nap.observeField("fire", "onNap")
    hints()
    speak(one(m.words.greet), "talk")
end sub

function pict(parent as Object, name as String, w as Dynamic, h as Dynamic, x as Dynamic, y as Dynamic) as Object
    p = parent.CreateChild("Poster")
    p.loadSync = true
    p.width = w
    p.height = h
    p.translation = [x, y]
    if name <> "" then p.uri = "pkg:/images/" + name + ".png"
    return p
end function

function writing(parent as Object, t as String, x as Dynamic, y as Dynamic, w as Dynamic, size as Integer, align as String, c as String) as Object
    l = parent.CreateChild("Label")
    l.font = face(size)
    l.text = t
    l.width = w
    l.translation = [x, y]
    l.horizAlign = align
    l.color = c
    return l
end function

function face(size as Integer) as Object
    f = CreateObject("roSGNode", "Font")
    f.uri = "pkg:/fonts/fell.ttf"
    f.size = size
    return f
end function

function one(a as Object) as Dynamic
    return a[Rnd(a.Count()) - 1]
end function

function num(n as Dynamic) as String
    return Str(Int(n)).Trim()
end function

sub sfx(n as String)
    if m.sounds[n] = invalid then
        a = m.top.CreateChild("SoundEffect")
        a.uri = "pkg:/sounds/" + n + ".wav"
        m.sounds[n] = a
    end if
    m.sounds[n].control = "play"
end sub

sub hints()
    if m.pick then
        m.foot.text = "Left and right to find yours, then OK"
        m.foot2.text = ""
    else
        m.foot.text = "OK  a fortune      Left  one card      Right  three cards      Up  your stars"
        m.foot2.text = "Or ask her anything, from the Fortune tab on your phone"
        if m.sign >= 0 then m.foot2.text = "Down  change your sign      Ask her anything from your phone"
    end if
end sub

' ---- talking ----
' kind is talk, ticket, cards, sky or care; it decides what else is on the paper and how big the words are
sub speak(t as String, kind as String)
    if t.Len() > 640 then t = t.Left(637) + "..."
    m.kind = kind
    m.full = t
    m.shown = 0.0
    m.mode = "talk"
    m.serial = m.serial + 1
    top = 120
    size = 50
    tall = 760
    if t.Len() > 190 then size = 44
    if t.Len() > 340 then size = 38
    if kind = "cards" then
        top = 530
        tall = 400
        size = 40
        if t.Len() > 170 then size = 36
        if t.Len() > 300 then size = 31
        if t.Len() > 420 then size = 27
    else if kind = "sky" then
        top = 462
        tall = 480
        size = 40
        if t.Len() > 300 then size = 36
        if t.Len() > 430 then size = 32
        if t.Len() > 560 then size = 29
    else if kind = "ticket" then
        top = 400
        tall = 210
        size = 42
        if t.Len() > 80 then size = 36
    end if
    if m.prefs.Exists("big") and m.prefs.Read("big") = "on" then
        ' as big as will still fit on the paper
        for i = 1 to 5
            if ((t.Len() * (size + 4) * 0.46) \ 760 + 2) * (size + 4) * 1.42 < tall then size = size + 4
        end for
    end if
    m.body.font = face(size)
    m.body.lineSpacing = size \ 5
    m.body.width = 780
    x = 1020
    if kind = "ticket" then
        m.body.width = 450
        x = 1185
    end if
    m.body.height = tall
    m.body.vertAlign = "center"
    m.body.translation = [x, top]
    m.body.text = ""
    if m.loud then m.voice.say = t else m.voice.say = ""
    tellPhone()
end sub

sub tellPhone()
    c = []
    for each d in m.drawn
        c.Push({ name: d.name, rev: d.rev })
    end for
    o = { id: "oracle", name: "Madame Verdigris", phase: m.mode, score: 0, best: 0, lives: 0, line: m.full, n: m.serial, kind: m.kind, cards: c, voice: m.loud, sign: m.sign, born: (m.chart <> invalid), voices: m.voice.voices, voicename: setting("voicename", ""), speed: setting("speed", "slow") }
    if m.mode = "wait" or m.kind = "sky" then o.sky = skyWords()
    m.top.info = FormatJson(o)
    m.nap.control = "stop"
    m.nap.control = "start"
    m.idle.Mark()
end sub

function setting(k as String, d as String) as String
    if m.prefs.Exists(k) then return m.prefs.Read(k)
    return d
end function

' stop and think a moment, then do it
sub ponder(what as String, arg as String)
    if m.mode = "wait" then m.wait = 0
    m.voice.say = ""
    clearTable()
    m.body.text = ""
    m.full = ""
    m.pick = false
    hints()
    m.mode = "think"
    m.hold = 26
    m.after = what
    m.arg = arg
    sfx("n" + num(Rnd(4) - 1))
end sub

sub clearTable()
    while m.table.getChildCount() > 0
        m.table.removeChild(m.table.getChild(0))
    end while
    m.cards = []
    m.drawn = []
end sub

' a birth: day number, seconds, latitude, longitude, whether the time's known. It never leaves this Roku.
sub readBirth(t as String)
    m.chart = invalid
    a = t.Split(",")
    if a.Count() < 5 then return
    b = []
    for each x in a: b.Push(Val(x)): end for
    m.chart = chartOf(b)
    m.sign = Int(m.chart.at.sun / 30)
end sub

' ---- what she's been asked for ----
sub onAsk()
    a = m.top.ask
    if a = "fortune" or a = "one" or a = "three" or a = "deal3" or a = "stars" then
        ponder(a, "")
    else if a.Left(4) = "ask:" then
        ponder("ask", a.Mid(4))
    else if a.Left(4) = "say:" then
        t = a.Mid(4).Trim()
        if t <> "" then
            k = "talk"
            if m.cards.Count() > 0 and m.mode = "wait" then k = "cards"
            if k = "talk" then clearTable()
            m.pick = false
            hints()
            speak(t, k)
        end if
    else if a = "wait" then
        clearTable()
        m.body.text = ""
        m.voice.say = ""
        m.full = ""
        m.mode = "wait"
        m.wait = 600
        tellPhone()
    else if a.Left(5) = "born:" then
        t = a.Mid(5)
        if t = "" then
            m.prefs.Delete("born")
            m.chart = invalid
        else
            m.prefs.Write("born", t)
            readBirth(t)
            m.prefs.Write("sign", num(m.sign))
        end if
        m.prefs.Flush()
        hints()
        tellPhone()
    else if a.Left(5) = "sign:" then
        m.sign = Int(Val(a.Mid(5)))
        m.prefs.Write("sign", num(m.sign))
        m.prefs.Flush()
        hints()
        tellPhone()
    else if a.Left(3) = "as:" or a.Left(6) = "speed:" then
        ' try on a voice, or a speed, and say something in it
        k = "speed"
        if a.Left(3) = "as:" then k = "voicename"
        m.prefs.Write(k, a.Mid(a.Instr(":") + 1))
        m.prefs.Write("voice", "on")
        m.prefs.Flush()
        m.loud = true
        m.voice.tune = "go"
        clearTable()
        m.pick = false
        hints()
        speak(fresh(["How's this? I can be somebody else if you'd rather.", "Testing. One, two, kidneys.", "Is that clearer, dear? I've had my gears oiled."]), "talk")
    else if a.Left(6) = "voice:" then
        m.loud = (a.Mid(6) = "on")
        m.prefs.Write("voice", a.Mid(6))
        m.prefs.Flush()
        if not m.loud then m.voice.say = ""
        tellPhone()
    end if
end sub

' the Roku has told us which voices it's got
sub onVoices()
    tellPhone()
end sub

sub onHush()
    m.voice.say = "(off)"
    m.ticker.control = "stop"
end sub

sub onNap()
    m.top.done = true
end sub

sub onKey()
    k = m.top.key
    if m.pick then
        if k = "left" then m.sign = (m.sign + 11) mod 12
        if k = "right" then m.sign = (m.sign + 1) mod 12
        if k = "OK" or k = "play" then
            m.prefs.Write("sign", num(m.sign))
            m.prefs.Flush()
            ponder("stars", "")
        else
            sfx("tap")
            showPick()
        end if
        return
    end if
    if k = "OK" or k = "play" then
        ponder("fortune", "")
    else if k = "left" then
        ponder("one", "")
    else if k = "right" then
        ponder("three", "")
    else if k = "up" then
        ponder("stars", "")
    else if k = "down" then
        askSign()
    end if
end sub

sub askSign()
    clearTable()
    m.voice.say = ""
    m.mode = "idle"
    m.pick = true
    if m.sign < 0 then m.sign = 0
    hints()
    showPick()
end sub

sub showPick()
    clearTable()
    m.full = "Which one are you?"
    m.body.text = ""
    writing(m.table, "Which one are you?", 1020, 130, 780, 48, "center", "0x2A1408FF")
    w = 440
    pict(m.table, "o_wheel", w, w, 1410 - w / 2, 240)
    a = (m.sign * 30 + 15) * 0.0174533
    pict(m.table, "pl_mark", 78, 78, 1410 - 186 * Cos(a) - 39, 460 + 186 * Sin(a) - 39)
    writing(m.table, signs()[m.sign], 1020, 730, 780, 84, "center", "0x8D2434FF")
    writing(m.table, signDays()[m.sign], 1020, 840, 780, 38, "center", "0x2A1408FF")
    tellPhone()
end sub

function signDays() as Object
    return ["March 21 to April 19", "April 20 to May 20", "May 21 to June 20", "June 21 to July 22", "July 23 to August 22", "August 23 to September 22", "September 23 to October 22", "October 23 to November 21", "November 22 to December 21", "December 22 to January 19", "January 20 to February 18", "February 19 to March 20"]
end function

' ---- doing it ----
sub perform(what as String, arg as String)
    if what = "fortune" then
        pict(m.table, "o_ticket", 560, 250, 1130, 380)
        writing(m.table, "Your fortune", 1020, 250, 780, 58, "center", "0x8D2434FF")
        writing(m.table, "No. " + num(1000 + Rnd(8999)), 1020, 670, 780, 32, "center", "0x8A6428FF")
        sfx("hop")
        speak(fresh(m.words.fortunes), "ticket")
    else if what = "one" then
        deal(1)
        speak(cardWords(m.drawn[0]), "cards")
    else if what = "three" then
        deal(3)
        speak(threeWords(), "cards")
    else if what = "deal3" then
        deal(3)
        m.mode = "wait"
        m.wait = 600
        m.serial = m.serial + 1
        tellPhone()
    else if what = "stars" then
        if m.sign < 0 then
            askSign()
        else
            speak(stars(), "sky")
        end if
    else
        answer(arg)
    end if
end sub

' a line she hasn't just used
function fresh(a as Object) as String
    if m.used = invalid then m.used = []
    t = one(a)
    for i = 1 to 12
        seen = false
        for each u in m.used
            if u = t then seen = true
        end for
        if not seen then exit for
        t = one(a)
    end for
    m.used.Push(t)
    if m.used.Count() > 20 then m.used.Shift()
    return t
end function

' ---- the cards ----
sub deal(n as Integer)
    clearTable()
    got = {}
    for i = 0 to n - 1
        c = Rnd(78) - 1
        while got[num(c)] <> invalid
            c = Rnd(78) - 1
        end while
        got[num(c)] = true
        w = m.words.cards[c]
        d = { id: c, name: w[0], up: w[1], down: w[2], lean: w[3], rev: (Rnd(3) = 1) }
        m.drawn.Push(d)
        cx = 1410
        if n = 3 then cx = 1410 + (i - 1) * 262
        g = m.table.CreateChild("Group")
        g.scaleRotateCenter = [120, 200]
        g.scale = [0.82, 0.82]
        g.translation = [1290, 1100]
        b = pict(g, "o_cardback", 240, 400, 0, 0)
        f = cardFace(g, d)
        f.visible = false
        tag = d.name
        if d.rev then tag = tag + ", upside down"
        l = writing(m.table, tag, cx - 128, 476, 256, 27, "center", "0x8D2434FF")
        l.visible = false
        l.wrap = true
        l.height = 66
        if n = 3 then writing(m.table, ["Behind you", "Now", "Ahead"][i], cx - 128, 88, 256, 30, "center", "0x2A1408FF")
        m.cards.Push({ g: g, b: b, f: f, l: l, x: cx - 120, y: 96, t: -i * 9 })
    end for
    sfx("tap")
end sub

function cardFace(parent as Object, d as Object) as Object
    f = parent.CreateChild("Group")
    f.scaleRotateCenter = [120, 200]
    if d.rev then f.rotation = 3.14159
    if d.id < 22 then
        p = pict(f, "", 240, 400, 0, 0)
        p.uri = "pkg:/images/tar_" + num(d.id) + ".jpg"
        return f
    end if
    s = (d.id - 22) \ 14
    r = (d.id - 22) mod 14
    icon = ["o_cups", "o_wands", "o_swords", "o_pents"][s]
    pict(f, "o_card", 240, 400, 0, 0)
    e = f.CreateChild("Rectangle")
    e.translation = [15, 38]
    e.width = 210
    e.height = 310
    e.color = "0x15100DFF"
    e = f.CreateChild("Rectangle")
    e.translation = [19, 42]
    e.width = 202
    e.height = 302
    e.color = ["0x34506EFF", "0x7A3A22FF", "0x3F4658FF", "0x3E5A3EFF"][s]
    writing(f, ["Ace", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "Page", "Knight", "Queen", "King"][r], 20, 11, 200, 20, "center", "0x15100DFF")
    writing(f, d.name, 14, 350, 212, 22, "center", "0x15100DFF")
    if r < 10 then
        size = [150, 104, 84, 82, 76, 76, 64, 64, 60, 56][r]
        for each q in spots(r)
            pict(f, icon, size, size, 120 + q[0] * 100 - size / 2, 193 + q[1] * 150 - size / 2)
        end for
    else
        if r = 10 then pict(f, "v_lamplighter", 180, 188, 30, 130)
        if r = 11 then pict(f, "cat_r3", 196, 126, 22, 200)
        if r = 12 then pict(f, "petunia_normal", 176, 185, 32, 134)
        if r = 13 then pict(f, "atticus_normal", 176, 185, 32, 134)
        pict(f, icon, 70, 70, 30, 54)
        if r > 11 then pict(f, icon, 70, 70, 140, 54)
    end if
    return f
end function

' where the pips sit, from the middle of the card
function spots(r as Integer) as Object
    a = [
        [[0, 0]]
        [[0, -0.42], [0, 0.42]]
        [[0, -0.6], [0, 0], [0, 0.6]]
        [[-0.48, -0.5], [0.48, -0.5], [-0.48, 0.5], [0.48, 0.5]]
        [[-0.5, -0.6], [0.5, -0.6], [0, 0], [-0.5, 0.6], [0.5, 0.6]]
        [[-0.48, -0.62], [0.48, -0.62], [-0.48, 0], [0.48, 0], [-0.48, 0.62], [0.48, 0.62]]
        [[-0.55, -0.68], [0.55, -0.68], [0, -0.34], [-0.55, 0], [0.55, 0], [-0.55, 0.64], [0.55, 0.64]]
        [[-0.55, -0.7], [0.55, -0.7], [0, -0.35], [-0.55, 0], [0.55, 0], [0, 0.35], [-0.55, 0.7], [0.55, 0.7]]
        [[-0.64, -0.66], [0, -0.66], [0.64, -0.66], [-0.64, 0], [0, 0], [0.64, 0], [-0.64, 0.66], [0, 0.66], [0.64, 0.66]]
        [[-0.64, -0.74], [0, -0.74], [0.64, -0.74], [-0.34, -0.25], [0.34, -0.25], [-0.34, 0.25], [0.34, 0.25], [-0.64, 0.74], [0, 0.74], [0.64, 0.74]]
    ]
    return a[r]
end function

function meaning(d as Object) as String
    if d.rev then return d.down
    return d.up
end function

function called(d as Object) as String
    n = d.name
    if d.id > 21 then n = "the " + n
    if n = "Death" or n = "Justice" or n = "Strength" or n = "Temperance" or n = "Judgement" then
        ' these go by their own names
    else if d.id < 22 and n.Left(4) = "The " then
        n = "the " + n.Mid(4)
    else if n = "Wheel of Fortune" then
        n = "the Wheel of Fortune"
    end if
    if d.rev then n = n + ", upside down"
    return n
end function

function cardWords(d as Object) as String
    return one(["You've drawn ", "Here's ", "It's ", "Well now. You've got "]) + called(d) + ". " + meaning(d)
end function

function threeWords() as String
    return "Behind you, " + called(m.drawn[0]) + ". " + meaning(m.drawn[0]) + Chr(10) + "Now, " + called(m.drawn[1]) + ". " + meaning(m.drawn[1]) + Chr(10) + "And ahead, " + called(m.drawn[2]) + ". " + meaning(m.drawn[2])
end function

' ---- the stars ----
function rightNow() as Object
    d = CreateObject("roDateTime")
    return skyAt(d.AsSeconds())
end function

function proper(n as String) as String
    return UCase(n.Left(1)) + n.Mid(1)
end function

function skyWords() as String
    k = rightNow()
    t = "The Moon is " + phaseName(k.phase) + " in " + signs()[k.sign.moon] + ". The Sun is in " + signs()[k.sign.sun] + "."
    for each n in ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]
        t = t + " " + proper(n) + " is in " + signs()[k.sign[n]]
        if k.back[n] then t = t + ", retrograde"
        t = t + "."
    end for
    return t
end function

function stars() as String
    k = rightNow()
    clearTable()
    w = 376
    f = w / 440
    cx = 1410
    cy = 268
    pict(m.table, "o_wheel", w, w, cx - w / 2, cy - w / 2)
    ' your own sign has a gold star on it
    a = (m.sign * 30 + 15) * 0.0174533
    pict(m.table, "pl_mark", 64, 64, cx - 186 * f * Cos(a) - 32, cy + 186 * f * Sin(a) - 32)
    put = []
    if m.chart <> invalid then
        ' where things stood the day you were born, pale, just inside the signs
        for each n in ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]
            a = m.chart.at[n] * 0.0174533
            q = pict(m.table, "pl_" + n, 28, 28, cx - 150 * f * Cos(a) - 14, cy + 150 * f * Sin(a) - 14)
            q.opacity = 0.55
        end for
    end if
    ring = 102
    for each n in ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]
        a = k.at[n] * 0.0174533
        r = ring
        ' step inwards when two are standing in the same place
        for j = 1 to 3
            for each q in put
                dx = (cx - r * Cos(a)) - q[0]
                dy = (cy + r * Sin(a)) - q[1]
                if dx * dx + dy * dy < 1050 then r = r - 32
            end for
        end for
        if r < 34 then r = 34
        x = cx - r * Cos(a)
        y = cy + r * Sin(a)
        put.Push([x, y])
        pict(m.table, "pl_" + n, 34, 34, x - 17, y - 17)
    end for
    if m.chart <> invalid then return chartWords(k)
    s = signs()
    t = "The Moon is " + phaseName(k.phase) + " in " + s[k.sign.moon] + ". For a " + s[m.sign] + " that's " + m.words.houses[(k.sign.moon - m.sign + 12) mod 12] + ". " + m.words.moonsign[k.sign.moon]
    if m.sign = 0 or m.sign = 10 then t = t.Replace("For a " + s[m.sign], "For an " + s[m.sign])
    n = one(["mercury", "venus", "mars", "jupiter", "saturn"])
    for i = 1 to 9
        if k.sign[n] = k.sign.moon then n = one(["mercury", "venus", "mars", "jupiter", "saturn"])
    end for
    b = 0
    if k.back[n] then b = 1
    t = t + " " + proper(n) + " is in " + s[k.sign[n]]
    if b = 1 then t = t + ", going backwards"
    t = t + ", over " + m.words.houses[(k.sign[n] - m.sign + 12) mod 12] + ". " + m.words.planets[n][b]
    return t
end function

' a proper reading: your chart, what today's sky is doing to it, and where the Moon is
function chartWords(k as Object) as String
    s = signs()
    c = m.chart
    t = "You've the Sun in " + s[Int(c.at.sun / 30)]
    inSign = c.at.moon - Int(c.at.moon / 30) * 30
    if c.timed then
        t = t + ", the Moon in " + s[Int(c.at.moon / 30)] + ", and " + s[Int(c.at.rising / 30)] + " rising. "
    else if inSign > 7 and inSign < 23 then
        t = t + " and the Moon in " + s[Int(c.at.moon / 30)] + ". "
    else
        t = t + ". "
    end if
    said = ""
    n = 0
    for each x in transits(k, c)
        if n < 2 and x.t <> said then
            said = x.t
            n = n + 1
            t = t + proper(x.t)
            if k.back[x.t] then t = t + ", retrograde,"
            who = proper(x.n)
            if x.n = "rising" then who = "Ascendant"
            t = t + " is " + x.a + " your " + who + ". "
            if x.t = x.n and x.a = "conjunct" and m.words.back[x.t] <> invalid then
                t = t + m.words.back[x.t] + " "
            else
                w = m.words.trans[x.t][x.k]
                t = t + w.Replace("{n}", m.words.natal[x.n]).Replace("{N}", proper(m.words.natal[x.n])) + " "
            end if
        end if
    end for
    if n = 0 then t = t + "Nothing in the sky is leaning on you this week. Enjoy the quiet. "
    first = Int(c.at.sun / 30)
    if c.timed then first = Int(c.at.rising / 30)
    h = (k.sign.moon - first + 12) mod 12
    t = t + "The Moon's in " + s[k.sign.moon] + " tonight, your " + ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][h] + " house: " + m.words.houses[h] + "."
    return t
end function

' ---- conversation ----
function tidy(t as String) as String
    t = LCase(t)
    t = t.Replace(Chr(8217), "'").Replace(Chr(8216), "'")
    for each c in ["?", "!", ".", ",", ";", ":", Chr(34), "(", ")", "-", Chr(10)]
        t = t.Replace(c, " ")
    end for
    while t.Instr("  ") >= 0
        t = t.Replace("  ", " ")
    end while
    return " " + t.Trim() + " "
end function

function hears(t as String, list as Object) as Boolean
    for each w in list
        if t.Instr(" " + w) >= 0 then return true
    end for
    return false
end function

sub answer(q as String)
    t = tidy(q)
    if hears(t.Replace("self harm", "self-harm"), m.words.grave) then
        m.drawn = []
        speak(m.words.care, "care")
        return
    end if
    t = t.Replace(" sick of ", " done with ").Replace(" tired of ", " done with ").Replace(" sick and ", " ")
    for each h in [" hello ", " hi ", " hey ", " good evening ", " good morning ", " madame verdigris ", " madame ", " please "]
        if t.Left(h.Len()) = h and t.Len() > h.Len() + 9 then t = t.Mid(h.Len() - 1)
    end for
    ' the hard ones first: health, law, luck with money, and dying
    for each e in m.words.talk
        if e[2] and hears(t, e[0]) then
            speak(fresh(e[1]), "talk")
            return
        end if
    end for
    if hears(t, ["three cards", "tarot", "read my cards", "card reading", "a reading", "my reading", "spread"]) then
        perform("three", "")
        return
    else if hears(t, ["a card", "one card", "pick a card", "another card"]) then
        perform("one", "")
        return
    else if hears(t, ["fortune", "my future"]) then
        perform("fortune", "")
        return
    else if hears(t, ["horoscope", "my stars", "astrolog", "my sign", "retrograde", "the moon", "the planets", "zodiac"]) then
        perform("stars", "")
        return
    end if
    told = false
    for each w in [" will ", " should ", " am i ", " can i ", " could i ", " would i ", " do i ", " shall "]
        if t.Left(w.Len()) = w then told = true
    end for
    if not told then
        for each e in m.words.talk
            if hears(t, e[0]) then
                speak(fresh(e[1]), "talk")
                return
            end if
        end for
    end if
    ' anything else goes to the deck
    lead = one(m.words.chat)
    for each e in m.words.topic
        if hears(t, e[0]) then
            lead = e[1]
            exit for
        end if
    end for
    for each w in [" is ", " are ", " does ", " do ", " did ", " has ", " have "]
        if t.Left(w.Len()) = w then told = true
    end for
    deal(1)
    d = m.drawn[0]
    r = lead + " " + proper(called(d)) + ". " + meaning(d)
    if told then
        v = d.lean
        if d.rev then v = -v
        if v > 0 then
            r = r + " " + one(m.words.yes)
        else if v < 0 then
            r = r + " " + one(m.words.nope)
        else
            r = r + " " + one(m.words.dunno)
        end if
    end if
    speak(r, "cards")
end sub

' ---- clockwork ----
sub onTick()
    m.t = m.t + 1
    busy = (m.mode = "think" or m.mode = "wait")
    ' bulbs: lazy when idle, quick when thinking, steady when it matters
    beat = 14
    if busy then beat = 4
    if m.kind <> "care" and m.t mod beat = 0 then
        n = (m.t \ beat) mod 2
        m.bulbs[0].visible = (n = 0)
        m.bulbs[1].visible = (n = 1)
    end if
    ' a stiff little sway, and a blink
    tilt = 0.022 * Sin(m.t * 0.05)
    if m.mode = "talk" then tilt = 0.035 * Sin(m.t * 0.09)
    if busy then tilt = 0.05
    m.skull.rotation = m.skull.rotation + (tilt - m.skull.rotation) * 0.2
    m.lids.visible = (busy or m.t mod 90 < 3)
    ' she breathes, and her glass eyes click from side to side
    breath = Sin(m.t * 0.1)
    m.bust.scale = [1 + 0.008 * breath, 1 + 0.022 * breath]
    m.skull.translation = [305, 156 - 3 * breath]
    if m.t mod 47 = 0 then m.look = [0, -8, 0, 8, 0, 6, -6][Rnd(7) - 1]
    if m.mode = "talk" and m.t mod 94 < 60 then m.look = 0
    m.eyes.translation = [m.look, 0]
    if busy then
        m.glow.opacity = 0.55 + 0.35 * Sin(m.t * 0.35)
    else if m.glow.opacity > 0 then
        g = m.glow.opacity - 0.04
        if g < 0 then g = 0
        m.glow.opacity = g
    end if
    drop = 0
    if m.mode = "talk" then
        ' wait for the cards to be face up before reading them
        ready = true
        for each c in m.cards
            if c.t < 26 then ready = false
        end for
        if ready then
            m.shown = m.shown + 0.8
            n = Int(m.shown)
            m.body.text = m.full.Left(n)
            ch = m.full.Mid(n, 1)
            if ch <> " " and ch <> "." and ch <> "," then drop = [3, 14, 8, 17, 1][(m.t \ 2) mod 5]
            if n >= m.full.Len() then
                m.body.text = m.full
                m.mode = "idle"
                m.idle.Mark()
            end if
        end if
    else if m.mode = "think" then
        m.hold = m.hold - 1
        if m.hold <= 0 then
            m.mode = "idle"
            perform(m.after, m.arg)
        end if
    else if m.mode = "wait" then
        m.wait = m.wait - 1
        if m.wait <= 0 then
            ' the phone never answered, so she manages by herself
            if m.cards.Count() = 3 then
                speak(threeWords(), "cards")
            else
                speak("I've lost my thread. Ask me again, dear.", "talk")
            end if
        end if
    else if not m.pick and m.idle.TotalSeconds() > 75 and m.kind <> "care" then
        clearTable()
        mutter(fresh(m.words.idle))
    end if
    m.jaw.translation = [0, drop]
    for each c in m.cards
        if c.t < 27 then flipCard(c)
    end for
end sub

' a remark to nobody: shown, not spoken, and it doesn't keep the television awake
sub mutter(t as String)
    m.kind = "talk"
    m.full = t
    m.shown = 0.0
    m.mode = "talk"
    m.body.font = face(50)
    m.body.width = 780
    m.body.height = 760
    m.body.translation = [1020, 120]
    m.body.text = ""
    m.drawn = []
    m.idle.Mark()
end sub

' slides up from below, then turns over
sub flipCard(c as Object)
    c.t = c.t + 1
    if c.t <= 0 then return
    if c.t <= 14 then
        u = c.t / 14
        u = 1 - (1 - u) * (1 - u)
        c.g.translation = [1290 + (c.x - 1290) * u, 1100 + (c.y - 1100) * u]
    else
        s = 0.82
        u = (c.t - 14) / 12
        if u > 1 then u = 1
        w = Abs(1 - 2 * u)
        if u >= 0.5 and not c.f.visible then
            c.f.visible = true
            c.b.visible = false
            sfx("tap")
        end if
        c.g.scale = [s * w, s]
        if u = 1 then c.l.visible = true
    end if
end sub
