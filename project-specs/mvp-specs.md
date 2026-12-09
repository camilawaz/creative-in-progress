# Creative In Progress

# MVP Product Specification

## 1. Product vision

Creative In Progress helps creative people reconnect with their artistic side by establishing a consistent creative practice.

The product reduces the friction of deciding what to create, finding time and maintaining motivation.

It uses AI to generate personalised creative activities that encourage experimentation, exploration and creative expression.

The MVP focuses on delivering a complete experience:

**Personalise → Generate → Create → Submit → Track**

## 2. Target users

Creative people who want to develop or reconnect with an artistic practice, particularly those who:

- Want to make creativity part of their everyday routine.
- Struggle to find inspiration or decide what to create.
- Have limited time available for creative activities.
- Want to explore different artistic techniques and mediums.
- Need a simple way to stay consistent and track their progress.
- Want creative guidance without feeling restricted by prescriptive instructions.

## 3. Core product experience

### A. Onboarding and personalisation

Users configure their creative profile during onboarding. This information provides the context for generating relevant activities.

The onboarding flow itself — its screens, navigation, name capture and the testing-profile escape hatch — is specified in [onboarding-specs.md](./onboarding-specs.md). This section remains the source of truth for the option values collected.

**Creative interests and preferences**

- Areas of creative interest.
- Preferred artistic mediums and techniques.
- Artistic influences and inspiration.

**Available materials and tools**

Physical materials:

- Posca and acrylic markers.
- Acrylic paint.
- Brush pens.
- Watercolour set.
- Parallel pen.
- Screen-printing materials.
- Lino-cutting materials.
- Brushes.

Digital tools:

- iPad.
- Apple Pencil.
- Canva.
- Procreate.

**Creative goals**

- Establish a regular creative habit.
- Explore new techniques.
- Experiment with different mediums.
- Develop existing creative skills.
- Have fun and enjoy making things.

**Time availability**

- User's preferred activity duration.
- Activities must respect the selected time availability.

**Weekly target**

- Selectable from 1 to 7 creative days per week.
- Default target: 5 days.
- Editable after onboarding.
- Users can exceed their weekly target.
- No prescribed days. Users decide when they want to create.

The weekly target is displayed during onboarding and used in progress tracking.

### B. AI-powered activity generation

The system generates personalised creative activities using a real AI service.

Generation is based on:

- User's creative interests.
- Available materials and tools.
- Preferred mediums and techniques.
- Artistic influences.
- Creative goals.
- Available time.
- Previous activities, where available, to encourage variety.

**Generation rules**

1. Activities are generated only when the user explicitly selects "Start creating".
2. One activity generation per day.
3. No automatic generation when opening the app.
4. Generated activities must respect the user's available materials and time.
5. Activities should encourage experimentation rather than prescribe a single correct outcome.
6. The system should consider previous activities to avoid repetitive suggestions.
7. Activities should provide enough direction to help someone get started without removing creative freedom.

### C. Activity specification

Every generated activity must follow a consistent structure.

#### Required activity fields

| Field              | Description                                       |
| :----------------- | :------------------------------------------------ |
| Title              | Short, engaging activity title.                   |
| Goal               | The primary creative objective or challenge.      |
| Description        | Brief introduction explaining the activity.       |
| Medium             | Main artistic medium or technique.                |
| Category           | Short label for the type of activity.             |
| Materials          | Materials and tools required.                     |
| Estimated duration | Realistic time required to complete the activity. |
| Instructions       | Actionable, step-by-step guidance.                |

#### Additional creative guidance

Activities should also include the following where relevant:

**Starting point**

- A concrete suggestion to help the user begin.
- Could be a subject, word, object, shape, composition or creative constraint.
- Should provide inspiration without dictating the final result.

**Palette suggestions**

- Optional colour combinations or palette ideas.
- Suggestions rather than mandatory requirements.
- Should be relevant to the activity.

**Tutorial or learning reference**

- Include a tutorial or learning resource when the activity involves a technique that may require additional guidance.
- Not every activity needs a tutorial.
- Tutorials should help users understand the technique, not prescribe the final artwork.
- At this stage references are text only, describing a technique, artist or resource in words.

**Visual reference**

- Optional visual references to help communicate an idea, technique or aesthetic direction.
- Should provide inspiration rather than a template users are expected to reproduce.
- Deferred for now: the current version does not use links or visual references.

#### Activity instructions

Instructions must:

- Be clear and actionable.
- Explain what the user should do, step by step.
- Provide a clear starting point.
- Avoid unnecessary complexity.
- Leave room for individual interpretation.
- Focus on the creative process rather than the quality of the final result.

#### Activity generation principles

**1. One clear primary goal**

