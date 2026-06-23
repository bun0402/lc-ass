import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import StarRating from '../components/StarRating';

interface LA {
  id: string; name: string; major: string; expertise: string;
  bio: string; avgRating: number; ratingCount: number;
}

export default function LAListPage() {
  const [las, setLas] = useState<LA[]>([]);

  useEffect(() => {
    api.get<LA[]>('/las').then(setLas);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 page-enter">
      <h1 className="font-display text-2xl text-ink mb-2">ラーニングアシスタント</h1>
      <p className="text-sm text-ink/50 mb-8">アクティブシフトのLAを表示しています</p>

      {las.length === 0 ? (
        <p className="text-center text-sm text-ink/40 py-16">現在、アクティブなLAはいません</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {las.map(la => (
            <div key={la.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-sage/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="font-display text-sage text-lg">{la.name[0]}</span>
                </div>
                <div>
                  <p className="font-medium text-ink">{la.name}</p>
                  <p className="text-xs text-ink/50">{la.major}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <StarRating value={Math.round(la.avgRating)} readonly size={16} />
                <span className="text-xs text-ink/40">({la.ratingCount}件)</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {la.expertise.split(',').map(e => (
                  <span key={e} className="text-xs bg-sage/10 text-sage px-2 py-0.5 rounded-full">{e.trim()}</span>
                ))}
              </div>
              {la.bio && <p className="text-xs text-ink/50 leading-relaxed">{la.bio}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
