' Epitaphs: fill in the missing letters on a gravestone.
function about() as Object
    return { calm: true, id: "epitaphs", name: "Epitaphs", unit: "Stones read", back: "bg_grave.jpg", how: "The moss has eaten the letters. Name one at a time and every place it goes will be scraped clean." + Chr(10) + "Eight candles a stone. A wrong letter puts one out. Six stones in a round, and nobody gets hanged." }
end function

function stones() as Object
    return ["HE SAID THE MUSHROOMS WERE FINE", "SHE TOLD YOU SHE WAS ILL", "HERE LIES A MAN WHO PETTED IT ANYWAY", "GONE TO SEE WHAT THE NOISE WAS", "BELOVED WIFE AND BETTER SHOT", "HE OWED EVERYONE HERE", "SHE WAS RIGHT ABOUT THE STAIRS", "ASLEEP AT LAST SO HUSH", "HE NEVER DID FIND HIS OTHER BOOT", "BURIED WITH HER GOOD SPOONS", "THE DOCTOR SAID IT WAS NOTHING", "TWICE WARNED ONCE STRUCK", "HE MEANT TO FIX THAT LADDER", "SHE OUTLIVED THREE HUSBANDS AND A PARROT", "MIND THE STEP HE DID NOT", "HIS LAST WORDS WERE WATCH THIS", "THE CAT HAS BEEN PROVIDED FOR", "SHE DIED AS SHE LIVED MID SENTENCE", "HERE LIES ATTICUS MOSTLY", "REST IN PIECES SAYS PETUNIA", "HE WOULD LIKE HIS HAT BACK", "AN HONEST LAWYER AND A STRANGER BESIDE HIM", "SHE HAD ONE MORE THING TO SAY", "STRUCK BY A PIANO IN B FLAT", "HE KNEW A SHORTCUT", "THE SOUP WAS FOR LOOKING AT", "GONE BUT STILL CREAKING", "DUG HER OWN GARDEN AND THIS", "HE ASKED THE BEAR NICELY", "NOT LOST JUST VERY LATE", "SHE LEFT IT ALL TO THE CAT", "HE TESTED THE ROPE HIMSELF", "HERE RESTS A WOMAN WHO DID NOT", "WE TOOK THE CORK OUT TOO SOON", "HE CAUGHT COLD AND THEN A TRAM"]
end function

sub begin()
    tableStart()
    w = range(stones().Count())
    shuffle(w)
    m.s = { w: w, i: 0, g: "", c: 8, n: 0, done: false }
    say("Name a letter.")
    show()
end sub

function phrase() as String
    return stones()[m.s.w[m.s.i]]
end function

sub show()
    fresh()
    im("k_stone", 1180, 620, 370, 10)
    ' break it into lines of twenty or so
    rows = []
    l = ""
    for each w in phrase().Split(" ")
        if l <> "" and l.Len() + w.Len() > 16 then
            rows.Push(l)
            l = ""
        end if
        if l <> "" then l = l + " "
        l = l + w
    end for
    rows.Push(l)
    y = 390 - rows.Count() * 52
    for each l in rows
        x = 960 - l.Len() * 27
        for j = 0 to l.Len() - 1
            c = l.Mid(j, 1)
            if c <> " " then
                shown = (m.s.g.Instr(c) >= 0)
                if shown or m.s.done then
                    ink = "0x1C1824FF"
                    if not shown then ink = "0x7A1F2CFF"
                    bold(c, x + j * 54 - 6, y + 4, 66, 52, "center", ink)
                else
                    slab(m.lay, x + j * 54 + 6, y + 64, 42, 7, "0x3A3646FF")
                end if
            end if
        end for
        y = y + 104
    end for
    for i = 0 to 7
        n = "g_candle0"
        if i < m.s.c then n = "g_candle1"
        im(n, 66, 99, 60 + (i mod 4) * 70, 420 + (i \ 4) * 112)
    end for
    face = "petunia_normal"
    if m.s.done and m.s.c > 0 then face = "petunia_happy"
    if m.s.done and m.s.c <= 0 then face = "petunia_surprised"
    im(face, 240, 253, 1610, 380)
    if m.s.done then
        if m.s.i < 5 then btn("next", "Next stone", 760, 760, 400, "main") else btn("next", "Finish", 760, 760, 400, "main")
    else
        k = 0
        for i = 0 to 25
            c = Chr(65 + i)
            x = 180 + (i mod 13) * 121
            yy = 680 + (i \ 13) * 104
            if m.s.g.Instr(c) < 0 then
                slab(m.lay, x, yy, 108, 92, "0x6A3FB0FF")
                bold(c, x, yy + 14, 108, 54, "center", "0xFFFFFFFF")
                opt("g" + c, c, x, yy, 108, 92, "letters")
            end if
        end for
        btn("hint", "Scrape one for me (costs a candle)", 640, 900, 640)
    end if
    setScore(m.s.n)
    ready()
end sub

sub guess(c as String, free as Boolean)
    m.s.g = m.s.g + c
    if phrase().Instr(c) < 0 then
        m.s.c = m.s.c - 1
        sfx("no")
        say("No " + c + ". " + st(m.s.c) + " candles left.")
    else
        sfx("n" + st(Rnd(4) - 1))
        if not free then say(["Yes.", "There it is.", "Scrape, scrape.", "Good."][Rnd(4) - 1])
    end if
    left = 0
    p = phrase()
    for i = 0 to p.Len() - 1
        if p.Mid(i, 1) <> " " and m.s.g.Instr(p.Mid(i, 1)) < 0 then left = left + 1
    end for
    if left = 0 then
        m.s.done = true
        m.s.n = m.s.n + 1
        sfx("win")
        say("You read it. Petunia's taking a rubbing.")
    else if m.s.c <= 0 then
        m.s.done = true
        say("The last candle's out. The letters in red are the ones you missed.")
    end if
end sub

sub choose(id as String)
    if id = "next" then
        if m.s.i >= 5 then
            over("That's the row", "You read " + st(m.s.n) + " of 6 stones.")
            return
        end if
        m.s.i = m.s.i + 1
        m.s.g = ""
        m.s.c = 8
        m.s.done = false
        say("Next one along.")
    else if id = "hint" then
        p = phrase()
        gaps = []
        for i = 0 to p.Len() - 1
            if p.Mid(i, 1) <> " " and m.s.g.Instr(p.Mid(i, 1)) < 0 then gaps.Push(p.Mid(i, 1))
        end for
        m.s.c = m.s.c - 1
        c = gaps[Rnd(gaps.Count()) - 1]
        say("There's " + aOr(c) + " " + c + " in it.")
        guess(c, true)
    else
        guess(id.Mid(1), false)
    end if
    show()
end sub

function aOr(c as String) as String
    if "AEFHILMNORSX".Instr(c) >= 0 then return "an"
    return "a"
end function

sub cue(what as String, arg as Dynamic)
end sub
