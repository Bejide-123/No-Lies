import { lazy, Suspense, useEffect, useState } from 'react';
import type { PreviewRoute } from './components/DevSwitcher';
import GameRoot from './GameRoot';
import { initSocket } from './lib/initSocket';
import { Analytics } from '@vercel/analytics/react';

const DevPreview = import.meta.env.DEV
  ? lazy(() => import('./DevPreview').then((module) => ({ default: module.DevPreview })))
  : null;
const DevSwitcher = import.meta.env.DEV
  ? lazy(() =>
      import('./components/DevSwitcher').then((module) => ({
        default: module.DevSwitcher,
      }))
    )
  : null;

export default function App() {
  const [previewRoute, setPreviewRoute] = useState<PreviewRoute | null>(null);
  const [viewAsHost, setViewAsHost] = useState(true);

  useEffect(() => {
    initSocket();
  }, []);

  const isDevPreview = import.meta.env.DEV && previewRoute !== null;

  return (
    <>
      {isDevPreview && previewRoute && DevPreview ? (
        <Suspense fallback={null}>
          <DevPreview
            route={previewRoute}
            viewAsHost={viewAsHost}
            onRouteChange={setPreviewRoute}
          />
        </Suspense>
      ) : (
        <GameRoot />
      )}
      {import.meta.env.DEV && DevSwitcher && (
        <>
          <Suspense fallback={null}>
            <DevSwitcher
              activeRoute={previewRoute ?? 'LANDING'}
              onSelectRoute={setPreviewRoute}
              viewAsHost={viewAsHost}
              onToggleHost={() => setViewAsHost((previous) => !previous)}
            />
          </Suspense>
          {isDevPreview && (
            <button
              type="button"
              onClick={() => setPreviewRoute(null)}
              className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-50 rounded-full border-[3px] border-ink bg-winner px-4 py-2.5 text-xs font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F]"
            >
              Return to live game
            </button>
          )}
        </>
      )}
      <Analytics />
    </>
  );
}
