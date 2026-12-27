import { LEARNED_BOX } from './srs.js';

function Toggle({ on, onChange, title, example }) {
  return (
    <button className="opt" onClick={() => onChange(!on)} role="switch" aria-checked={on}>
      <div className="opt-text">
        <div className="t">{title}</div>
        <div className="d">{example}</div>
      </div>
      <div className={`sw ${on ? 'on' : ''}`} />
    </button>
  );
}

export default function Home({ words, lessons, groups, topics, topicCounts, topicTotal, posList, posCounts, sample: sampleWord, articleCount, settings, update, progress, dueCount, onStart, onQuiz, onMenu }) {
  const learned = words.filter((w) => (progress[w.id]?.box ?? 0) >= LEARNED_BOX).length;

  // Мультивыбор: null = «Все»; снятие последнего или выбор всех возвращает «Все»
  // extra — что ещё поменять вместе с выбором (при смене уроков сбрасываем темы)
  const toggle = (key, all, value, extra = {}) => {
    const selected = settings[key];
    if (selected == null) return update({ [key]: [value], ...extra });
    const next = selected.includes(value) ? selected.filter((x) => x !== value) : [...selected, value];
    update({ [key]: next.length === 0 || next.length === all.length ? null : next, ...extra });
  };
  const isOn = (key, value) => settings[key] != null && settings[key].includes(value);

  const sample = sampleWord ?? { article: 'το', word: 'βαπόρι', pluralArticle: 'τα', plural: 'βαπόρια' };
  const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="screen">
      <header className="top">
        <div>
          <h1 className="title">Λέξεις</h1>
          <div className="sub">Греческие карточки · A1</div>
        </div>
        <button className="icon-btn" onClick={onMenu} aria-label="Меню">⋯</button>
      </header>

      <main className="content">
        <div className="stats">
          <div className="stat"><div className="n">{words.length}</div><div className="l">слов</div></div>
          <div className="stat"><div className="n">{dueCount}</div><div className="l">к повтору</div></div>
          <div className="stat"><div className="n">{learned}</div><div className="l">выучено</div></div>
        </div>

        <section className="panel">
          <div className="ph">{groups.some((g) => g.unit) ? 'Разделы' : 'Уроки'}</div>
          {groups.map((g) => (
            <div key={g.unit || '-'} className="unit-group">
              {g.unit && <div className="unit-label">Ενότητα {g.unit}</div>}
              <div className="chips">
                {g.items.map((l) => (
                  <button key={l.id} className={`chip ${isOn('lessons', l.id) ? 'on' : ''}`} onClick={() => toggle('lessons', lessons, l.id, { topics: null })}>
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="chips">
            <button className={`chip ${settings.lessons == null ? 'on' : ''}`} onClick={() => update({ lessons: null, topics: null })}>Все</button>
          </div>
        </section>

        {posList.length > 1 && (
          <section className="panel">
            <div className="ph">Части речи</div>
            <div className="chips">
              {posList.map((p) => (
                <button key={p.id} className={`chip small ${isOn('pos', p.id) ? 'on' : ''}`} onClick={() => toggle('pos', posList, p.id, { topics: null })}>
                  {p.label}
                  <span className="count">{posCounts[p.id]}</span>
                </button>
              ))}
              <button className={`chip small ${settings.pos == null ? 'on' : ''}`} onClick={() => update({ pos: null, topics: null })}>
                Все
                <span className="count">{sum(posCounts)}</span>
              </button>
            </div>
          </section>
        )}

        {topics.length > 0 && (
          <section className="panel">
            <div className="ph">Темы</div>
            <div className="chips">
              {topics.map((t) => (
                <button key={t} className={`chip small ${isOn('topics', t) ? 'on' : ''}`} onClick={() => toggle('topics', topics, t)}>
                  {t}
                  <span className="count">{topicCounts[t]}</span>
                </button>
              ))}
              <button className={`chip small ${settings.topics == null ? 'on' : ''}`} onClick={() => update({ topics: null })}>
                Все
                <span className="count">{topicTotal}</span>
              </button>
            </div>
          </section>
        )}

        <section className="panel">
          <div className="ph">Направление</div>
          <div className="seg">
            <button className={settings.direction === 'gr-ru' ? 'on' : ''} onClick={() => update({ direction: 'gr-ru' })}>GR → RU</button>
            <button className={settings.direction === 'ru-gr' ? 'on' : ''} onClick={() => update({ direction: 'ru-gr' })}>RU → GR</button>
          </div>
        </section>

        <section className="panel toggles">
          <Toggle
            title="С артиклем"
            example={`${sample.article} ${sample.word}`}
            on={settings.showArticle}
            onChange={(v) => update({ showArticle: v })}
          />
          <Toggle
            title="Множественное число"
            example={`(${settings.showArticle ? sample.pluralArticle + ' ' : ''}${sample.plural})`}
            on={settings.showPlural}
            onChange={(v) => update({ showPlural: v })}
          />
        </section>

        <div className="spacer" />

        <div className="actions">
          <button className="btn" onClick={() => onStart(false)} disabled={!words.length}>
            {dueCount > 0 ? `Начать повторение · ${dueCount}` : 'Повторить всё ещё раз'}
          </button>
          <button className="btn secondary" onClick={onQuiz} disabled={!articleCount}>
            Тренировка артиклей
          </button>
        </div>
      </main>
    </div>
  );
}
