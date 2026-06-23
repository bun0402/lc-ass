import { useState } from 'react';
import { api } from '../lib/api';
import { FACULTIES, LOCATIONS, CATEGORIES } from '../lib/constants';
import { CheckCircle } from 'lucide-react';

export default function ConsultPage() {
  const [form, setForm] = useState({
    studentName: '', faculty: '', location: '', category: '', detail: '',
  });
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!form.studentName || !form.faculty || !form.location || !form.category) {
      setError('必須項目をすべて入力してください');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<{ receiptNumber: string }>('/consultations', form);
      setReceipt(res.receiptNumber);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (receipt) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center page-enter">
        <div className="card">
          <CheckCircle size={48} className="text-sage mx-auto mb-4" />
          <h2 className="font-display text-2xl text-ink mb-2">受付完了</h2>
          <p className="text-ink/50 text-sm mb-6">LAがまもなく向かいます。しばらくお待ちください。</p>
          <div className="bg-cream rounded-lg px-6 py-4 mb-6">
            <p className="text-xs text-ink/40 mb-1">受付番号</p>
            <p className="font-display text-3xl font-semibold text-sage tracking-widest">{receipt}</p>
          </div>
          <button onClick={() => { setReceipt(null); setForm({ studentName: '', faculty: '', location: '', category: '', detail: '' }); }}
            className="btn-secondary text-sm">
            別の相談を申し込む
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10 page-enter">
      <div className="mb-8">
        <h1 className="font-display text-2xl text-ink mb-2">相談申し込み</h1>
        <p className="text-sm text-ink/50">ログイン不要・匿名でご利用いただけます</p>
      </div>

      <div className="card space-y-5">
        <Field label="お名前 *">
          <input className="input" placeholder="例：田中 太郎" value={form.studentName}
            onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))} />
        </Field>

        <Field label="学部 *">
          <select className="input" value={form.faculty}
            onChange={e => setForm(f => ({ ...f, faculty: e.target.value }))}>
            <option value="">選択してください</option>
            {FACULTIES.map(f => <option key={f}>{f}</option>)}
          </select>
        </Field>

        <Field label="現在いる場所 *">
          <select className="input" value={form.location}
            onChange={e => setForm(f => ({ ...f, location: e.target.value }))}>
            <option value="">選択してください</option>
            {LOCATIONS.map(l => <option key={l}>{l}</option>)}
          </select>
        </Field>

        <Field label="相談カテゴリ *">
          <select className="input" value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
            <option value="">選択してください</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="相談内容の詳細（任意）">
          <textarea className="input min-h-[80px] resize-none" placeholder="具体的に教えていただくと、より的確なサポートができます"
            value={form.detail} onChange={e => setForm(f => ({ ...f, detail: e.target.value }))} />
        </Field>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">
          {loading ? '送信中...' : '相談を申し込む'}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
