function Icon({ kind, off = false, active = false }) {
  return <i className={`tanks-icon tanks-icon--${kind}`} data-off={off} data-active={active} aria-hidden="true" />;
}

function Meter({ label, kind, count, total }) {
  return (
    <span className="tanks-meter" role="img" aria-label={`${label} ${count}/${total}`} data-meter={kind}>
      {Array.from({ length: total }, (_, index) => <Icon key={index} kind={kind} off={index >= count} />)}
    </span>
  );
}

export function TanksPlayerHud({ round, copy, armorLimit, livesLimit, baseLimit, weaponLimit, stageCount, language }) {
  const stage = round.stageIndex + 1;
  return (
    <aside className="tanks-rail tanks-player-hud" aria-label={copy.tanksPlayerStatus}>
      <div className="tanks-stage" aria-label={`${copy.tanksStage} ${stage}/${stageCount}`}>
        <strong>{String(stage).padStart(2, '0')}<small>/{stageCount}</small></strong>
        <span className="tanks-stage__name" title={round.stageName[language]}>{round.stageName[language]}</span>
      </div>
      <div className="tanks-player-hud__meters">
        <Meter label={copy.tanksLives} kind="heart" count={round.lives} total={livesLimit} />
        <Meter label={copy.tanksArmor} kind="armor" count={round.armor} total={armorLimit} />
        <Meter label={copy.tanksWeapon} kind="weapon" count={round.weapon} total={weaponLimit} />
        <Meter label={copy.tanksBase} kind="base" count={round.baseArmor} total={baseLimit} />
      </div>
      {(round.shield > 0 || round.freeze > 0 || round.bonus) && (
        <div className="tanks-timers">
          {round.shield > 0 && <Timer kind="shield" label={copy.tanksShield} seconds={round.shield} unit={copy.tanksSeconds} />}
          {round.freeze > 0 && <Timer kind="freeze" label={copy.tanksBonuses.freeze} seconds={round.freeze} unit={copy.tanksSeconds} />}
          {round.bonus && <Timer kind={round.bonus} label={copy.tanksBonuses[round.bonus]} seconds={round.bonusTime} unit={copy.tanksSeconds} bonus />}
        </div>
      )}
    </aside>
  );
}

function Timer({ kind, label, seconds, unit, bonus = false }) {
  return (
    <span className="tanks-timer" data-bonus={bonus ? kind : undefined} role="img" aria-label={`${label} ${seconds} ${unit}`} title={label}>
      <Icon kind={kind} />
      <small aria-hidden="true">{seconds}</small>
    </span>
  );
}

export function TanksEnemyHud({ remaining, active, label }) {
  return (
    <aside className="tanks-rail tanks-enemy-hud" aria-label={`${label} ${remaining}`}>
      <div className="tanks-enemy-hud__count" aria-hidden="true"><Icon kind="enemy" /><strong>{remaining}</strong></div>
      <div className="tanks-enemy-hud__queue" aria-hidden="true">
        {Array.from({ length: remaining }, (_, index) => <Icon key={index} kind="enemy" active={index < active} />)}
      </div>
    </aside>
  );
}
