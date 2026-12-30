# Pebble

Neutral grays, soft corners, one accent color. The content is what stands out, and color means something when it appears.

The values are in `tokens.css`, the parts in `pebble.css`, and `npm run site` shows them all. This file is for what the code can't say: which part to use, and when to use none.

## Rules

1. **Take every color, corner, text size and speed from the tokens.** A page that does is dark-ready the day it's written. If a value is missing, add it here for every app, not in one app.
2. **One accent.** It's for the main button, links, the current place and what's switched on. Not for decoration.
3. **Color is never the only signal.** The word is always there too.
4. **Leave things out.** Each hint, box, icon and line has to earn its place.
5. **Text has a contrast of at least 4.5, and shapes at least 3.** The tests check the tokens.
6. **Everything works on a phone.** Nothing scrolls sideways except a row of tabs and a carousel, and anything to tap is about 44px.

## Color

| Token | For |
| --- | --- |
| `--bg`, `--surface` | The page, and what sits on it |
| `--text`, `--muted` | What to read, and what to read second |
| `--border`, `--border-control` | A quiet line, and the edge of something to type in or press |
| `--brand` with `--on-brand` | An accent fill and the text on it |
| `--brand-line` | The accent as an outline, a switch or a focus ring |
| `--brand-ink` | The accent as text |
| `--brand-tint` | A large area lightly in the accent |
| `--info`, `--ok`, `--warn`, `--danger` | Status, each with a `-bg` for a message |

Never use `--brand` for text or for an outline. An app's accent can be yellow, and only `--brand-ink` and `--brand-line` are adjusted to show up.

Don't use the accent for a status. It could be the same red as `--danger`.

## Status

Status is colored text, not a pill. A page of pills looks like everything matters.

| Class | For | Examples |
| --- | --- | --- |
| `.status` | Nothing to do | Waiting, On hold, Normal, Low |
| `.status.info` | Under way | Open, In progress |
| `.status.ok` | Done | Finished, Sent |
| `.status.warn` | Needs attention soon | High, Due today |
| `.status.error` | Needs attention now | Urgent, Overdue, Failed |

Keep red rare. If a list is often half red, some of it should be amber or gray.

## Text

One typeface, Instrument Sans. Pick a size by its job:

| Token | Size | For |
| --- | --- | --- |
| `--type-count` | 11px | A number on an icon |
| `--type-small` | 12px | A field's hint, fine print |
| `--type-label` | 13px | Labels, column headings, hints, chips |
| `--type-row` | 14px | Tables, settings, tabs, messages |
| `--type-body` | 15px | Everything else, and the names of groups |
| `--type-lead` | 16px | A dialog's title, and fields on a touch screen |
| `--type-heading` | 18px | A heading inside a page |
| `--type-title` | 21px | The page's name |
| `--type-display` | 32–48px, 40px on a phone | The name on a sign-in or front page |

- Weight and color separate things before size does: 400 for reading, 550 for buttons, 600 for names and headings.
- No all caps.
- Fields are 16px on a touch screen. Anything smaller makes an iPhone zoom the page.

## Corners

Corners grow with the thing they're on: `--radius-s` for code, `--radius` for controls, `--radius-m` for menus, `--radius-l` for cards and dialogs, `--radius-xl` for the sign-in panel. `--radius-full` is for switches, chips and counts.

## Pages

- The page's name, then the content. No subtitle, unless it stops people making a mistake, such as "Only you can see these."

## Cards

- Use a card where content needs an edge: a table, a group of settings, a form. Don't put a card in a card.
- A group's name goes above its card (`.section-head`), not inside it.
- In a list of things to open, each one can be its own card.

## Settings and forms

- One setting to a row (`.setting`): its name on the left, its control on the right. Add `.inline` for a switch, so it stays beside its name on a phone.
- Add a hint only where someone would get stuck. Don't repeat the label.
- A switch saves at once. Use a checkbox where something else saves it.
- Changes across a page are saved from the save bar, which is only there when there's something to save.