Every activity should have one central creative objective. Avoid combining multiple unrelated challenges into one activity.

**2. Actionable, not prescriptive**

Give users enough direction to get started, but frame suggestions as possibilities rather than requirements.

For example:

- Suggest possible words, subjects or objects.
- Offer optional colours, shapes or layouts.
- Encourage users to interpret the challenge in their own way.

**3. Variety**

Activities should vary across:

- Subjects and themes.
- Artistic mediums.
- Techniques.
- Creative approaches.
- Visual styles.
- Types of output.

Avoid repeatedly generating similar activities, even when they use different titles.

In particular, avoid overusing botanical and flower-related themes.

**4. No assumed skill level**

Activities should not assume that users have a particular level of artistic ability.

They should be approachable while still offering opportunities to experiment and learn.

**5. Realistic duration**

Estimated duration must:

- Respect the user's selected time availability.
- Account for setup and cleanup where relevant.
- Reflect the actual complexity of the activity.
- Avoid suggesting activities that cannot realistically be completed within the available time.

**6. Material awareness**

Activities must use materials available to the user.

Do not suggest techniques that require tools or materials the user hasn't indicated they have.

Where appropriate, activities can combine physical and digital techniques.

**7. Learning opportunities**

Introduce new techniques and creative approaches progressively.

When an activity involves an unfamiliar technique, include a relevant tutorial or learning reference where available.

**8. Creative freedom**

The objective is to encourage creativity, not to evaluate artistic ability.

There should be no single correct outcome or expectation that users reproduce a reference exactly.

### D. Activity generation output

The AI must return activities in a predictable, structured format that the application can validate and render.

Each activity should contain:

- Title.
- Goal.
- Description.
- Medium.
- Category.
- Materials.
- Estimated duration.
- Ordered instructions.
- Starting point.
- Optional palette suggestions.
- Optional tutorial reference.
- Optional visual reference.

The application should validate the generated response before displaying it.

Validation should cover:

- Required fields being present.
- Correct data types and structure.
- Duration within the user's selected range.
- Materials matching the user's profile.
- Instructions being sufficiently actionable.
- No empty or malformed activity content.

If the response is invalid, the application should handle the error rather than displaying incomplete content.

### E. Activity examples and quality benchmark

The following ten activities were defined as the original Test 05 activity set. They should be retained as reference examples when evaluating the quality and variety of AI-generated activities.

1. Don't lift your pen.
2. Fruit, but make it colourful.
3. One letter, many personalities.
4. Design a shop that sells something unusual.
5. Invent a flower.
6. An ordinary object, an extraordinary poster.
7. Make the letters dance.
8. A pattern made from one shape.
9. A little fish print.
10. A card built from shapes.

The original activities included specific durations, mediums, goals, five-step instructions, starting points, optional palette ideas and visual-reference fields. Activity 09 also included a tutorial reference.

These examples should serve as quality benchmarks, not a fixed catalogue or a restriction on AI generation.

### F. Activity experience

Users should be able to view their generated activity in a dedicated activity screen.

The experience includes:

- Activity title and description.
- Goal.
- Estimated duration.
- Required materials.
- Step-by-step instructions.
- Starting point and optional inspiration.
- Tutorial or visual reference, when available.
- Option to complete and submit the activity.

An interactive timer was considered but is not part of the MVP.

### G. Artwork submission

Users can document completed creative activities.

Includes:

- Image upload of completed artwork.
- Camera capture, where supported.
- Optional written reflection.
- Saving completed activities to personal history.

The submission experience should be simple and should not require users to evaluate or rate their artwork.

### H. Progress tracking

Provide a simple overview of creative consistency and completed work.

Includes:

- Weekly activity target.
- Number of completed days.
- Current creative streak.
- History of completed activities.
- Submitted artwork.

Users can exceed their weekly target.

The focus is on encouraging consistency rather than introducing complex performance metrics.

### I. Preferences and data management

Users can:

- Edit personalisation preferences.
- Change available materials and tools.
- Update creative interests and goals.
- Change weekly activity target.
- Reset preferences.
- Delete all locally stored data.

### J. Essential experience states

The application must account for:

- Initial onboarding and empty states.
- AI generation loading state.
- Successful activity generation.
- AI service errors.
- Invalid AI responses.
- Generation failure and retry handling.
- Daily generation limit reached.
- Artwork submission errors.
- Empty progress history.
- Local data reset confirmation.

## 4. AI integration and technical requirements

### AI-powered generation

Unlike the original MVP, activity generation must now use a real AI service.

The AI integration must support:

- Sending the user's creative profile as generation context.
- Sending relevant previous activity information to encourage variety.
- Generating structured activity responses.
- Enforcing duration and material constraints through the generation instructions.
- Returning predictable, machine-readable output.
- Handling malformed or incomplete responses.
- Handling API failures and timeouts.

