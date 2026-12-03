# Neighborhood Monopoly — Maker Day 2 Project Vision

**Project:** Cornell Tech Product Studio
**Document:** Product direction, UX principles, and scope for the Maker Day 2 React prototype
**Status:** Final Maker Day 2 build, December 2, 2026 — supersedes the Phase 1 (Maker Day 1) scope below

## 1. What we are building

Neighborhood Monopoly is a **gamified neighborhood discovery experience** that encourages people to explore, visit, and support local businesses. It pairs the effortless, design-forward discovery of a modern consumer app with the exploration loop of Pokémon GO and the property-collection motivation of Monopoly — without looking like a literal board game.

Residents explore East Village businesses on a map, open a business's detail page, collect it as a virtual **property** with a single simulated check-in, and earn points, badges, and rewards. They can also discover local events and track the businesses they have collected.

**This prototype now includes a second, equally real audience: the local business owner.** Maker Day 2 demonstrates both sides of the marketplace — residents discovering and collecting places, and merchants managing their listing, offers, and redemptions. **This is a school-project proof of concept, not a production application.** All content, transactions, and verification are simulated and clearly labeled as such.

## 2. Problem and opportunity

People often pass by small businesses without knowing what makes them special. Local businesses need approachable ways to become discoverable and encourage repeat visits. Neighborhood Monopoly makes local discovery feel like an adventure for residents, and gives merchants a lightweight way to see how that exploration translates into visits to their door.

**Core proposition:** Explore your neighborhood. Collect local places. Earn rewards. Feel part of the community — and give neighborhood businesses a new way to be discovered.

## 3. Audience and demonstration setting

- **Primary user:** A resident, student, or visitor exploring East Village businesses.
- **Secondary user (now in scope):** A local business owner who claims a listing, edits their profile and menu, configures a reward offer, and confirms redemptions.
- **Demo geography:** East Village, NYC. All twenty-two businesses are real, named places; all menus, tasks, rewards, and prices are invented demo content, clearly labeled as such throughout the UI.
- **Demo dataset:** 22 East Village businesses and 3 curated demo events.

## 4. Product principles

1. **One clear journey, not fifteen average ones.** Discover → collect with a single check-in → earn a reward → (as a merchant) confirm it. Every screen supports this loop.
2. **Local-first.** The small cafes, bookstores, record shops, and boutiques of the East Village are the stars.
3. **Collecting is one step.** A single photo check-in collects a property — tap once, add a storefront photo (or a sample photo when demoing on a laptop), and it's collected. Optional bonus activities award extra points but never block collection.
4. **Modern consumer-product design.** Warm off-white surfaces, charcoal text, a single muted forest-green accent, restrained shadows, consistent radii, Inter typography. Gamification comes from collectible cards, badges, and progress — not childish styling.
5. **Demo over infrastructure.** A compelling, coherent click-through experience is more valuable than backend complexity. No backend, auth, database, payments, or real QR/location verification exist or are implied.

## 5. MVP scope and constraints

### Must-have constraints

- **Frontend only:** React + TypeScript + Vite, styled as a mobile-app-style experience; the merchant portal may use a wider responsive layout.
- **No backend, database, authentication, external business integrations, real payments, real location tracking, or real QR validation.**
- All content and progression are mocked in `src/data/` and driven by one shared Zustand store (`localStorage`-persisted so the demo survives refreshes).
- A **Reset Demo** action (with confirmation) restores the deterministic starting state described in Section 9.

### Out of scope

- Real map provider routing, live GPS, camera-based QR scanning, or real purchase/receipt validation.
- Real accounts, authentication, or identity-verified merchant ownership claims.
- Real-time event syncing, cross-merchant settlement, or production-grade analytics.

## 6. Resident navigation

A persistent **bottom tab bar**: **Explore, Collection, Check in, Events, Profile.** The raised **Check in** button opens a "Where are you?" sheet listing spots in the current neighborhood; picking one jumps straight to its photo check-in. Rewards and Badges live inside Collection as sub-tabs, with direct deep links from Profile (`/collection?tab=rewards`).

