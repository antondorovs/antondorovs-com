import { useEffect, useRef, useState } from 'react';
import { useLanguage, useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import './GameOfLife.css';
import { useGamePlay, useGameSession } from '../shared/GameSession.jsx';
import { lifeFieldSizes as fieldSizes } from '../../modules/account/recordCategories.js';

const [defaultFieldSize] = fieldSizes;
const largestFieldSize = fieldSizes.at(-1);
const controlLabels = {
  ru: { field: 'Поле', cycleTime: 'Цикл (сек)' },
  en: { field: 'Field', cycleTime: 'Cycle (sec)' },
};
const patterns = {
  block: {
    width: 2, height: 2,
    cells: [[0, 0], [0, 1], [1, 0], [1, 1]],
  },
  beehive: {
    width: 4, height: 3,
    cells: [[0, 1], [0, 2], [1, 0], [1, 3], [2, 1], [2, 2]],
  },
  boat: {
    width: 3, height: 3,
    cells: [[0, 1], [1, 0], [1, 2], [2, 0], [2, 1]],
  },
  loaf: {
    width: 4, height: 4,
    cells: [[0, 1], [0, 2], [1, 0], [1, 3], [2, 1], [2, 3], [3, 2]],
  },
  blinker: {
    width: 3, height: 1,
    cells: [[0, 0], [0, 1], [0, 2]],
  },
  toad: {
    width: 4, height: 2,
    cells: [[0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2]],
  },
  beacon: {
    width: 4, height: 4,
    cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 2], [2, 3], [3, 2], [3, 3]],
  },
  clock: {
    width: 4, height: 4,
    cells: [[0, 2], [1, 0], [1, 2], [2, 1], [2, 3], [3, 1]],
  },
  mold: {
    width: 6, height: 6,
    cells: [
      [0, 3], [0, 4], [1, 2], [1, 5], [2, 0], [2, 3], [2, 5],
      [3, 4], [4, 0], [4, 2], [4, 3], [5, 1],
    ],
  },
  unix: {
    width: 8, height: 8,
    cells: [
      [0, 1], [0, 2], [1, 1], [1, 2], [3, 1], [4, 0], [4, 2],
      [5, 0], [5, 3], [5, 6], [5, 7], [6, 4], [6, 6], [6, 7], [7, 2], [7, 3],
    ],
  },
  pentadecathlon: {
    width: 10, height: 3,
    cells: [
      [0, 2], [0, 7],
      [1, 0], [1, 1], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [1, 9],
      [2, 2], [2, 7],
    ],
  },
  glider: {
    width: 3, height: 3,
    cells: [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
  },
  spaceship: {
    width: 5, height: 4,
    cells: [[0, 1], [0, 4], [1, 0], [2, 0], [2, 4], [3, 0], [3, 1], [3, 2], [3, 3]],
  },
  middleweightSpaceship: {
    width: 6, height: 5,
    cells: [
      [0, 3], [1, 1], [1, 5], [2, 0], [3, 0], [3, 5],
      [4, 0], [4, 1], [4, 2], [4, 3], [4, 4],
    ],
  },
  heavyweightSpaceship: {
    width: 7, height: 5,
    cells: [
      [0, 3], [0, 4], [1, 1], [1, 6], [2, 0], [3, 0], [3, 6],
      [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [4, 5],
    ],
  },
  loafer: {
    width: 9, height: 9,
    cells: [
      [0, 1], [0, 2], [0, 5], [0, 7], [0, 8], [1, 0], [1, 3], [1, 6], [1, 7],
      [2, 1], [2, 3], [3, 2], [4, 8], [5, 6], [5, 7], [5, 8],
      [6, 5], [7, 6], [8, 7], [8, 8],
    ],
  },
  figureEight: {
    width: 6, height: 6,
    cells: [
      [0, 0], [0, 1], [1, 0], [1, 1], [1, 3], [2, 4],
      [3, 1], [4, 2], [4, 4], [4, 5], [5, 4], [5, 5],
    ],
  },
  koksGalaxy: {
    width: 9, height: 9,
    cells: [
      [0, 2], [0, 5], [0, 7],
      [1, 0], [1, 1], [1, 3], [1, 5], [1, 6], [1, 7],
      [2, 1], [2, 8], [3, 0], [3, 1], [3, 7],
      [5, 1], [5, 7], [5, 8], [6, 0], [6, 7],
      [7, 1], [7, 2], [7, 3], [7, 5], [7, 7], [7, 8],
      [8, 1], [8, 3], [8, 6],
    ],
  },
  rPentomino: {
    width: 3, height: 3,
    minimumFieldSize: 42,
    cells: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]],
  },
  acorn: {
    width: 7, height: 3,
    minimumFieldSize: 42,
    cells: [[0, 1], [1, 3], [2, 0], [2, 1], [2, 4], [2, 5], [2, 6]],
  },
  pulsar: {
    width: 13, height: 13,
    cells: [
      [0, 2], [0, 3], [0, 4], [0, 8], [0, 9], [0, 10],
      [2, 0], [2, 5], [2, 7], [2, 12], [3, 0], [3, 5], [3, 7], [3, 12], [4, 0], [4, 5], [4, 7], [4, 12],
      [5, 2], [5, 3], [5, 4], [5, 8], [5, 9], [5, 10],
      [7, 2], [7, 3], [7, 4], [7, 8], [7, 9], [7, 10],
      [8, 0], [8, 5], [8, 7], [8, 12], [9, 0], [9, 5], [9, 7], [9, 12], [10, 0], [10, 5], [10, 7], [10, 12],
      [12, 2], [12, 3], [12, 4], [12, 8], [12, 9], [12, 10],
    ],
  },
  gliderGun: {
    width: 36, height: 9,
    cells: [
      [4, 0], [4, 1], [5, 0], [5, 1],
      [4, 10], [5, 10], [6, 10], [3, 11], [7, 11], [2, 12], [8, 12], [2, 13], [8, 13], [5, 14],
      [3, 15], [7, 15], [4, 16], [5, 16], [6, 16], [5, 17],
      [2, 20], [3, 20], [4, 20], [2, 21], [3, 21], [4, 21], [1, 22], [5, 22],
      [0, 24], [1, 24], [5, 24], [6, 24],
      [2, 34], [3, 34], [2, 35], [3, 35],
    ],
  },
};