The AI prompt should be maintained separately from the application UI so that generation rules can be improved without redesigning the experience.

### Generation flow

1. User selects "Start creating".
2. Application checks whether the user has already generated an activity that day.
3. Application retrieves the user's creative profile.
4. Application retrieves relevant activity history.
5. Application sends the generation request to the AI service.
6. AI returns a structured activity.
7. Application validates the response.
8. Valid activity is saved locally and displayed to the user.
9. Generation is recorded for the daily limit.

### Local-first architecture

The MVP remains local-first.

- No user accounts or authentication.
- User preferences stored locally.
- Activity history stored locally.
- Artwork stored locally.
- Local persistence using an appropriate browser storage solution, with IndexedDB for larger data such as artwork.
- No cloud storage, synchronisation or backup.

**Important technical consideration:**

The AI integration must not expose private API credentials in client-side application code. A secure server-side integration or API proxy is required.

The AI service is the external dependency for generation. Personal preferences, activity history and artwork remain local to the device.

## 5. Generation limits and testing

**Production behaviour**

- Maximum one generated activity per day.
- Generation happens on demand.
- No automatic generation on app opening.

**Testing behaviour**

The original prototype testing setup intentionally exposes all 10 activities every weekday.

This is a testing configuration and should not be confused with the production generation rules.

The testing setup should make it possible to evaluate different activities and compare their quality without being restricted by the production daily limit.

## 6. Out of scope

| Feature                                 | MVP decision   |
| :-------------------------------------- | :------------- |
| Real AI-powered activity generation     | Included       |
| Structured AI response and validation   | Included       |
| Personalised activity generation        | Included       |
| User accounts and authentication        | Deferred       |
| Cloud storage and synchronisation       | Deferred       |
| Artwork backup and recovery             | Deferred       |
| AI artwork analysis or feedback         | Deferred       |
| Activity regeneration                   | Deferred       |
| Editing generated activities            | Deferred       |
| Multiple image submissions per activity | Deferred       |
| Interactive timer                       | Deferred       |
| Social features and community           | Deferred       |
| Local problem reporting                 | Lower priority |

### Important distinctions

- AI generates activities but does not analyse or evaluate submitted artwork.
- Users can upload artwork and write reflections.
- Activity duration estimates are included, but an interactive timer is not.
- Activities are generated on demand, not automatically.
- Users receive one activity per day in production.
- User data remains local, even though activity generation uses an external AI service.

### Future direction (deferred)

A login step will eventually precede onboarding, and the profile will become account-bound rather than device-only. Onboarding and the profile view are therefore built as self-contained, replaceable modules that do not assume device-only storage, so authentication can be introduced in front of them later.

The MVP remains fully local-first, and no authentication design is in scope now. See [onboarding-specs.md](./onboarding-specs.md).

## 7. MVP success criteria

The MVP should validate whether AI-generated personalised creative activities help users establish a consistent creative practice.

Key questions:

1. Can users personalise the experience in a meaningful way?
2. Are AI-generated activities relevant to their interests and available materials?
3. Do activities provide enough guidance without restricting creative freedom?
4. Is there sufficient variety between generated activities?
5. Can users complete activities within their available time?
6. Does documenting completed artwork create a sense of accomplishment?
7. Does tracking progress encourage users to maintain a consistent creative practice?

### Activity quality evaluation

In addition to measuring product engagement, evaluate generated activity quality.

Important dimensions:

- Personalisation relevance.
- Material compatibility.
- Duration accuracy.
- Clarity of instructions.
- Quality of starting points.
- Creative freedom.
- Variety across activities.
- Appropriate difficulty and accessibility.

## 8. Definition of MVP success

The MVP should demonstrate that users can successfully complete the core loop:

**Personalise → Generate → Create → Submit → Track**

The primary objective is to validate whether AI can act as a creative companion, helping people overcome the blank-page problem, explore new techniques and build a sustainable creative habit.

The product should remain focused on this experience rather than expanding into a broader creative community, social platform or AI-powered art evaluation tool.

## 9. Decisions still requiring technical definition

The following implementation details should be finalised before development:

- AI provider and model selection.
- Server-side API architecture.
- Exact structured response schema.
- Prompt versioning and maintenance.
- Whether generation history is passed in full or summarised.
- API cost and token usage controls.
- Timeout and retry strategy.
- Behaviour when the AI service is unavailable.
- Privacy implications of sending creative preferences to an external AI service.
- How visual references and tutorial URLs are sourced and validated.
- Exact local storage and image-size limits.

These decisions should not change the agreed product experience or activity-generation principles.
