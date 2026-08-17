---
name: Civic Horizon
colors:
  surface: '#f9f9ff'
  surface-dim: '#d4daeb'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f3ff'
  surface-container: '#e8eeff'
  surface-container-high: '#e3e8f9'
  surface-container-highest: '#dde2f3'
  on-surface: '#161c28'
  on-surface-variant: '#5a403e'
  inverse-surface: '#2a303d'
  inverse-on-surface: '#ecf0ff'
  outline: '#8e706d'
  outline-variant: '#e2beba'
  surface-tint: '#b52524'
  primary: '#650006'
  on-primary: '#ffffff'
  primary-container: '#8f000d'
  on-primary-container: '#ff958b'
  inverse-primary: '#ffb4ac'
  secondary: '#735c00'
  on-secondary: '#ffffff'
  secondary-container: '#fddd7c'
  on-secondary-container: '#776005'
  tertiary: '#312e25'
  on-tertiary: '#ffffff'
  tertiary-container: '#48443a'
  on-tertiary-container: '#b8b1a4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ac'
  on-primary-fixed: '#410003'
  on-primary-fixed-variant: '#92030f'
  secondary-fixed: '#ffe085'
  secondary-fixed-dim: '#e3c466'
  on-secondary-fixed: '#231b00'
  on-secondary-fixed-variant: '#574500'
  tertiary-fixed: '#e9e2d4'
  tertiary-fixed-dim: '#cdc6b8'
  on-tertiary-fixed: '#1e1b13'
  on-tertiary-fixed-variant: '#4a463c'
  background: '#f9f9ff'
  on-background: '#161c28'
  surface-variant: '#dde2f3'
  heritage-red: '#8f000d'
  prestige-gold: '#d4af37'
  institutional-blue: '#2a303d'
  surface-ivory: '#fdf5e6'
  bg-canvas: '#f0f2f5'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.02em
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-margin: 16px
  section-padding: 24px
  card-padding: 16px
  grid-gutter: 12px
  stack-gap: 12px
---

## Brand & Style

**Civic Horizon** is a design system tailored for government and administrative interfaces, focusing on accessibility, trust, and structured efficiency. The brand personality is authoritative yet approachable, combining traditional institutional reliability with a modern digital-first perspective.

The visual style is **Corporate / Modern** with subtle **Glassmorphism** accents. It utilizes a structured hierarchy of information to convey clarity and "Smart City" progress. The emotional response should be one of security, efficiency, and civic pride, achieved through high-quality photography, structured grid layouts, and a palette rooted in institutional heritage.

## Colors

The palette is anchored by **Heritage Red** (#8f000d), symbolizing authority and national identity. This is supported by **Prestige Gold** (#d4af37), used as a secondary accent to denote premium status or highlighted utilities.

- **Primary:** Deep red for core branding, headers, and primary actions.
- **Secondary:** Gold for utility accents, status indicators, and sub-header borders.
- **Surface Strategy:** The design uses a layered light mode approach. The base canvas is a cool neutral gray (#f0f2f5), while interactive containers use pure white or "Surface Ivory" gradients to create distinction. 
- **Functional Gradients:** Header sections utilize a dual-layer approach: a high-opacity red gradient over a thematic image background to maintain text legibility while evoking local context.

## Typography

The system uses a two-font pairing strategy:
1. **Plus Jakarta Sans** for Headlines: Its slightly rounded, modern geometric terminals provide an optimistic and friendly tone for the largest text elements.
2. **Be Vietnam Pro** for Body and UI: This font is chosen for its exceptional legibility at small sizes and high-density information environments common in government services.

**Key Hierarchy Rules:**
- Titles for major sections and categories should use `Title-LG` with semi-bold weights and slight letter spacing for improved readability.
- All capital letters should be reserved for `Label-SM` (utility tags) or specific section headers to maintain an authoritative tone without being aggressive.

## Layout & Spacing

The system follows a **Fixed Grid** philosophy for content containers, restricted to a maximum width of 768px (standard tablet/large phone width) centered on the screen for desktop views. 

**Responsive Adaptation:**
- **Mobile:** Uses a single-column stack with 16px lateral margins. Multi-column grids (3 or 4 columns) are used only for icon-based utility menus.
- **Desktop:** The 768px container is maintained, with navigation transitioning from a bottom bar to a fixed right-hand sidebar for better accessibility on wider screens.
- **Gutter System:** Interactive icon grids use a 12px gutter to balance density with touch-target safety.

## Elevation & Depth

Civic Horizon uses **Tonal Layers** combined with **Ambient Shadows** to define hierarchy. 

- **Level 0 (Canvas):** #f0f2f5. The base layer where all components sit.
- **Level 1 (Cards):** Pure white backgrounds with a `shadow-sm` (subtle 2px blur) to differentiate from the canvas.
- **Level 2 (Active Elements):** Elements being interacted with use a scale-down effect (0.98) rather than an increase in shadow, emphasizing a "tactile press" rather than "lifting."
- **Glassmorphism:** Used sparingly for overlays (like "New Announcement" tags) with a `backdrop-blur` of 10px and semi-transparent white backgrounds (alpha 0.2-0.95) to maintain context of the underlying imagery.

## Shapes

The shape language is **Rounded**, favoring 12px to 16px corners for main containers to soften the "institutional" feel and make the app feel contemporary.

- **Standard Cards:** `rounded-xl` (0.75rem / 12px).
- **Utility Icons:** Circular (`rounded-full`) to create a distinct visual language for "actions" versus "information."
- **Accordions:** The top edge uses `rounded-t-lg` while the bottom remains sharp if expanded, emphasizing the structural connection to the content below.

## Components

### Buttons & Tap Targets
- **Icon Actions:** Circular backgrounds (48px or 56px diameter) with a border-width of 1px using the `surface-variant` color.
- **Tap Effect:** All interactive elements must implement a scale-down transition (`scale-98`) and a slight background darken on active state.

### Cards
- **News Cards:** Horizontal layout with a fixed-aspect-ratio image (1/3 width).
- **Bento Utility Cards:** White base with a distinct "Accordion Header" featuring a 4px left-hand border in either Primary (Red) or Secondary (Gold) colors to categorize the service type.

### Navigation
- **Top App Bar:** High-impact area using background imagery with a dark red overlay. Must include a circular logo avatar and notification bell.
- **Bottom Nav:** Fixed at the base for mobile. Uses filled icons for active states and outlined icons for inactive states.

### Status Tags
- Small, pill-shaped or rectangular tags with 4px radius. Use high-transparency backgrounds with white text when placed over images.