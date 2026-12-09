# Creative In Progress

# Onboarding Specification

## 1. Purpose

Onboarding is the first-run flow that collects the user's creative profile and
personalises the experience before they reach the main app.

It replaces the prefilled test profile as the source of truth for a real user's
answers. In the current build the profile is hardcoded (see `DEFAULT_PROFILE`),
and the Profile view is a read-only "Test profile". Onboarding turns that into
something the user actually provides.

Onboarding is required before the main app can be used. See section 4 for the
deliberate exception.

The data collected here is the same data defined in the MVP spec section 3.A
(*Onboarding and personalisation*), which remains the source of truth for the
option values (materials, tools, interests, influences, goals, duration,
weekly target).

## 2. Context and future direction

The MVP is local-first: no accounts, no authentication, preferences and artwork
stored on the device.

Eventually, a **login step will precede onboarding**, and the profile will
become account-bound rather than device-only.

This is recorded now so the work is built the right way, but it is **not in
scope** for the MVP:

- Onboarding and the profile view must be built as self-contained, replaceable
  modules.
- They must not assume device-only storage, so authentication and account-bound
  data can be introduced in front of them later.
- No authentication design (providers, sessions, account model) is part of the
  MVP.

## 3. Flow

A full-screen **multi-step wizard**, shown only on first run and before the
bottom navigation. The user cannot reach the main app until it is complete or
the testing profile is chosen (section 4).

| # | Step              | Collects                                                            | Notes                                                             |
| :- | :--------------- | :------------------------------------------------------------------ | :---------------------------------------------------------------- |
| 1 | Welcome + name     | `profile.name`                                                      | Short intro, first-name field, and the testing-profile link (section 4). |
| 2 | Your goals         | `profile.creativeGoals`                                             | Multi-select chips.                                               |
| 3 | Creative interests | `profile.creativeInterests`, optional `profile.artisticInfluences`  | Multi-select chips plus an optional free-text influences field.   |
| 4 | Materials & tools  | `profile.physicalMaterials`, `profile.digitalTools`                 | Chip/checkbox groups with an "add your own" input.                |
| 5 | Time availability  | `profile.minDuration`, `profile.maxDuration`                        | Duration range.                                                   |
| 6 | Weekly target      | `profile.weeklyTarget`                                             | Slider 1–7, default 5. Reuses the existing target control.        |
| 7 | Review & start     | —                                                                   | Summary of answers, then "Start creating".                        |

### Navigation rules

- Each step has **Back** and **Next**, with a progress indicator.
- A step must be answered before advancing; Next is disabled until the step's
  required input is valid. Steps that are explicitly optional (influences,
  "add your own") may be left empty.
- On the final step, completing onboarding writes state and lands on Home.
- Focus moves to the step heading on each change, for keyboard and screen-reader
  users.

## 4. Testing profile escape hatch

So the app can still be demonstrated and tested without filling in the wizard,
step 1 carries a single **low-emphasis text link**: "Use the testing profile
instead".

Selecting it:

- Loads `DEFAULT_PROFILE` unchanged as the user's profile.
- Marks onboarding as complete.
- Goes straight to Home.

This is intentionally subtle (a quiet text link, not a button) so it does not
compete with the real flow.

## 5. Name capture

Onboarding captures the user's first name into `profile.name`.

The Home greeting ("Hey, …") is driven by `profile.name` instead of the
hardcoded name. If the name is empty, the greeting falls back gracefully rather
than showing a broken line.

`DEFAULT_PROFILE` keeps a name so the testing profile continues to work.

## 6. Data model

Onboarding reuses the existing profile keys with two additions. No other schema
changes.

| Key                       | Type      | Notes                                               |
| :------------------------ | :-------- | :-------------------------------------------------- |
| `profile.name`            | string    | Captured in step 1. Used by the Home greeting.      |
| `onboarded`               | boolean   | `true` once onboarding is complete or the testing profile is chosen. Gates first-run behaviour. |

Existing keys reused as-is: `physicalMaterials`, `digitalTools`,
`creativeInterests`, `artisticInfluences`, `creativeGoals`, `weeklyTarget`,
`minDuration`, `maxDuration`.

`resetAppState()` clears onboarding state along with the rest of the profile.

## 7. After onboarding

- The Profile view reflects the real answers instead of the test profile.
- Per MVP spec section 3.I, users can edit preferences, materials, tools,
  interests, goals and the weekly target, and can reset.
- A "Redo onboarding" action re-enters the flow, alongside the existing
  "Delete all app data".
- With no completed activities yet, Home shows its empty state (MVP spec
  section 3.J).

## 8. States, edge cases and accessibility

- **First run:** onboarding is shown; the bottom navigation is hidden.
- **Mid-flow reload or abandon:** the user can resume; a partial answer set must
  not be treated as complete and must not unlock the main app.
- **After completion:** reloading the app skips onboarding (`onboarded` is
  persisted).
- Fully keyboard navigable with appropriate aria for the step/progress state.
- Works within the local-first / IndexedDB model; no network required.

## 9. Testing and development access

Onboarding gated on first run is slow to test if every attempt needs a full
fill. Two mechanisms keep it accessible without that cost.

**Startup bypass (development and previews)**

- **Environment auto-detect:** on `localhost` and Netlify deploy-preview/branch
  hosts, when there is no saved state, the testing profile (`DEFAULT_PROFILE`)
  is applied automatically and the user lands on Home. Production always runs
  the real onboarding.
- **URL overrides:**
  - `?test=1` — apply the testing profile and skip onboarding, regardless of
    environment.
  - `?onboarding=1` — force the real first-run wizard, even if saved state
    exists.

**Re-entry (always available)**

- **"Redo onboarding"** in the Profile view re-enters the wizard **prefilled
  with the current profile**, so answers can be adjusted and re-saved without
  retyping. This is also the product feature described in section 7.

These are development affordances. They must not surface in normal production
use (no visible toggle or link in the standard experience).

## 10. Out of scope

Accounts and authentication, cloud storage and sync, AI artwork analysis, and
the interactive timer. Login is a future direction only (section 2).

## 11. Verification

- Clear IndexedDB and run the full first-run flow end to end.
- Exercise the "Use the testing profile" link path.
- Confirm reloading after completion skips onboarding and the profile persists.
- Confirm env auto-detect skips onboarding on localhost/previews with no state.
- Confirm `?test=1` skips and `?onboarding=1` forces the wizard.
- Confirm the Home greeting uses the captured name.
- Confirm a generated activity honours the chosen profile
  (materials, duration, interests, goals).
