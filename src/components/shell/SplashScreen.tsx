import React, { useEffect, useState } from 'react';

const SPLASH_EXIT_DELAY_MS = 1_800;
const SPLASH_EXIT_DURATION_MS = 350;

const splashStyles = `
  @keyframes splash-mark-in {
    from { opacity: 0; transform: translateY(8px) scale(0.94); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes splash-copy-in {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes splash-exit {
    to { opacity: 0; transform: translateY(-6px); }
  }

  @keyframes splash-progress {
    from { transform: translateX(-100%); }
    to { transform: translateX(220%); }
  }

  .splash-container {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: var(--surface-canvas);
  }

  .splash-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 56px 36px;
    border: 1px solid var(--border-default);
    border-radius: var(--borderRadius-xl);
    background: var(--surface-panel);
    box-shadow: var(--elevation-2);
    animation: splash-mark-in 480ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }

  .splash-exit { animation: splash-exit ${SPLASH_EXIT_DURATION_MS}ms ease-in both; }

  .splash-logo {
    display: block;
    width: 68px;
    height: 68px;
    margin-bottom: 20px;
  }

  .splash-name {
    margin: 0;
    color: var(--text-primary);
    font-family: var(--font-sora);
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.04em;
    animation: splash-copy-in 400ms 100ms ease-out both;
  }

  .splash-tagline {
    margin: 6px 0 24px;
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-size: 13px;
    animation: splash-copy-in 400ms 160ms ease-out both;
  }

  .splash-loading {
    display: flex;
    width: 168px;
    align-items: center;
    gap: 10px;
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: 11px;
  }

  .splash-track {
    position: relative;
    width: 48px;
    height: 3px;
    overflow: hidden;
    border-radius: var(--borderRadius-pill);
    background: var(--surface-raised);
  }

  .splash-track::after {
    position: absolute;
    inset: 0 auto 0 0;
    width: 42%;
    border-radius: inherit;
    background: var(--accent-primary-default);
    content: '';
    animation: splash-progress 1.2s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .splash-content, .splash-name, .splash-tagline, .splash-exit,
    .splash-track::after { animation-duration: 1ms; animation-iteration-count: 1; }
  }
`;

interface SplashScreenProps {
  onAnimationEnd?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onAnimationEnd }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setIsExiting(true), SPLASH_EXIT_DELAY_MS);
    const completeTimer = setTimeout(
      () => onAnimationEnd?.(),
      SPLASH_EXIT_DELAY_MS + SPLASH_EXIT_DURATION_MS,
    );

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onAnimationEnd]);

  return (
    <div className={`splash-container${isExiting ? ' splash-exit' : ''}`} role="status" aria-label="Loading Lumio">
      <style>{splashStyles}</style>
      <div className="splash-content">
        <img className="splash-logo" src="/lumio.svg" alt="" width="68" height="68" />
        <h1 className="splash-name">Lumio</h1>
        <p className="splash-tagline">Illuminate Your Ideas</p>
        <div className="splash-loading" aria-hidden="true">
          <span className="splash-track" />
          <span>Preparing your workspace</span>
        </div>
      </div>
    </div>
  );
};
