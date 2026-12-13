import { useRef } from 'react';

export default function Menu({ dictInfo, onImport, onResetDict, onResetProgress, onClose }) {
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) onImport(await file.text(), file.name);
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="ph">Словарь</div>
        <div className="sheet-info">
          {dictInfo.imported
            ? <>Загружен файл <b>{dictInfo.name}</b> · {dictInfo.count} слов</>
            : <>Встроенный словарь · {dictInfo.count} слов</>}
        </div>
        <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" hidden onChange={handleFile} />
        <button className="sheet-btn" onClick={() => fileRef.current?.click()}>Загрузить CSV…</button>
        {dictInfo.imported && (
          <button className="sheet-btn" onClick={onResetDict}>Вернуть встроенный словарь</button>
        )}

        <div className="ph" style={{ marginTop: 18 }}>Прогресс</div>
        <button
          className="sheet-btn danger"
          onClick={() => { if (window.confirm('Сбросить весь прогресс повторения?')) onResetProgress(); }}
        >
          Сбросить прогресс
        </button>

        <button className="sheet-btn close" onClick={onClose}>Закрыть</button>
      </div>
    </div>
  );
}
