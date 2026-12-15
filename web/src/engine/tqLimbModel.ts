/**
 * Educational limb model for M05 on tourniquet-limb-wound.png (137×180).
 * Coordinates are fractions of the image content box.
 * Band is proximal to the wound (~5–7 cm educational span), not on the wound or knee.
 */
export const TQ_BAND = {
  cx: 0.5,
  /** Center of strap — clear of wound orifice and upward blood spray. */
  cy: 0.24,
  h: 0.048,
  /** Buckle inset so the free end stays on-limb when extended left. */
  x0: 0.22,
  x1: 0.88,
  /** Wound orifice peak redness ~row 74/180. */
  woundCy: 0.41,
  /** Knee / joint near bottom of frame. */
  jointCy: 0.94,
} as const