On a laptop or projector the app renders inside a phone frame (status bar, rounded screen, home indicator) so it reads as the mobile app it is; on a real phone it fills the screen, and "Add to Home Screen" launches it full-screen with its own icon.

### A. Explore (default landing page)

- A full-screen map (Leaflet, Esri Light Gray canvas on OpenStreetMap data) with floating controls: the neighborhood switcher, a points pill, search, and category chips (All, Food & Drink, Culture, Fashion).
- Branded markers — dark for uncollected, forest green for collected; the selected one is enlarged.
- A swipeable card carousel at the bottom lists the neighborhood's places (illustrated storefront, reward teaser, +points or "In your collection"). Swiping a card highlights its pin; tapping a pin scrolls to its card. Tapping a card opens the business.
- A progress pill (`X of 22 collected`) and a recenter button sit above the carousel.

### B. Business detail

The central screen where discovery turns into action.

1. Full-bleed illustrated storefront hero (each business gets its own deterministic facade, awning and sign), name, category, neighborhood, address, and quick actions: **Directions** (opens Google Maps), **Share** (native share sheet or copy link), **Menu**.
2. Reward preview card (instant vs. points-based, clearly labeled).
3. **Check in with a photo** — the single required action that collects the property. Opens an in-app photo step (camera or photo library on a phone, with a "Use a sample photo" fallback), runs a brief simulated verification, then shows an animated success state: points counted up, every badge earned by that check-in (including milestones like Block Explorer), and the shop's reward with whether it's ready to redeem. Photos never leave the browser. Re-visiting an already-collected business shows a checked-in state instead of a repeatable button — points are never re-awarded.
4. Optional bonus activities (e.g. "Discover this business", "Mark a simulated visit") — each awards a small amount of bonus points once, but none of them block collecting the property.
5. Sample menu/catalog with an explicit "illustrative, not verified" disclaimer.
6. Redeem Reward action (once collected) — opens a pending-confirmation flow (see Section 6D).
7. A sticky bottom action bar: **Check in with a photo** before collecting, **Redeem reward** once it's redeemable.

### C. Collection

- Progress header (`X / 22 properties collected`) with a progress bar and points pill.
- **Properties** sub-tab: a two-column grid of collectible cards — category icon artwork, index number, a green stamp for collected businesses, status pill. Category filter chips.
- **Rewards** sub-tab: a wallet split into "Unlocked with collection" (instant rewards) and "Earn with points" (points-gated rewards), each showing locked/eligible/redeemed state.
- **Badges** sub-tab: a two-column badge grid with earned/locked states and live progress toward milestone badges (e.g. "2 / 3 collected" for Block Explorer).

### D. Events

Curated routes through East Village businesses (East Village Coffee Crawl, St. Marks Book & Vinyl Walk, 9th Street Style Trail). Each event card shows participating businesses as tappable chips (checked off once collected), a live collected-count, and a working "Mark Interested" toggle.

### E. Profile

A consumer-oriented explorer profile: identity, stat row (properties / points / badges), neighborhood progress, recent check-in activity, reward redemption history, and quick links into Collection and Rewards. Self-reported **Pilot feedback** (two yes/no questions) is kept in its own clearly-labeled, optional section — never presented as measured product impact. Reset Demo lives in Settings behind a confirmation dialog.

## 7. Merchant experience

"Neighborhood Monopoly for Business" lives at `/merchant`, reached from the landing page or Profile → "I am a merchant". On a laptop it is a full-width web dashboard (outside the resident phone frame); on a phone it is a responsive single column.

