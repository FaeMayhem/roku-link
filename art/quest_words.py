# The Hat and the Moth Market: a short adventure in Boston, January 1889. Writes quest.json.
# N[name] = (background, [pictures], text, [choices]); a choice is (label, where, {extras})
#   roll: (stat, target, where if it goes wrong)   need / no: a thing you must or mustn't have   give / take   wick: candles gained or lost
import json, os
N = {}
def curl(t):
    o = ''
    for i, ch in enumerate(t): o += ('\u201c' if i == 0 or t[i-1] in ' (' else '\u201d') if ch == '"' else ch
    return o
def n(k, bg, pics, t, *c): t = curl(t); N[k] = dict(b=bg, p=pics, t=t, c=[dict(l=x[0], to=x[1], **(x[2] if len(x) > 2 else {})) for x in c])
H, G, L, M, Q = 'game_room.jpg', 'bg_grave.jpg', 'bg_lab.jpg', 'bg_stone.jpg', 'bg_sky.jpg'
n('a1', H, ['g_bald'], "Boston, January 1889, ten past three in the morning. Every clock in the house has just stopped. Then somebody knocks, low down on the door, about where a child would knock. It's a ghost. He has nothing on his head, and both hands on the place where his hat should be.",
  ('Ask him in', 'a2'), ('Talk through the letter slot', 'a2b'))
n('a2b', H, ['g_bald'], "\"Very sensible,\" says the ghost, through the slot. \"I'd do the same. Only I can come through doors, you see, so I've been standing in your hall for some time.\" He has. He's behind you. He apologizes for the draft.",
  ('Ask what\'s the matter', 'a2'))
n('a2', H, ['g_bald'], "His name is Atticus. \"I was cutting through the burying ground,\" he says. \"There was music under the grass. I stopped to listen, and when I walked on, my hat didn't.\" You can see the wallpaper through him, and a minute ago you couldn't. \"I think I need it by sunup.\"",
  ('Look him over closely', 'a3', dict(roll=('wits', 8, 'a3f'), give='dust')), ('Get your coat and lamp', 'b1'))
n('a3', H, ['g_bald'], "There's gray powder on his collar, soft as flour, and it glitters. You've seen it before, on your fingers, after catching a moth. You fold a pinch of it into a bit of newspaper. Somebody with wings took that hat.",
  ('Get your coat and lamp', 'b1'))
n('a3f', H, ['g_bald'], "You hold the lamp too near and he goes out like a match, hat-place and all. It takes him a full minute to come back. \"Please don't do that,\" he says. You've burned a good bit of candle.",
  ('Say sorry and go', 'b1'))
n('b1', G, ['g_bald'], "Outside, all the gas lamps on the hill are dark except one. Snow's coming down without a sound. Atticus floats at your elbow and tries not to look at other people's hats in the shop windows. You've got until the sky goes gray.",
  ('Walk to the one lit lamp', 'l1', dict(no='lamp')), ('Try the medical college', 'm1', dict(no='college')), ('Go to the burying ground', 'g1', dict(no='stone')), ('Go down the steps in the burying ground', 'g5', dict(need='stone')))
n('l1', G, ['v_lamplighter'], "A lamplighter is standing under the light with his ladder, keeping very still. He looks all right until you look down. The ladder has a shadow. He doesn't. \"Took it Tuesday,\" he says. \"I only bent down to tie my boot. I don't dare leave the lamp now.\"",
  ('Ask who took it', 'l2', dict(give='lamp')), ('Give him your scarf', 'l3', dict(give='lamp')))
n('l2', G, ['v_lamplighter'], "\"The Moth Market,\" he says. \"They hold it under the burying ground when the clocks stop. Everything there used to belong to somebody up here. They don't take money. They take what you'd miss.\" He thinks. \"And never tell them your real name. They'll sell that too.\"",
  ('Thank him and go', 'b1', dict(give='name')))
n('l3', G, ['v_lamplighter'], "He winds it round twice and turns pink. \"It's the Moth Market you want, under the burying ground. Don't tell them your right name.\" Then he digs in his pocket and gives you a brass matchbox. \"Lucifers. Good ones. They don't care for a bright light down there.\"",
  ('Take the matches', 'b1', dict(give='matches', wick=1)))
n('m1', L, ['petunia_normal'], "There's a light on in the college cellar. A ghost in a very large red hat is writing labels for jars. \"You're late,\" she says, \"or early. Hold this.\" It's a foot. Her name's Petunia, and she isn't the least surprised to see you, or Atticus, or Atticus's bare head.",
  ('Help her put the skeleton back together', 'm2', dict(roll=('hands', 8, 'm2f'), give='college')), ('Tell her about the hat', 'm3', dict(give='college')))
