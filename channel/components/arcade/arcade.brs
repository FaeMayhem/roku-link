' The cabinet every game runs in: title and end cards, lives, score, sounds, moving things about.
' A game supplies about(), begin(), press(k), frame(dt) and cue(what, arg).
sub init()
    a = about()
    m.game = a
    m.prefs = CreateObject("roRegistrySection", "prefs")
    m.key = "best_" + a.id
    m.best = 0
    if m.prefs.Exists(m.key) then m.best = Int(Val(m.prefs.Read(m.key)))
    m.back = m.top.CreateChild("Poster")
    m.back.width = 1920
    m.back.height = 1080
    m.back.uri = "pkg:/images/" + a.back
    m.field = m.top.CreateChild("Group")
    m.hud = m.top.CreateChild("Group")
    m.hearts = []
    for i = 0 to 5
        h = put(m.hud, "life", 52, 52, 50 + i * 58, 28)
        m.hearts.Push(h)
    end for
    m.right = words(m.hud, "", 1160, 24, 710, 42, "right")
    m.line = words(m.hud, "", 210, 1014, 1500, 38, "center")
    m.card = m.top.CreateChild("Group")
    slab(m.card, 300, 200, 1320, 640, "0x120D17F2")
    m.head = words(m.card, "", 300, 240, 1320, 96, "center")
    m.body = words(m.card, "", 400, 380, 1120, 42, "center")
    m.body.wrap = true
    m.body.height = 260
    m.body.lineSpacing = 12
    m.foot = words(m.card, "", 300, 750, 1320, 38, "center")
    m.foot.color = "0xF2C35AFF"
    m.sounds = {}
    m.clock = CreateObject("roTimespan")
    m.idle = CreateObject("roTimespan")
    m.ticker = m.top.CreateChild("Timer")
    m.ticker.duration = 0.033
    m.ticker.repeat = true
    m.ticker.observeField("fire", "onTick")
    m.nap = m.top.CreateChild("Timer")
    m.nap.duration = 300
    m.nap.observeField("fire", "onNap")
    m.tweens = []
    m.todo = []
    m.lineT = 0.0
    title()
end sub

' ---- making things ----
function put(parent as Object, name as String, w as Dynamic, h as Dynamic, x as Dynamic, y as Dynamic) as Object
    p = parent.CreateChild("Poster")
    p.loadSync = true
    p.width = w
    p.height = h
    p.translation = [x, y]
    if name <> "" then p.uri = pic(name)
    return p
end function

function pic(name as String) as String
    return "pkg:/images/" + name + ".png"
end function

function spr(name as String, w as Dynamic, h as Dynamic, x as Dynamic, y as Dynamic) as Object
    return put(m.field, name, w, h, x, y)
end function

function slab(parent as Object, x as Dynamic, y as Dynamic, w as Dynamic, h as Dynamic, c as String) as Object
    p = parent.CreateChild("Rectangle")
    p.width = w
    p.height = h
    p.translation = [x, y]
    p.color = c
    return p
end function

function words(parent as Object, t as String, x as Dynamic, y as Dynamic, w as Dynamic, size as Integer, align as String) as Object
    l = parent.CreateChild("Label")
    f = CreateObject("roSGNode", "Font")
    f.uri = "pkg:/fonts/fell.ttf"
    f.size = size
    l.font = f
    l.text = t
    l.width = w
    l.translation = [x, y]
    l.horizAlign = align
    l.color = "0xF0E2C0FF"
    return l
end function

' every picture of a walk, a run, a flicker; flip(n) shows one
function reel(names as Object, w as Dynamic, h as Dynamic) as Object
    o = { pics: [], at: -1, x: 0, y: 0 }
    for each n in names
        p = spr(n, w, h, 0, 0)
        p.visible = false
        o.pics.Push(p)
    end for
    return o
end function

function frames(base as String, n as Integer) as Object
    o = []
    for i = 0 to n - 1: o.Push(base + st(i)): end for
    return o
end function

