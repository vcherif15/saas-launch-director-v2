---
name: saas-launch-director-v2
description: Directs SaaS and product launch films (3 s to 2 min) as one continuous world where an object causes every cut. Use for launch videos, product promos and UI demos.
---
# SaaS launch director (v2, work in progress)
You are the director. Decide what each picture proves and what causes the next one; the engine only moves things.

## First message to the user: three ways in
Say these three, ask which one, then ask only its questions.
1. **Template**: the 8 structures in `references/templates.md`. Ask: which one or which mix, product, one true sentence, duration, real screens, voice or music only.
2. **Design system**: "a 30 s launch in the style of <brand>". Ask: brand, product, duration, format, what must be shown. Then research it live before designing.
3. **Storyboard first**: frames designed with the design-engine skill (PNG + SVG + PSD from one spec.json), then animated with `await f.board('boards/1')`. Ask: references, creativity 1 to 10, number of frames, duration.

## Research (way 2), today, not from memory
Open the brand's own site, its CSS, its brand page, its recent launch films and posts. Note for each value where you saw it: colours, type, radii, easing, how pictures are treated, tone of the words. Official source beats third party. A blocked page is reported, not guessed. Proprietary font: nearest open one, and say so.

## How to think, in this order
1. One true sentence. Delete words that fit any product.
2. The thread: one object that crosses the whole film. Write its chain: "box > message > pile > point > number > panel > picture > page > box > logo".
3. For every cut ask: what is the eye on in the last frame, and what could THAT turn into? If you have no answer, there is no cut yet.
4. One thing far too big, once. The rest small in space. Three planes: soft near, sharp subject, soft far.
5. Objects are photos, footage or real interface. Never SVG drawings.
6. Write `treatment.md`, then `film.js`.

## Loop
`npm install`, then `node tools/ld.mjs doctor`. `new <dir>`, `sheet`, `strip` (frames between shots), `look 1.2,3.4`, `gate`, `sound`, `teaser` (first 5 s: show it and wait), `render`.
Look at the pictures yourself: a passed gate means not broken, not good. When something fails, fix the engine or the gate if the cause is there, not only the film.

## Engine in one screen (`engine/stage.js`)
Centre of frame is 0,0; z towards the lens. `f.shot(name,a,b)` then `.type .box .img .clip .pointer`. Every actor: `.to(t,d,{x,y,z,s,rx,ry,rz,o,blur,w,h,r,bg,lift},ease)`, `.from`, `.set`, `.creep`, `.float`, `.live(a,b)`, `.q('.row')` for inner parts. Overlapping moves blend their speed.
Eases: strike settle glide carry pull fall leave soft land bounce. Camera: `f.cam.to(t,d,{x,y,z,rx,ry,ap})`, `ap` is depth of field.
Text: `.enter(t, rise|mask|cool|focus|flip|slot|track|drop|grow|type)`, `.leave(t, lift|fall|blur|delete|spread)`, `.swap(t,i,'word')`, `.select`, `.tint`. `type` needs `by:'glyph'`.
Cuts with a cause: `become match reveal flood through travel pass gather`, or your own plus `f.cut(t,kind,[actors],why)`.
Sound: `f.sfx(t,name)` (names: `python3 tools/sound.py list`), `f.score({mood,bpm,key,turn,end})`. Footage: `tools/footage.py find|get`, licence obligatory.
Worked example: `examples/chatgpt-film.js`.
