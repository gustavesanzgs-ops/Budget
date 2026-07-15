import { useState } from 'react';
import { UploadCloud, ArrowLeft } from 'lucide-react';
import Modal from '../shared/Modal';
import { api } from '../../api/client';

const DELIMITERS = [
  { value: ',', label: 'Virgule (,)' },
  { value: ';', label: 'Point-virgule (;)' },
  { value: '\t', label: 'Tabulation' },
];

function emptyUploadForm(defaultAccountId) {
  return { account_id: defaultAccountId ?? '', delimiter: ',', hasHeader: true, file: null };
}

export default function ImportModal({ open, onClose, onImported, accounts, defaultAccountId }) {
  const [step, setStep] = useState('upload'); // upload | mapping | result
  const [uploadForm, setUploadForm] = useState(emptyUploadForm(defaultAccountId));
  const [preview, setPreview] = useState(null); // { headers, rows, totalRows }
  const [mapping, setMapping] = useState({ mode: 'single', date: '0', label: '1', amount: '2', debitColumn: '', creditColumn: '' });
  const [amountSign, setAmountSign] = useState('normal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  function reset() {
    setStep('upload');
    setUploadForm(emptyUploadForm(defaultAccountId));
    setPreview(null);
    setMapping({ mode: 'single', date: '0', label: '1', amount: '2', debitColumn: '', creditColumn: '' });
    setAmountSign('normal');
    setError(null);
    setResult(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!uploadForm.account_id) {
      setError('Sélectionne un compte');
      return;
    }
    if (!uploadForm.file) {
      setError('Sélectionne un fichier CSV');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', uploadForm.file);
      fd.append('delimiter', uploadForm.delimiter);
      const res = await api.transactions.previewImport(fd);
      setPreview(res);
      setStep('mapping');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', uploadForm.file);
      fd.append('account_id', uploadForm.account_id);
      fd.append('delimiter', uploadForm.delimiter);
      fd.append('hasHeader', String(uploadForm.hasHeader));
      fd.append('amountSign', amountSign);
      const parsedMapping =
        mapping.mode === 'separate'
          ? { date: Number(mapping.date), label: Number(mapping.label), debitCredit: 'separate', debitColumn: Number(mapping.debitColumn), creditColumn: Number(mapping.creditColumn) }
          : { date: Number(mapping.date), label: Number(mapping.label), amount: Number(mapping.amount) };
      fd.append('mapping', JSON.stringify(parsedMapping));
      const res = await api.transactions.confirmImport(fd);
      setResult(res);
      setStep('result');
      onImported();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const columnCount = preview ? (preview.headers?.length || preview.rows?.[0]?.length || 0) : 0;
  const columnOptions = Array.from({ length: columnCount }, (_, i) => ({
    value: String(i),
    label: uploadForm.hasHeader && preview?.headers?.[i] ? preview.headers[i] : `Colonne ${i + 1}`,
  }));

  return (
    <Modal open={open} onClose={handleClose} title="Importer un fichier CSV" size="xl">
      {step === 'upload' && (
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Compte de destination</label>
            <select
              value={uploadForm.account_id}
              onChange={(e) => setUploadForm({ ...uploadForm, account_id: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Sélectionner un compte</option>
              {accounts?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.bank_name} · {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Fichier CSV</label>
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 py-8 cursor-pointer hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
              <UploadCloud size={22} className="text-slate-400" />
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {uploadForm.file ? uploadForm.file.name : 'Clique pour choisir un fichier .csv'}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] || null })}
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Séparateur</label>
              <select
                value={uploadForm.delimiter}
                onChange={(e) => setUploadForm({ ...uploadForm, delimiter: e.target.value })}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {DELIMITERS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-2.5">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={uploadForm.hasHeader}
                  onChange={(e) => setUploadForm({ ...uploadForm, hasHeader: e.target.checked })}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                La première ligne contient les en-têtes
              </label>
            </div>
          </div>
          {error && <p className="text-sm text-rose-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {loading ? 'Analyse...' : 'Analyser le fichier'}
            </button>
          </div>
        </form>
      )}

      {step === 'mapping' && preview && (
        <div className="space-y-4">
          <button
            onClick={() => setStep('upload')}
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            <ArrowLeft size={14} /> Retour
          </button>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 scrollbar-thin">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  {columnOptions.map((c, i) => (
                    <th key={i} className="text-left px-3 py-2 font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.slice(0, 5).map((row, ri) => (
                  <tr key={ri} className="border-t border-slate-100 dark:border-slate-800">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400">{preview.totalRows} lignes détectées au total.</p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Colonne Date</label>
              <select
                value={mapping.date}
                onChange={(e) => setMapping({ ...mapping, date: e.target.value })}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {columnOptions.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Colonne Libellé</label>
              <select
                value={mapping.label}
                onChange={(e) => setMapping({ ...mapping, label: e.target.value })}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {columnOptions.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm mb-2">
              <input
                type="checkbox"
                checked={mapping.mode === 'separate'}
                onChange={(e) => setMapping({ ...mapping, mode: e.target.checked ? 'separate' : 'single' })}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Montant réparti en deux colonnes (Débit / Crédit)
            </label>

            {mapping.mode === 'single' ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Colonne Montant</label>
                  <select
                    value={mapping.amount}
                    onChange={(e) => setMapping({ ...mapping, amount: e.target.value })}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {columnOptions.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Signe</label>
                  <select
                    value={amountSign}
                    onChange={(e) => setAmountSign(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="normal">Normal (négatif = dépense)</option>
                    <option value="invert">Inversé (positif = dépense)</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Colonne Débit</label>
                  <select
                    value={mapping.debitColumn}
                    onChange={(e) => setMapping({ ...mapping, debitColumn: e.target.value })}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">—</option>
                    {columnOptions.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Colonne Crédit</label>
                  <select
                    value={mapping.creditColumn}
                    onChange={(e) => setMapping({ ...mapping, creditColumn: e.target.value })}
                    className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">—</option>
                    {columnOptions.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {error && <p className="text-sm text-rose-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading || (mapping.mode === 'separate' && (!mapping.debitColumn || !mapping.creditColumn))}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {loading ? 'Import en cours...' : `Importer ${preview.totalRows} transactions`}
            </button>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="text-center py-6 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <UploadCloud size={22} />
          </div>
          <p className="font-semibold">{result.imported} transactions importées avec succès</p>
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700"
          >
            Terminer
          </button>
        </div>
      )}
    </Modal>
  );
}