n('m2', L, ['petunia_happy'], "You know which way round a shin goes, which is more than her last assistant did. In ten minutes he's standing. \"Lovely,\" she says, and gives you her second-best scalpel. \"It's steel. Things from under the hill can't abide it. Don't wave it about, just let them see it.\"",
  ('Take the scalpel', 'm3', dict(give='scalpel')))
n('m2f', L, ['petunia_surprised'], "You step back to admire him. He has two left knees. He looks down at them, looks at you, and falls over, and the lamp goes with him. Petunia says it's quite all right in a voice that means it isn't.",
  ('Tell her about the hat', 'm3', dict(wick=-1)))
n('m3', L, ['petunia_wink'], "\"A hat's not just a hat, on one of us,\" says Petunia. \"It's the last thing that remembers our shape.\" She straightens her own with both hands. \"Whoever runs that market has an eye for quality. Flatter her, don't beg. And if she offers you anything to eat, you've already had supper.\"",
  ('Ask for something from the shelf', 'm4', dict(roll=('charm', 8, 'm4f'))), ('Thank her and go', 'b1', dict(give='supper')))
n('m4', L, ['petunia_happy'], "She runs a finger along the jars and takes down one that seems to be empty. \"Last breath of a soprano,\" she says. \"She held that note for a minute and a half and then she fell in the orchestra. Somebody will want it.\" You put it in your coat, and it hums.",
  ('Say good night', 'b1', dict(give='breath')))
n('m4f', L, ['petunia_ugly' if False else 'petunia_normal'], "\"Absolutely not,\" says Petunia, moving between you and the shelf. \"The last person who borrowed a jar brought it back washed.\" She does remind you again about the supper.",
  ('Say good night', 'b1', dict(give='supper')))
n('g1', G, ['celandine_normal'], "The snow in the burying ground has tiny footprints in it, all going one way. A ghost in a brown kerchief is gathering something green from under the yew. \"You can hear it if you put your ear down,\" she says. She's right. Fiddles, and a great many people talking, a long way below.",
  ('Ask what she\'s picking', 'g2'), ('Follow the footprints', 'g3'))
n('g2', G, ['celandine_happy'], "\"Rowan, for not being led about,\" says Celandine, and pins a sprig on your coat before you can ask. \"They like to turn people round down there. You go in on a Friday and you come out with a beard. Keep hold of that and you'll keep hold of the time.\"",
  ('Thank her and follow the footprints', 'g3', dict(give='rowan')))
n('g3', G, ['k_stone', 'g_bald'], "The footprints stop at an old slate with a winged skull on it. As you lean in, the skull opens its eyes. \"NAME,\" it says, in a voice like a drawer. Atticus gets behind you.",
  ('Tell it your real name', 'g4b', dict(give='stone')), ('Give it a false one', 'g4', dict(roll=('charm', 9, 'g4f'), give='stone')), ('Show it the scalpel', 'g4c', dict(need='scalpel', give='stone')), ('Put your shoulder to the stone', 'g4d', dict(roll=('nerve', 9, 'g4f'), give='stone')))
n('g4', G, ['k_stone'], "\"Mrs. Philomena Crabtree,\" you say, \"of the Worcester Crabtrees.\" The skull thinks it over. \"PLEASED TO MEET YOU,\" it says, and the slate swings open like a pantry door. There are stone steps going down, and lamplight, and a smell of hot sugar.",
  ('Go down', 'k1'), ('Go back up the hill first', 'b1'))
n('g4b', G, ['k_stone'], "The skull says it back to you, slowly, twice, as if it were something to eat. Then it swings open. You go to tell Atticus your name's all right, and you find you can't quite get hold of it. It starts with the same letter as always. You think.",
  ('Go down', 'k1', dict(give='nameless')), ('Go back up the hill first', 'b1', dict(give='nameless')))
n('g4c', G, ['k_stone'], "You let the lamplight run along the blade. \"AH,\" says the skull. \"STEEL. NO NEED FOR THAT. GO ON IN. MIND THE THIRD STEP.\" The slate swings open so fast that it bangs. The third step is missing, so that was good of it.",
  ('Go down', 'k1'), ('Go back up the hill first', 'b1'))
n('g4d', G, ['k_stone'], "\"I SAY,\" says the skull, as you heave. \"I SAY!\" The slate gives with a crack, and you very nearly go down the steps on your face. Behind you the skull is telling the next stone over what the young people are like now.",
  ('Go down', 'k1'), ('Go back up the hill first', 'b1'))
