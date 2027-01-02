# Everything Madame Verdigris can say on her own. Writes channel/components/arcade/oracle.json
import json, os
# name | upright | reversed
MAJ = '''The Fool|Go before you feel ready. You have packed enough.|You're leaping to get away from something. Look at what it is first.
The Magician|Every tool you need is already on the table. Start tonight.|Somebody is putting on a show. Watch their hands.
The High Priestess|You already know the answer. You've known since about Tuesday.|You've been talking yourself out of a good hunch.
The Empress|Good food, soft blankets, things that grow. Take all of it.|You're looking after everyone in the house except you.
The Emperor|Make the rule and keep it. Somebody has to be in charge.|Somebody is being bossy. It may be you.
The Hierophant|Ask the person who has done this forty years. They'd love to tell you.|The usual way won't do this time. Break with it politely.
The Lovers|Two of you, one choice. Pick the one you'd brag about.|You want two things that can't share a shelf.
The Chariot|Hold on tight and steer. Speed is on your side.|You're going very fast in no direction at all.
Strength|Gentleness will do it. You can't wrestle a cat into liking you.|You're more tired than you admit. Sit down before you fall down.
The Hermit|Shut the door and put the kettle on. You'll hear yourself think.|You've been alone with this long enough. Tell somebody.
Wheel of Fortune|It's turning your way. Be standing where it can find you.|A run of bad luck, and it does end. Don't bet the house meanwhile.
Justice|Tell it straight and it will come back to you straight.|Something's unfair and you've been polite about it. Stop that.
The Hanged Man|Wait. Look at it upside down. It makes more sense that way.|You're waiting for permission nobody is going to send.
Death|Something's finished. Bury it nicely and go home for supper. No one is dying, dear.|You keep digging up a thing you've already buried.
Temperance|A little of this, a little of that. Don't pour it all at once.|Too much of something. You know which thing.
The Devil|You could put it down any time. The chain has never been locked.|You've got one foot out of a bad habit. Bring the other.
The Tower|It was going to fall anyway. Better now, while you're awake.|You've been holding up a wall that wants to come down.
The Star|The worst is behind you. Drink some water and look up.|You've stopped hoping out loud. Start again, quietly.
The Moon|Things look stranger at night. Decide in the morning.|The fog's lifting. You'll feel silly about what scared you.
The Sun|A good plain happy day. Lie in it, belly up.|It's still a good day. You're just squinting.
Judgement|You're being called to something. You've heard it twice now.|You've been harder on yourself than any jury would be.
The World|Finished, and done well. Take your bow before the next thing.|One last bit left undone. It would take you an afternoon.'''
SU = [('Jars', '''A new feeling turns up. Let it in, it's wiped its feet.|You're pouring from an empty jar. Fill yours first.
Somebody likes you precisely as much as you like them.|The two of you are having different conversations.
A night with friends and too much laughing. Go.|Three's a crowd this week. Pick one of them.
You're bored with what's offered. Look again at the fourth one.|The sulk is over. You're hungry again. Good.
Three jars spilled, two still standing. Count those.|You've mopped up. You can stop apologizing to the floor.
Someone from the old days, and a kindness from them.|The past had worse plumbing than you remember.
Too many pretty choices, and half of them are fog.|You've finally picked one. Now don't peek at the others.
Walk away from a thing that's fine but isn't enough.|You keep going back to check if it's changed. It hasn't.
You get your wish. Yes, that one.|You got what you wanted and now you want a different one.
Everybody home, everybody fed, nobody shouting.|The family's out of tune. Somebody has to sing first.
A small surprise, probably with fur on.|Somebody's being a baby about it. Possibly you.
An invitation arrives with flowers and very little planning.|Lovely words, no follow-through. Wait for the deed.
You understand people without their saying so. Use it kindly.|You've soaked up everyone's mood. Wring yourself out.
Calm in a storm. People will steer by you.|All that calm is a lid. Something's boiling.'''),
('Lanterns', '''A spark. Do something with it before breakfast.|It's a damp match. Dry it off and try next week.
You're looking at the map with your coat on. Nearly time.|Afraid to leave the porch. The porch will still be here.
The ships are on their way. Watch the water.|A delay, and not your doing. Have a sandwich.
Something to celebrate at home. Use the good plates.|A party you don't want to go to. Then don't.
Five people, five opinions, one lantern each. It's only noise.|The squabble's run out of breath. Somebody offer biscuits.
You win this one, and people see you win it.|You did well and nobody clapped. I saw it.
Hold your ground. You're higher up than they are.|You're defending a hill you don't even like.
Everything at once, and quickly. Answer your letters.|Crossed wires. Read it again before you reply.
Battered but upright. One more push and then bed.|You're guarding against something that already went home.
You're carrying all of it. Put two down. No one will die.|You've finally dropped something. Leave it there.
Good news from somebody excitable.|A grand idea with no handle on it. Give it a handle.
Off at a gallop. Thrilling. Check your laces.|All that hurry, and you've left your hat behind.
You walk in and the lamps get brighter.|You're snapping at people. Eat something.
A big bold plan and the nerve to match.|The loudest person present isn't the one who's right.'''),
('Lancets', '''A clean thought cuts straight through the muddle.|You're being clever when you ought to be clear.
You won't choose because you won't look. Take the blindfold off.|You've looked. Now you can't pretend you haven't.
That one hurt. It was supposed to. It also heals.|The stitches are coming out. Don't pick at them.
Lie down. That's the whole reading. Lie down.|You've rested enough to be annoying. Up you get.
You could win this argument and eat supper alone.|Somebody's ready to make up. Meet them on the stairs.
Leaving for calmer water. Bring the cat.|You keep packing and not going.
Somebody's sneaking about. Count the spoons.|The truth comes out, and it's smaller than you feared.
You feel tied up. Wiggle. The knots are terrible.|There, you've got a hand loose.
Three in the morning thoughts. None of them count until sunrise.|The worry's shrinking. It was mostly shadow.
It can't get more finished than this. That's rather a relief.|You're sitting up already. I'm impressed.
Ask nosy questions. You'll learn something.|Gossip. Don't hand it on.
Charging in, mouth first. Mind who's standing there.|You were right and you were rude about it.
Say the true thing plainly, once, and sit down.|Your tongue's got an edge on it today. Sheathe it.
Think it through cold. Write it down. Then decide.|Somebody's using big words to hide a small idea.'''),
('Dimes', '''A seed of something useful. Put it in dirt, not in a drawer.|A good offer with a hole in it. Turn it over and look.
You're juggling, and you're good at it. Drop nothing tonight.|One ball too many. Hand one to Atticus.
Good work, noticed by people who know good work.|Too many cooks, and one of them is a ghost.
You're holding on so tight your hands hurt.|You spent it, or you let it go. Either way, breathe.
A lean spell. There's a lit window nearby. Knock on it.|The cold part's ending. Somebody saved you a plate.
Somebody gives, somebody takes. Notice which you are this week.|A gift with a string on it. Tug the string first.
You planted it. Now leave it alone and stop digging it up to check.|You're watering a fence post.
Do it again, and again, and a bit better.|You're bored of practicing. That's usually right before it gets good.
Your own garden, your own gate, a good robe. Enjoy it.|You've made it lovely and let nobody in to see.
Old houses, old money, old dogs. Something lasting.|A family argument about a teapot. It's not about the teapot.
Start learning the thing. You've bought the book already.|You've bought the book and not opened it.
Slow, dull, and it gets there. Bet on the slow horse.|You're stuck in a rut and you've hung curtains in it.
Warm kitchen, practical shoes, money in the tin.|You're fussing over the house so you needn't sit still in it.
Solid, generous, possibly asleep in a chair.|All that money and he counts the candles.''')]
RANK = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King']
cards = []
for l in MAJ.split('\n'): n, u, r = l.split('|'); cards.append([n, u, r])
for s, t in SU:
    L = t.split('\n'); assert len(L) == 14, (s, len(L))
    for rk, l in zip(RANK, L): u, r = l.split('|'); cards.append([f'{rk} of {s}', u, r])
