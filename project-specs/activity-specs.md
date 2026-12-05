# Creative In Progress: Activity Generation

## 1. User context

The generator uses the following information to create relevant activities.

| Context             | Information collected                                                      |
| :------------------ | :------------------------------------------------------------------------- |
| Materials           | Physical materials and supplies the user owns                              |
| Digital tools       | Devices, software and creative tools available to the user                 |
| Creative interests  | Areas of creativity the user enjoys or wants to explore                    |
| Artistic influences | Artists, styles, movements or visual references they like                  |
| Creative goals      | Skills, techniques or creative habits they want to develop                 |
| Time availability   | Minimum and maximum preferred activity duration                            |
| Activity history    | Previous activities, including subjects, techniques, materials and mediums |

Some information may be missing because onboarding questions are optional. The generator should work with the available context.

## 2. Generation policy

Generate one creative activity that helps the user maintain a regular creative practice.

The activity should be:

- **Relevant:** Connect with the user's interests, goals and available materials.
- **Achievable:** Fit within the user's preferred duration and use only available tools and materials.
- **Actionable:** Give the user a clear starting point and simple instructions.
- **Flexible:** Provide direction without prescribing the final result.
- **Varied:** Introduce different subjects, techniques, mediums and visual directions over time.

### Personalisation

- Feed the full onboarding profile into generation, so any field added later is considered automatically.
- Use interests and influences as inspiration, not fixed requirements.
- Rotate interests rather than relying on the same ones.
- Treat artistic influences as loose inspiration to interpret, never to copy directly.
- Use creative goals to give the activity a direction.
- Introduce occasional unexpected techniques or directions.
- Use activity history to avoid repetition and support occasional follow-up activities.
- Do not assume the user's skill level.

### Creative direction

- Suggest concrete starting points, such as subjects, words, shapes, layouts or colour palettes.
- Be direct about the process: say plainly what to make, what to do first and how to begin.
- Keep the steps clear and actionable while leaving the final outcome open to personal choices. Direct process, open result.
- Avoid vague prompts that make it difficult to get started.
- Keep activities focused on one primary creative goal.
- Include tutorials or additional guidance when a technique requires them.
- Label each activity with a short category, such as Typography, Painting, Illustration, Collage, Printmaking or Paper craft.

### References

Include references only when they help explain a technique, visual principle or creative direction. Activities should remain actionable without them.

At this stage references are text only: a technique, artist or resource described in words. Links and visual references are not used yet and are planned for a later version.

### Quality check

Before returning an activity, check that it:

- Supports one clear creative goal.
- Uses available materials and tools.
- Fits the selected duration.
- Has clear, actionable instructions.
- Provides a useful starting point.
- Allows room for personal interpretation.
- Offers sufficient variety compared with previous activities.

The check runs inside the same generation request: the model reviews the activity against these points and corrects anything that fails before answering. No separate regeneration call is made at this stage.

## 3. Example of a successful activity

This example illustrates the expected level of specificity, creative freedom and practical guidance.

### One letter, many personalities

**Duration:** 20 minutes

**Materials:** Posca pens or brush pens

**Category:** Typography

**Goal:** Explore how changing the structure of a letter changes its personality.

**Try this:**

1. Pick one letter. A, G, R, S and M are good starting points.
2. Draw it five different ways.
3. Experiment with proportions, thickness, curves, angles and decorative details.
4. Choose one version and enlarge it.
5. Add a contrasting background or a few simple graphic elements.

**Starting point:** Try making one version very geometric, another rounded and another exaggerated or playful.

*Think of the letter as an illustration, not just something you write.*

**Why this works:**

- Has one clear creative goal.
- Gives specific starting points without prescribing the outcome.
- Uses accessible materials.
- Fits within a short session.
- Leaves room for individual interpretation.
- Connects a creative interest with an opportunity to experiment.
