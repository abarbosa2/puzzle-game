/**
 * Taquin Puzzle Game
 */

// () => { ... } : c'est une fonction fléchée, sans nom.
// Les parenthèses autour, ( ... ), transforment cette fonction en valeur qu'on peut utiliser directement.
// Le () à la fin l'appelle tout de suite.
// But : garder les variables du jeu privées (portée / scope).
(() => {
  // ---------- État du jeu ----------
  const size = 4; // taille de la grille (4 × 4)
  let tiles = []; // la grille : rempli par startGame(), 0 = case vide
  let draggedIndex = null; // position de la tuile en train d'être glissée (null = aucune)
  let moves = 0; // nombre de coups joués
  let seconds = 0; // durée de la partie, en secondes
  let timerId = null; // identifiant du chrono (setInterval), pour pouvoir l'arrêter
  let isLocked = false; // true quand la partie est gagnée : plus aucun déplacement

  // ---------- Règles du jeu ----------

  /**
   * Vérifie si deux cases sont voisines (horizontalement ou verticalement).
   */
  function isAdjacent(indexA, indexB) {
    const rowDiff = Math.abs(
      Math.floor(indexA / size) - Math.floor(indexB / size),
    );
    const colDiff = Math.abs((indexA % size) - (indexB % size));
    return rowDiff + colDiff === 1;
  }
  // isAdjacent : vérifie si deux cases se touchent (rowDiff + colDiff === 1)
  // Math.floor(index / size) = la ligne de la case
  // index % size = la colonne de la case

  /**
   * Échange une tuile avec la case vide, si elles se touchent.
   */
  function moveTile(index) {
    const emptyIndex = tiles.indexOf(0);
    if (isLocked || !isAdjacent(index, emptyIndex)) {
      return;
    }
    [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];
    moves++;
    updateStats();
    renderGrid();
    checkWin();
  }
  // Si la partie est gagnée (isLocked) ou si la tuile ne touche pas la case vide :
  // return = on s'arrête, rien ne bouge
  // moves++ ajoute 1 au compteur de coups, puis updateStats() l'affiche
  // [a, b] = [b, a] : déstructuration (ES6), échange les deux valeurs du tableau
  // renderGrid() : on change le tableau, puis on redessine
  // checkWin() : après chaque déplacement, on regarde si le joueur a gagné

  /**
   * Vérifie si la grille est dans l'ordre : 1, 2, 3, ..., puis la case vide à la fin.
   */
  function isSolved(grid) {
    return grid.every((value, index) =>
      index === grid.length - 1 ? value === 0 : value === index + 1,
    );
  }
  // isSolved reçoit la grille à vérifier (grid) : on peut l'utiliser pour tiles ET pour une grille mélangée
  // grid.every(...) = « est-ce que TOUTES les cases respectent la règle ? » (true ou false)
  // Dernière case (index === grid.length - 1) : elle doit être vide (value === 0)
  // Toutes les autres : la valeur doit être sa position + 1 (case 0 → 1, case 1 → 2, ...)
  // condition ? siVrai : siFaux = opérateur ternaire, un « if / else » en une ligne

  /**
   * Si la partie est gagnée : bloque le plateau, arrête le chrono et affiche l'overlay.
   */
  function checkWin() {
    if (!isSolved(tiles)) {
      return;
    }
    isLocked = true;
    stopTimer();
    renderGrid();
    showWin();
  }
  // Si la grille n'est pas résolue : return = on ne fait rien
  // isLocked = true : plus aucune tuile ne peut bouger
  // stopTimer() : le chrono s'arrête
  // renderGrid() : on redessine pour retirer is-draggable (plus de survol jaune)
  // showWin() : affiche l'overlay « Solved! » (remplace l'ancien alert)

  // ---------- Mélange ----------

  /**
   * Crée la grille résolue : [1, 2, ..., 15, 0] pour une grille 4 × 4.
   */
  function createSolvedGrid() {
    const total = size * size;
    return Array.from({ length: total }, (_, index) => (index + 1) % total);
  }
  // total = nombre de cases (4 × 4 = 16)
  // Array.from({ length: total }, ...) crée un tableau de 16 cases, rempli par la fonction
  // (index + 1) % total : case 0 → 1, case 1 → 2, ..., case 14 → 15, et case 15 → 16 % 16 = 0 (la case vide)
  // _ = on n'utilise pas ce paramètre (la valeur), seulement l'index

  /**
   * Renvoie une copie mélangée d'un tableau (algorithme de Fisher-Yates).
   */
  function shuffle(values) {
    const shuffled = [...values];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  // [...values] = copie du tableau (opérateur spread, ES6) : on ne modifie pas l'original
  // On part de la dernière case et on remonte :
  // pour chaque case i, on tire au hasard une case j entre 0 et i, puis on échange les deux.
  // Chaque ordre possible a la même chance de sortir : c'est un mélange équitable.

  /**
   * Compte les inversions : les paires où un grand nombre est placé avant un plus petit.
   */
  function countInversions(grid) {
    const numbers = grid.filter((value) => value !== 0);
    let inversions = 0;
    for (let i = 0; i < numbers.length; i++) {
      for (let j = i + 1; j < numbers.length; j++) {
        if (numbers[i] > numbers[j]) {
          inversions++;
        }
      }
    }
    return inversions;
  }
  // grid.filter(...) garde tous les nombres sauf 0 : la case vide ne compte pas
  // Deux boucles : on compare chaque nombre (i) avec TOUS ceux qui sont après lui (j)
  // Exemple : [2, 1, 3] → 2 est avant 1 → 1 inversion

  /**
   * Vérifie si une grille mélangée peut être résolue.
   */
  function isSolvable(grid) {
    const inversions = countInversions(grid);
    if (size % 2 === 1) {
      return inversions % 2 === 0;
    }
    const emptyRowFromBottom = size - Math.floor(grid.indexOf(0) / size);
    return (inversions + emptyRowFromBottom) % 2 === 1;
  }
  // Un déplacement ne peut jamais changer la « parité » (pair / impair) d'une grille.
  // Donc une grille dont la parité est différente de la grille résolue ne pourra JAMAIS être gagnée.
  // Largeur impaire (3 × 3, 5 × 5) : résoluble si le nombre d'inversions est PAIR.
  // Largeur paire (4 × 4) : on ajoute la ligne de la case vide, comptée depuis le bas (1 = dernière ligne).
  //   Résoluble si inversions + ligne depuis le bas est IMPAIR.
  // x % 2 === 0 → x est pair ; x % 2 === 1 → x est impair

  /**
   * Crée une grille mélangée, résoluble et pas déjà résolue.
   */
  function createShuffledGrid() {
    let grid = shuffle(createSolvedGrid());
    while (!isSolvable(grid) || isSolved(grid)) {
      grid = shuffle(grid);
    }
    return grid;
  }
  // On mélange, et tant que (while) la grille est impossible OU déjà gagnée, on remélange.
  // En moyenne il faut 2 essais : la moitié des mélanges sont résolubles.

  // ---------- Partie ----------

  /**
   * Lance une nouvelle partie : mélange la grille, remet tout à zéro et lance le chrono.
   */
  function startGame() {
    tiles = createShuffledGrid();
    moves = 0;
    isLocked = false;
    hideWin();
    startTimer();
    updateStats();
    renderGrid();
  }
  // tiles = ... remplace la grille par une nouvelle grille mélangée (c'est pour ça que tiles est en let)
  // moves = 0 et isLocked = false : nouvelle partie, compteur à zéro, plateau débloqué
  // hideWin() cache l'overlay de la partie précédente
  // startTimer() remet le temps à 0 et lance le chrono, updateStats() affiche « 0 » et « 00:00 »

  /**
   * Branche les boutons « Start a new game » et « Play again » (une seule fois).
   */
  function setupButtons() {
    document.querySelector('#btn-start').addEventListener('click', startGame);
    document.querySelector('.btn-win').addEventListener('click', startGame);
  }
  // #btn-start = le bouton « Start a new game », .btn-win = le bouton « Play again » de l'overlay
  // addEventListener('click', startGame) : à chaque clic, on lance startGame()
  // Attention : on écrit startGame SANS parenthèses. On donne la fonction au bouton,
  // pour qu'il l'appelle lui-même au moment du clic. Avec startGame(), elle s'exécuterait tout de suite.

  // ---------- Affichage ----------

  /**
   * Crée l'élément HTML d'une tuile. La valeur 0 donne la case vide.
   */
  function createTile(value, index) {
    const tile = document.createElement('div');
    tile.classList.add('grid-tile');
    tile.dataset.index = index;
    if (value !== 0) {
      tile.textContent = value;
    }
    if (!isLocked && value !== 0 && isAdjacent(index, tiles.indexOf(0))) {
      tile.classList.add('is-draggable');
      tile.draggable = true;
    }
    return tile;
  }
  // function createTile(value, index) : la fonction reçoit un nombre (value) et sa position (index)
  // document.createElement('div') fabrique un <div> vide
  // tile.classList.add('grid-tile') lui donne la classe grid-tile. Le <div> devient <div class="grid-tile">, et le CSS lui donne sa forme.
  // tile.dataset.index = index écrit la position sur la tuile : <div class="grid-tile" data-index="11">
  // if (value !== 0) veut dire « si la valeur n'est pas 0 ».
  // tile.textContent = value écrit le numéro dans la tuile : <div class="grid-tile">7</div>.
  // Si la valeur est 0, on n'écrit rien du tout. La tuile reste complètement vide : <div class="grid-tile"></div>.
  // Le CSS la détecte avec :empty et la dessine en pointillés. C'est la case vide !
  // tiles.indexOf(0) donne la position de la case vide
  // Si la partie n'est pas bloquée (!isLocked) et que la tuile touche la case vide :
  // on ajoute is-draggable (survol jaune) et draggable = true
  // return tile renvoie la tuile fabriquée à celui qui a appelé la fonction.

  /**
   * Vide la grille puis la redessine à partir du tableau tiles.
   */
  function renderGrid() {
    const gridContainer = document.querySelector('#grid-container');
    gridContainer.innerHTML = '';
    tiles.forEach((value, index) => {
      gridContainer.appendChild(createTile(value, index));
    });
  }
  // document.querySelector('#grid-container') va chercher sur la page l'élément qui a l'id grid-container.
  // C'est la grille vide que le prof a mise dans le HTML.
  // gridContainer.innerHTML = '' vide la grille avant de la redessiner (sinon les tuiles s'accumulent).
  // forEach((value, index)) : value = QUI est la tuile, index = OÙ elle est
  // appendChild(...) pose la tuile dans la grille.

  /**
   * Transforme un nombre de secondes en texte « MM:SS » (ex. 83 → « 01:23 »).
   */
  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const rest = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
  }
  // Math.floor(totalSeconds / 60) = nombre de minutes complètes (83 / 60 → 1)
  // totalSeconds % 60 = les secondes qui restent (83 % 60 → 23)
  // String(...) transforme le nombre en texte, padStart(2, '0') ajoute un 0 devant si besoin (1 → « 01 »)
  // `...${...}...` = template literal (ES6) : on insère des valeurs dans un texte

  /**
   * Affiche le nombre de coups et le temps dans les cases « Moves » et « Time ».
   */
  function updateStats() {
    document.querySelector('.stat-moves .stat-value').textContent = moves;
    document.querySelector('.stat-time .stat-value').textContent =
      formatTime(seconds);
  }
  // '.stat-moves .stat-value' = l'élément .stat-value qui se trouve DANS .stat-moves

  /**
   * Affiche l'overlay « Solved! » avec le nombre de coups et le temps.
   */
  function showWin() {
    const moveLabel = moves === 1 ? 'move' : 'moves';
    document.querySelector('.win-meta').textContent =
      `${moves} ${moveLabel} · ${formatTime(seconds)}`;
    document.querySelector('.win').hidden = false;
  }
  // moveLabel : « 1 move » au singulier, « 42 moves » au pluriel (opérateur ternaire)
  // hidden = false retire l'attribut hidden du HTML : l'overlay apparaît

  /**
   * Cache l'overlay « Solved! ».
   */
  function hideWin() {
    document.querySelector('.win').hidden = true;
  }

  // ---------- Chrono ----------

  /**
   * Remet le chrono à zéro et le lance : +1 seconde toutes les 1000 ms.
   */
  function startTimer() {
    stopTimer();
    seconds = 0;
    timerId = setInterval(() => {
      seconds++;
      updateStats();
    }, 1000);
  }
  // stopTimer() d'abord : sinon, à chaque nouvelle partie, un chrono de plus tournerait en même temps
  // setInterval(fonction, 1000) exécute la fonction toutes les 1000 millisecondes (= 1 seconde)
  // Il renvoie un identifiant (timerId) qui sert à l'arrêter plus tard

  /**
   * Arrête le chrono.
   */
  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }
  // clearInterval(timerId) arrête le setInterval qui porte cet identifiant

  // ---------- Glisser-déposer ----------

  /**
   * Vérifie si un élément tuile est la case vide.
   */
  function isEmptyTile(tile) {
    return Number(tile.dataset.index) === tiles.indexOf(0);
  }

  /**
   * On attrape une tuile : on retient sa position.
   */
  function handleDragStart(event) {
    const tile = event.target.closest('.grid-tile');
    if (!tile) {
      return;
    }
    draggedIndex = Number(tile.dataset.index);
    event.dataTransfer.setData('text/plain', tile.dataset.index); // nécessaire pour Firefox
    tile.classList.add('is-dragging');
  }

  /**
   * On survole une case : on autorise le dépôt seulement sur la case vide.
   */
  function handleDragOver(event) {
    const tile = event.target.closest('.grid-tile');
    if (draggedIndex === null || !tile || !isEmptyTile(tile)) {
      return;
    }
    event.preventDefault(); // autorise le dépôt sur cette case
    tile.classList.add('is-drop-target');
  }

  /**
   * On quitte une case : on retire la surbrillance.
   */
  function handleDragLeave(event) {
    const tile = event.target.closest('.grid-tile');
    if (tile) {
      tile.classList.remove('is-drop-target');
    }
  }

  /**
   * On lâche sur la case vide : on déplace la tuile.
   */
  function handleDrop(event) {
    event.preventDefault();
    const tile = event.target.closest('.grid-tile');
    const index = draggedIndex;
    draggedIndex = null;
    if (tile && isEmptyTile(tile) && index !== null) {
      moveTile(index);
    }
  }

  /**
   * Fin du geste (même lâché hors de la grille) : on nettoie.
   */
  function handleDragEnd() {
    draggedIndex = null;
    renderGrid(); // nettoie is-dragging et is-drop-target
  }

  /**
   * Branche les écouteurs du glisser-déposer sur la grille (une seule fois).
   */
  function setupDragAndDrop() {
    const gridContainer = document.querySelector('#grid-container');
    gridContainer.addEventListener('dragstart', handleDragStart);
    gridContainer.addEventListener('dragover', handleDragOver);
    gridContainer.addEventListener('dragleave', handleDragLeave);
    gridContainer.addEventListener('drop', handleDrop);
    gridContainer.addEventListener('dragend', handleDragEnd);
  }
  // Délégation d'événements : un seul écouteur sur la grille au lieu d'un par tuile.
  // event.target.closest('.grid-tile') retrouve la tuile concernée.
  // Les tuiles sont recréées à chaque renderGrid, mais la grille reste : les écouteurs ne sont jamais perdus.
  // event.preventDefault() dans dragover = « ici on a le droit de déposer » (seulement sur la case vide).

  // Wait for the DOM to be fully loaded before running the main function
  document.addEventListener('DOMContentLoaded', () => {
    setupDragAndDrop();
    setupButtons();
    startGame();
  });
  // Quand cet événement se produit, exécute cette fonction
  // DOMContentLoaded = se déclenche quand tout le HTML a été lu
  // setupDragAndDrop() = branche le glisser-déposer une seule fois
  // setupButtons() = branche les boutons « Start a new game » et « Play again » une seule fois
  // startGame() = mélange la grille et l'affiche quand la page est prête

  // Handle unmanaged errors
  window.onerror = (message, source, lineno, colno, error) => {
    console.error(message, source, lineno, colno, error);
    alert('An error occurred, please accept our apologies.');
  };
  // window.onerror = c'est la sécurité. Si une erreur JavaScript se produit quelque part, le navigateur appelle cette fonction.
  // console.error(...) écrit tous les détails en rouge dans la console.
  // alert(...) montre un message poli à l'utilisateur.
})();