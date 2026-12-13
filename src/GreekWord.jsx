// Греческое слово с артиклем (цвет по роду) и множественным числом — по флагам.
const GENDER = { 'ο': 'm', 'η': 'f', 'το': 'n' };

export function genderClass(article) {
  return GENDER[article?.toLowerCase()] ?? '';
}

export default function GreekWord({ w, showArticle, showPlural, small = false }) {
  const g = genderClass(w.article);
  const hasPlural = w.plural && w.plural.trim() !== '';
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
