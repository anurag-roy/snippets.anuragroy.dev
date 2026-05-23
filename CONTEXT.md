# Snippets

Snippets is a personal code notebook for finding, reading, and managing reusable development notes.

## Language

**Snippet**:
A saved development note containing reusable code or explanation.
_Avoid_: Post, article

**Tag**:
A named topic attached to a snippet.
_Avoid_: Category, label

**Tag Filter**:
A selected tag that narrows the visible snippets.
_Avoid_: Category filter, facet

**Commandbar**:
A global search and action surface for finding snippets, choosing tag filters, and running site commands.
_Avoid_: Command palette, global search

**Slash Command**:
A commandbar action whose typed name begins with a slash.
_Avoid_: Shortcut, route

## Relationships

- A **Snippet** may have zero or more **Tags**.
- A **Tag Filter** refers to exactly one **Tag**.
- A **Commandbar** can apply zero or more **Tag Filters**.
- A **Slash Command** belongs to the **Commandbar**.

## Example dialogue

> **Dev:** "If I pick two **Tag Filters** in the **Commandbar**, should I see snippets that match either one?"
> **Domain expert:** "No, selected **Tag Filters** narrow the list together, so each visible **Snippet** should have every selected **Tag**."

## Flagged ambiguities

- "search" can mean either snippet text search or the broader **Commandbar** experience; resolved: **Commandbar** is the full surface, while text search is one behavior inside it.
