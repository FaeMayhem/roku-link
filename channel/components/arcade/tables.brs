' For the games with no hurry in them. The whole table is drawn fresh after every move, and everything you can
' do is in a list: the phone shows it as big buttons, and the arrows step through it on the television.
' A game supplies show() to draw itself and choose(id) for what happens; it keeps its state in m.s so it can be undone.
sub tableStart()
    m.past = []
    m.selAt = invalid
    m.selId = ""
    m.lay = invalid
    m.right.visible = false
    setLives(0)
end sub

sub fresh()
    if m.lay <> invalid then m.field.removeChild(m.lay)
    m.lay = m.field.CreateChild("Group")
    m.opts = []
end sub

function im(name as String, w as Dynamic, h as Dynamic, x as Dynamic, y as Dynamic) as Object
    return put(m.lay, name, w, h, x, y)
end function

function tx(t as String, x as Dynamic, y as Dynamic, w as Dynamic, size as Integer, align as String, c as String) as Object
    l = words(m.lay, t, x, y, w, size, align)
    l.color = c
    return l
end function

' several lines, kept inside a box
function para(t as String, x as Dynamic, y as Dynamic, w as Dynamic, h as Dynamic, size as Integer, align as String, c as String) as Object
    l = tx(t, x, y, w, size, align, c)
    l.wrap = true
    l.height = h
    l.vertAlign = "center"
    l.lineSpacing = size \ 6
    return l
end function

' plain heavy letters, for anything that has to be read at a glance
function bold(t as String, x as Dynamic, y as Dynamic, w as Dynamic, size as Integer, align as String, c as String) as Object
    l = tx(t, x, y, w, size, align, c)
    f = CreateObject("roSGNode", "Font")
    f.uri = "font:BoldSystemFontFile"
    f.size = size
    l.font = f
    return l
end function

' something you can choose. g is main or tools; p is a picture for the phone
sub opt(id as String, t as String, x as Dynamic, y as Dynamic, w as Dynamic, h as Dynamic, g = "main" as String, p = "" as String)
    m.opts.Push({ id: id, t: t, x: x + w / 2, y: y + h / 2, bx: x, by: y, bw: w, bh: h, g: g, p: p })
end sub

sub btn(id as String, t as String, x as Dynamic, y as Dynamic, w as Dynamic, g = "tools" as String)
    slab(m.lay, x, y, w, 84, "0x15100DFF")
    slab(m.lay, x + 5, y + 5, w - 10, 74, "0x6A3FB0FF")
    tx(t, x, y + 18, w, 38, "center", "0xFFFFFFFF")
    opt(id, t, x, y, w, 84, g)
end sub

' call when everything's drawn
sub ready()
    if m.opts.Count() = 0 then
        tell()
        return
    end if
    best = -1
    for i = 0 to m.opts.Count() - 1
        if m.opts[i].id = m.selId then best = i
    end for
    if best < 0 then
        best = 0
        if m.selAt <> invalid then
            far = 99999999
            for i = 0 to m.opts.Count() - 1
                dx = m.opts[i].x - m.selAt[0]
                dy = m.opts[i].y - m.selAt[1]
                if dx * dx + dy * dy < far then
                    far = dx * dx + dy * dy
                    best = i
                end if
            end for
        end if
    end if
    m.sel = best
    m.edge = [slab(m.lay, 0, 0, 9, 9, "0xF2C35AFF"), slab(m.lay, 0, 0, 9, 9, "0xF2C35AFF"), slab(m.lay, 0, 0, 9, 9, "0xF2C35AFF"), slab(m.lay, 0, 0, 9, 9, "0xF2C35AFF")]
    point()
    tell()
end sub

sub point()
    o = m.opts[m.sel]
    m.selId = o.id
    m.selAt = [o.x, o.y]
    e = m.edge
    e[0].translation = [o.bx - 9, o.by - 9]
    e[0].width = o.bw + 18
    e[1].translation = [o.bx - 9, o.by + o.bh]
    e[1].width = o.bw + 18
    e[2].translation = [o.bx - 9, o.by]
    e[2].height = o.bh
    e[3].translation = [o.bx + o.bw, o.by]
    e[3].height = o.bh
end sub

' ---- taking it back ----
sub keep()
    m.past.Push(FormatJson(m.s))
    if m.past.Count() > 300 then m.past.Shift()
end sub

sub takeBack()
    if m.past.Count() = 0 then return
    m.s = ParseJson(m.past.Pop())
    sfx("tap")
    show()
end sub

' ---- playing cards: 0 to 51, spades hearts diamonds clubs, ace to king ----
function rankOf(c as Integer) as Integer
    return c mod 13
end function

function suitOf(c as Integer) as Integer
    return c \ 13
end function

function isRed(c as Integer) as Boolean
    return suitOf(c) = 1 or suitOf(c) = 2
end function

function cardName(c as Integer) as String
    return ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"][rankOf(c)] + Chr([9824, 9829, 9830, 9827][suitOf(c)])
end function

' the same in words, for the line along the bottom
function cardSay(c as Integer) as String
    return ["ace", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "jack", "queen", "king"][rankOf(c)] + " of " + ["spades", "hearts", "diamonds", "clubs"][suitOf(c)]
end function

sub cardAt(c as Integer, x as Dynamic, y as Dynamic)
    im("k_pc", 150, 210, x, y)
    ink = "0x15100DFF"
    if isRed(c) then ink = "0xB3202CFF"
    bold(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"][rankOf(c)], x + 12, y + 6, 80, 50, "left", ink)
    im("k_su_" + st(suitOf(c)), 44, 44, x + 94, y + 14)
    r = rankOf(c)
    if r = 10 then
        im("cat_sit_r0", 134, 86, x + 4, y + 100)
    else if r = 11 then
        im("petunia_normal", 116, 122, x + 17, y + 74)
    else if r = 12 then
        im("atticus_normal", 116, 122, x + 17, y + 74)
    else
        im("k_su_" + st(suitOf(c)), 92, 92, x + 29, y + 90)
    end if
end sub

function deck52() as Object
    d = range(52)
    shuffle(d)
    return d
end function
