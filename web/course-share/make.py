# Makes share-v2.jpg: the course's share picture without its opening day, for the days after 1 January 2027.
# Run: python3 make.py <the first picture, web/course/files/share.jpg on claude/project-thread-8jljlg>
import sys
from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert('RGB')
d = ImageDraw.Draw(im)
d.rectangle((40, 488, 640, 590), fill=im.getpixel((20, 500)))
f = ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf', 31)
for y, t in ((527, 'The course. Fourteen short lessons.'), (568, 'With Graham Marsland')):
    d.text((56, y), t, font=f, fill='#ffdf8f', anchor='ls')
im.save('share-v2.jpg', quality=90)
