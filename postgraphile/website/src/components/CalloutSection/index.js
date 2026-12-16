import Link from "@docusaurus/Link";
import styles from "@site/src/components/CalloutSection/styles.module.css";
import clsx from "clsx";
import React from "react";

export default function CalloutContent({
  title,
  body,
  link,
  buttonText,
  secondaryLink,
  secondaryButtonText,
  children,
  className,
  headingId,
}) {
  return (
    <section className={className} aria-labelledby={headingId}>
      <div className={clsx("container margin-vert--lg", styles.calloutSection)}>
        <div className={clsx("col col--6 padding-vert--md", styles.inner)}>
          <h2 id={headingId} className={styles.header}>
            {title}
          </h2>
          <p>{body}</p>
          {children ?? (
            <div className={styles.buttons}>
              <Link
                className={clsx(
                  "button button--primary button--lg",
                  styles.button,
                )}
                to={link}
              >
                {buttonText}
              </Link>
              {secondaryLink != null && secondaryButtonText != null && (
                <Link
                  className={clsx(
                    "button button--outline button--primary button--lg",
                    styles.button,
                    styles.secondaryButton,
                  )}
                  to={secondaryLink}
                >
                  {secondaryButtonText}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
