import Link from "@docusaurus/Link";
import clsx from "clsx";

import styles from "./styles.module.css";

// Supply an SVG or img element as image. Omit secondaryLink for one button.
export default function ReleaseBanner({
  title,
  image,
  primaryLink,
  primaryButtonText,
  secondaryLink,
  secondaryButtonText,
  children,
}) {
  return (
    <section className={styles.banner}>
      <div className="container">
        <div className={clsx("row", styles.bannerRow)}>
          <div className={clsx("col col--6", styles.inner, styles.image)}>
            {image}
          </div>
          <div className={clsx("col col--6", styles.inner)}>
            <h2 className={styles.header}>{title}</h2>
            {children}
            <div className={styles.buttons}>
              <Link
                className={clsx(
                  "button button--primary button--lg",
                  styles.button,
                )}
                to={primaryLink}
              >
                {primaryButtonText}
              </Link>
              {secondaryLink != null && (
                <Link
                  className={clsx(
                    "button button--primary button--outline button--lg",
                    styles.outlineButton,
                  )}
                  to={secondaryLink}
                >
                  {secondaryButtonText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
