import React, { useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { UpdateBanner } from '../components/shell/UpdateBanner';
import { ThemePicker } from '../components/modals/ThemePicker';
import HelpModal from '../components/modals/HelpModal';
import { CommandPalette } from '../components/modals/CommandPalette';
import { ToastContainer } from '../components/ui/Toast';
import { useCanvasStore } from '../store/canvasStore';
import { useTheme } from '../hooks/useTheme';
import { useUpdater } from '../hooks/useUpdater';
import { ensureProjectsDir, checkOldProjectMigration } from '../utils/projectDir';
import { AppShell } from '../app/AppShell';

interface ProjectShellProps {
  children: React.ReactNode;
}

export const ProjectShell: React.FC<ProjectShellProps> = ({ children }) => {
  const {
    setIsAppReady,
    addToast
  } = useCanvasStore();

  const updater = useUpdater();
  useTheme();

  useEffect(() => {
    const initApp = async () => {
      try {
        await ensureProjectsDir();
        const hasCheckedMigration = localStorage.getItem('lumio-migration-checked');
        if (!hasCheckedMigration) {
          if (await checkOldProjectMigration()) {
            addToast("Your projects folder has moved to ~/Lumio", "info");
          }
          localStorage.setItem('lumio-migration-checked', 'true');
        }
      } catch (error) {
        console.error('Failed to initialize projects directory:', error);
      }

      setIsAppReady(true);

      try {
        const win = getCurrentWindow();
        await win.show();
      } catch (error) {
        console.error('Failed to show window:', error);
      }
    };

    initApp();
  }, [setIsAppReady, addToast]);

  return (
    <ReactFlowProvider>
      <AppShell>
        {updater.updateAvailable && !updater.isDismissed && (
          <UpdateBanner
            updateAvailable={updater.updateAvailable}
            updateInfo={updater.updateInfo}
            isDownloading={updater.isDownloading}
            downloadProgress={updater.downloadProgress}
            installUpdate={updater.installUpdate}
            onDismiss={() => updater.setIsDismissed(true)}
          />
        )}

        <div className="w-full h-full relative overflow-hidden">
          {children}
        </div>

        <ThemePicker />
        <HelpModal />
        <CommandPalette />
        <ToastContainer />
      </AppShell>
    </ReactFlowProvider>
  );
};