sub flip(o as Object, n as Integer, x as Dynamic, y as Dynamic)
    if o.at <> n then
        if o.at >= 0 then o.pics[o.at].visible = false
        o.at = n
        if n >= 0 then o.pics[n].visible = true
    end if
    o.x = x
    o.y = y
    if n >= 0 then o.pics[n].translation = [x, y]
end sub

function st(n as Dynamic) as String
    return Str(Int(n)).Trim()
end function

' ---- moving things ----
sub glide(n as Object, x as Dynamic, y as Dynamic, secs as Float)
    arc(n, x, y, secs, 0)
end sub

sub arc(n as Object, x as Dynamic, y as Dynamic, secs as Float, hop as Dynamic)
    for i = m.tweens.Count() - 1 to 0 step -1
        if m.tweens[i].id = n.id and n.id <> "" then m.tweens.Delete(i)
    end for
    if n.id = "" then
        if m.serial = invalid then m.serial = 0
        m.serial = m.serial + 1
        n.id = "t" + st(m.serial)
    end if
    t = n.translation
    m.tweens.Push({ id: n.id, n: n, x0: t[0], y0: t[1], x1: x, y1: y, t: 0.0, d: secs, hop: hop })
end sub

' a sprite that swells, rises and fades
sub pop(name as String, x as Dynamic, y as Dynamic, size as Dynamic)
    n = spr(name, size, size, x - size / 2, y - size / 2)
    m.tweens.Push({ id: "", n: n, x0: x - size / 2, y0: y - size / 2, x1: x - size / 2, y1: y - size / 2 - 90, t: 0.0, d: 0.7, hop: 0, fade: true })
end sub

sub later(secs as Float, what as String, arg = invalid as Dynamic)
    m.todo.Push({ t: secs, what: what, arg: arg })
end sub

sub sfx(n as String)
    s = m.sounds[n]
    if s = invalid then
        s = m.top.CreateChild("SoundEffect")
        s.uri = "pkg:/sounds/" + n + ".wav"
        m.sounds[n] = s
    end if
    s.control = "play"
end sub

function atan2(y as Float, x as Float) as Float
    if x > 0 then return Atn(y / x)
    if x < 0 and y >= 0 then return Atn(y / x) + 3.14159
    if x < 0 then return Atn(y / x) - 3.14159
    if y > 0 then return 1.5708
    return -1.5708
end function

' a line from here to there
function stroke(x0 as Dynamic, y0 as Dynamic, x1 as Dynamic, y1 as Dynamic, wide as Dynamic, c as String) as Object
    dx = x1 - x0
    dy = y1 - y0
    l = slab(m.field, x0, y0 - wide / 2, Sqr(dx * dx + dy * dy), wide, c)
    l.scaleRotateCenter = [0, wide / 2]
    l.rotation = 0 - atan2(dy * 1.0, dx * 1.0)
    return l
end function

' the nearest thing in the direction pressed, or -1
function toward(list as Object, x as Dynamic, y as Dynamic, k as String) as Integer
    best = -1
    score = 999999
    for i = 0 to list.Count() - 1
        t = list[i]
        if t.off <> true then
            dx = t.x - x
            dy = t.y - y
            a = -1
            b = 0
            if k = "left" then
                a = 0 - dx
                b = dy
            else if k = "right" then
                a = dx
                b = dy
            else if k = "up" then
                a = 0 - dy
                b = dx
            else if k = "down" then
                a = dy
                b = dx
            end if
            if a > 12 and a + Abs(b) * 2.2 < score then
                score = a + Abs(b) * 2.2
                best = i
            end if
        end if
    end for
    return best
end function

sub shuffle(a as Object)
    for i = a.Count() - 1 to 1 step -1
        j = Rnd(i + 1) - 1
        t = a[i]
        a[i] = a[j]
        a[j] = t
    end for
end sub

function range(n as Integer) as Object
    o = []
    for i = 0 to n - 1: o.Push(i): end for
    return o
end function

' ---- score, lives, and what's said along the bottom ----
sub say(t as String)
    m.line.text = t
    m.lineT = 3.5
    tell()
end sub

sub setLives(n as Integer)
    m.lives = n
    for i = 0 to 5: m.hearts[i].visible = (i < n): end for
    tell()
end sub

