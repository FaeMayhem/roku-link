sub Main(args as Dynamic)
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.SetMessagePort(port)
    scene = screen.CreateScene("LinkScene")
    screen.Show()
    input = CreateObject("roInput")
    input.SetMessagePort(port)
    if args <> invalid and args.u <> invalid then scene.callFunc("playUrl", args)
    while true
        msg = wait(0, port)
        if type(msg) = "roSGScreenEvent" then
            if msg.isScreenClosed() then return
        else if type(msg) = "roInputEvent" then
            info = msg.GetInfo()
            if info <> invalid and info.u <> invalid then scene.callFunc("playUrl", info)
        end if
    end while
end sub
