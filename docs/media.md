# Art and media guide

These are original visual development studies for the site. No shot represents a completed studio film. All paths below are relative to public/media unless noted.

## Stills

For a new master, use the direction in the appropriate row as an image prompt. Add “Indian period cinema, believable materials and natural anatomy, restrained colour grade, no lettering, watermarks or modern objects” to the live-action studies. Prioritize consistent characters and consult a cultural advisor for named figures. These are suggestions for replacement assets.

Export opaque WebP with the listed aspect ratio and a matching 800-pixel wide -sm.webp variant. Use roughly 80–90 quality, targeting under 300 KB per hero, 200 KB per supporting still and 85 KB per small variant. Current originals are 1672×941 for river, 1254×622 for 2:1 images and 1122×461 for the 2.43:1 images. Update srcset widths if those exports change. Keep faces clear of navigation and review object-position at phone and ultra-wide widths.

| File | Scene and recommended master | Composition, lens and light |
| --- | --- | --- |
| river.webp | Arrival and cinema comparison, 2560×1440 | Eye-level 35 mm across a misty mountain river. Woman in a red sari seen from behind at 71% of the frame. Dawn pours onto a sandstone city at right. Leave the left half dark blue. Waterline at 66% height. |
| brothers.webp | Second opening, vision and archive, 2400×1200 | Ground-level view through an ornate palace arch. Two brothers at the right edge face an amber sunset above clouds. Dark carved pillars on the left. |
| sky.webp | Third opening, archive and anime comparison, 2400×1200 | Painted cel-style wide shot looking up at a distant citadel. Woman on a ridge, red sari trailing right, peach cloud towers and indigo mountain shadows. |
| hanuman.webp | Fourth opening and archive, 2560×1440 | Hanuman looks at Ram for the first time, tears in his eyes. Warm rim light on the right, deep shadows behind the title on the left. |
| grove.webp | Archive, 2400×1200 | Ram and Lakshman approach Hanuman through the trees by a lake. |
| devotion.webp | Archive, 2400×1200 | Hanuman holds his palms together in greeting, seen in profile in the same golden light. |
| eye.webp | Gaze, 2400×1200 | A woman's tear at the lower eyelid, 100 mm close-up from her left. Warm diagonal shaft of light. Leave the left third black. |
| flame.webp | Touch, 2400×1200 | Low macro view of hands of two generations sheltering a clay lamp. Golden highlights on skin and dark river bokeh behind. |
| oath.webp | Gesture and archive, 2400×1200 | A prince in profile, head bowed, tying a red thread on his wrist in rain. Tight 85 mm portrait, cool backlight and out-of-focus amber fires. |
| founder.webp | Founder, 1600×2000 | Amireddy Siddhartha writing in a notebook by his editing monitor. Use the founder reference for the side profile and keep his face in shadow. A desk lamp lights the page. |
| projector.webp | Showreel, 2400×1200 | Back view of an anonymous filmmaker in a private screening room. Wide lens, blue projection beam, a river at sunset on the screen. |
| memory.webp | Final frame and archive, 2430×1000 | Water-level dawn panorama. Grey-haired woman at far right. Empty blue hills and an upside-down city of lamps visible only in the reflection. |
| father.webp | Archive, 2430×1000 | Extreme close-up of an older man's eye at left looking toward his son. Side-on with a narrow strip of gold light across his face. |
| rider.webp | Archive, 2430×1000 | Side view of a courier on horseback crossing layered hills. Red turban ribbon makes a single long stroke against warm paper. Indian miniature-inspired brushwork and diffuse light. |

The header, chapter menu and favicon share the gold Storms of Sid emblem at public/storms.png. Preserve its transparent background and 256×256 dimensions. The highlights and depth particles use procedural geometry in src/atmosphere.js, with no external textures or 3D models.

## Concept reels

Current reels are still montages with an original instrumental score, 24 fps H.264 MP4 with AAC and fast-start metadata. These prompts describe possible future motion footage. Match each poster’s angle, composition and lighting. For delivery, keep the same basenames, use 4:2:0 pixel format, check the bit rate on mobile, update the visible duration in index.html and replace the matching UTF-8 English WebVTT file with timed descriptions, music cues and any dialogue. No video downloads before a visitor requests playback.

| Video and captions | Format | Motion direction |
| --- | --- | --- |
| showreel.mp4, showreel.vtt | 1440×600, 2.4:1, 30 s | Begin behind the filmmaker. Cut on a projector flare to a lamp, a father's eye, two brothers, a wrist in rain and a tear. Match the courier's ribbon to a red sari, then cut from the river city to its empty shore. |
| river.mp4, river.vtt | 1080×480, 2.25:1, 12 s | Hold on the woman at sunrise. An eyelid trembles. A hand steadies the lamp. Finish on a dark blue river, ripples breaking the amber reflection. |
| brothers.mp4, brothers.vtt | 1080×480, 2.25:1, 9 s | Track gently toward the arch in warm silhouette. Cut to the older man's gaze, then the younger man's wrist as rain darkens the thread. |
| sky.mp4, sky.vtt | 1080×480, 2.25:1, 9 s | Follow the red scarf through passing clouds. Match cut to a painted gallop at the same screen height. Return to the ridge as the clouds part. |
| hanuman.mp4, hanuman.vtt | 1280×568, 2.25:1, 12 s | Begin with Ram and Lakshman approaching the lake. Hold on Hanuman’s tearful gaze, then cut to his hands coming together in greeting. |
