import { useMemo, useState } from 'react';
import { shuffle } from './srs.js';
import GreekWord, { genderClass } from './GreekWord.jsx';

const ARTICLES = ['ο', 'η', 'το'];
const LABEL = { 'ο': 'мужской', 'η': 'женский', 'το': 'средний' };

export default function ArticleQuiz({ words, onExit }) {
  const pool = useMemo(() => shuffle(words.filter((w) => w.pos === 'noun' && ARTICLES.includes(w.article))), [words]);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const done = pos >= pool.length;
  const w = done ? null : pool[pos];

  const pick = (a) => {
    if (picked) return;
    setPicked(a);
    if (a === w.article) setScore((s) => s + 1);
  };
  const next = () => { setPicked(null); setPos((p) => p + 1); };

  if (done) {
    const pct = pool.length ? Math.round((score / pool.length) * 100) : 0;
    return (
      <div className="screen">
        <div className="done">
          <div className="done-title">{score} / {pool.length}</div>
          <div className="done-sub">правильных артиклей · {pct}%</div>
          <button className="btn" onClick={onExit}>На главную</button>
        </div>
      </div>
    );
  }

  const correct = picked && picked === w.article;

  return (
    <div className="screen">
      <header className="top study-top">
        <button className="icon-btn" onClick={onExit} aria-label="Закрыть">✕</button>
        <div className="sub counter">{pos + 1} / {pool.length} · ✓ {score}</div>
        <div className="icon-btn ghost" />
      </header>
      <div className="progress"><i style={{ width: `${(pos / pool.length) * 100}%` }} /></div>

      <div className="stage">
        <div className="card quiz-card">
          <div className="tag">Какой артикль?</div>
          <div className="lesson">Урок {w.lesson}</div>
            {w.topic && <div className="topic">{w.topic}</div>}
          {picked ? (
            <GreekWord w={w} showArticle showPlural />
          ) : (
            <div className="greek"><div className="word"><span className="art blank">___</span> {w.word}</div></div>
          )}
          <div className="quiz-ru">{w.ru}</div>
          {picked && (
            <div className={`verdict ${correct ? 'ok' : 'bad'}`}>
              {correct ? 'Верно!' : `Нет — ${w.article}, ${LABEL[w.article]} род`}
            </div>
          )}
        </div>
      </div>

      {picked ? (
        <div className="answers"><button className="btn" onClick={next}>Дальше</button></div>
      ) : (
        <div className="answers">
          {ARTICLES.map((a) => (
            <button key={a} className={`ans art-btn ${genderClass(a)}`} onClick={() => pick(a)}>
              <span>{a}</span><small>{LABEL[a]}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