assert len(cards) == 78 and len({c[1] for c in cards} | {c[2] for c in cards}) == 156
# what yes, maybe or no a card leans to when it's the right way up (1 yes, 0 can't say, -1 no)
NO = {'The Hermit', 'The Hanged Man', 'Death', 'The Devil', 'The Tower', 'Five of Jars', 'Eight of Jars', 'Four of Jars', 'Three of Lancets', 'Five of Lancets', 'Seven of Lancets', 'Eight of Lancets', 'Nine of Lancets', 'Ten of Lancets', 'Five of Dimes', 'Ten of Lanterns', 'Five of Lanterns', 'Four of Dimes'}
MAYBE = {'The High Priestess', 'The Moon', 'Justice', 'Temperance', 'Wheel of Fortune', 'Seven of Jars', 'Two of Lancets', 'Four of Lancets', 'Two of Dimes', 'Seven of Dimes', 'Two of Lanterns'}
for c in cards: c.append(-1 if c[0] in NO else 0 if c[0] in MAYBE else 1)
FORT = '''A door you gave up on will open from the other side.
You will find the thing you lost in the place you already looked. Twice.
Someone is about to tell you a secret. Act surprised.
A small animal will make an important decision on your behalf.
You will be thanked for something you forgot you did.
Beware of a man with two hats.
Soup is coming. I see soup very clearly.
An old friend is thinking about you and is too embarrassed to write. Write first.
You will win an argument by being quiet, and it will drive them mad.
Something in your attic misses you.
The next stranger who makes you laugh is worth knowing.
You'll be offered a second slice. History turns on your answer.
A letter is late. The news in it isn't.
Your good coat has something in the pocket.
You will say exactly the right thing, four hours too late. Say it anyway.
You will make something with your hands this month and be insufferable about it.
Three people will ask your advice. Charge the third.
A light left on in the window will bring somebody home.
You're going to change your mind about someone. For the better.
The cat knows. The cat isn't telling.
Money comes in small and steady, like mice.
You will hear your own name said kindly from across a street.
A mistake you made in spring turns out to be load-bearing.
Somebody admires your handwriting, your hat, or your nerve. Two of those are correct.
Trouble is on the stairs, but it's only the vacuum.
You'll get a good idea in the bath. Keep a pencil there.
A door will creak at ten past three. Roll over. It's only Atticus.
Do the dull thing first tomorrow. The afternoon is going to be marvelous.
You will be caught in the rain with good company.
A thing you thought was broken only needs oil. I speak from experience.
Next time you're asked to sing, sing.
You have been underestimated by a person in beige.
An unexpected trunk. Open it slowly.
Your luck is in the kitchen, behind the flour.
Someone will return a book, a dish or an apology.
You'll tell a story so well that somebody checks behind them.
Say no to the first offer. Say yes to the second. Have pudding.
Somebody small and furry will sit on the exact page you need.
You're nearer the end of it than you think.
A ghost has been wearing your hat. It looks better on you.'''.split('\n')
# the twelve houses: what part of life the Moon, or a planet, is standing in
HOUSE = ['you yourself, your face and your front door', 'money, belongings, and what you think you\'re worth', 'letters, errands, sisters, brothers and neighbors', 'home, family, and whatever\'s in the cellar', 'romance, mischief, and things you make for fun', 'work, chores, and the animals you feed', 'partners, close friends, and open enemies', 'secrets, debts, and other people\'s attics', 'travel, study, and big opinions', 'your reputation and what you\'re known for', 'friends, crowds, and wishes', 'sleep, solitude, and what you don\'t tell people']
MOONSIGN = ['Everyone\'s in a hurry. Count to five before you answer.', 'Good night for food, and for not being rushed.', 'Talk to somebody. Talk to two people.', 'Stay in. Feed someone.', 'Wear the good hat. Be looked at.', 'Tidy one drawer. Only one.', 'Be charming. Let someone else choose the film.', 'People mean more than they say tonight. Listen for it.', 'Plan a trip, even if it\'s only to the corner.', 'Do one sensible thing and be smug about it.', 'Try it the peculiar way.', 'Go to bed early. Write down what you dream.']
PLAN = {'mercury': ['Say it plainly there, and get it in writing.', 'Letters go astray there and old friends turn up. Read everything twice.'], 'venus': ['You\'re lucky and well liked there. Use it.', 'An old affection is back for its umbrella.'], 'mars': ['That\'s where your nerve is this month. Push.', 'You\'re pushing on a door there that says pull.'], 'jupiter': ['Things grow there, whether or not you water them.', 'Good luck there, arriving late and out of breath.'], 'saturn': ['Hard work there, and it holds once it\'s built.', 'An old chore there wants finishing properly.']}
# transits, in the usual meanings: what each planet does to a part of a birth chart. {N} is the part.
# three each: on top of it (conjunct), getting along (sextile, trine), at odds (square, opposite)
TRANS = {'pluto': ['{N} is being taken down to the studs and built again. That takes a couple of years.', 'You can dig up something old about {n}, and be better for it.', 'There\'s a power struggle over {n}. You\'ll come out of it changed, and nobody gets to rush it.'],
 'neptune': ['{N} has gone soft at the edges. Good for art and dreams. Poor for contracts.', 'Trust your imagination with {n}. It\'s running clear.', 'There\'s fog over {n}. Don\'t sign anything you can\'t see the bottom of.'],
 'uranus': ['Expect a jolt to {n}. Part of you has been asking for one.', 'A good surprise for {n}. Try the peculiar way of doing it.', '{N} won\'t sit still. Something breaks loose, and it was ready to.'],
 'saturn': ['A serious season for {n}. What\'s sound stays. What isn\'t comes off in your hand.', 'Steady work on {n} pays off now. Build something.', 'Saturn is testing {n}. It\'s slow and it\'s tiring, and it passes if you do the work.'],
 'jupiter': ['Luck and growth for {n}. This comes round about every twelve years, so use it.', 'A door is open for {n}. Walk through it.', 'Too much of a good thing with {n}. Enjoy it, and don\'t overpromise.'],
 'mars': ['There\'s heat on {n} this week. Use it before it uses you.', 'Plenty of push behind {n}. Get on with it.', 'Friction over {n}. Count to ten, then speak.'],
 'sun': ['A light on {n}, for a day or so.', 'An easy day for {n}.', 'A day\'s grumbling over {n}. It\'s gone by the weekend.'],
 'venus': ['Sweetness for {n}. Say yes to the invitation.', 'Somebody\'s kind to you about {n}.', 'You want to be indulged about {n}. Within reason.'],
 'mercury': ['Letters and talk about {n}. Read them twice.', 'The right words come easily about {n}.', 'Crossed wires about {n}. Ask what they meant.']}
