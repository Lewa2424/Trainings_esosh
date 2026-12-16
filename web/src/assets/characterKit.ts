/** Paths aligned with character + pack m01-03 manifests. */
export const assetSrc: Record<string, string> = {
  standing: '/assets/character/v0.1/standing.png',
  'supine-side': '/assets/character/v0.1/supine-side.png',
  lateral: '/assets/character/v0.1/lateral.png',
  'chest-closeup': '/assets/character/v0.1/chest-closeup.png',
  'hands-a': '/assets/character/v0.1/hands-a.png',
  'hands-b': '/assets/character/v0.1/hands-b.png',
  'hands-c': '/assets/character/v0.1/hands-c.png',
  'head-front-open': '/assets/character/v0.1/head-front-open.png',
  'head-front-closed': '/assets/character/v0.1/head-front-closed.png',
  'head-profile': '/assets/character/v0.1/head-profile.png',
  'standing-side': '/assets/character/v0.1/standing-side.png',
  'standing-back': '/assets/character/v0.1/standing-back.png',
  sitting: '/assets/character/v0.1/sitting.png',
  'semi-seated': '/assets/character/v0.1/semi-seated.png',
  'scene.road-accident': '/assets/scenes/road-accident.png',
  'scene.warehouse': '/assets/scenes/warehouse.png',
  'scene.living-room': '/assets/scenes/living-room.png',
  'scene.electrical-workshop': '/assets/scenes/electrical-workshop.png',
  'rescuer.gloved-hands': '/assets/rescuer/gloved-hands.png',
  'equipment.first-aid-kit': '/assets/equipment/first-aid-kit.png',
  'ui.phone-frame': '/assets/ui/phone-frame.svg',
  // Pack m04–06 — transparent sprites (interactive)
  tourniquet: '/assets/sprites/tourniquet.png',
  'gauze-roll': '/assets/sprites/gauze-roll.png',
  'gauze-pads': '/assets/sprites/gauze-pads.png',
  'sealed-dressing': '/assets/sprites/sealed-dressing.png',
  marker: '/assets/sprites/marker.png',
  'trauma-shears': '/assets/sprites/trauma-shears.png',
  'gloves-pair': '/assets/sprites/gloves-pair.png',
  'hand-holding-gauze': '/assets/sprites/hand-holding-gauze.png',
  'forearm-palm-up': '/assets/sprites/forearm-palm-up.png',
  'lower-leg': '/assets/sprites/lower-leg.png',
  'gloved-hand-palm-down': '/assets/sprites/gloved-hand-palm-down.png',
  'elastic-bandage': '/assets/sprites/elastic-bandage.png',
  // Pack m04–06 — opaque reference frames (visual draft only)
  'wound-linear': '/assets/reference-frames/wound-linear.png',
  'wound-open': '/assets/reference-frames/wound-open.png',
  'wound-small': '/assets/reference-frames/wound-small.png',
  'wound-cavity': '/assets/reference-frames/wound-cavity.png',
  'pressure-hand': '/assets/reference-frames/pressure-hand.png',
  'dressing-bloodied': '/assets/reference-frames/dressing-bloodied.png',
  'dressing-covered': '/assets/reference-frames/dressing-covered.png',
  'tourniquet-limb-wound': '/assets/reference-frames/tourniquet-limb-wound.png',
  'tourniquet-limb-band': '/assets/reference-frames/tourniquet-limb-band.png',
  'tourniquet-limb-windlass': '/assets/reference-frames/tourniquet-limb-windlass.png',
  'packing-cavity': '/assets/reference-frames/packing-cavity.png',
  'packing-hand': '/assets/reference-frames/packing-hand.png',
  'packing-filled': '/assets/reference-frames/packing-filled.png',
  'packing-covered': '/assets/reference-frames/packing-covered.png',
  /** Conditional packaging icon — not a real product photo */
  'hemostatic-pack': '/assets/ui/hemostatic-pack.svg',
  'casualty-arm-injury': '/assets/reference-frames/casualty-arm-injury.png',
  'casualty-leg-injury': '/assets/reference-frames/casualty-leg-injury.png',
  'time-label': '/assets/ui/time-label.svg',
  // Pack m07 / 09–11 — sprites
  'm07-choking-standing': '/assets/sprites/m07-choking-standing.png',
  'm07-standing-back': '/assets/sprites/m07-standing-back.png',
  'm07-bent-back': '/assets/sprites/m07-bent-back.png',
  'm07-standing-recovered': '/assets/sprites/m07-standing-recovered.png',
  'm07-backblow-hand': '/assets/sprites/m07-backblow-hand.png',
  'neutral-standing-alt': '/assets/sprites/neutral-standing-alt.png',
  'supine-top-candidate': '/assets/sprites/supine-top-candidate.png',
  'aed-bare-chest-top': '/assets/sprites/aed-bare-chest-top.png',
  'airway-head-profile': '/assets/sprites/airway-head-profile.png',
  'cpr-pocket-mask': '/assets/sprites/cpr-pocket-mask.png',
  'aed-device-front': '/assets/sprites/aed-device-front.png',
  'aed-pad-pair-reference': '/assets/sprites/aed-pad-pair-reference.png',
  'supine-side-alt': '/assets/sprites/supine-side-alt.png',
  'lateral-pose-a': '/assets/sprites/lateral-pose-a.png',
  'lateral-pose-b': '/assets/sprites/lateral-pose-b.png',
  'gloves-blue-pair-alt': '/assets/sprites/gloves-blue-pair-alt.png',
  // Pack m07 / 09–11 — reference frames
  'choking-bent-forward': '/assets/reference-frames/choking-bent-forward.png',
  'choking-rescuer-pose': '/assets/reference-frames/choking-rescuer-pose.png',
  'abd-hands-correct': '/assets/ui/abd-hands-correct.png',
  'abd-hands-ribs': '/assets/ui/abd-hands-ribs.png',
  'abd-hands-low': '/assets/ui/abd-hands-low.png',
  // M08 step 1 — whole-card CPR hand positions (not M07 abd pack)
  'm08-hand-correct': '/assets/ui/m08-hand-correct.png',
  'm08-hand-ribs': '/assets/ui/m08-hand-ribs.png',
  'm08-hand-low': '/assets/ui/m08-hand-low.png',
  'gloved-open-hand-side': '/assets/reference-frames/gloved-open-hand-side.png',
  'gloved-hand-grip': '/assets/reference-frames/gloved-hand-grip.png',
  'airway-head-hands': '/assets/reference-frames/airway-head-hands.png',
  'airway-mask-hands': '/assets/reference-frames/airway-mask-hands.png',
  'aed-closed-reference': '/assets/reference-frames/aed-closed-reference.png',
  'aed-open-reference': '/assets/reference-frames/aed-open-reference.png',
  'recovery-supine-reference': '/assets/reference-frames/recovery-supine-reference.png',
  'recovery-arm-position-a': '/assets/reference-frames/recovery-arm-position-a.png',
  'recovery-arm-position-b': '/assets/reference-frames/recovery-arm-position-b.png',
  'recovery-knee-bent': '/assets/reference-frames/recovery-knee-bent.png',
  'recovery-side-position-a': '/assets/reference-frames/recovery-side-position-a.png',
  'recovery-side-position-b': '/assets/reference-frames/recovery-side-position-b.png',
  'recovery-hand-covering-mouth': '/assets/reference-frames/recovery-hand-covering-mouth.png',
  // M11 v03 — consistent recovery-position sequence (same framing and crop band)
  'm11-supine-reference': '/assets/modules/m11/m11-supine-reference.png',
  'm11-arm-position-a': '/assets/modules/m11/m11-arm-position-a.png',
  'm11-arm-position-b': '/assets/modules/m11/m11-arm-position-b.png',
  'm11-far-hand-cheek': '/assets/modules/m11/m11-far-hand-cheek.png',
  'm11-knee-bent': '/assets/modules/m11/m11-knee-bent.png',
  'm11-turned': '/assets/modules/m11/m11-turned.png',
  'm11-prone-wrong': '/assets/modules/m11/m11-prone-wrong.png',
  'm11-stabilized': '/assets/modules/m11/m11-stabilized.png',
  'm11-leg-unstable': '/assets/modules/m11/m11-leg-unstable.png',
  'm11-airway-open': '/assets/modules/m11/m11-airway-open.png',
  'm11-chin-down': '/assets/modules/m11/m11-chin-down.png',
  'm11-hand-covering-mouth': '/assets/modules/m11/m11-hand-covering-mouth.png',
  // M13 — limb frames (generated, background removed; same limb across each case)
  'm13-forearm-closed': '/assets/modules/m13/m13-forearm-closed.png',
  'm13-shin-open': '/assets/modules/m13/m13-shin-open.png',
  'barrier-film-reference': '/assets/reference-frames/barrier-film-reference.png',
  'mask-case-reference': '/assets/reference-frames/mask-case-reference.png',
  'thermal-blanket-reference': '/assets/reference-frames/thermal-blanket-reference.png',
  // Independent AED electrodes (interactive)
  'aed-pad-a': '/assets/ui/aed-pad-a.svg',
  'aed-pad-b': '/assets/ui/aed-pad-b.svg',
  // Pack m12–16 — sprites
  'm12-thermal-blanket': '/assets/sprites/m12-thermal-blanket.png',
  'm13-roll-splint': '/assets/sprites/m13-roll-splint.png',
  'm13-triangular-bandage': '/assets/sprites/m13-triangular-bandage.png',
  'm13-gel-pack': '/assets/sprites/m13-gel-pack.png',
  'm13-trauma-shears': '/assets/sprites/m13-trauma-shears.png',
  'm14-sterile-dressing': '/assets/sprites/m14-sterile-dressing.png',
  'm15-power-plug': '/assets/sprites/m15-power-plug.png',
  'm15-damaged-cable': '/assets/sprites/m15-damaged-cable.png',
  'm15-isolator-visual': '/assets/sprites/m15-isolator-visual.png',
  'm16-traffic-cone': '/assets/sprites/m16-traffic-cone.png',
  'm16-first-aid-bag': '/assets/sprites/m16-first-aid-bag.png',
  'm16-medical-gloves': '/assets/sprites/m16-medical-gloves.png',
  // Pack m12–16 — reference frames
  'm13-forearm-bruise': '/assets/reference-frames/m13-forearm-bruise.png',
  'm13-sling-art-reference': '/assets/reference-frames/m13-sling-art-reference.png',
  'm13-arm-splint-art-reference': '/assets/reference-frames/m13-arm-splint-art-reference.png',
  'm13-leg-splint-art-reference': '/assets/reference-frames/m13-leg-splint-art-reference.png',
  'm14-skin-redness': '/assets/reference-frames/m14-skin-redness.png',
  'm14-skin-blisters': '/assets/reference-frames/m14-skin-blisters.png',
  'm14-cooling-art-reference': '/assets/reference-frames/m14-cooling-art-reference.png',
  'm14-dressing-art-reference': '/assets/reference-frames/m14-dressing-art-reference.png',
  'm14-blanket-character-reference': '/assets/reference-frames/m14-blanket-character-reference.png',
  'm15-skin-injury-reference': '/assets/reference-frames/m15-skin-injury-reference.png',
  'm15-fallen-line': '/assets/scenes/m15-fallen-line.webp',
  'm15-after-lightning': '/assets/scenes/m15-after-lightning.webp',
  'm16-warehouse-scene-reference': '/assets/reference-frames/m16-warehouse-scene-reference.png',
  'm16-kitchen-scene-reference': '/assets/reference-frames/m16-kitchen-scene-reference.png',
  'm16-electrical-scene-reference': '/assets/reference-frames/m16-electrical-scene-reference.png',
  'm16-construction-scene-reference': '/assets/reference-frames/m16-construction-scene-reference.png',
  'm16-selection-marker': '/assets/ui/selection-marker.svg',
}

let assetBaseUrl = ''

/** Optional host/CDN prefix (no trailing slash). Asset paths stay relative `/assets/...`. */
export function setAssetBaseUrl(base: string) {
  assetBaseUrl = base.replace(/\/$/, '')
}

export function getAssetBaseUrl(): string {
  return assetBaseUrl
}

export function resolveAssetSrc(id: string): string {
  const path = assetSrc[id]
  if (!path) throw new Error(`Unknown asset id: ${id}`)
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (!assetBaseUrl) return path
  return path.startsWith('/') ? `${assetBaseUrl}${path}` : `${assetBaseUrl}/${path}`
}
