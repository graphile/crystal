import ReleaseBanner from "@site/src/components/Banners/ReleaseBanner";
import memoryImage from "@site/static/img/crowdfund/memory/memory.png";

import styles from "./styles.module.css";

export const fundingUrl =
  "https://github.com/sponsors/benjie?metadata_campaign=memory-crowdfund&metadata_source=postgraphile";
export const contactUrl = "/contact/";

export default function MemoryBanner({
  primaryLink = fundingUrl,
  primaryButtonText = "Contribute via GitHub Sponsors",
  secondaryLink = contactUrl,
  secondaryButtonText = "Discuss corporate funding",
}) {
  return (
    <ReleaseBanner
      title={
        <>
          Making PostGraphile faster
          <br />
          and more memory-efficient
        </>
      }
      image={
        <img
          src={memoryImage}
          alt="Join the crowdfund"
          style={{ width: "100%", maxWidth: "100%" }}
        />
      }
      primaryLink={primaryLink}
      primaryButtonText={primaryButtonText}
      secondaryLink={secondaryLink}
      secondaryButtonText={secondaryButtonText}
    >
      <p className={styles.lead}>
        Invest in the open-source software your business relies on. Help us
        dedicate more development time to improving PostGraphile and Gra
        <em>fast</em>.
      </p>
    </ReleaseBanner>
  );
}