NATAL = {'sun': 'who you are', 'moon': 'your feelings and your home', 'rising': 'how you meet the world', 'mercury': 'how you think and talk', 'venus': 'love, money and what you find beautiful', 'mars': 'your temper and your drive', 'jupiter': 'your luck and what you believe', 'saturn': 'your duties and your limits'}
RETURN = {'saturn': 'That\'s your Saturn return. It comes every twenty-nine years or so, and it asks what you\'re going to be when you grow up.', 'jupiter': 'That\'s your Jupiter return, once in twelve years. A new round of luck. Plant something.'}
# [words to look for, answers]; the first match wins
TALK = [
 ['who are you|your name|about yourself|introduce', ['Madame Verdigris. Porcelain where you can see, copper where you can\'t.', 'I\'m the lady in the glass box. I came with the house, or the house came with me.']],
 ['how old|your age|when were you|who made|who built', ['I stopped counting when my counting wheel wore out.', 'A clockmaker built me to settle a bet. He lost it.']],
 ['are you real|are you a robot|are you ai|a machine|are you alive|are you human', ['I\'m gears, a bellows and seventy-eight cards, dear. I\'m as real as your doorbell.', 'I\'m a machine, and an honest one. I make good guesses in a nice voice.']],
 ['can you really|is this real|do you believe|is it true|are you fake', ['I shuffle fairly and the planets are where I say they are. What you make of it is the magic part.']],
 ['lottery|winning number|lotto|gamble|casino|bet on', ['If I knew the numbers I\'d own a much bigger cabinet.', 'Keep your coins. The only slot that ever paid out is mine, and it pays in paper.']],
 ['when will i die|when do i die|going to die|how will i die', ['That ticket I never print. I don\'t know it, and I wouldn\'t tell you over the radio. Pick another question.']],
 ['sick|cancer|diagnos|symptom|pregnan|doctor|medicine|medication|pills|surgery', ['That one\'s for a doctor, dear, not a fortune teller. I\'ve a gear where my heart should be. Do ring them, and then come tell me about it.']],
 ['lawsuit|lawyer|sue |in court|invest|stock|crypto|mortgage', ['Ask somebody with a license and a desk. I\'d only charm you into it.']],
 ['petunia', ['Petunia once asked to see my insides. I said after I\'m dead. She said, good news.', 'Petunia labels everything. I have a tag on my elbow that says ELBOW.']],
 ['atticus', ['Atticus asks for his fortune daily. It\'s always the hat.', 'He tips his hat to me every night. I can\'t tip mine, it\'s riveted on.']],
 ['celandine', ['Celandine reads the same sky I do. She does it with herbs. We don\'t discuss it.', 'Celandine oils my neck. I tell her the good fortunes.']],
 ['tommy|two bites|2 bites', ['Tommy took two bites of my sleeve and lost interest.', 'I drew a card for Tommy. He sat on it.']],
 ['yin|kitten|princess|pretty paws', ['Her Highness watches me from behind the chair. I\'ve told no one how long she\'s been there.', 'She hissed at me for a week. Now she sleeps on my gearbox. It\'s the warmth.']],
 ['vesalius', ['Vesalius stares into my glass ball. I think he\'s ahead of me.', 'Black cat, excellent posture. He and I are the only professionals here.']],
 ['gerald|vacuum', ['Gerald drove into my cabinet four times. I foresaw three.']],
 ['my cat|cats|the cat', ['Every cat I\'ve met has known the future and declined to help.']],
 ['ghost|haunt|spirit', ['There are several behind you, but they\'re only watching the television.', 'Ghosts are no trouble. It\'s the living who tap on the glass.']],
 ['good morning', ['Is it? They only wind me at night. Good morning, then.']],
 ['good night|goodnight|goodbye|bye|see you', ['Good night, dear. Leave the lamp on, I like to see who comes in.', 'Off you go. I\'ll be here. I\'m bolted down.']],
 ['thank', ['You\'re welcome. Most people only bang on the side.', 'Pleasure. Mind the step, it isn\'t there.']],
 ['love you|you\'re pretty|beautiful|like you|you\'re funny|you are funny', ['Flatterer. My cheeks are only paint, or I\'d be blushing.', 'Oh, stop. Go on a little first, then stop.']],
 ['hate you|stupid|shut up|you suck|ugly', ['I\'ve been hit with an umbrella by a bishop, dear. You\'ll have to try harder.']],
 ['joke|make me laugh|funny', ['Why did the skeleton skip the ball? Nobody to go with. Petunia has that one on a mug.', 'A ghost walks into a cabinet. Ow, I said. That\'s the joke, it was my cabinet.']],
 ['sing |a song|song ', ['I had a music box fitted once. It only did the first half of a waltz. I\'ve been on edge ever since.']],
 ['how are you|how do you feel|how\'s it going|you ok', ['A bit stiff in the neck. Otherwise wound and ready.', 'Under the paint I\'m quite green, dear. And you?']],
 ['i\'m sad|i am sad|lonely|bad day|awful day|depressed|crying|upset|heartbroken', ['I\'m sorry, dear. Sit down by the glass a while. Is there somebody you could ring tonight? I\'m good company, but I can\'t put the kettle on.', 'That sounds like a heavy day. No cards for it. Eat something warm, and tell a person who can hug you. My arms only go up and down.']],
 ['i\'m tired|i am tired|exhausted|can\'t sleep|insomnia', ['Then the cards can wait. I\'ve been sitting since before the electric light, and I recommend it.']],
 ['i\'m happy|i am happy|good day|great day|good news', ['Well, don\'t just stand there, tell me all of it.', 'Good. I\'ll note it in the brass. We like to keep a record of the nice ones.']],
 ['scared|afraid|worried|anxious|nervous', ['Most of what frightens people in here turns out to be Atticus. Tell me what it is, or ask me for a card, and we\'ll look at it together.']],
 ['hello|hi |hey|good evening|good afternoon|howdy|greetings', ['Good evening. Mind the cord. What would you like to know?', 'Ah, company. Sit where I can see you.', 'Hello, dear. I had a feeling. I have that feeling every time, but still.']],
 ['what can you do|help |what do i ask|how does this work', ['Ask me anything and I\'ll pull a card on it. Or have a fortune, three cards, or your stars.']],
 ['weather|rain|snow', ['My left knee says rain. My left knee has said rain since it was fitted.']],
 ['new year|resolution', ['My resolution is to say less. You see how it\'s going.']],
 ['secret', ['The second drawer from the bottom has a false back. That\'s all I\'m saying.']]]