## Buttons

- One `.primary` to a page or dialog.
- `.danger` for what removes something. `.link` for a small action in a row.
- A button says what it does: "Delete form", not "OK".
- `.icon-btn` only for icons everyone knows, always with an `aria-label`.

## Sidebar and bottom bar

- The sidebar (`.rail`) is a strip of icons that doesn't expand. On a phone it's a bar at the bottom (`.bottom-bar`) with the same places in the same order.
- Keep it to about five places, because the bottom bar has no room for more. Pages inside a place go in its panel.
- Pointing at an icon, or reaching it with the keyboard, opens its name beside it (`.rail-name`), or a list of the pages inside it (`.rail-list`).
- The icon is always a link, and its page leads to everything in its list. A tablet can't point, so nothing is only in a panel. The account picture is the one that opens by a press.
- Settings and the account go at the foot (`.rail-foot`). On a phone, Settings is in the bar and the account goes in the app's top bar.
- Put a line between groups in a list. Name them only in a long one.
- A count (`.badge`) is gray. Use `.warn` for what needs attention soon and `.error` for now. Say what it counts in the link's `aria-label`.
- On a tablet the names show under the icons, so keep them short.

The styles don't do the rest. When building one:

- Wait about 80ms to open and 120ms to close, so crossing the strip opens nothing and cutting a corner loses nothing.
- One panel is open at a time. Escape, a click elsewhere or going to a page closes it. If the focus was inside, Escape puts it back on the icon.
- Open on hover for a mouse only. A tap follows the link.
- Mark the current place with `aria-current="page"`, on the icon and in its list.

## Tabs and views

- `.tabs` are the parts of one page. Each is a link, so it can be bookmarked.
- `.views` are ways to see one list. Each is a button with how many are in it.
- The line under `.tabs` glides to the one that opens, and lights up the names on its way. `animateTabs()` in `tabs.js` does it, called once when the app starts. Without it, the line is just there.
- Mark the open tab with `aria-current="page"`, and keep the row on the page when another one opens. A row that's drawn again has nothing to glide from.

## Vertical tabs

A few names in a list, and what the open one is about beside them (`.vtabs`). They're for showing what something does, such as the features on a front page. For the parts of a page in an app, use `.tabs`.

- Use three to six. Only one shows at a time, so what everyone has to see goes on the page instead.
- The name has to make sense by itself. It's all most people read.
- One is always open, and pressing it again leaves it open.
- The list is as tall as it is with its longest one open, whichever is open, so nothing under it moves.
- On a phone they're a carousel.
- A timer (`.playing`) is for a front page, never inside an app. Each one stays for 8 seconds.

The styles don't do the rest. When building one:

- Give each `<details>` the same `name`, so opening one closes the last.
- On a phone, take the `name` off and open them all. Take each `summary` out of the tab order and give it `role="presentation"`, because there's nothing left to press.
- Set `--tall` to that height. Measure it, and again when the width changes or the typeface loads, with `.measuring` on so nothing animates.
- For the timer, open the next one when the `vtabs-fill` animation ends. Take `.playing` off for good when someone picks one, and add `.away` while the list is off screen.
- The timer doesn't run on a phone, or for anyone whose device asks for less motion.

## Carousel

Cards in a row to swipe (`.carousel`), for a few things of the same kind on a phone. Where there's room to show them all, show them all.

- The next card shows at the side. That's what says there's more.
- Keep a card short enough to see whole on a phone, about 600px.
- Set `--edge` to the page's side padding, and the row reaches the edges of the screen.
- It never moves by itself.
- Put `.carousel-dots` under it: a button for each card, with the card's name as its label.

The styles don't do the rest. When building one:

- Pressing a dot scrolls to its card. Mark the current one with `aria-current` as the row scrolls.
- The last card stops at the right edge, so at the end of the row the last dot is the current one.
- Give the row a label and `tabindex="0"`, so the arrow keys can scroll it.

## Menus

