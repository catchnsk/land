import { Info } from 'lucide-react';
import type { DataSourceNote } from '@/types';

const typeStyles = {
  live:           { bg: 'bg-green-50 border-green-200', text: 'text-green-700', dot: 'bg-green-500', label: 'Live' },
  user_provided:  { bg: 'bg-blue-50 border-blue-200',  text: 'text-blue-700',  dot: 'bg-blue-500',  label: 'User-provided' },
  estimated:      { bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Estimated' },
};

export default function DataSourceBanner({ notes }: { notes: DataSourceNote[] }) {
  return (
    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
      <div className="flex items-start gap-2">
        <Info className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-yellow-800 mb-2">Data Source Transparency</p>
          <div className="flex flex-wrap gap-2">
            {notes.map((note, i) => {
              const style = typeStyles[note.dataType];
              return (
                <span
                  key={i}
                  title={note.description}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${style.bg} ${style.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                  {style.label}: {note.source}
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-yellow-700">
            This analysis uses educational/estimated data. Always verify with county records,
            licensed appraisers, and title professionals before making decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
