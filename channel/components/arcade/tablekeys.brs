' arrows step to the nearest thing that way; OK takes it; the phone can name it outright
sub press(k as String)
    if m.opts.Count() = 0 then return
    if k.Left(5) = "pick:" then
        for i = 0 to m.opts.Count() - 1
            if m.opts[i].id = k.Mid(5) then
                m.sel = i
                point()
                take()
                return
            end if
        end for
        return
    end if
    if k = "OK" then
        take()
        return
    end if
    n = toward(m.opts, m.opts[m.sel].x, m.opts[m.sel].y, k)
    if n < 0 and (k = "right" or k = "down") and m.sel < m.opts.Count() - 1 then n = m.sel + 1
    if n < 0 and (k = "left" or k = "up") and m.sel > 0 then n = m.sel - 1
    if n >= 0 then
        m.sel = n
        point()
    end if
end sub

sub take()
    id = m.opts[m.sel].id
    if id = "undo" then
        takeBack()
    else
        choose(id)
    end if
end sub

sub frame(dt as Float)
end sub
