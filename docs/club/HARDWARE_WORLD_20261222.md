# Micro:bit – Inside the Machine (expedition 01)

A new independent route `/quiz/hardware-world/`. It does not replace the original quiz, Realm, Mine Adventure, or System Rescue.

## Technical boundaries
The single production-revision data manifest is `assets/quiz/hardware-world/architecture-v2.21.json`. The original SVG art depicts V2.21 front/back relative positions using the [Micro:bit Educational Foundation V2.2x board overview](https://tech.microbit.org/hardware/2-2-revision/) as placement reference; no source artwork is copied. Physical group placement is approximate and abstract groups are shown only in the signal layer. The signal layer renders typed connections in the manifest, not actual PCB traces. Its target-owned incoming/outgoing links collapse to U2 at board scale. The U2 cutaway uses a fictional functional layout, not a die reconstruction. Ground is the supply return/reference rather than an independent energy source. Source provenance remains in the architecture inspector.

## Playable scope
1. Power via USB or battery, source selection/regulation, independently energise both processors.
2. USB data to U5 interface, programming/debug SWD to U2, explicit cutaway transition, program flash.
3. Live working values in RAM, simulated reboot retains firmware and resets its working score.
4. A-button input through GPIO and an abstract internal bus/CPU event route.
5. Trace authentic TTC pseudocode coordinate changes, then follow internal GPIO and row/column output routes; centre LED illuminates.

The simulation is conceptual, not transistor, voltage, LED scan timing or firmware instruction-level emulation. No physical equipment, real electrical repairs or intentional hardware faults. Remaining systems can be inspected immediately and are labelled as planned playable missions. No audio autoplay, account, external scripts or data upload; local progress is reconstructed from validated actions, with separate save key. Touch targets in the console are at least 44px, map is zoomable and has accessible directory controls; reduced motion disables decorative animation. For real transfer use official supported tools and a suitable computer.

## Regression
New `tools/hardware-world-qa.cjs` exercises both power sources, both processor branch orders, all available distractors and all 25 LED predictions, then actual Chromium route in desktop, 390×844, 360×640, 768×1024 and 1024×768 contexts. Include a mid-mission rotation and reload, map layers/zoom/pan and wrong answers. Real iOS Safari/Android device performance requires subsequent manual testing.

The four original generated material swatches are decorative raster textures only (PCB substrate, graphite chip, metal deck, brass contacts), exported at 540×540 WebP; no wiring or illustrated architecture was generated.

Game-feel detail: each successful route immediately shows a typed signal receipt naming the actual endpoints and path, with a restrained visual arrival and moving drone; reduced-motion mode remains still. Wrong paths provide explanatory feedback rather than penalty or random delay.

## First-time onboarding iteration
Based on real player feedback, the mission action now precedes the board in document order and on narrow displays. Both initial source actions and the scene appear within the first phone viewport. Technical views/legend are optional Map tools or Explore instead of initial clutter. Tapping an unrelated part during play leaves the current mission intact with a direct prompt. The first step states the tangible destination (make the centre LED glow), then each short prompt asks one action and reports its effect; no long tutorial/modal. Browser tests explicitly measure initial 360×640 and 390×844 action reachability without scrolling and replay the complete mission with touch or keyboard input.
