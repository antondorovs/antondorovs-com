const insertValue = (template, value) => template.replace('{value}', String(value));

export function getGameModeCopy(strings) {
  const tennis = strings.emberCourt;
  return {
    ...strings,
    nightCircuitSlow: seconds => insertValue(strings.nightCircuitSlow, seconds),
    prismLines: rows => insertValue(strings.prismLines, rows),
    prismControls: [...strings.prismControls, `C · ${strings.prismActions.reserve}`],
    yardSwitch: number => insertValue(strings.yardSwitch, number),
    yardLives: lives => insertValue(strings.yardLives, lives),
    relayCharge: energy => insertValue(strings.relayCharge, energy),
    emberCourt: {
      ...tennis,
      opponentLabel: tennis.opponent.replace('{value}', '').trim(),
      opponent: number => insertValue(tennis.opponent, number),
      serving: side => tennis.serving[side],
      setResult: (side, score) => insertValue(tennis.setResult[side], score),
      matchResult: (side, score) => insertValue(tennis.matchResult[side], score),
    },
  };
}