export function GameOfLife() {
  const [fieldSize, setFieldSize] = useState(defaultFieldSize);
  const [cycleTime, setCycleTime] = useState(0.5);
  const [grid, setGrid] = useState(() => createEmptyGrid(defaultFieldSize, defaultFieldSize));
  const [cycleCounter, setCycleCounter] = useState(0);
  const [status, setStatus] = useState('');
  const [simulationStarted, setSimulationStarted] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState('');
  const { running, fullscreen, setLifeCategory, startRecordRound } = useGameSession();
  useEffect(() => { setLifeCategory(`${fieldSize}x${fieldSize}`); }, [fieldSize, setLifeCategory]);
  const { contentLanguage } = useLanguage();
  const copy = useSiteCopy();
  const { rows, columns, cycleTime: localizedCycleTime } = copy.games.life.controls;
  const controls = controlLabels[contentLanguage] ?? {
    field: `${rows} × ${columns}`,
    cycleTime: localizedCycleTime,
  };
  const patternCopy = contentLanguage === 'ru' ? {
    summary: 'Описание и правила',
    select: 'Выбрать готовую комбинацию',
    names: {
      glider: 'Глайдер',
      spaceship: 'Лёгкий космический корабль',
      middleweightSpaceship: 'Средний космический корабль',
      heavyweightSpaceship: 'Тяжёлый космический корабль',
      pentadecathlon: 'Пентадекатлон',
      koksGalaxy: 'Галактика Кока',
      figureEight: 'Восьмёрка',
      pulsar: 'Пульсар',
      loafer: 'Лоафер',
      unix: 'Юникс',
      mold: 'Плесень',
      loaf: 'Буханка',
      clock: 'Часы',
      toad: 'Жаба',
      boat: 'Лодка',
      block: 'Блок',
      beacon: 'Маяк',
      beehive: 'Улей',
      blinker: 'Мигалка',
      rPentomino: 'R-пентамино',
      acorn: 'Жёлудь',
      gliderGun: 'Планерное ружьё Госпера',
    },
  } : {
    summary: 'Description and rules',
    select: 'Choose a preset pattern',
    names: {
      glider: 'Glider',
      spaceship: 'Lightweight spaceship',
      middleweightSpaceship: 'Middleweight spaceship',
      heavyweightSpaceship: 'Heavyweight spaceship',
      pentadecathlon: 'Pentadecathlon',
      koksGalaxy: "Kok's galaxy",
      figureEight: 'Figure eight',
      pulsar: 'Pulsar',
      loafer: 'Loafer',
      unix: 'Unix',
      mold: 'Mold',
      loaf: 'Loaf',
      clock: 'Clock',
      toad: 'Toad',
      boat: 'Boat',
      block: 'Block',
      beacon: 'Beacon',
      beehive: 'Beehive',
      blinker: 'Blinker',
      rPentomino: 'R-pentomino',
      acorn: 'Acorn',
      gliderGun: 'Gosper glider gun',
    },
  };
  const standardPatternOptions = [];
  const largePatternOptions = [];
  for (const [key, name] of Object.entries(patternCopy.names)) {
    const options = getPatternFieldSize(patterns[key]) === largestFieldSize ? largePatternOptions : standardPatternOptions;
    options.push(<option value={key} key={key}>{name}</option>);
  }
  const intervalRef = useRef(null);
  const gridRef = useRef(grid);
  const initialGridRef = useRef(grid);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);

  const changeFieldSize = (nextSize) => {
    stopGame();
    setSelectedPattern('');
    setCycleCounter(0);
    setStatus('');
    setFieldSize(nextSize);
    const emptyGrid = createEmptyGrid(nextSize, nextSize);
    gridRef.current = emptyGrid;
    initialGridRef.current = emptyGrid;
    setGrid(emptyGrid);
  };

  const toggleCell = (row, col) => {
    setGrid((currentGrid) => {
      const updatedGrid = currentGrid.map((line, rowIndex) =>
        line.map((cell, colIndex) => (rowIndex === row && colIndex === col ? Number(!cell) : cell)),
      );
      gridRef.current = updatedGrid;
      return updatedGrid;
    });
  };

  const clearGrid = () => {
    stopGame();
    setSelectedPattern('');
    setCycleCounter(0);
    setStatus('');
    const emptyGrid = createEmptyGrid(fieldSize, fieldSize);
    gridRef.current = emptyGrid;
    initialGridRef.current = emptyGrid;
    setGrid(emptyGrid);
  };

  const randomizeGrid = () => {
    stopGame();
    setSelectedPattern('');
    setCycleCounter(0);
    setStatus('');
    const randomGrid = Array.from({ length: fieldSize }, () => Array.from({ length: fieldSize }, () => Math.round(Math.random())));
    gridRef.current = randomGrid;
    setGrid(randomGrid);
  };

  const applyPattern = (patternKey) => {
    const pattern = patterns[patternKey];
    if (!pattern) return;
    stopGame();
    setCycleCounter(0);
    setStatus('');
    const nextSize = getPatternFieldSize(pattern);
    const nextGrid = createEmptyGrid(nextSize, nextSize);
    const rowOffset = Math.floor((nextSize - pattern.height) / 2);
    const colOffset = Math.floor((nextSize - pattern.width) / 2);
    pattern.cells.forEach(([row, col]) => { nextGrid[row + rowOffset][col + colOffset] = 1; });
    setFieldSize(nextSize);
    setSelectedPattern(patternKey);
    gridRef.current = nextGrid;
    initialGridRef.current = nextGrid;
    setGrid(nextGrid);
  };

  const startGame = () => {
    startRecordRound(`${fieldSize}x${fieldSize}`);
    initialGridRef.current = gridRef.current.map((row) => [...row]);
    setCycleCounter(0);
    setStatus('');
    setSimulationStarted(true);
  };
  useGamePlay(() => {
    if (status) {
      const initialGrid = initialGridRef.current.map((row) => [...row]);
      gridRef.current = initialGrid;
      setGrid(initialGrid);
      startGame();
    } else if (fullscreen && !simulationStarted) {
      startGame();
    }
  }, Boolean(status), cycleCounter, clearGrid);

  useEffect(() => {
    if (!running || !simulationStarted) return undefined;
    intervalRef.current = window.setInterval(() => {
      const currentGrid = gridRef.current;
      if (!currentGrid.flat().some(Boolean)) {
        setStatus('allCellsDead');
        stopGame();
        return;
      }

      const updatedGrid = nextGeneration(currentGrid);
      gridRef.current = updatedGrid;
      setCycleCounter((current) => current + 1);
      setGrid(updatedGrid);
    }, cycleTime * 1000);
    return () => {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [running, simulationStarted, cycleTime]);

  const stopGame = () => {
    setSimulationStarted(false);
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <section className="life-game" aria-label={copy.games.life.ariaLabel} style={{ '--life-default-size': defaultFieldSize }}>
      <details className="life-game__help">
        <summary>
          <span>{patternCopy.summary}</span>
          <span aria-hidden="true">ⓘ</span>
          <span className="life-game__chevron" aria-hidden="true">▶</span>
        </summary>
        <div className="life-game__description">
          {copy.games.life.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul>
            {copy.games.life.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p>{copy.games.life.interaction}</p>
        </div>
      </details>

      <select
        className="life-game__patterns"
        aria-label={patternCopy.select}
        value={selectedPattern}
        disabled={simulationStarted}
        onChange={(event) => applyPattern(event.target.value)}
      >
        <option value="" hidden disabled />
        {standardPatternOptions}
        <optgroup label={`${largestFieldSize} × ${largestFieldSize}`}>
          {largePatternOptions}
        </optgroup>
      </select>

      <div className="life-game__controls">
        <select
          aria-label={controls.field}
          value={fieldSize}
          disabled={simulationStarted}
          onChange={(event) => changeFieldSize(Number(event.target.value))}
        >
          {fieldSizes.map((size) => <option value={size} key={size}>{size} × {size}</option>)}
        </select>
        <select aria-label={controls.cycleTime} value={cycleTime} onChange={(event) => setCycleTime(Number(event.target.value))}>
          {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((seconds) => (
            <option value={seconds} key={seconds}>{seconds}</option>
          ))}
        </select>
      </div>

      <div className="life-game__actions">
        <button type="button" onClick={randomizeGrid} disabled={simulationStarted}>
          {copy.games.life.actions.random}
        </button>
        <button type="button" onClick={startGame} disabled={simulationStarted}>
          {copy.games.life.actions.start}
        </button>
        <button type="button" onClick={clearGrid} disabled={simulationStarted}>
          {copy.games.life.actions.clear}
        </button>
      </div>

      {status && <p className="life-game__status">{copy.games.life[status]}</p>}

      <div className="life-game__board-scroll">
        <div className="life-game__grid" style={{ '--life-size': fieldSize }}>
          {grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <button
                className={`life-game__cell ${cell ? 'life-game__cell--alive' : 'life-game__cell--dead'}`}
                key={`${rowIndex}-${colIndex}`}
                type="button"
                disabled={simulationStarted}
                aria-pressed={Boolean(cell)}
                aria-label={copy.games.life.toggleCell({ row: rowIndex + 1, col: colIndex + 1 })}
                onClick={() => toggleCell(rowIndex, colIndex)}
              />
            )),
          )}
        </div>
      </div>
    </section>
  );
}

function getPatternFieldSize({ minimumFieldSize = defaultFieldSize, width, height }) {
  const requiredSize = Math.max(minimumFieldSize, width + 2, height + 2);
  return fieldSizes.find((size) => size >= requiredSize) ?? largestFieldSize;
}

function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

function nextGeneration(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const newGrid = createEmptyGrid(rows, cols);

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const neighbors = countAliveNeighbors(grid, row, col);
      if (grid[row][col] === 1 && (neighbors === 2 || neighbors === 3)) {
        newGrid[row][col] = 1;
      } else if (grid[row][col] === 0 && neighbors === 3) {
        newGrid[row][col] = 1;
      }
    }
  }

  return newGrid;
}

function countAliveNeighbors(grid, row, col) {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
      if (rowOffset === 0 && colOffset === 0) {
        continue;
      }

      const wrappedRow = (row + rowOffset + rows) % rows;
      const wrappedCol = (col + colOffset + cols) % cols;
      count += grid[wrappedRow][wrappedCol];
    }
  }

  return count;
}
