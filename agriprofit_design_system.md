---
name: "AgriProfit Design System"
description: "A practical, trustworthy agricultural technology design system built around dark agricultural green, warm cream and light green surfaces, and harvest-yellow accents for Indian farmers."
---

## Overview

AgriProfit is an intelligent agricultural market analysis platform built for Indian farmers, starting in Maharashtra. The visual language balances modern SaaS clarity with grounded, outdoor-readable pragmatism: deep agricultural green anchors primary actions and navigation, warm cream and crisp white surfaces keep data tables and forms effortless to scan, and harvest-yellow highlights call attention to the highest net-profit opportunities.

The target audience ranges from tech-comfortable progressive farmers to first-time smartphone users checking mandi prices in rural Maharashtra. Every surface prioritizes large touch targets, plain-spoken labels, and unmistakable INR profit comparisons over decorative flourish.

## Colors

The palette pairs a deep agricultural green primary (`#00450D` / `#1B5E20`) with light green (`#F5FCEE`, `#E9F0E3`), warm cream (`#FBF9F1`), and pure white (`#FFFFFF`) surfaces. Harvest yellow (`#FACC15` and `#FFE083`) is reserved for high-profit highlights, best-market badges, and primary attention cues.

- **Primary:** Deep agricultural green for primary buttons, active navigation, and brand authority.
- **Secondary:** Fresh field green for secondary actions, positive crop status, and supporting containers.
- **Harvest Gold / Yellow:** Warm yellow accents for "Highest Profit" badges, key callouts, and hero highlights.
- **Surfaces:** Light green (`#F5FCEE`), warm cream (`#FBF9F1`), and crisp white (`#FFFFFF`) cards for clean visual separation.

```yaml
colors:
  cream: "#FBF9F1"
  on-cream: "#171D15"
  harvest-gold: "#FACC15"
  on-harvest-gold: "#231B00"
  harvest-yellow: "#735C00"
  on-harvest-yellow: "#FFFFFF"
  harvest-yellow-container: "#FFE083"
  on-harvest-yellow-container: "#231B00"
  success: "#1B5E20"
  on-success: "#FFFFFF"
  warning: "#B56100"
  on-warning: "#060606"
  light:
    primary: "#00450D"
    on-primary: "#FFFFFF"
    primary-container: "#1B5E20"
    on-primary-container: "#90D689"
    secondary: "#2C6B2D"
    on-secondary: "#FFFFFF"
    secondary-container: "#AEF4A6"
    on-secondary-container: "#171D15"
    tertiary: "#5C2F00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#7E4200"
    on-tertiary-container: "#FFB579"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F5FCEE"
    on-background: "#171D15"
    surface: "#F5FCEE"
    surface-dim: "#D5DCCF"
    surface-bright: "#F5FCEE"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF6E8"
    surface-container: "#E9F0E3"
    surface-container-high: "#E4EADD"
    surface-container-highest: "#DEE5D7"
    on-surface: "#171D15"
    surface-variant: "#DCE5D6"
    on-surface-variant: "#41493E"
    outline: "#717A6D"
    outline-variant: "#C0C9BB"
    inverse-surface: "#2C3229"
    inverse-on-surface: "#ECF3E5"
    inverse-primary: "#91D78A"
  dark:
    primary: "#91D78A"
    on-primary: "#003909"
    primary-container: "#1B5E20"
    on-primary-container: "#90D689"
    secondary: "#93D78C"
    on-secondary: "#003909"
    secondary-container: "#13551A"
    on-secondary-container: "#85C87F"
    tertiary: "#FFB77D"
    on-tertiary: "#4D2600"
    tertiary-container: "#7E4200"
    on-tertiary-container: "#FFB579"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0F150D"
    on-background: "#DEE5D7"
    surface: "#0F150D"
    surface-dim: "#0F150D"
    surface-bright: "#343B32"
    surface-container-lowest: "#0A1008"
    surface-container-low: "#171D15"
    surface-container: "#1B2119"
    surface-container-high: "#252C23"
    surface-container-highest: "#30372D"
    on-surface: "#DEE5D7"
    surface-variant: "#41493E"
    on-surface-variant: "#C0C9BB"
    outline: "#8A9386"
    outline-variant: "#41493E"
    inverse-surface: "#DEE5D7"
    inverse-on-surface: "#2C3229"
    inverse-primary: "#2A6B2C"
```

## Typography

**Alata** brings clean geometric clarity to headings and hero statements, **Instrument Sans** delivers high legibility for body copy, form labels, and table cells, and **Spline Sans Mono** renders INR figures, quintal quantities, and dates with crisp tabular alignment. All levels above `32px` include a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Alata"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Alata"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a 12-column grid within a `1280px` max-width container (with a persistent left sidebar on authenticated SaaS views and a clean top navigation bar on Landing). Mobile screens use a single-column fluid layout with `16px` horizontal padding, large `48px`+ touch targets, and a sticky bottom navigation bar on authenticated views.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`surface` -> `surface-container-low` -> `surface-container-lowest` white cards) paired with subtle `1px` `outline-variant` borders. Primary "Best Profit" cards and floating action bars use a soft, natural green-tinted shadow rather than heavy drop shadows.

## Shapes

Friendly, approachable rounded corners keep cards and inputs inviting without feeling toy-like. Buttons and inputs use `12px` (`md`), cards use `16px` (`lg`), and status pills use `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate so farmers on mid-range mobile devices experience zero lag. Button presses and tab switches respond in `120ms`; drawers and panels settle in `220ms` with smooth deceleration.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Practical, encouraging, and direct. Speak in clear Indian agricultural terms (Quintal, Mandi, APMC, Modal Price, Transport Cost, Net Profit) without financial jargon.
- **Capitalisation:** Sentence case for body copy and form helper text; Title Case for navigation items, KPI titles, and button labels.
- **Button and action labels:** Verb-led and outcome-focused (`Calculate Net Profit`, `Add New Crop`, `Compare Mandis`, `Create Farmer Account`).
- **Numbers, dates, and units:** Always format currency in INR (`₹12,450`) with Indian comma grouping where applicable, weights in Quintals (`qtl`) or Kg, and dates as `16 Dec 2026`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
