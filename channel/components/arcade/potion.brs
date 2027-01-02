function about() as Object
    return { id: "potion", name: "Potion Shelf", unit: "Recipes", back: "bg_bench.jpg", how: "Petunia has lost the recipe. It's four bottles, in order. Left and right to choose one, OK to pour, up to take it back." + Chr(10) + "A gold bubble is the right bottle in the right place. Silver is right bottle, wrong place. She'll try whatever you make." }
end function

sub begin()
    m.tone = ["rose", "sky", "fern", "honey", "plum", "salt"]
    m.ring = spr("g_sel", 160, 220, 0, 0)
    for i = 0 to 5: spr("g_bottle" + st(i), 120, 184, 330 + i * 228, 148): end for
    spr("g_cauldron", 440, 314, 740, 600)
    m.her = spr("petunia_normal", 260, 274, 1380, 480)
    m.her.scaleRotateCenter = [130, 137]
    m.at = 0
    m.round = 0
    aim()
    setLives(0)
    recipe()
end sub

sub aim()
    m.ring.translation = [310 + m.at * 228, 130]
end sub

sub recipe()
    if m.rows <> invalid then
        for each n in m.rows: m.field.removeChild(n): end for
    end if
    m.rows = []
    m.round = m.round + 1
    m.want = []
    bag = range(6)
    shuffle(bag)
    for i = 0 to 3
        if m.round > 2 then m.want.Push(Rnd(6) - 1) else m.want.Push(bag[i])
    end for
    m.pour = []
    m.tries = 0
    m.busy = false
    well()
    if m.round > 2 then
        say("A new recipe. This one might use the same bottle twice.")
    else
        say("Four bottles. Eight tries.")
    end if
end sub

sub well()
    m.her.uri = pic("petunia_normal")
    m.her.blendColor = "0xFFFFFFFF"
    m.her.rotation = 0
    m.her.opacity = 1
    m.her.scale = [1, 1]
end sub

sub press(k as String)
    if m.busy then return
    if k = "left" then m.at = (m.at + 5) mod 6
    if k = "right" then m.at = (m.at + 1) mod 6
    aim()
    if (k = "up" or k = "down") and m.pour.Count() > 0 then
        p = m.pour.Pop()
        m.field.removeChild(p.n)
        sfx("tap")
    end if
    if k = "OK" then
        i = m.pour.Count()
        n = spr("g_bottle" + st(m.at), 84, 129, 330 + m.at * 228, 160)
        glide(n, 762 + i * 104, 430, 0.22)
        m.pour.Push({ k: m.at, n: n })
        sfx("n" + st(i))
        if m.pour.Count() = 4 then
            m.busy = true
            later(0.7, "stir")
        end if
    end if
end sub

sub cue(what as String, arg as Dynamic)
    if what = "stir" then
        gold = 0
        silver = 0
        a = []
        b = []
        y = 420 + m.tries * 70
        for i = 0 to 3
            k = m.pour[i].k
            m.field.removeChild(m.pour[i].n)
            m.rows.Push(spr("g_bottle" + st(k), 42, 64, 70 + i * 52, y))
            if k = m.want[i] then
                gold = gold + 1
            else
                a.Push(k)
                b.Push(m.want[i])
            end if
        end for
        for each k in a
            for j = 0 to b.Count() - 1
                if b[j] = k then
                    silver = silver + 1
                    b.Delete(j)
                    exit for
                end if
            end for
        end for
        for i = 0 to 3
            n = "none"
            if i < gold then
                n = "gold"
            else if i < gold + silver then
                n = "silver"
            end if
            m.rows.Push(spr("g_bub_" + n, 42, 42, 300 + i * 46, y + 14))
        end for
        m.pour = []
        m.tries = m.tries + 1
        pop("p_smoke", 960, 640, 200)
        if gold = 4 then
            well()
            m.her.uri = pic("petunia_happy")
            sfx("win")
            setScore(m.score + 1)
            say("That's the one! She feels marvelous.")
            later(2.6, "next")
            return
        end if
        effect()
        if m.tries >= 8 then
            names = ""
            for i = 0 to 3
                if i > 0 then names = names + ", "
                names = names + m.tone[m.want[i]]
            end for
            later(1.8, "lost", names)
            return
        end if
        m.busy = false
    else if what = "next" then
        recipe()
    else if what = "lost" then
        over("That was the last of it", "It was " + arg + ". You found " + st(m.score) + " recipes.")
    end if
end sub

' what it does to her
sub effect()
    well()
    m.her.uri = pic("petunia_surprised")
    sfx("fizz")
    n = Rnd(8)
    if n = 1 then
        m.her.blendColor = "0x7CE08AFF"
        say("She's gone green.")
    else if n = 2 then
        m.her.rotation = 3.1416
        say("She's upside down. She says it's quite restful.")
    else if n = 3 then
        m.her.scale = [0.4, 0.4]
        say("She's very small now.")
    else if n = 4 then
        m.her.scale = [1.45, 1.45]
        say("Rather a lot of Petunia.")
    else if n = 5 then
        m.her.opacity = 0.18
        say("Has anyone seen Petunia?")
    else if n = 6 then
        m.her.blendColor = "0xFF8FC8FF"
        say("Pink. With the hat. She's furious.")
    else if n = 7 then
        m.her.uri = pic("atticus_surprised")
        say("That's Atticus. Where did he come from?")
    else
        m.her.uri = pic("petunia_blissed")
        say("No idea what's in that one, but she'd like it again.")
    end if
end sub

sub frame(dt as Float)
end sub
