# Tarkov Toons

Short animated cartoons about Escape from Tarkov, starring Ben and later Sam and Lance.
Everything is drawn in code (canvas inside Remotion). The studio lives in the public Tarkov Helper
repository so the work is saved there. A video only goes in the app (the toons folder) when Ben asks.

The pictures in references/ stay on Ben's computer (tarkov-toons/references). They are game screenshots and
someone else's artwork, so git ignores them here. Never commit voice recordings either.

## Style (approved direction)
- Flat 2D fighting-game sprite look: realistic proportions, bold dark outlines, flat color
  with simple shading, dynamic poses. See references/art-style.png. Never a 3D model look.
- Backgrounds have depth and a moving camera. No flat side scroller.
- Open high in the sky looking down on the field, then swoop down to the character.
- Overcast ruined village (references/village-background.png).
- Dark tone: brutal war feel with blood, wounds, smoke and fires. Grim or strained faces, never happy ones.
  No music notes, sparkles or other cartoon symbols. Dark tone does not mean dark lighting: keep the picture clear.
- 60 fps, 1280x720. Snappy walk and run.
- Little or no on-screen text.

## Characters
- Ben: see characters/ben.md. Usually in the worst gear of the three.
- Sam, Lance: not designed yet. Ask Ben before designing them.

## How to make a short
1. Write shorts/NNN-name/script.md (beats with timestamps). Get Ben's OK.
2. Voices first, if any, so the animation is timed to them. Only clone or use a friend's
   voice if that friend agreed.
3. Animate in src/shorts/NNN-name/short.js and register it in src/index.js.
4. Look at still frames before a full render. Ben gives notes by timestamp.
5. When approved: commit and tag (example: santa-v4).

## History of feedback on 001
- v1 flat blob cartoon: hair too thin, too much text. Rejected.
- v2 3D models: rejected outright.
- v3 sprite style: liked. Removed the armband, shortened eyebrows, matched Santa gear.
- v4 (this one) village with depth, sky opening, 60 fps: "decent, lots of work to do".

- v7: 60 seconds, dark tone, looting from below, forest fight with three more scavs.

## Next ideas
- A proper character skeleton with reusable walk, run, shoot and talk motions.
- Then voices and music. Effects are in.

## Motion
- src/characters/skeleton.js holds Ben's bones and the walk and run cycles.
- Preview them in the Studio: "ben-walk-run-test" and "ben-pose-sheet".
- Ben approved the walk and run. "Ben vs Santa" now uses them.
- Match travel to the feet: speed = cyclesPerSecond * stride * UNIT, or the feet skate.
- "ben-forest-run-test" tests depth: turn() in skeleton.js angles a pose toward or away from the camera.
  Side-on Ben works within about 45 degrees. From behind, use drawBenBack() in ben-back.js. No front view yet.
- src/characters/rig.js makes one-off actions from keyframes (looting, giving, dying) and puts hands on the AKM.
- src/characters/scav-death.js is the shared scav death. Preview: "scav-death-test" and "scav-death-sheet".
  flat: 0 slumps against his pack, 1 lies on the ground.
- pickUp() in rig.js takes a gun from where it lies (or lays it down, run backwards).
- src/sets/props3d.js holds props with real depth (crate, present). src/lib/guns.js holds guns.
- src/characters/scav-death.js also has scavPitch (falls on his face), scavCrawl and scavSlide (down a tree).
- src/characters/scavs.js holds the ordinary scavs: worker (beanie), masked (balaclava), butcher (fur hat, axe).
  Preview: "scav-sheet".
- src/lib/war.js holds blood, smoke, fire, gunfire and the colour grade. Wrap characters in actor() so blood
  stays inside their outline.
- src/sets/forest.js holds the path, the forest clearing, trunks and the fallen log.
- Ben vs Santa is split: short.js (village), forest.js (second half), cast.js (shared).

## Sound
- No sound files: src/lib/sfx.js makes every effect in code (shots, hits, steps, cloth, gun handling, wind, fire).
- src/shorts/NNN-name/sound.js is the cue list. It reads its times from the animation, so retiming a scene
  retimes its sound. Steps come from the walk and run cycles, not from a particular character.
- "npm run sound" mixes it to public/ben-vs-santa.wav. Start Studio and Render Video do this first.
- Effects only for now. Voice lines come next, as their own Audio track in src/index.js over the effects.
