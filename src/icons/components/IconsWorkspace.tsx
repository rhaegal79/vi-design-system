import { IconExplorerProvider } from '../context/IconExplorerContext';
import { IconGrid } from './IconGrid';
import { IconPreviewModal } from './IconPreviewModal';
import { OtherAssetModal } from './OtherAssetModal';

interface IconsWorkspaceProps {
  scheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNotify: (msg: string) => void;
}

export function IconsWorkspace({ scheme, onToggleTheme, onNotify }: IconsWorkspaceProps) {
  return (
    <div className="vi-icons-scope">
      <IconExplorerProvider
        scheme={scheme}
        onToggleTheme={onToggleTheme}
        onNotify={onNotify}
      >
        <IconGrid />
        <IconPreviewModal />
        <OtherAssetModal />
      </IconExplorerProvider>
    </div>
  );
}
