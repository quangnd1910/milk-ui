/**
 * Motion design tokens — Warm/Playful personality.
 *
 * Follows Emil Kowalski's design engineering principles:
 *   - Use custom easing curves (the built-in CSS ones are weak).
 *   - Asymmetric enter/exit: exits are faster than entries.
 *   - Springs for drag/drawer/toast; durations for everything else.
 *   - Match motion to mood: this lib is Warm — slightly slower than Crisp,
 *     mild bounce (0.20-0.25).
 *
 * See: docs/superpowers/specs/2026-05-18-ui-library-design.md §7
 */

export const easing = {
  out:   [0.23, 1, 0.32, 1] as const,    // entering / exiting
  inOut: [0.77, 0, 0.175, 1] as const,   // on-screen movement
};

export const spring = {
  drawer: { type: "spring", duration: 0.5, bounce: 0.25 },
  toast:  { type: "spring", duration: 0.4, bounce: 0.2 },
} as const;

export const duration = {
  press:    0.16,
  tooltip:  0.15,
  tooltipX: 0.10,
  tabs:     0.18,
  dialog:   0.24,
  dialogX:  0.18,
} as const;
