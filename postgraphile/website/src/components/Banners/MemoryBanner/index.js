import ReleaseBanner from "@site/src/components/Banners/ReleaseBanner";
import memoryImage from "@site/static/img/memory.png";

import styles from "./styles.module.css";

export const fundingUrl =
  "https://github.com/sponsors/benjie?metadata_campaign=memory-crowdfund&metadata_source=postgraphile";
export const contactUrl = "/contact/";

export default function MemoryBanner() {
  return (
    <ReleaseBanner
      title={
        <>
          Making PostGraphile faster
          <br />
          and more memory-efficient
        </>
      }
      image={<img src={memoryImage} alt="Join the crowdfund" />}
      primaryLink={fundingUrl}
      primaryButtonText="Contribute via GitHub Sponsors"
      secondaryLink={contactUrl}
      secondaryButtonText="Discuss corporate funding"
    >
      <p className={styles.lead}>
        Invest in the open-source software your business relies on. Help us
        dedicate more development time to improving PostGraphile and Gra
        <em>fast</em>.
      </p>
    </ReleaseBanner>
  );
}
