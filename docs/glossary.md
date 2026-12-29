# Questbook domain glossary

Use these terms in issues, code reviews, APIs and UI copy. The definitions describe the standalone app. The last section names concepts from the Baserow prototype that have no equivalent in the engine yet.

## A worked example

In [The tinker's workshop](../public/quests.json), the **questline** has one goal, automating a repetitive job. **Build a prototype** is a **quest** in that line. Its **objective** is to automate one step using sample data. Its **prerequisite** is **Find the bottleneck**.

Completing Find the bottleneck earns 15 XP and makes Build a prototype available. The board selects it for Next up. If a second quest also required only Find the bottleneck, both would be available, but only the first would appear in Next up.

## What you define

| Term | Meaning | Current representation |
| --- | --- | --- |
| Questline | An ordered group of quests serving one outcome. Order breaks ties between available quests. | One entry in `lines`, with a name, goal and `steps`. A line has no stable ID yet. |
| Goal | The outcome that makes a questline worth finishing. | `line.goal` |
| Quest | A unit of work that can be checked off independently. A **step** is a quest viewed within its questline. | One entry in `line.steps`. The engine's `quests` collection flattens all lines and excludes dailies. |
| Objective | The observable action or result that counts as finishing one quest. It can include reporting a failed experiment. | `quest.goal` in the current file format. No separate objective records. |
| Estimate | Expected effort in minutes. It does not affect availability. | `minutes` |
| Prerequisite | A quest that must be complete to unlock another quest. The dependent quest stores the reference. | `build.requires = ["observe"]`. All listed IDs must be complete. References can cross questlines. |
| Daily template | A repeatable objective and its schedule. | An entry in `daily`. Omit `days` for every day. An empty list schedules nothing. Sunday is 0 and Saturday is 6. |
| Daily occurrence | One opportunity to complete a template on a specific local date. The UI calls this a daily quest. | Computed for Today. Only the checkmark needs storage. |

**Ordering and dependencies are different.** To allow two steps in parallel, give them the same prerequisite. To require both before a final step, list both IDs on that final step. Moving a row changes selection order without changing prerequisites.

## What you save

| Term | Meaning | Example |
| --- | --- | --- |
| Definition ID | Stable identifier for a quest or daily template. Keep it unique across the file and preserve it when renaming work. | `observe`, `desk` |
| Progress key | Identifies the particular thing being checked off. | `quest/observe` or `2026-01-04/desk` |
| Completion | A true value for a progress key. Missing or false means unfinished. | Checking the same key twice earns credit once. Undo clears that credit. |

At local midnight, a new daily occurrence gets a new key. Yesterday's checkmark remains stored. Questline steps keep the same keys across days. The current browser saves booleans, so it cannot tell you when a questline step was completed or how often it was reopened.

## What you calculate

The [engine](../public/engine.js) builds a **board** from definitions, saved checkmarks and a date. Calculate the following from those inputs so every interface can agree.

| Term | Rule |
| --- | --- |
| Blocker | A direct prerequisite whose completion is missing. |
| Locked | An unfinished quest with at least one blocker. |
| Available | An unfinished quest with no blockers. Also called ready. |
| Unlock | The transition to available when the last blocker clears. |
| Next up | The first available quest in each line, in file order. A line with no available quests contributes nothing. It may still contain blocked work. |
| Progress | Completed count and total count for an explicit set of quests or occurrences. |
| XP | Experience points. A definition sets the reward. Earned XP is the sum of current rewards for completed items in the selected set. Editing a reward changes the displayed total. |

Today counts only today's occurrences. Next up and Questlines both report totals across **all questline steps**, including steps outside the visible shortlist.

### Edge cases worth keeping explicit

- Undo affects one completion. It does not erase completed descendants. The engine checks direct prerequisites only.
- A missing prerequisite ID stays unresolved. A cycle can leave every member blocked. Validate IDs and cycles when authoring data. The current engine does not reject malformed input.
- A daily occurrence cannot satisfy a quest prerequisite. It has a date-specific key, while prerequisite checks look for a persistent quest key.

See the [engine tests](../test/engine.test.js) for executable examples of rollover, selection, undo and dependencies.

## Vocabulary for future integrations

These are design conventions for discussion. They do not add behavior to the standalone app.

| Term | Boundary |
| --- | --- |
| Campaign | Use **questline** for a single project. Reserve campaign for a future grouping of multiple questlines if that becomes useful. |
| Area | An ongoing responsibility such as Home. It can group questlines without having a completion condition. |
| Accepted | A player's explicit choice to focus on a quest. Availability describes eligibility. Acceptance would require separate saved intent. |
| Source | The external item that prompted work, such as a GitHub issue. Several quests can refer to one source. Completing a quest carries no authority to close the issue. |
| Journal entry | A dated observation or result linked to work. Keep narrative history separate from a reversible checkmark. |
| Follow-up | A possible next action discovered during play. Give it a quest ID when it becomes independently trackable. |

When proposing a new field, ask whether it describes the work, records a player decision, or can be calculated from existing information. For example, save the prerequisite IDs and completions. Compute the locked flag and Next up list.
