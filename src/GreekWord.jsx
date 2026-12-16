// Греческое слово с артиклем (цвет по роду) и множественным числом — по флагам.
// τα — слова только во множественном числе (τα λαχανικά); по роду они средние.
const GENDER = { 'ο': 'm', 'η': 'f', 'το': 'n', 'τα': 'n' };

export function genderClass(article) {
  return GENDER[article?.toLowerCase()] ?? '';
}

export default function GreekWord({ w, showArticle, showPlural, small = false }) {
  const g = genderClass(w.article);
  // У слов только во мн. ч. (τα λαχανικά) скобки повторяли бы само слово — не показываем.
  const pluralOnly = w.plural === w.word && w.pluralArticle === w.article;
  const hasPlural = w.plural && w.plural.trim() !== '' && !pluralOnly;
  return (
    <div className={`greek ${small ? 'small' : ''}`}>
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
    </div>
  );
}
