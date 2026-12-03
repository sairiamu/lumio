import React, { useState } from 'react';
import { ProjectShell } from './pages/ProjectShell';
import { ElementalSketch } from './pages/ElementalSketch';
import { SplashScreen } from './components/shell/SplashScreen';

// Prevents splash from showing on hot reloads
let hasShownSplash = false;

export const markSplashAsShown = () => {
  hasShownSplash = true;
};

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(!hasShownSplash);

  const handleSplashEnd = () => {
    setShowSplash(false);
    hasShownSplash = true;
  };

  return (
    <ProjectShell>
      <ElementalSketch />
      {showSplash && <SplashScreen onAnimationEnd={handleSplashEnd} />}
    </ProjectShell>
  );
};

export default App;
