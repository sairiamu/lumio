import React, { useState, useEffect, useCallback } from "react";
import ReactDOM from "react-dom/client";
import { ReactFlowProvider } from "@xyflow/react";
import App, { markSplashAsShown } from "./App";
import { Dashboard } from "./pages/Dashboard";
import { SplashScreen } from "./components/shell/SplashScreen";
import { ensureProjectsDir } from "./utils/projectDir";
import { getCurrentWindow } from "@tauri-apps/api/window";
import "./index.css";

const V2Shell: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [projectSelected, setProjectSelected] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      try {
        await ensureProjectsDir();
        const win = getCurrentWindow();
        await win.show();
      } catch (error) {
        console.error("V2Shell Init Error:", error);
      }
    };
    initApp();
  }, []);

  const handleSplashEnd = useCallback(() => {
    setShowSplash(false);
    markSplashAsShown();
  }, []);

  if (showSplash) {
    return <SplashScreen onAnimationEnd={handleSplashEnd} />;
  }

  if (!projectSelected) {
    return <Dashboard onProjectSelected={() => setProjectSelected(true)} />;
  }

  return <App />;
};

const Main: React.FC = () => {
  return (
    <ReactFlowProvider>
      <V2Shell />
    </ReactFlowProvider>
  );
};

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(<Main />);
}
