/**
 * Educational limb model for M05 on tourniquet-limb-wound.png (137×180).
 * Coordinates are fractions of the image content box.
 * Band is proximal to the wound (~5–7 cm educational span), not on the wound or knee.
 */
export const TQ_BAND = {
  cx: 0.5,
  /** Center of strap — clear of wound orifice and upward blood spray. */
  cy: 0.22,
  /** Thicker strap so the device reads as a tourniquet, not a hairline. */
  h: 0.07,
  /** Strap spans the limb; buckle sits inset so free end stays visible. */
  x0: 0.1,
  x1: 0.9,
  /** Windlass / clip center on the strap. */
  wlCx: 0.52,
  /** Wound orifice peak redness ~row 74/180. */
  woundCy: 0.41,
  /** Knee / joint near bottom of frame. */
  jointCy: 0.94,
} as const
