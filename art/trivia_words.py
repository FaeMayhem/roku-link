# The trivia. Every answer was checked against the source named beside it (January 2027). Writes trivia.json.
import json, os
Q = '''What was the secret of Mrs. Winslow's Soothing Syrup, for teething babies?|Morphine|Peppermint|Cod liver oil|Honey|It had 65 milligrams of morphine to the fluid ounce. It went on sale in Maine in 1845 and stayed on sale until 1930.|wikipedia Mrs. Winslow's Soothing Syrup
In 1911 the American Medical Association listed Mrs. Winslow's Soothing Syrup under what heading?|Baby Killers|Nursery Helps|Harmless Tonics|Questionable Sweets|They weren't being subtle. It was sold for another nineteen years anyway.|wikipedia Mrs. Winslow's Soothing Syrup
What did Clark Stanley, the Rattlesnake King, actually put in his Snake Oil?|Mineral oil and red pepper|Rattlesnake fat|Cobra venom|Olive oil and garlic|When the government tested it in 1917 it was mostly mineral oil, with a little fat, red pepper, turpentine and camphor.|wikipedia Patent medicine
Where did Clark Stanley show off his snakes in 1893?|The Chicago World's Fair|The Tower of London|Coney Island|The White House lawn|He processed rattlesnakes in front of the crowds at the World's Columbian Exposition.|wikipedia Patent medicine
What was the Tempest Prognosticator?|A barometer powered by leeches|A seasickness cure|A thunder machine for theaters|A very loud umbrella|Twelve leeches in twelve bottles. When a storm was coming they climbed up and rang a bell.|wikipedia Tempest prognosticator
What did George Merryweather call the leeches in his storm predictor?|His jury of philosophical councilors|His little sailors|The Twelve Apostles|His wet nurses|He showed the thing at the Great Exhibition of 1851 and wanted one in every British port. The government chose barometers.|wikipedia Tempest prognosticator; George Merryweather
How did early rescuers in London try to revive the drowned?|Tobacco smoke up the backside|Ringing church bells|A bucket of eels|Reading them the newspaper|With a bellows and a pipe. The group behind the kits became the Royal Humane Society.|sciencemuseum.org.uk Saving lives with a puff of smoke
What was surgeon Robert Liston famous for?|Speed|Gentleness|His singing|Never losing a patient|He was called the fastest knife in the West End. Before anesthetic, quick was kind.|wikipedia Robert Liston
What is Robert Liston said to have shouted before an amputation?|Time me, gentlemen!|Stand clear of the blood!|Is there a doctor in the house?|Hold my brandy!|His students stood by with watches. One story has him taking a leg off in two and a half minutes.|wikipedia Robert Liston
Robert Liston's remark on first operating with ether in 1846 was that this Yankee dodge beats what?|Mesmerism|Brandy|Prayer|A mallet|He said it beat mesmerism hollow. Some surgeons really had been trying hypnosis.|wikipedia Robert Liston
How many people did Burke and Hare murder in 1828?|16|3|40|None, they only dug|Sixteen in about ten months, in Edinburgh. They sold the bodies for dissection.|wikipedia Burke and Hare murders
Which doctor bought the bodies from Burke and Hare?|Robert Knox|Joseph Lister|John Snow|Henry Jekyll|He taught anatomy. He was never charged.|wikipedia Burke and Hare murders
What happened to William Burke after he was hanged?|He was publicly dissected|He was buried at sea|He was stuffed|He was sent to France|Fitting, really. His skeleton is still at the medical school in Edinburgh.|wikipedia Burke and Hare murders
What is said to be made from William Burke's skin?|A book cover|A drum|A pair of boots|A lampshade|It's at Surgeons' Hall in Edinburgh, along with his death mask.|wikipedia Burke and Hare murders
What did the Anatomy Act of 1832 change in Britain?|Unclaimed workhouse dead could be dissected|Dissection was banned|Surgeons had to wear gloves|Bodies had to be paid for in gold|It put the body snatchers out of business, at the expense of the poor.|wikipedia Burke and Hare murders
What went through Phineas Gage's head in 1848?|An iron rod over three feet long|A cannonball|A railway spike|An icicle|Three feet seven inches, and thirteen and a quarter pounds. It landed about eighty feet away.|wikipedia Phineas Gage
What did Phineas Gage do soon after the iron went through his skull?|Talked, and walked to a cart|Slept for a month|Forgot how to read|Asked for it back|He rode to his lodgings in an oxcart. Dr. Harlow saw him through the infection that followed.|wikipedia Phineas Gage
What job did Phineas Gage take in Chile?|Driving stagecoaches|Mining copper|Selling hats|Teaching English|He drove the route between Valparaiso and Santiago for years, missing a piece of his brain.|wikipedia Phineas Gage
Where is Phineas Gage's skull today?|Harvard's Warren Anatomical Museum|The Smithsonian|The Tower of London|Still in California|His iron is there with him.|wikipedia Phineas Gage
How did many safety coffins call for help?|A cord that rang a bell|A steam whistle|A trained pigeon|A speaking doll|In one design from 1829 the strings were tied to the hands, the head and the feet.|wikipedia Safety coffin
What did Dr. Gutsmuth do to prove his safety coffin worked in 1822?|Had himself buried, and ate dinner down there|Tested it on a goat|Buried his landlord|Sent a letter from it|The meal came down the pipe. He stayed for several hours.|wikipedia Safety coffin
How many people are recorded as saved by a safety coffin?|None|One|12|Over 200|Not one documented case. They were a comfort to the buyer, though.|wikipedia Safety coffin
What was the very first stethoscope made of?|Rolled-up paper|A cow's horn|Brass|A hollow bone|In 1816 Dr. Laennec didn't care to put his ear on a young lady's chest, so he rolled up some paper.|aamc.org; NIH PMC1570491
What was Vin Mariani, the French tonic of the 1860s?|Wine with coca leaves|Fizzy prune juice|Beef tea|Garlic vinegar|About six milligrams of cocaine to the ounce. People reported feeling much better.|wikipedia Vin Mariani
Which pope gave Vin Mariani a gold medal and appeared on its poster?|Leo XIII|Pius IX|Gregory XVI|Innocent III|They say he kept a flask of it about him.|wikipedia Vin Mariani
Which president sipped coca wine while writing his memoirs?|Ulysses S. Grant|Abraham Lincoln|Chester Arthur|James Garfield|He was near the end of his life, and finished the book.|wikipedia Vin Mariani
Why did Atlanta's John Pemberton make a version of his coca wine without the wine?|Alcohol was banned there|The grapes failed|His wife objected|It stained the bottles|He added fizz and called it Coca-Cola.|wikipedia Vin Mariani
What did Victorian ladies nibble to clear up their freckles?|Arsenic wafers|Chalk biscuits|Dried rose petals|Charcoal toast|Sears sold them. The advertisements called them perfectly safe.|allthatsinteresting.com Victorian facts; historycollection.com
What was the painters' color Mummy Brown made from?|Ground-up mummies|Roasted acorns|River mud|Cinnamon|Actual Egyptians. It's a warm shade.|allthatsinteresting.com 19th century family planning
What did Lord Londesborough invite guests to watch at half past two?|The unwrapping of a mummy|A tooth being pulled|A balloon landing|His will being read|The invitation said: a mummy from Thebes to be unrolled at half-past two.|allthatsinteresting.com Victorian facts
What did Dr. John Snow give Queen Victoria in 1853, at the birth of Prince Leopold?|Chloroform|Laudanum|Gin|Ether|It went so well that childbirth without screaming became respectable.|John Snow archive, Michigan State University
What did Dr. John Snow blame for the Soho cholera of 1854?|One water pump|Bad oysters|The fog|A sick cow|He mapped the deaths and they all pointed to it. There was a cesspool next door.|mentalfloss.com 7 Very Victorian Ways to Die
How does a character die in Dickens's Bleak House?|He bursts into flames by himself|He's eaten by a leopard|He drowns in soup|He's struck by a hansom cab|Some Victorians believed a heavy drinker might simply catch fire.|mentalfloss.com 7 Very Victorian Ways to Die
Where did some Victorian dentures get their teeth?|Dead people|Sheep|Piano keys|Sharks|Several strangers' teeth might be set in one piece of ivory.|historysnob.com 20 creepy facts about the Victorian era
Why did Dr. Josef Hyrtl collect 139 skulls?|To prove phrenology was nonsense|To prove phrenology was true|For his garden wall|To sell to artists|He showed that heads vary so much, the bumps mean nothing. The Mutter Museum bought them in 1874.|muttermuseum.org; wikipedia Mutter Museum
Why is the Soap Lady in Philadelphia called that?|Her body turned to a soapy wax|She invented a soap|She was found in a bathtub|She drank it|Fat can turn into a waxy stuff called adipocere. She was dug up in 1875.|allthatsinteresting.com Mutter Museum
What happened to Eben Byers, who drank nearly 1,400 bottles of radium water?|Radium poisoning killed him|He lived to 104|He glowed but was fine|He lost his hair and nothing else|The tonic was called Radithor. A little after our time, but the same old story.|wikipedia Patent medicine'''
P = '''Which is the only bone in your body that doesn't touch another bone?|The hyoid|The kneecap|The collarbone|The big toe|It's a little horseshoe in your throat, hung there on muscles and ligaments. You need it to swallow and talk.|theconversation.com; livescience.com
The tailbone is called the coccyx because it looks like what?|A cuckoo's beak|A rooster's comb|A snail|A question mark|Coccyx comes from the Greek for cuckoo.|Duke anatomy terminology; blog.plover.com
The socket of your hip is the acetabulum. What does that mean?|Little vinegar cup|Little saddle|Deep well|Egg cup|The Romans kept one on the table to dip their bread in.|hekint.org; Duke anatomy terminology
Clavicle, the collarbone, is Latin for what?|Little key|Little wing|Coat hanger|Little branch|Clavis is a key. Somebody thought it looked like one.|Duke anatomy terminology
Which muscle is named after tailors, for the way they sat?|The sartorius|The soleus|The masseter|The deltoid|It runs across your thigh and crosses your legs for you. Tailors sat cross-legged to sew.|aclandanatomy.com; hekint.org
The little flap at the front of your ear is the tragus. What's it named after?|A goat|A shell|A door|A tragedy|Some people grow a tuft of hair there, like a goat's beard.|NPR, The Seahorse In Your Brain
What does hippocampus, a part of the brain, mean?|Seahorse|Horse field|Hippopotamus|Little hill|It helps with memory, and it does look rather like one.|NPR, The Seahorse In Your Brain
The fibula in your lower leg is named for what?|A clasp or brooch|A flute|A fib|A fishing rod|Romans pinned their clothes with one. The bigger bone is the frame, and the fibula is the pin.|hekint.org; blog.plover.com
What does cochlea, in your inner ear, mean?|Snail shell|Little drum|Seashell song|Corkscrew|It's coiled up just like one.|Duke anatomy terminology
One small bone in the wrist is the pisiform. What's it shaped like?|A pea|A fish|A coin|A tooth|That's all the name means. Like a pea.|UMN anatomy terminology
One layer wrapped around your brain is the pia mater. What does that mean?|Tender mother|Thin paper|Holy water|Gray matter|Under it all, your brain is being held by its tender mother.|UMN anatomy terminology
What does patella, the kneecap, mean?|Little plate|Little shield|Door knob|Pebble|Somewhere there's a doll's tea party with two of them on the table.|UMN anatomy terminology
The pancreas is named for being all what?|Flesh|Sugar|Water|Trouble|All flesh, no fat or bone. Butchers sell it as a sweetbread.|Duke anatomy terminology
About how many bones does a newborn baby have?|300|206|150|412|Many join up as we grow. A grown-up has 206.|fatherly.com; GSU
How many bones are in a grown-up skeleton?|206|106|300|187|More than half of those are in the hands and feet.|GSU, Bone By Bone
How many of your bones are in your hands and feet?|106|54|28|150|That's more than half of all the bones you've got.|buzzfeed.com
Which is the only bone in the skull that moves?|The jaw|The cheekbone|The forehead|The nose|There are twenty-two bones in there, and the other twenty-one are locked together.|Pressbooks Anatomy and Physiology
The smallest bones in your body are in which part?|The ear|The nose|The little toe|The eye socket|The hammer, the anvil and the stirrup.|sciencealert.com
What is the fabella?|A tiny bone some people have behind the knee|The dent in the upper lip|A muscle in the eyelid|A sort of hiccup|It means little bean. It's getting more common, and nobody asked it to.|theconversation.com
What is the hardest substance in your body?|Tooth enamel|The skull|Toenails|The thigh bone|It has no living cells in it, so it can't mend itself.|us.macmillan.com; buzzfeed.com
Which part of the eye has no blood vessels?|The cornea|The eyelid|The retina|The iris|The clear window at the front. It takes its oxygen straight from the air.|allthatsinteresting.com
What does cutis anserina, the proper name for goosebumps, mean?|Goose skin|Cold feather|Cut answer|Chicken flesh|It's your skin trying to fluff up fur you haven't got.|buzzfeed.com; lifehacker.com.au
What is a borborygmus?|A rumbling stomach|A swollen toe|An ancient surgeon|A bone in the foot|The Greeks named it for the sound. Say it slowly.|wikipedia Stomach rumble
The palmaris longus is a muscle in the forearm. What's odd about it?|Many people don't have one|It only works at night|It's attached to the ear|It's blue|One or two people in ten are missing it, and their grip is just as strong.|wikipedia Palmaris longus
What do surgeons use the palmaris longus tendon for?|Spare parts|Violin strings|Tying off arteries|Nothing at all|It's the favorite for mending other tendons, since you don't miss it.|wikipedia Palmaris longus
To see if you have a palmaris longus, touch your thumb to which finger and bend your wrist?|The ring finger|The index finger|The middle finger|Your nose|If a cord stands up in the middle of your wrist, you've got one.|wikipedia Palmaris longus
Brain freeze starts when something cold touches what?|The roof of your mouth|Your tonsils|Your teeth|Your stomach|The nerve that feels it is the trigeminal, and the brain blames your forehead by mistake.|wikipedia Cold-stimulus headache
Roughly how much of your brain is fat?|60 percent|5 percent|20 percent|99 percent|It's the fattiest organ you have. Take it as a compliment.|fatherly.com
When are you tallest?|In the morning|At midnight|After lunch|In winter|The cartilage in your spine squashes down during the day and springs back while you lie flat.|fatherly.com; sciencealert.com
Why can't you tickle yourself?|Your brain knows it's coming|Your fingers are too warm|Your skin goes numb|You can, if you're quick|It keeps track of your own movements and ruins the surprise.|buzzfeed.com
When you run, what does your shin bone do at every step?|Shortens by about a millimeter|Hums|Twists right round|Gets hollow|Bones have a little give in them. It springs right back.|theconversation.com
About how fast does a fingernail grow?|3.5 millimeters a month|An inch a week|A millimeter a year|Only at full moon|That works out to about an inch and a half a year.|buzzfeed.com'''
d = {}
for k, t in (('quack', Q), ('parts', P)):
    d[k] = []
    for l in t.split('\n'):
        f = l.split('|'); assert len(f) == 7, l
        assert len(f[0]) < 125 and max(map(len, f[1:5])) < 52 and len(f[5]) < 150, (len(f[0]), max(map(len, f[1:5])), len(f[5]), l)
        d[k].append(dict(q=f[0], a=f[1:5], w=f[5]))
    print(k, len(d[k]))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../channel/components/arcade/trivia.json'), 'w').write(json.dumps(d, separators=(',', ':')))
