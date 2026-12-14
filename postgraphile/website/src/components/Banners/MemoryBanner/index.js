import ReleaseBanner from "@site/src/components/Banners/ReleaseBanner";
import memoryImage from "@site/static/img/memory2.png";

import styles from "./styles.module.css";

export const fundingUrl = "https://github.com/sponsors/benjie";
export const contactUrl =
  "mailto:team@graphile.com?subject=PostGraphile%20memory%20crowdfund";

export default function MemoryBanner() {
  return (
    <ReleaseBanner
      title={
        <>
          Less memory. Faster startup.
          <br />
          Lower running costs.
        </>
      }
      image={<img src={memoryImage} alt="Join the crowdfund" />}
      primaryLink={fundingUrl}
      primaryButtonText="Contribute funding"
      secondaryLink={contactUrl}
      secondaryButtonText="Discuss corporate funding"
    >
      <p className={styles.lead}>
        Invest in the open-source software your business relies on. Help us
        dedicate more development time to improving PostGraphile and Gra
        <em>fast</em>.
      </p>
      <p>
        Lower latency. Higher Throughput. Cheaper infrastructure. Cost savings.
      </p>
    </ReleaseBanner>
  );
}