n('g4f', G, ['k_stone'], "\"NO,\" says the skull, and blows. It's cold breath, two hundred years old, and it takes most of your light with it. Then it yawns, and the slate comes open anyway. You get the feeling it's nearly the end of its shift.",
  ('Go down', 'k1', dict(wick=-1)), ('Go back up the hill first', 'b1', dict(wick=-1)))
n('g5', G, ['k_stone'], "The slate's still open. \"YOU AGAIN,\" says the skull. Below, the fiddles have got faster.", ('Go down', 'k1'), ('Not yet', 'b1'))
n('k1', M, ['v_medium', 'v_spider-keeper'], "The Moth Market goes on farther than your light does. Stalls sell lost gloves, singly. A boy's selling last words off a tray. Gray moths as big as spaniels carry parcels overhead. Everyone's very polite, and nobody has quite the right number of fingers.",
  ('Ask at the hat stall', 'k2', dict(no='stall')), ('Ask the black cat', 'k4', dict(no='cat')), ('Look for the lamplighter\'s shadow', 'k6', dict(need='lamp', no='shadow')), ('Go where the music is', 'q1'))
n('k2', M, ['v_undertaker', 'g_hat'], "Four hundred hats, and not one of them his. \"Silk topper, red band, dented at the back?\" says the man. \"Lovely piece. Went straight upstairs. The Moth Queen has first pick.\" He looks at your head. \"I could do you a very nice price on the ears.\"",
  ('Ask what the Queen likes', 'k3', dict(roll=('wits', 8, 'k3f'), give='stall')), ('Keep your ears and move on', 'k1', dict(give='stall')))
n('k3', M, ['v_undertaker'], "You get him talking about the trade. \"Light,\" he says at last. \"She's a moth, isn't she? She can't help it. But nobody brings her any, because nobody down here can carry it. And music. She'll stop anything for a good voice.\" Then he tries to sell you a bowler.",
  ('Go back to the crowd', 'k1', dict(give='light')))
n('k3f', M, ['v_undertaker'], "He's so pleasant that you've taken off a glove before you notice. By the time you get your hand back, he's had the glove and an inch of your candle.",
  ('Go back to the crowd', 'k1', dict(wick=-1)))
n('k4', M, ['ves_sit_r0'], "He's the only one down here who isn't selling anything. He looks at Atticus, and he looks at you, and he says, quite clearly, \"Vesalius.\" Then he washes a foot for some time. Then he says, \"Well? Are you going to follow me or not?\"",
  ('Follow him', 'k5', dict(give='cat')), ('Scratch him under the chin first', 'k5', dict(roll=('hands', 8, 'k5f'), give='cat')))
n('k5', M, ['ves_up1'], "He takes you behind the stalls, where the moths hang up their wings. \"She'll offer you a trade, and it'll be a bad one,\" he says. \"She'll offer a game, and it'll be fair, because she gets bored of winning.\" He stops. \"If it goes badly, run for the fiddles and turn left. I'll be on the steps.\"",
  ('Thank him', 'k1', dict(give='left')))
n('k5f', M, ['ves_sit_l0'], "Wrong spot. He explains this with one paw. It isn't deep, but you drop the lamp. \"Under the CHIN,\" he says. Then, because he's fair, he tells you one thing. \"If it goes badly, run for the fiddles and turn left.\"",
  ('Thank him, sucking your thumb', 'k1', dict(give='left', wick=-1)))
n('k6', M, ['v_newsboy'], "You find it folded over a rail between a lady's reflection and somebody's sense of direction. \"Shadow, gentleman's, ladder not included,\" says the boy. \"What've you got for it? I'll take something you'd miss.\"",
  ('Give him your matches', 'k7', dict(need='matches', take='matches', give='shadow')), ('Talk him down', 'k7', dict(roll=('charm', 9, 'k6f'), give='shadow')), ('Give him the smell of your mother\'s kitchen', 'k8', dict(give='shadow')), ('Leave it', 'k1'))
n('k6f', M, ['v_newsboy'], "He laughs so hard that his tray rattles and two of the last words get out. You spend a good while helping him catch them. By the time you have, your candle's burned down and he's sold the shadow to a tree.",
  ('Go back to the crowd', 'k1', dict(give='sold', wick=-1)))
