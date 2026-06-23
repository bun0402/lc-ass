import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { BookOpen, Clock, Users, CheckCircle, ArrowRight } from 'lucide-react';
import StarRating from '../components/StarRating';

interface Stats { waiting: number; in_progress: number; completed_today: number; }
interface LA { id: string; name: string; major: string; expertise: string; avgRating: number; }

export default function TopPage() {
  const [stats, setStats] = useState<Stats>({ waiting: 0, in_progress: 0, completed_today: 0 });
  const [las, setLas] = useState<LA[]>([]);

  const fetchData = async () => {
    const [s, l] = await Promise.all([
      api.get<Stats>('/consultations?type=stats'),
      api.get<LA[]>('/las?type=active-shift'),
    ]);
    setStats(s);
    setLas(l);
  };

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 page-enter">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-sage/10 text-sage text-xs font-medium px-3 py-1.5 rounded-full mb-4">
          <div className="w-1.5 h-1.5 bg-sage rounded-full animate-pulse" />
          ラーニングコモンズ アカデミックサポートエリア
        </div>
        <h1 className="font-display text-3xl sm:text-4xl text-ink mb-3 leading-tight">
          学習相談サポート
        </h1>
        <p className="text-ink/50 text-sm max-w-md mx-auto leading-relaxed">
          大学院生ラーニングアシスタント（LA）が<br />
          あなたの学習課題をサポートします
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <StatCard icon={<Clock size={18} className="text-amber-500" />} label="待機中" value={stats.waiting} color="bg-amber-50" />
        <StatCard icon={<BookOpen size={18} className="text-sage" />} label="対応中" value={stats.in_progress} color="bg-sage/10" />
        <StatCard icon={<CheckCircle size={18} className="text-blue-500" />} label="本日完了" value={stats.completed_today} color="bg-blue-50" />
      </div>

      {/* CTA */}
      <div className="card bg-sage text-white text-center mb-10">
        <h2 className="font-display text-xl mb-2">相談を申し込む</h2>
        <p className="text-white/70 text-sm mb-5">ログイン不要・匿名で利用できます</p>
        <Link to="/consult" className="inline-flex items-center gap-2 bg-white text-sage font-medium text-sm px-6 py-2.5 rounded-lg hover:bg-cream transition-colors">
          相談フォームへ
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Today's LAs */}
      {las.length > 0 && (
        <div>
          <h2 className="font-display text-lg text-ink mb-4 flex items-center gap-2">
            <Users size={18} className="text-sage" />
            本日のラーニングアシスタント
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {las.map(la => (
              <div key={la.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-sage/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sage font-display text-base">{la.name[0]}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-ink">{la.name}</p>
                    <p className="text-xs text-ink/50 mb-1">{la.major}</p>
                    <StarRating value={Math.round(la.avgRating)} readonly size={14} />
                    <p className="text-xs text-ink/40 mt-1.5 leading-relaxed">{la.expertise}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className={`card ${color} text-center`}>
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="font-display text-2xl font-semibold text-ink">{value}</p>
      <p className="text-xs text-ink/50 mt-1">{label}</p>
    </div>
  );
}
