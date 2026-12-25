import { useEffect, useState, useCallback } from 'react';
import GreekWord, { metaLine } from './GreekWord.jsx';

function QuickChips({ settings, update }) {
  return (
    <div className="quick">
      <button className={`qbtn ${settings.showArticle ? 'on' : ''}`} onClick={() => update({ showArticle: !settings.showArticle })}>артикль</button>
      <button className={`qbtn ${settings.showPlural ? 'on' : ''}`} onClick={() => update({ showPlural: !settings.showPlural })}>мн. ч.</button>
      <button className="qbtn" onClick={() => update({ direction: settings.direction === 'gr-ru' ? 'ru-gr' : 'gr-ru' })}>
        {settings.direction === 'gr-ru' ? 'GR → RU' : 'RU → GR'}
      </button>
    </div>
  );
}

export default function Study({ initialQueue, byId, settings, update, practice, onGrade, onExit }) {
  const [queue, setQueue] = useState(initialQueue);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tally, setTally] = useState({ again: 0, hard: 0, good: 0 });

  const done = pos >= queue.length;
  const w = done ? null : byId[queue[pos]];
  const grGr = settings.direction === 'gr-ru';

  const grade = useCallback(
    (g) => {
      if (!w || !flipped) return;
      if (!practice) onGrade(w.id, g);
      setTally((t) => ({ ...t, [g]: t[g] + 1 }));
      if (g === 'again') setQueue((q) => [...q, w.id]); // покажем ещё раз в конце
      setFlipped(false);
      setPos((p) => p + 1);
    },
    [w, flipped, practice, onGrade],
  );

  // Клавиатура (удобно на компьютере): пробел — перевернуть, 1/2/3 — оценка
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space') { e.preventDefault(); setFlipped((f) => !f); }
      if (e.key === '1') grade('again');
      if (e.key === '2') grade('hard');
      if (e.key === '3') grade('good');
      if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [grade, onExit]);

  if (done) {
    return (
      <div className="screen">
        <div className="done">
          <div className="done-title">Готово!</div>
          <div className="done-sub">{practice ? 'Свободная тренировка' : 'Сессия повторения завершена'}</div>
          <div className="done-stats">
            <div className="ds yes"><b>{tally.good}</b>помню</div>
            <div className="ds mid"><b>{tally.hard}</b>с трудом</div>
            <div className="ds no"><b>{tally.again}</b>не помню</div>
          </div>
          <button className="btn" onClick={onExit}>На главную</button>
        </div>
      </div>
    );
  }

  const greek = (small, detailed = false) => (
    <GreekWord w={w} showArticle={settings.showArticle} showPlural={settings.showPlural} small={small} detailed={detailed} />
  );
  const russian = (small) => <div className={`ru ${small ? 'small' : ''}`}>{w.ru}</div>;

  return (
    <div className="screen">
      <header className="top study-top">
        <button className="icon-btn" onClick={onExit} aria-label="Закрыть">✕</button>
        <div className="sub counter">{pos + 1} / {queue.length}</div>
        <div className="icon-btn ghost" />
      </header>
      <div className="progress"><i style={{ width: `${(pos / queue.length) * 100}%` }} /></div>
      <QuickChips settings={settings} update={update} />
      {practice && <div className="practice-note">свободная тренировка — прогресс не меняется</div>}

      <div className="stage" onClick={() => setFlipped((f) => !f)}>
        <div key={`${w.id}-${pos}`} className={`card3d ${flipped ? 'flipped' : ''}`}>
          <div className="card face front">
            <div className="tag">{grGr ? 'ΕΛΛΗΝΙΚΑ' : 'ПО-РУССКИ'}</div>
            <div className="lesson">Урок {w.lesson}</div>
            {metaLine(w) && <div className="topic">{metaLine(w)}</div>}
            {grGr ? greek(false) : russian(false)}
            <div className="hint">нажмите, чтобы перевернуть</div>
          </div>
          <div className="card face back">
            <div className="tag">{grGr ? 'ПЕРЕВОД' : 'ΕΛΛΗΝΙΚΑ'}</div>
            <div className="lesson">Урок {w.lesson}</div>
            {metaLine(w) && <div className="topic">{metaLine(w)}</div>}
            {grGr ? greek(true, true) : russian(true)}
            <div className="divider" />
            {grGr ? russian(false) : greek(false, true)}
          </div>
        </div>
      </div>

      <div className={`answers ${flipped ? '' : 'hidden'}`}>
        <button className="ans no" onClick={() => grade('again')}>Не помню</button>
        <button className="ans mid" onClick={() => grade('hard')}>С трудом</button>
        <button className="ans yes" onClick={() => grade('good')}>Помню</button>
      </div>
    </div>
  );
}
