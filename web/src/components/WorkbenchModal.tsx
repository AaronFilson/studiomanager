import { type ReactNode, useEffect, useId } from 'react';

import { Icon } from './Icons';

interface WorkbenchModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  drawer?: boolean;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Accessible modal or slide-over drawer used in Workbench (Variant B) so forms open on demand
 * instead of stacking open on every page.
 */
export function WorkbenchModal({
  open,
  title,
  subtitle,
  drawer = false,
  wide = false,
  onClose,
  children,
}: WorkbenchModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={drawer ? 'wb-backdrop wb-backdrop-drawer' : 'wb-backdrop'}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={drawer ? 'wb-panel wb-panel-drawer' : wide ? 'wb-panel wb-panel-wide' : 'wb-panel'}
      >
        <div className="wb-panel-header">
          <div>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p className="badge">{subtitle}</p>}
          </div>
          <button type="button" className="wb-icon-btn" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="wb-panel-body stack">{children}</div>
      </div>
    </div>
  );
}