- For the actions that don't earn a button of their own. The main action is never in one.
- What removes something goes last, with `.danger`.

## Lists to choose from

- A form has a `select`. Use `.pick` where a value is changed in the place it's shown, such as the details beside a record.
- The list unfolds under its row and moves the rest down, so it never covers what someone is comparing with. The arrow points right, and down once it's open.
- The choices line up under the current value, on one shaded block with their row. At the left edge they'd read as more rows.
- One list is open at a time. Choosing saves, closes the list and says so in the row. Escape, or a click anywhere else, closes it.
- From nine choices up, put a box to filter them at the top.
- On a phone the list is a page that pushes the rest aside (`.pushes`), with a back arrow. A swipe to the right goes back too, and both halves follow the finger.
- When something has to be chosen, the empty value is outlined and says so: "Choose (required)" (`.pick-required`). It turns red only after someone tries to go on without it.

The styles don't do the rest. When building one:

- The focus goes to the list, or its filter box, and back to the row when it closes. Not to the box on a phone, where the keyboard would cover the list.
- Arrow keys move a highlight, Enter chooses, and a letter goes to the next choice that starts with it.
- Close on `click`, not `mousedown`. Folding the list moves what's under the pointer, and the click would miss it.
- Focus a page that's still sliding in with `preventScroll`, or the browser scrolls to it and the slide is lost.
- An iPhone has its own swipe back from the left edge, which leaves the page. Hold it off by canceling `touchstart` there, and pass on a tap.

## Loading

Three kinds, by what is on its way:

- **The app** (`.splash`): its icon, still, on an empty page. A bar moves under it once it has taken 0.4 seconds.
- **Something whose shape is known** (`.bones`): gray stand-ins laid out like it, such as a list, a table or a page of settings. What is already known is there from the start: the title, the tabs, a table's headings.
- **Anything else** (`.loading`): a spinner and what is loading, "Loading preview…". Inside a card, use the small one (`.line`).

And for all of them:

- They show only when a load is slow enough to notice.
- One at a time in a place. Don't put a spinner over stand-ins.
- A button that is working says so in its own words, "Saving…", and is disabled.
- When a list is loaded again, keep showing the old one until the new one is there.
- Say what is loading to screen readers too: `role="status"`, with a label where there are no words.
- With less motion, they stay still.

When building the app's:

- Write its styles into the page itself, so it shows before any file has loaded.
- If a script draws it again, carry the bar on from where it was, with `--since`. Take the time from `performance.now()` and the animation's `startTime`: its `currentTime` stands still while scripts run.

## Messages

- Use `.alert` for what someone needs to know now, at the top of what it's about: `.ok`, `.info`, `.warn` or `.error`.
- An error says what went wrong and what to do next.
- An empty list says so in a few words (`.empty`).

## Dialogs

- For a short task that needs an answer before going on. Anything longer is a page.
- Buttons go on the right, Cancel and then the main one. Put `.push` on the first of them. Anything that removes goes on the left.
- A dialog that saves as you go still gets a primary Save button, which closes it.
- On a phone it's a sheet from the bottom.

## Tables

- Headings are quiet and rows have a thin line between them. No stripes.
- Add `.phone-list` and a `data-label` on each cell that needs its column's name, and the table is a list on a phone. An app with a better layout for a row can write its own.

## People

Initials are on gray, with the picture over them. Don't give people colors: they'd look like statuses.

## Motion

- Only what changes place moves: a menu from its button, a sheet, the save bar, something opening from its row, a page pushing another aside, the line under the tabs. Pages, lists and tables are just there.
- Apart from loaders, nothing takes longer than `--t-move`, and nothing moves while someone types.
- Use the speed tokens. They're zero for anyone whose device asks for less motion.
- Only two things keep moving: a loader, while something loads, and vertical tabs on a timer, until someone picks one.

## Signing in

The accent on one side with the name on it, the form on the other. On a phone the accent is a band across the top. Logos sit on a white tile in both themes, because they're drawn for a white page.
