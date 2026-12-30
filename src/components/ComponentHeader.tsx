import { SegmentedControl } from './SegmentedControl';

export type DocPage =
  | 'colors'
  | 'typography'
  | 'spacing-radius-grids'
  | 'foundation-icons'
  | 'badges'
  | 'buttons'
  | 'button-groups'
  | 'inputs'
  | 'checkboxes'
  | 'toggles'
  | 'breadcrumbs'
  | 'progress-sliders'
  | 'tags-chips'
  | 'tooltips'
  | 'avatars'
  | 'dropdowns'
  | 'scroll-fields'
  | 'snackbars-toasts'
  | 'tables';

export interface ComponentSubNavProps {
  page: DocPage;
  onPageChange: (page: DocPage) => void;
}

export function ComponentSubNav({ page, onPageChange }: ComponentSubNavProps) {
  return (
    <div className="component-subnav" aria-label="Component pages navigation">
      <div className="component-subnav-inner">
        <SegmentedControl
          id="header-nav"
          role="tablist"
          ariaLabel="Component pages"
          className="header-nav-tabs"
          options={[
            { value: 'buttons', label: 'Buttons' },
            { value: 'button-groups', label: 'Button Groups' },
            { value: 'inputs', label: 'Inputs' },
            { value: 'checkboxes', label: 'Checkboxes' },
            { value: 'toggles', label: 'Toggles' },
            { value: 'dropdowns', label: 'Dropdowns' },
            { value: 'breadcrumbs', label: 'Breadcrumbs' },
            { value: 'progress-sliders', label: 'Progress & Sliders' },
            { value: 'tags-chips', label: 'Tags & Chips' },
            { value: 'tooltips', label: 'Tooltips' },
            { value: 'avatars', label: 'Avatars' },
            { value: 'scroll-fields', label: 'Scroll Fields' },
            { value: 'snackbars-toasts', label: 'Snackbars & Toasts' }
          ]}
          value={page}
          onChange={onPageChange}
        />
      </div>
    </div>
  );
}