n('k7', M, ['v_newsboy'], "He rolls it up in newspaper for you. It weighs about as much as a sigh, and it kicks. You tuck it under your arm.", ('Go back to the crowd', 'k1', dict(give='folded')))
n('k8', M, ['v_newsboy'], "He holds a jar under your nose, and it's gone: the onions, the stove, the wet wool on the line. You remember that there was a kitchen. He hands you the shadow. Atticus doesn't say anything, and he takes your arm.",
  ('Go back to the crowd', 'k1', dict(give='folded')), )
n('q1', Q, ['k_queen'], "The music's playing for one person. The Moth Queen is twice your height, gray and gold, and soft all over. She's wearing Atticus's hat between her feelers. It suits her, which is going to make this harder. \"Visitors,\" she says. \"And one of them's fading. How pretty. Have some cake.\"",
  ('Say you\'ve already had supper', 'q2', dict(need='supper')), ('Say no, thank you', 'q2', dict(roll=('nerve', 8, 'q2f'))), ('Have some cake', 'q2f'))
n('q2f', Q, ['k_queen'], "One bite, or perhaps only the smell of it. It tastes like every birthday you ever had. When you look up, your candle's an inch shorter and your hair's longer. \"There,\" says the Queen. \"Now we're friends. What do my friends want?\"",
  ('The hat, please', 'q3', dict(wick=-1, no='rowan')), ('The rowan pricks you awake. The hat, please', 'q3', dict(need='rowan')))
n('q2', Q, ['k_queen'], "\"Manners,\" says the Queen. \"How unusual.\" The fiddles stop, and all those gray wings turn to look at you. \"You haven't come to dance. What is it you're after?\"",
  ('The hat, please', 'q3'))
n('q3', Q, ['k_queen', 'g_bald'], "\"This?\" She tips it. Atticus tips too, as if he were on the same string. \"I like it. I like him in it. But I'm fair, so make me an offer. Something you'd miss, or something I'd want.\" You can see the stars through Atticus now.",
  ('Offer her the soprano\'s last breath', 'e1', dict(need='breath')), ('Strike a match and give her the light', 'e2', dict(need='matches')), ('Offer her a game of dice', 'q4'), ('Snatch the hat and run', 'e4', dict(roll=('hands', 10, 'q5'))), ('Offer her your own hat and a good argument', 'e3', dict(roll=('charm', 10, 'q5'))))
n('q4', Q, ['k_queen'], "She claps all her hands. \"Oh, nobody ever asks!\" The dice are made from somebody's knuckles. \"Win, and you have your hat. Lose, and I have your candle down to the stub, and you can think of something better.\"",
  ('Roll, and don\'t blink', 'e5', dict(roll=('nerve', 9, 'q4f'))), ('Roll, and count the spots she\'s weighted', 'e5', dict(roll=('wits', 9, 'q4f'))))
n('q4f', Q, ['k_queen'], "\"Mine,\" says the Queen kindly, and the flame on your candle leans over to her side of the table. Atticus is hardly more than a collar. \"Again?\" she says. \"Or have you got something else in that coat?\"",
  ('Think again', 'q3', dict(wick=-2)))
n('q5', Q, ['k_queen'], "It doesn't work. Every wing in the place opens at once and it's like being hit with a pillow the size of a house. Through the feathers and the dust you can hear the fiddles, off to one side.",
  ('Run for the fiddles and turn left', 'q6', dict(need='left')), ('Get up and try something else', 'q3', dict(wick=-2)), ('Blow the moth dust back at them', 'q6', dict(need='dust', take='dust')))
n('q6', Q, ['ves_run_l2', 'g_hat'], "You come out behind the throne. The Queen's looking the other way, and the hat's within reach, hanging on a feeler like a hook by the door. A black cat on the steps looks at the hat, then looks at you, then very slowly looks at the hat again.",
  ('Take it', 'e4'))
n('e1', Q, ['k_queen', 'g_hat'], "You take out the stopper. One note comes up out of the jar, so high and clear that the moths stop in the air. It goes on for a minute and a half. Nobody moves. When it's over, the Queen takes off the hat without looking at it and holds it out. \"Go away,\" she whispers, \"before I want it back.\"",
  ('Put it on Atticus', 'z1'))
n('e2', Q, ['k_queen', 'g_hat'], "It flares up white. She makes a small sound and bends down to it, closer and closer, this enormous soft creature, with the flame in both her eyes. You put the match in her hand. You put the whole box in her hand. \"Take it,\" she says, not looking round. \"Take anything you like.\"",
  ('Put the hat on Atticus', 'z1'))
n('e3', Q, ['k_queen', 'g_hat'], "You tell her his is two sizes too small for her and the band's wrong for her coloring. You tell her yours has been rained on by three different oceans. This last part isn't true. She tries yours on and turns her head both ways. \"It IS better,\" says the Moth Queen, and throws you the other.",
  ('Put it on Atticus', 'z1'))
