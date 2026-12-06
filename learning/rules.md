# Adhoori Kahaniyan production rules (read by every daily run)

Brand: Adhoori Kahaniyan, Hindi/Urdu animal fables for YouTube Shorts + Instagram Reels (portrait 9:16).
Made with the `urdu-cartoon-reels` skill plus this repo's engine/ folder. Never mix in the Fablestick English stickman style, voice or score.

## Story
- Original animal fable (or a classic retold with a twist). The "foolish" animal turns out to be the clever one, or the proud one pays.
- Pakistani/Indian trends, festivals and news give the theme or angle, never a copied format. No loop stories.
- Modern story arc: open ~70% intensity with a flash-forward of the most shocking moment, spike to ~90% in 5 s, release to ~40%, then mini peaks and re-hooks every 6-10 s.
- Clarity: every rule, motive and twist is said or shown on screen (labels, chips, counters). No loopholes.
- Ending: WHY the character chose what it did, then one real-life human example (names like Bilal, Sana, Ahmed; money in rupees), then
  "Aisi hi adhoori kahaniyon ke liye, follow karo." No A/B choice ending.
  Since the 6 Dec reach audit the ending is COMPRESSED: WHY = one line, real-life = one line, both spoken over the story's final
  visual (no separate lecture scene longer than 8 s), the follow line is short and the last frame cuts back to the hook image so the reel loops.
- LENGTH: 35-40 s target (avg watch time on IG is only 19-26 s), 45 s hard cap (all reels at 58-65 s stalled at ~1,300 views). 9-12 narration lines. Story climax by ~25 s.
  Script in Devanagari for TTS, Roman Hinglish for captions.
- Every reel a new theme (see topics.md). Violence implied, never gore (flicker / shadow / cut away).

## Reach rules (from the 6 Dec 2026 audit, see review.md)
- Seed-audience test decides everything: the first 3 s and completion rate matter more than hashtags or time.
- Frame 0: the most shocking visual of the story + one huge word + spoken question. No title card, no setup.
- Something visibly changes every 2-3 s; no shot holds longer than 3 s without a camera move or a pop.
- Loop: the last frame visually matches the first, so the replay feels seamless.
- On-screen comment prompt in the last 5 s: a one-word answer question (e.g. "Aap hote to? CHHODTE ya PAKADTE?").
- Send target: write down who sends this reel to whom ("bhai ko jo EMI pe phone le raha hai") and make the real-life line about that person.
- Titles: the question in Roman Hinglish, max ~50 chars, plus one emoji. Keep Hindi/Urdu search words (kahani, moral story) in description.
- Goal: IG average watch time >= 60 % of the reel length; shares >= 20 per reel.
- Track: views, likes per 1k views, comments, shares/sends, avg watch time. Compare every reel to the median of the last 5.

## Voice and pronunciation
- voice 2: Kokoro hm_omega via engine/voice/voice_tight.py (bolna2 breath groups, tight gaps). Male only, adult, glass-clear, never robotic.
- Pause marks: `//` before reveals only. Fast through action, slower on the reveal and lesson.
- Native Lahore/Delhi speech. Phonemize every word; add bad ones to engine/voice/lafz.py WORDS and commit the fix.
  Verified: कौवे = kav-vee, कौवा = kav-vaa, लोमड़ी = loom-ri, छिपकली = chhip-ka-li, पूँछ = poonch (see lafz.py for the full list).

## Look and motion
- Mid-century Cartoon (toon.js), vibrant colours. Backgrounds painted once as stills; characters + particles animate.
- Liquid secondary motion: breathing, head snaps, tail/ear flicks, sway, anticipation, overshoot.
- Continuous world camera with key() moves, punch-ins, slide/zoom transitions. No high-frequency jitter; only short impact shakes (<0.5 s) on big hits.
- On-screen text lives in the steady overlay layer (SC [t, sceneFn, overlayFn]) and never vibrates.
- Text never overlaps the caption: every text helper calls TB(); textqa.mjs must report 0.
- Arms: hose-IK arm(), elbows out and down; armqa.mjs must report 0 issues. Back view at a desk: arms forward.
- Walking in side profile. Visuals read instantly, no abstract blobs.

## Sound
- Barsaat under everything, ~-19 dB, ducked under the voice. Song offset 1:03 (Usama's latest pick); 0:12 is the older default.
- Never a reel without music. SFX synthesised fresh, each kind at most twice, nothing childish.
- -14 LUFS integrated (+-0.3), true peak about -1 dBTP. No black or frozen frames.

## Output
- 1080x1920, 45 fps, H.264 crf 19-22, AAC 192k, under 95 MB.
- Cover 1080x1920 (save as cover.jpg under 2 MB): strongest frame, bold 2-4 word Roman title on a dark plate, "ADHOORI KAHANIYAN" pill, no Hindi/Urdu script.
- YouTube title: Roman Hinglish question hook + "| Adhoori Kahaniyan", under 70 chars. Description: story in 2-3 lines, lesson, a comment question, 5-8 hashtags incl #shorts.
- Instagram caption (ig-caption + ig-human): Roman Urdu/Hinglish, line 1 = a SEND line naming who to send it to
  ("Isay us bhai ko bhejo jo ...") - the best reel (1,928 views) used this; "Comment KEYWORD" got 0-2 comments, short body with search words
  ("hindi moral story", "urdu kahani"), one ask, max 5 specific hashtags incl #adhoorikahaniyan. No em dashes. Linter READY.

## Schedule
- 1 reel a day at 21:07 Pakistan time (South Asia peak 20:30-21:30). Fablestick uses 20:30 / 05:30 and Wed/Sat 22:30: never use those.
