## 🎮 Démo en ligne

https://ana-barbosalobo.github.io/puzzle-game/

# Javascript basics through a puzzle game

## Play rules

- The goal is to respond to the specifications by developing the expected feature.
- The HTML and the CSS are provided and should not be modified: the work focuses on the JavaScript, all CSS classes are ready to be used. The HTML structure is also ready to be used. Exceptions can be allowed if necessary, in this case you must be able to explain why you modified the HTML / CSS code.
- Each application is reviewed based on the following criteria:
  - Features: every mandatory feature works (solvable shuffle, only adjacent tiles move, win detected, new game).
  - Interactions: hover feedback on movable and locked tiles, invalid moves handled, clear feedback when the game is won.
  - Robustness: no error in the console, edge cases handled (drop outside the grid, drop on the same tile, and moves after the win if board locking is implemented).
  - Code quality: clear names, short functions, no dead code, useful comments, `npm run check` passes.
  - Use of the provided design: the provided classes and states are set by the JavaScript, without modifying the HTML or the CSS.
  - Improvements (bonus): which ones were added, and how well they work.
  - A master card presentation.
  - A link to the live demo.
  - A strong defense of the final result.

### Available "Master" cards

- Variables
- Functions
- Operators & ES6 operators
- Objects & objects functions
- Array's and array's functions
- Event listeners
- DOM
- Error management

## Specifications

### Technical

- One single HTML as `index.html` (provided)
- Vanilla CSS in `assets/styles/` (provided):
  - `tokens.css` for the design tokens (colours, fonts, radiuses, spacings)
  - `style.css` for the components
- One single vanilla JS as `assets/scripts/script.js`
- Linting and formatting with [Biome](https://biomejs.dev): run `npm install` once, then
  - `npm run check` to check formatting and linting
  - `npm run lint` to run the linter only
  - `npm run format` to format the files

### Hooks between the JavaScript and the provided HTML / CSS

The provided CSS only styles the game if the JavaScript uses these names.

#### Provided in the HTML

- `#grid-container`: the grid, where the tiles must be created.
- `#btn-start`: the "Start a new game" button.
- `.stat-moves .stat-value` and `.stat-time .stat-value`: the moves and time values (improvements).
- `.win`: the "Solved!" overlay, hidden with the `hidden` attribute. `.win-meta` receives the moves and time, `.btn-win` is the "Play again" button (improvements).

#### To set from the JavaScript

- Each tile: an element with the `grid-tile` class, displaying its number.
- The empty tile: a `grid-tile` element with no content at all (not even a space): the CSS detects it with `:empty`.
- `is-draggable` on a tile: the tile can be moved (adjacent to the empty tile).

#### Optional states (improvements)

- `is-home` on a tile: the tile is at its final position.
- `is-dragging` on a tile: the tile is being dragged.
- `is-drop-target` on the empty tile: a movable tile is dragged over it.
- `data-band` on a tile: the colour of the tile's target row, `Math.floor((value - 1) / size)`:
  - 3×3: `pink`, `yellow`, `cyan`
  - 4×4: `pink`, `yellow`, `lime`, `cyan`
  - 5×5: `pink`, `orange`, `yellow`, `lime`, `cyan`
- Board size (3, 4 or 5): `data-size` on `.board` and the `--size` CSS variable on `#grid-container`.

### Functionnal

### Objective of the game of "Taquin"

Reorganize a set of numbered tiles so that they are in ascending order, leaving one empty space.
The player can move a tile only if it is adjacent to the empty space (horizontally or vertically).
The game is won when all the tiles are in the correct order.

#### UI / UX

##### Display

- The tiles must be presented in a grid, with one empty space.
- The tiles must be numbered from 1 to n-1 (where n is the total number of tiles).
- The tiles must be shuffled at the start of each game, and the shuffled grid must be solvable: not every random order can be solved. Look for "inversions" in the sliding puzzle rules.
- The empty space must be represented by a blank space.
- The provided “Start a new game” button must start a new game.

##### Interactions

- The user must be able to drag a tile adjacent to the empty space and drop it onto that space to swap their positions.

##### Visual Feedback

- When the user hovers over a movable tile, a slight visual effect must be displayed (e.g., a color change using the `is-draggable` class).
- When the user drops a tile on a valid space, a transition effect can be added to make the movement smoother.

##### End of Game

- When a game is won, a congratulatory message must be displayed to the user.

### Improvements

#### Level 1

- Count the moves and display them in the "Moves" box.
- Display the game duration in real time in the "Time" box (format `MM:SS`).
- Replace the `alert()` with the "Solved!" overlay already in the page (remove its `hidden` attribute), and make "Play again" start a new game.
- Lock the board once the game is won: no more moves, timer and counter stopped.

#### Level 2

- Allow moving an adjacent tile by clicking or tapping it, in addition to drag & drop.
- Highlight well-placed tiles with the `is-home` class (green outline, already styled).
- Colour each tile by its target row with the `data-band` attribute (already styled).
- Calculate a score from the moves and the duration, and store the best results in the local storage.
- Visual animation effect when a tile is dropped after an invalid movement.

#### Level 3

- Make the game playable with the keyboard (tiles as `<button>`, arrow keys).
- Let the player choose the board size (3×3, 4×4, 5×5).
- Group the game data (moves, time, score) in a class / object, and manage the state _in-memory_ instead of directly into the DOM

#### Final boss

- Test the game journeys with [Playwright](https://playwright.dev).

#### Code quality

- `npm run check` (Biome) passes without errors.

## Deliverables

- A GitHub repository with the code of the game.
- Deploy you application on [Vercel](https://vercel.com), [Render](https://render.com) or [Railway](https://railway.com). Or [GitHub Pages](https://pages.github.com) if you prefer.
