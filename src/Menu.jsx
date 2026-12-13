import { useRef } from 'react';

export default function Menu({
  dictInfo, progressCount, persistent,
  onImport, onResetDict, onResetProgress, onExportProgress, onImportProgress, onClose,
}) {
  const csvRef = useRef(null);
  const backupRef = useRef(null);

  const readFile = (handler) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) handler(await file.text(), file.name);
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
        <input ref={csvRef} type="file" accept=".csv,text/csv,text/plain" hidden onChange={readFile(onImport)} />
        <button className="sheet-btn" onClick={() => csvRef.current?.click()}>Загрузить CSV…</button>
        {dictInfo.imported && (
          <button className="sheet-btn" onClick={onResetDict}>Вернуть встроенный словарь</button>
        )}

        <div className="ph" style={{ marginTop: 18 }}>Прогресс</div>
        <div className="sheet-info">
          Слов с прогрессом: <b>{progressCount}</b>
          {' · '}
          {persistent ? 'хранилище постоянное' : 'хранилище обычное'}
        </div>
        <input ref={backupRef} type="file" accept=".json,application/json" hidden onChange={readFile(onImportProgress)} />
        <div className="sheet-row">
          <button className="sheet-btn" onClick={onExportProgress}>Сохранить в файл</button>
          <button className="sheet-btn" onClick={() => backupRef.current?.click()}>Загрузить из файла</button>
        </div>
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
