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
  let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]; // 0 = case vide
  let draggedIndex = null; // position de la tuile en train d'être glissée (null = aucune)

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
    if (!isAdjacent(index, emptyIndex)) {
      return;
    }
    [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];
    renderGrid();
    checkWin();
  }
  // Si la tuile ne touche pas la case vide : return = on s'arrête, rien ne bouge
  // [a, b] = [b, a] : déstructuration (ES6), échange les deux valeurs du tableau
  // renderGrid() : on change le tableau, puis on redessine
  // checkWin() : après chaque déplacement, on regarde si le joueur a gagné

  /**
   * Vérifie si la grille est dans l'ordre : 1, 2, 3, ..., puis la case vide à la fin.
   */
  function isSolved() {
    return tiles.every((value, index) =>
      index === tiles.length - 1 ? value === 0 : value === index + 1,
    );
  }
  // tiles.every(...) = « est-ce que TOUTES les cases respectent la règle ? » (true ou false)
  // Dernière case (index === tiles.length - 1) : elle doit être vide (value === 0)
  // Toutes les autres : la valeur doit être sa position + 1 (case 0 → 1, case 1 → 2, ...)
  // condition ? siVrai : siFaux = opérateur ternaire, un « if / else » en une ligne

  /**
   * Affiche un message de félicitations si la partie est gagnée.
   */
  function checkWin() {
    if (!isSolved()) {
      return;
    }
    setTimeout(() => {
      alert('Bravo, tu as gagné ! 🎉');
    }, 100);
  }
  // Si la grille n'est pas résolue : return = on ne fait rien
  // setTimeout(..., 100) attend 100 millisecondes avant l'alert,
  // pour que le navigateur ait le temps d'afficher la dernière tuile à sa place.
  // (Amélioration niveau 1 : remplacer l'alert par l'overlay « Solved! » du prof)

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
    if (value !== 0 && isAdjacent(index, tiles.indexOf(0))) {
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
  // Si la tuile touche la case vide : on ajoute is-draggable (survol jaune) et draggable = true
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
    renderGrid();
  });
  // Quand cet événement se produit, exécute cette fonction
  // DOMContentLoaded = se déclenche quand tout le HTML a été lu
  // setupDragAndDrop() = branche le glisser-déposer une seule fois
  // renderGrid() = affiche la grille quand la page est prête

  // Handle unmanaged errors
  window.onerror = (message, source, lineno, colno, error) => {
    console.error(message, source, lineno, colno, error);
    alert('An error occurred, please accept our apologies.');
  };
  // window.onerror = c'est la sécurité. Si une erreur JavaScript se produit quelque part, le navigateur appelle cette fonction.
  // console.error(...) écrit tous les détails en rouge dans la console.
  // alert(...) montre un message poli à l'utilisateur.
})();