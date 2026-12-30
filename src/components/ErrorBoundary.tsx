import { Component, type ReactNode } from 'react';
import { STORAGE_PREFIX } from '@/config/brand';

/** Last resort: offers a reload, or a clean start if saved demo data is the cause. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  private startOver = () => {
    for (const storage of [localStorage, sessionStorage]) {
      Object.keys(storage).filter((key) => key.startsWith(STORAGE_PREFIX)).forEach((key) => storage.removeItem(key));
    }
    location.assign(import.meta.env.BASE_URL);
  };
  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto max-w-lg p-8">
        <h1 className="text-3xl">This screen stopped working</h1>
        <p className="mt-2">Reload the page first. If that doesn’t help, start over with fresh sample data. That clears any demo orders you made.</p>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => location.reload()} className="min-h-11 rounded-lg bg-brand px-4 font-semibold text-white">Reload</button>
          <button type="button" onClick={this.startOver} className="min-h-11 rounded-lg border border-ink/30 px-4 font-semibold">Start over</button>
        </div>
      </main>
    );
  }
}