TOPIC = [['love|date|dating|boyfriend|girlfriend|husband|wife|marry|marriage|crush|romance|partner', 'On love, then.'], ['job|work|boss|career|interview|raise|promotion|tour', 'Work, is it.'], ['money|rent|bill|rich|afford|pay', 'Money. Always money. Very well.'], ['move|house|apartment|home', 'The house, then.'], ['travel|trip|vacation|flight', 'A journey.'], ['friend|family|mother|father|sister|brother|son|daughter', 'People. The hardest sort of question.'], ['write|book|podcast|story|script|art|video|show', 'Ah, you\'re making something.']]
CHAT = ['Let\'s ask the deck.', 'I\'ll turn one over.', 'Hm. My gears don\'t know. The cards might.', 'Hold still. Shuffling.']
YES = ['I\'d say yes.', 'The brass says yes.', 'Yes, and sooner than you think.']
NOPE = ['Not as things stand.', 'I wouldn\'t count on it.', 'The brass says no. It says it kindly.']
DUNNO = ['It could fall either way.', 'Ask me again when the kettle\'s boiled.', 'Undecided. So are you, I think.']
GREET = ['Good evening. I am Madame Verdigris. Ask me something.', 'Somebody\'s there. Good. I get so tired of the moth.', 'Come closer. Not that close, you\'ll fog the glass.', 'You\'ve woken me. That\'s all right, it\'s what the button is for.']
IDLE = ['Still there? I can hear you breathing.', 'The moth on my collar is real. Don\'t tell her she isn\'t.', 'Tick. Tick. That one\'s me.', 'I once told a fortune to a coat stand. It came true.', 'Something just walked over my wiring. Small feet.']
CARE = 'I\'m going to stop being a machine in a box for a moment. What you said matters, and you deserve a real person with you right now. In the US you can call or text 988, any hour, and talk to someone. If you might act on it, please call 911, or get to somebody near you. Will you do that?'
# ---- the spreads: key, name, [(place, what it's for)], where each card lies (in cards across and down, and turned or not)
def grid(*rows):
    w = max(rows); return [[(w-r)/2+i+.5, j+.5] for j, r in enumerate(rows) for i in range(r)]
