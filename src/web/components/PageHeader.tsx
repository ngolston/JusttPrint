import type { ReactNode } from 'react';

/**
 * The top of every page, always laid out the same way: the title (with a count beside it), one
 * line on what the page is for, and the page's buttons on the right, the main one last.
 */
export function PageHeader({
  title,
  count,
  description,
  actions,
  titleId,
  children
}: {
  title: ReactNode;
  /** A short figure beside the title ("16 tags"); left out while it loads. */
  count?: ReactNode;
  /** What the page is for, in one sentence. */
  description?: ReactNode;
  actions?: ReactNode;
  titleId?: string;
  /** Anything else under the description. */
  children?: ReactNode;
}) {
  return (
    <header className="jp-page__header">
      <div className="jp-page__heading">
        <div className="jp-page__title-row">
          <h1 className="jp-page-title" id={titleId}>
            {title}
          </h1>
          {count ? <span className="jp-page__count">{count}</span> : null}
        </div>
        {description && <p className="jp-meta jp-page__description">{description}</p>}
        {children}
      </div>
      {actions && <div className="jp-page__actions">{actions}</div>}
    </header>
  );
}
