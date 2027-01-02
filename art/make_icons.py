# App icons: the radio, close up, cropped from the channel's own artwork.
import os; from PIL import Image
h=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); im=Image.open(f'{h}/channel/images/radio_hd.png').convert('RGB')
full=im.crop((640,250,1280,890))
for n,s in(('icon-192',192),('icon-512',512)): full.resize((s,s),Image.LANCZOS).save(f'{h}/docs/{n}.png',optimize=True)
W=Image.new('RGB',(840,840),(19,14,24)); W.paste(full.resize((600,600),Image.LANCZOS),(120,120)); W.resize((512,512),Image.LANCZOS).save(f'{h}/docs/icon-mask.png',optimize=True)