SPREADS = [
 ('roads', 'Two Roads', 'Where you stand|as things are|The first road|what it asks of you|Down the first road|where it goes|The second road|what it asks of you|Down the second road|where it goes', [[1.6, 2.5], [.85, 1.5], [.5, .5], [2.35, 1.5], [2.7, .5]]),
 ('cross', 'The Cross', 'The heart of it|what this is about|Behind it|how it got here|Ahead of it|where it is heading|Under it|what nobody has mentioned|Over it|the best you can make of it', [[1.5, 1.5], [.5, 1.5], [2.5, 1.5], [1.5, 2.5], [1.5, .5]]),
 ('pair', 'You and Them', 'You|what you bring|Them|what they bring|Between you|what you have made together|What helps|do more of this|What gets in the way|do less of this', [[.5, 1.5], [2.5, 1.5], [1.5, 1.5], [1.5, .5], [1.5, 2.5]]),
 ('horseshoe', 'The Horseshoe', 'The past|what led here|The present|how it is now|Hidden|what you haven\'t seen|You|how you are going about it|Other people|what they think and do|In the way|what has to be got round|What comes of it|if you carry on', [[.5, .5], [.7, 1.55], [1.6, 2.55], [2.75, 2.75], [3.9, 2.55], [4.8, 1.55], [5, .5]]),
 ('celtic', 'The Celtic Cross', 'The matter|what this is about|What crosses it|help or hindrance|Over it|the best you can hope for|Under it|what it is built on|Behind it|what is passing|Ahead of it|what is coming next|Yourself|how you are handling it|Your house|the people round you|Hopes and fears|often the same thing|What comes of it|where it all leads', [[1.75, 2], [1.75, 2, 1], [1.75, 1], [1.75, 3], [.5, 2], [3, 2], [4.3, 3.5], [4.3, 2.5], [4.3, 1.5], [4.3, .5]]),
 ('body', 'The Anatomy Lesson', 'Your head|what you think about it|Your tongue|what needs saying|Your heart|what you want|Your hands|what to do about it|Your guts|what you already know|Your feet|where you are going', [[1.5, .5], [2.6, .8], [1.5, 1.5], [.4, 1.8], [1.5, 2.5], [1.5, 3.5]]),
 ('house', 'The House', 'The attic|what you have put away|The parlor|what you show people|The kitchen|what keeps you going|The front door|what is coming in|The basement|what you are working on|The tunnels|what is underneath it all', [[1.5, .5], [1, 1.5], [2, 1.5], [1, 2.5], [2, 2.5], [1.5, 3.5]]),
 ('week', 'The Week Ahead', '', grid(4, 3)),
 ('year', 'The Year Ahead', '', grid(4, 4, 4)),
]
from places_words import PLACES
spreads = []
for k, n, t, at in SPREADS: t = t.split('|') if t else []; spreads.append(dict(key=k, name=n, places=[[t[i], t[i+1]] for i in range(0, len(t), 2)], at=at)); assert not t or len(t)//2 == len(at), k
CLOSE = dict(majors='Mostly big cards, the ones with names. This isn\'t a small matter, and it isn\'t all up to you.', rev='A lot of these are on their heads. Slow down. Something\'s being gone about the wrong way.',
  suit=['Mostly Jars. This is about feelings, whatever anybody says it\'s about.', 'Mostly Lanterns. There\'s plenty of fire here. Use it before it goes out.', 'Mostly Lancets. You\'re doing this in your head. Somebody needs to speak plainly.', 'Mostly Dimes. It comes down to work, money, or who does the washing up.'],
  mix=['A bit of everything. Look at the card you liked least. Start there.', 'No one thing is running this. Go back to the first card and read it again.', 'That\'s all of them. The one you keep looking at is the one that matters.'])
