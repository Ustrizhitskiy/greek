// Греческое слово на карточке. Вид зависит от части речи:
// - существительное: артикль (цвет по роду) и мн. ч. — по флагам;
// - глагол: 1-е лицо ед. ч., в подробном виде ещё аорист;
// - прилагательное: м. р., в подробном виде ещё ж. и ср. р.;
// - наречие, местоимение, частица: само слово;
// - фраза: само слово, шрифтом поменьше (фразы длинные).
// detailed — показываем дополнительные формы (на обороте карточки).

import { VERB_TYPE_LABEL } from './csv.js';

// Строка над словом: тема и, для глаголов, тип спряжения
export function metaLine(w) {
  const parts = [w.topic];
  if (w.pos === 'verb' && w.verbType) parts.push(VERB_TYPE_LABEL[w.verbType] ?? w.verbType);
  return parts.filter(Boolean).join(' · ');
}

// τα — слова только во множественном числе (τα λαχανικά); по роду они средние.
const GENDER = { 'ο': 'm', 'η': 'f', 'το': 'n', 'τα': 'n' };

export function genderClass(article) {
  return GENDER[article?.toLowerCase()] ?? '';
}

function NounWord({ w, showArticle, showPlural }) {
  const g = genderClass(w.article);
  // У слов только во мн. ч. (τα λαχανικά) скобки повторяли бы само слово — не показываем.
  const pluralOnly = w.plural === w.word && w.pluralArticle === w.article;
  const hasPlural = w.plural && w.plural.trim() !== '' && !pluralOnly;
  return (
    <>
      <div className="word">
        {showArticle && w.article && <span className={`art ${g}`}>{w.article} </span>}
        {w.word}
      </div>
      {showPlural && hasPlural && (
        <div className="plural">
          ({showArticle && w.pluralArticle ? `${w.pluralArticle} ` : ''}
          {w.plural})
        </div>
      )}
    </>
  );
}

function VerbWord({ w, detailed }) {
  return (
    <>
      <div className="word">{w.word}</div>
      {detailed && w.aorist && (
        <div className="plural"><span className="form-label">аорист</span> {w.aorist}</div>
      )}
    </>
  );
}

const FORM_LABELS = ['ж.', 'ср.'];

function AdjWord({ w, detailed }) {
  // Несклоняемые (ροζ; ροζ) — все формы одинаковые, показываем одно слово
  const indeclinable = w.forms.every((f) => f === w.word);
  return (
    <>
      <div className="word">{w.word}</div>
      {detailed && w.forms.length > 0 && !indeclinable && (
        <div className="plural">
          {w.forms.map((f, i) => (
            <span key={i}>
              {i > 0 && ' · '}
              <span className="form-label">{FORM_LABELS[i] ?? ''}</span> {f}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

export default function GreekWord({ w, showArticle, showPlural, small = false, detailed = false }) {
  let body;
  if (w.pos === 'verb') body = <VerbWord w={w} detailed={detailed} />;
  else if (w.pos === 'adj') body = <AdjWord w={w} detailed={detailed} />;
  else if (w.pos === 'noun') body = <NounWord w={w} showArticle={showArticle} showPlural={showPlural} />;
  else body = <div className="word">{w.word}</div>;
  return <div className={`greek ${small || w.pos === 'phrase' ? 'small' : ''}`}>{body}</div>;
}