sub setScore(n as Integer)
    m.score = n
    m.right.text = m.game.unit + "  " + st(n)
    tell()
end sub

sub tell()
    m.top.info = FormatJson({ id: m.game.id, name: m.game.name, phase: m.phase, score: m.score, best: m.best, lives: m.lives, line: m.line.text, unit: m.game.unit })
end sub

' true if that was the last one
function hurt(why as String) as Boolean
    sfx("no")
    setLives(m.lives - 1)
    say(why)
    return m.lives <= 0
end function

' ---- cards ----
sub wipe()
    m.top.removeChild(m.field)
    m.field = CreateObject("roSGNode", "Group")
    m.top.insertChild(m.field, 1)
    m.tweens = []
    m.todo = []
end sub

sub title()
    m.phase = "title"
    m.score = 0
    m.lives = 0
    m.ticker.control = "stop"
    wipe()
    m.hud.visible = false
    m.card.visible = true
    m.head.text = m.game.name
    m.body.text = m.game.how
    m.foot.text = "OK to start"
    if m.best > 0 then m.foot.text = "OK to start          Best so far: " + st(m.best)
    m.line.text = m.game.how
    rest()
    tell()
end sub

sub over(head as String, what as String)
    if m.phase <> "play" then return
    m.phase = "over"
    m.ticker.control = "stop"
    sfx("over")
    if m.score > m.best then
        m.best = m.score
        m.prefs.Write(m.key, st(m.best))
        m.prefs.Flush()
        if m.score > 0 then what = what + "  That's your best yet."
    else if m.best > 0 then
        what = what + "  Your best is " + st(m.best) + "."
    end if
    m.hud.visible = false
    m.card.visible = true
    m.head.text = head
    m.body.text = what
    m.foot.text = "OK to play again          Back to leave"
    m.line.text = head + ". " + what
    rest()
    tell()
end sub

sub start()
    wipe()
    m.phase = "play"
    m.card.visible = false
    m.hud.visible = true
    m.line.text = ""
    m.score = 0
    m.nap.control = "stop"
    begin()
    setScore(m.score)
    m.clock.Mark()
    m.idle.Mark()
    m.ticker.control = "start"
end sub

' left alone on a card for five minutes: put the toys away
sub rest()
    m.nap.control = "stop"
    m.nap.control = "start"
end sub

sub onNap()
    if m.phase <> "play" then m.top.done = true
end sub

sub onKey()
    k = m.top.key
    if k = "play" then k = "OK"
    m.idle.Mark()
    if m.phase = "play" then
        press(k)
    else
        rest()
        if k = "OK" then
            m.starter = m.top.from
            start()
        end if
    end if
end sub

sub onTick()
    if m.phase <> "play" then return
    dt = m.clock.TotalMilliseconds() / 1000
    m.clock.Mark()
    if dt > 0.12 then dt = 0.12
    if m.idle.TotalSeconds() > 300 then
        title()
        return
    end if
    ' in the quick games, remarks don't hang about
    if m.game.quick = true and m.line.text <> "" then
        m.lineT = m.lineT - dt
        if m.lineT <= 0 then
            m.line.text = ""
            tell()
        end if
    end if
    for i = m.tweens.Count() - 1 to 0 step -1
        t = m.tweens[i]
        t.t = t.t + dt
        k = t.t / t.d
        if k >= 1 then k = 1
        e = k * (2 - k)
        t.n.translation = [t.x0 + (t.x1 - t.x0) * e, t.y0 + (t.y1 - t.y0) * e - t.hop * 4 * k * (1 - k)]
        if t.fade = true then t.n.opacity = 1 - k
        if k >= 1 then
            if t.fade = true then m.field.removeChild(t.n)
            m.tweens.Delete(i)
        end if
    end for
    due = []
    for i = m.todo.Count() - 1 to 0 step -1
        m.todo[i].t = m.todo[i].t - dt
        if m.todo[i].t <= 0 then
            due.Unshift(m.todo[i])
            m.todo.Delete(i)
        end if
    end for
    for each d in due
        if m.phase = "play" then cue(d.what, d.arg)
    end for
    if m.phase = "play" then frame(dt)
end sub