d = dict(places={k: [t.split('\n') for t in v] for k, v in PLACES.items()}, spreads=spreads, close=CLOSE, cards=cards, fortunes=FORT, houses=HOUSE, moonsign=MOONSIGN, planets=PLAN, trans=TRANS, natal=NATAL, back=RETURN, talk=[[a.split('|'), b, a.split('|')[0] in ('lottery', 'when will i die', 'sick', 'lawsuit')] for a, b in TALK], topic=[[a.split('|'), b] for a, b in TOPIC], chat=CHAT, yes=YES, nope=NOPE, dunno=DUNNO, greet=GREET, idle=IDLE, care=CARE,
  grave=['kill myself', 'killing myself', 'suicid', 'end my life', 'ending my life', 'take my own life', 'want to die', 'wanna die', 'wish i was dead', 'wish i were dead', 'better off dead', 'better off without me', 'hurt myself', 'hurting myself', 'harm myself', 'cut myself', 'cutting myself', 'self harm', 'self-harm', 'don\'t want to be alive', 'dont want to be alive', 'don\'t want to live', 'dont want to live', 'don\'t want to be here anymore', 'dont want to be here anymore', 'no reason to live', 'end it all'])
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../channel/components/arcade/oracle.json')
open(p, 'w').write(json.dumps(d, ensure_ascii=True, separators=(',', ':')))
L = [len(c[1]) for c in cards]+[len(c[2]) for c in cards]; print('longest card', max(L), 'mean', sum(L)/len(L), 'file', os.path.getsize(p))