**Landing page** — benefits (get discovered, turn visits into regulars, see what's working), how it works in three steps, and three entry points: **Register my business**, **Claim an existing listing**, **Go to my dashboard**.

**Register a new business** (`/merchant/register`, three steps):

1. *Your business* — name, category, neighborhood, street address, short description, optional storefront photo/logo, and a map pin (tap or drag, or **Find my address** for a single OpenStreetMap lookup). Typing a name or address that matches an existing listing suggests claiming it instead.
2. *First reward* — templates (first-visit reward, free item with purchase, percentage off, dollars off, loyalty reward, or write your own), instant vs. points explained in plain language, and a live preview of what residents see. Skippable.
3. *Preview & publish* — the actual Explore card and storefront page, a review list with edit links, then **Publish** → dashboard.

Registered businesses are stored in the shared Zustand store and built exactly like the NYC businesses, so they appear on the map, in search, in the neighborhood list and collection, and work with check-in, badges (Early Supporter + the neighborhood badge) and redemption.

**Claim an existing listing** (`/merchant/claim`) — search all 128 businesses without choosing a neighborhood first (optional neighborhood filter). If nothing matches, a prominent link registers it as a new business using the search text. Claiming goes to *Confirm your listing* (edit details, add a photo) → optional first reward → dashboard.

**Dashboard** (`/merchant/:businessId`, sidebar on desktop, pill navigation on phones):

- Welcome banner after publishing/claiming and a dismissible **Get set up** checklist (complete profile, add a storefront photo, create your first reward, preview your storefront).
- **Redemption waiting** — pending requests appear right on the dashboard; the merchant types the code from the resident's pass and can only confirm when it matches.
- **Customer engagement** — discoveries, check-ins, rewards redeemed, pending. Labeled *Prototype data*: they come from tracked resident actions on this device, not verified customer visits.
- **Your offer** (active / sample / paused) and **Recent activity** (discoveries, photo check-ins with the photo, bonus activities, redemption requests and confirmations).
- **View my storefront** opens the resident business page.
- Sections: Business profile (incl. photo), Menu, Offers (same reward builder), Redemptions, Reports (event counts + full activity log).

Rewards a merchant sets are shown to residents without the "Sample" tag; seed rewards on unclaimed listings keep it. **Reset progress** clears registered businesses, claims, photos, activity and all merchant edits.

## 8. Shared application state

A single Zustand store (`src/store/useAppStore.ts`, persisted to `localStorage`) is the only source of truth for both the resident and merchant experiences:

- `checkInBusiness` collects a property exactly once (idempotent), awarding check-in points + a collection bonus, logging a visit, and re-evaluating badges.
- `completeBonusTask` awards optional bonus points once per task; it never gates collection.
- `requestRedemption` / `confirmRedemption` model the resident-request → merchant-confirm redemption flow; a reward can't be redeemed twice or while disabled or insufficiently funded.
- `updateBusinessProfile`, `updateCatalog`, `updateReward`, `setRewardEnabled` are the merchant-side writes; `useBusinesses()` layers these overrides onto the base seed data everywhere a business is rendered, so resident and merchant views never diverge.
- `resetDemo` restores the deterministic starting state below.

## 9. Deterministic demo state

The app always starts (and Reset Demo always restores) from:

- East Village selected, 22 businesses loaded.
- **Nothing collected yet** — 0 / 22 properties, so every pilot tester starts from the same empty state.
- Starting points balance of 0, with only the "First Steps" badge already earned.
- No pending or confirmed redemptions.
- No merchant profile/menu/offer overrides.

This state is defined in `src/data/eastVillageSeed.json` (`player.initialCollectedBusinessIds`) and rebuilt by `buildInitialState()` in the store.

## 10. Maker Day 2 demo script

Before presenting: Profile → Settings → **Reset progress** so everything starts at 0 and the selected neighborhood is the East Village. On a laptop just open the site full-screen — it shows inside a phone frame. On a phone, add it to the home screen for the full-screen app.

1. **Enter** — On the landing page tap **I'm a resident**. The NYC map shows all 17 neighborhoods with business counts; tap one to preview it, then pick the featured **East Village** card. Point out the progress header (0 / 22 here, 0 across NYC), the "how it works" hint, and the map.
   - *Scale moment:* zoom the Explore map out — pins cluster into counts, then into one bubble per neighborhood. Tap **East Village** to fly back (or tap any other bubble to hop there).
2. **Discover** — Swipe the card carousel: each card highlights its pin on the map. Type "coffee" in search (matches Coffee Project and La Cabra), or tap a category chip. Tap a pin, then open **Coffee Project New York**. Point out Directions / Share.
3. **Collect** — The "Collect this property" card shows what you'll earn: +250 pts, the Coffee Scout badge, and an instant reward. Tap **Check in with a photo** — the camera opens right away (allow camera access the first time). Snap the shutter, or tap **Upload photo** to pick an image, or **Use a sample photo** if there's no camera → **Check in & collect**. Afterwards the photo shows on the business page ("Your check-in"), in Profile → Recent activity, and in the merchant's Reports. Show the success state: confetti, points count up, Coffee Scout badge, reward unlocked.
4. **Build a streak of collections** — Tap the green **Check in** button in the tab bar → pick **La Cabra** (it opens straight to the photo step); collect **East Village Books** the same way. The third check-in also awards the **Block Explorer** milestone badge in the success state.
5. **View the collection** — Collection → Properties shows three stamped cards; Badges shows the milestones at the top; Rewards shows the wallet with 750 pts.
6. **Redeem** — In Rewards, tap **Redeem** on the Coffee Project reward → **Request redemption**. A live pass appears with a code (e.g. NM-KALU) and a ticking clock for the counter; the reward reads "Pending" until the shop confirms.
7. **Another neighborhood** — Tap the neighborhood name at the top of Explore → **Chinatown**. The map flies there; collect **Nom Wah Tea Parlor**. The success screen shows the Chinatown Explorer badge and "1 of 7 in Chinatown". Profile → My NYC now lists both neighborhoods.
8. **Events** — Open Events: the Coffee Crawl shows 2 / 3 collected with Coffee Project and La Cabra checked off.
9. **Merchant side** — Profile → **I am a merchant** opens the merchant landing page (full-width on a laptop).
   - **Register my business**: type "Veselka" to show the duplicate check (suggests claiming), then register a new shop. Pick a category, address and **Find my address**, add a photo → choose a reward template (e.g. 15% off) and point at the live preview → **Publish**. The dashboard opens with the setup checklist.
   - **View my storefront** → the new shop is live in the resident app; check in, and it appears in Explore and Collection.
   - Back on the dashboard: the check-in shows in Recent activity. Request its reward as a resident, then type the pass code into **Redemption waiting** to confirm.
   - **Claim an existing listing**: search "coffee" across all neighborhoods → claim **Coffee Project New York** → confirm details → set a first-visit reward.
10. **Close the loop** — Tap **Resident app** and open the business again: edits and the merchant's own reward are live (no "Sample" tag), and confirmed rewards read **Redeemed** in Profile → Reward history.

## 11. Definition of done

- [x] The app starts locally with `npm install && npm run dev`.
- [x] Explore, Collection, Events, and Profile are reachable from a persistent bottom nav; the merchant portal has its own shell reachable from Profile.
- [x] Explore shows 22 East Village businesses on a real map with working search and category filters.
- [x] Business detail collects a property with a single simulated check-in; optional bonus activities never block collection; re-checking in is a no-op.
- [x] Collected state, points, and badges stay in sync across Explore, Collection, and Profile.
- [x] Rewards distinguish instant vs. points-gated, and redemption goes through a pending → merchant-confirmed flow that updates both sides.
- [x] Merchant Save Profile, Menu edits, and Offer edits write to shared state and are reflected immediately on the resident-facing listing.
- [x] Reset Demo (with confirmation) restores the deterministic starting state; state and UI survive a hard refresh via `localStorage`.
- [x] No functional action depends on a backend, real QR codes, real purchases, real location, or a real account.
