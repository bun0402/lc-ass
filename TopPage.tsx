@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body { @apply bg-cream font-body text-ink antialiased; min-height: 100vh; }
  h1,h2,h3 { @apply font-display; }
}

@layer components {
  .btn-primary { @apply bg-sage text-white px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-sage-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed; }
  .btn-secondary { @apply bg-white text-sage border border-sage px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-sage/5 transition-colors; }
  .btn-danger { @apply bg-red-500 text-white px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-red-600 transition-colors; }
  .card { @apply bg-white rounded-xl shadow-sm border border-cream-dark p-6; }
  .input { @apply w-full bg-white border border-cream-dark rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage/30 focus:border-sage transition-colors; }
  .label { @apply block text-xs font-medium text-ink/60 uppercase tracking-wide mb-1.5; }
  .badge-waiting { @apply inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium px-2.5 py-1 rounded-full; }
  .badge-progress { @apply inline-flex items-center gap-1 bg-sage/10 text-sage border border-sage/20 text-xs font-medium px-2.5 py-1 rounded-full; }
  .badge-completed { @apply inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium px-2.5 py-1 rounded-full; }
  .badge-cancelled { @apply inline-flex items-center gap-1 bg-gray-50 text-gray-500 border border-gray-200 text-xs font-medium px-2.5 py-1 rounded-full; }
}

.page-enter { animation: fadeUp 0.3s ease-out; }
@keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
