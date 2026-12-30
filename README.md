# SaaS Launch Director v2

Directs SaaS and product launch films, 3 seconds to 2 minutes, as one continuous world where an object causes every cut. A skill for AI agents, by Cherif Tas.

## What it does
- Three ways in: template, design system research, storyboard first with design-engine frames animated by the engine
- One true sentence, one thread object crossing the whole film, every cut caused by what the eye is already on
- Browser stage engine: shots, type, boxes, images, clips, pointer, camera with depth of field, named eases, text enter and leave modes, cuts with a cause
- Loop: doctor, new, sheet, strip, look, gate, sound, teaser first 5 seconds and wait, render
- Real assets only, never SVG drawings, footage licence obligatory

## Install
Copy this folder into your agent skills directory. Then in the skill folder: `npm install`, `node tools/ld.mjs doctor`.

## Proof film
`examples/cherif-trailer-film.js` with treatment: a 50 second personal trailer built with this skill, teaser gate approved before full render. Honest limits from that build: gate OOM killed on a small VM, coded score labelled synthesised, one logo as named card.

## Status
Work in progress, v2. V1 Python engine lives at https://github.com/vcherif15/saas-launch-director