n('e4', Q, ['g_hat', 'ves_run_r2'], "You've got it. You've got it! You go up those steps like a cat with its tail on fire, and the cat beside you goes up them like you. Behind you there's a sound of four thousand wings and one very cross voice. The slate bangs shut. \"AND GOOD NIGHT,\" says the skull.",
  ('Put it on Atticus', 'z1'))
n('e5', Q, ['k_queen', 'g_hat'], "Your knucklebones come up grinning. Nobody breathes. Then the Moth Queen laughs, and dust comes down off the ceiling like snow. \"Oh, well played. Take it. Come back next year and I'll win it off you.\" You promise. You cross your fingers, and she's counting fingers, and lets you.",
  ('Put the hat on Atticus', 'z1'))
n('z1', G, ['atticus_happy'], "It settles on his head, and he comes back all at once, like a lamp being turned up. You can't see a thing through him. Up on the hill, every clock in Boston starts again, and it's ten past three, and it's still the same night. \"Well,\" says Atticus, and tips it to you. \"How do I look?\"",
  ('Take the lamplighter his shadow', 'z2', dict(need='folded')), ('Walk home', 'z3', dict(no='folded', lacks='nameless')), ('Try to remember your own name', 'z4', dict(need='nameless', no='folded')))
n('z2', G, ['v_lamplighter', 'atticus_happy'], "You unroll it in the snow and it runs to his feet like a dog. He stamps twice to be sure of it. Then he goes up his ladder and lights every lamp on the hill, one after another, all the way down to the harbor, though it isn't his job until tomorrow. It's the best ending there is.",
  ('The end', '*Everybody gets their own back'))
n('z3', H, ['atticus_happy', 'petunia_happy'], "You put the kettle on. Atticus can't drink it, but he likes to hold the cup. Around five o'clock Petunia turns up through the wall to see how it all came out, and she brings the foot. In the morning there's a gray moth on the windowsill, no bigger than a penny, looking at your hat.",
  ('The end', '*The hat comes home'))
n('z4', G, ['atticus_happy', 'celandine_happy'], "It isn't there. You left it with the skull. Atticus won't hear of it. He marches you back to the slate and the two of them argue for an hour, in whispers, with Celandine keeping score. At last the skull gives it up. It turns out there was nothing wrong with your name. It had only wanted one to practice on.",
  ('The end', '*Your own name back, slightly used'))
n('dark', G, ['g_candle0', 'celandine_normal'], "Your candle goes out. You feel somebody take your sleeve, and then there's snow on your face, and the burying ground, and Celandine sitting by you with a lantern. \"They turned you round,\" she says. \"They do that. I've kept you a light. There's time yet, if you go now.\"",
  ('Take her candle and go back down', 'k1', dict(wick=4)), ('That\'s enough for one night', '*Home before sunup, without the hat'))
CALL = [dict(n='Bonesetter', d='Steady fingers. Good with anything in pieces.', s=[2, 2, 1, 3], i='v_doctor-hunt'), dict(n='Medium', d='People tell you things. So do other things.', s=[2, 1, 3, 1], i='v_medium'), dict(n='Reporter', d='Notices everything. Writes it down.', s=[1, 3, 2, 1], i='v_newsboy'), dict(n='Gravedigger', d='Not afraid of the dark, or of digging in it.', s=[3, 1, 1, 2], i='v_resurrectionist')]
THING = dict(dust='moth dust', matches='brass matchbox', scalpel='scalpel', breath='soprano\'s last breath', rowan='sprig of rowan', folded='folded shadow')
img = os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../channel/images'))
for k, v in N.items():
    assert len(v['t']) < 345, (k, len(v['t']))
    for c in v['c']:
        assert c['to'][0] == '*' or c['to'] in N, (k, c['to']); assert len(c['l']) < 50, c['l']
        if 'roll' in c: assert c['roll'][2] in N; c['roll'] = list(c['roll'])
    for p in v['p']:
        if p+'.png' not in img: print('no picture', k, p)
seen = set(); todo = ['a1', 'dark']
while todo:
    k = todo.pop()
    if k in seen or k[0] == '*': continue
    seen.add(k); todo += [c['to'] for c in N[k]['c']]+[c['roll'][2] for c in N[k]['c'] if 'roll' in c]
print('scenes', len(N), 'unreached', set(N)-seen)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../channel/components/arcade/quest.json'), 'w').write(json.dumps(dict(n=N, call=CALL, thing=THING), separators=(',', ':')))
