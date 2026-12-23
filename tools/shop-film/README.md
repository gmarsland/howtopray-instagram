# The shop films

Every film is made of 5 second scenes at 96 beats a minute. Any scene can follow any other.

1. `video/startframes.py` makes the first picture of a scene. The clip is filmed from it (5 seconds, 768 lines). Ask for the main action in the first half second.
2. `video/reprint2.py` lays the real print back, only where the filmed words are broken. `video/clean.py` takes water marks off a light shirt.
3. `video/conform.py` makes the clip 30 pictures a second and cuts the person out. Use speed 1.25: then no picture has to be invented. `video/follow.py` ties the light to a moving lamp.
4. `video/alive.py <scene> <next scene> <out>` puts the clip inside the effects.
5. `video/join.py` joins scenes to the song. `video/check6.py` reads the code from the film, and `video/flash.py` counts the flashes.
6. Songs: `song/guide4.py` holds the tune and the words, `song/sing4.py` sings a guide, `song/gen.py` makes the record, and `song/pieces.py` writes down what is heard.

They run in a folder that also holds the shop's pictures, which are not kept here.
