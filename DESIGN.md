---
name: Agora
description: A crisp independent-game exhibition built around real playable work.
colors:
  white: 'oklch(100% 0 0)'
  ink: 'oklch(18% 0.02 20)'
  muted-ink: 'oklch(43% 0.03 20)'
  soft-surface: 'oklch(96% 0.008 20)'
  line: 'oklch(78% 0.025 20)'
  oxblood: 'oklch(38% 0.14 20)'
  oxblood-deep: 'oklch(28% 0.1 20)'
  ticket-yellow: 'oklch(88% 0.15 100)'
typography:
  display:
    fontFamily: 'Archivo Variable, Archivo, Arial, sans-serif'
    fontSize: 'clamp(3.25rem, 10vw, 6rem)'
    fontWeight: 820
    lineHeight: 0.9
    letterSpacing: '-0.04em'
  body:
    fontFamily: 'Archivo Variable, Archivo, Arial, sans-serif'
    fontSize: '1rem'
    fontWeight: 470
    lineHeight: 1.6
rounded:
  control: '6px'
  image: '10px'
spacing:
  xs: '6px'
  sm: '12px'
  md: '20px'
  lg: '36px'
  xl: 'clamp(64px, 10vw, 144px)'
components:
  play-link:
    backgroundColor: '{colors.ticket-yellow}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: '14px 20px'
  game-image:
    backgroundColor: '{colors.ink}'
    rounded: '{rounded.image}'
---

# Design System: Agora

## 1. Overview

**Creative North Star: “The One-Room Game Exhibition”**

Agora resembles a bright independent exhibition room in late afternoon: white walls,
oxblood wayfinding, one sharp yellow admission ticket, and the actual game image occupying
the largest visual surface. It is not a digital arcade simulation. The website frames the
work and then gets out of its way.

## 2. Color

The strategy is committed rather than decorative. Oxblood owns the opening field and
identity; white creates a neutral exhibition surface; ticket yellow appears only where a
visitor can begin playing. Ink and its red-shifted muted tone maintain strong contrast.

## 3. Typography

Archivo Variable supplies the sturdy, slightly mechanical character of contemporary
exhibition signage without imitating pixel art. Large display type is limited to the Agora
identity and opening statement. Body copy remains readable at 65–70 characters per line.

## 4. Layout

The opening is a saturated field with a restrained wordmark and one large statement. Game
features use an asymmetric text-and-image composition; real screenshots lead. Additional
games form a flexible collection but do not become a wall of identical cards.

## 5. Components and Motion

- Links and controls have a minimum 44px target and a dark, offset focus outline.
- Game imagery uses a single crisp outline or compact shadow, never both.
- Labels are sentence case; monospace and repeated tracked eyebrows are not part of the brand.
- One page-load reveal may use clip and translation. Reduced motion removes it entirely.
- Hover treatment changes position or color by a few pixels without adding glow.

## 6. Do and Don't

- Do let every game contribute its own color through real screenshots.
- Do keep the Play action unmistakable and close to the game description.
- Don't use purple neon, glass panels, fake scanlines, or pixel display fonts.
- Don't add filters, metrics, badges, or navigation before the collection needs them.
