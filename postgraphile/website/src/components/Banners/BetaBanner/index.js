import "@fortawesome/fontawesome-svg-core/styles.css";
import ReleaseBanner from "@site/src/components/Banners/ReleaseBanner";
import V5Image from "@site/static/img/celebration.svg";
import styles from "./styles.module.css";

import {
  faRocket,
  faEject,
  faMasksTheater,
  faSeedling,
  faPalette,
  faGears,
  faDumbbell,
} from "@fortawesome/free-solid-svg-icons"; // Import all solid icons.
import { FontAwesomeIcon as Icon } from "@fortawesome/react-fontawesome"; // Import the FontAwesomeIcon component.

export default function BetaBanner({
  primaryLink = "/news/2025-10-28-v5-release-candidate/",
}) {
  return (
    <ReleaseBanner
      title="PostGraphile V5 is here!"
      image={<V5Image title="Fireworks and celebration" />}
      primaryLink={primaryLink}
      primaryButtonText="And more — see the announcement!"
      secondaryLink="/postgraphile/5/migrating-from-v4/"
      secondaryButtonText={<>V4&rarr;V5 Migration Guide</>}
    >
      <ul className={styles.features}>
        <li>
          <a href="/postgraphile/5/grafast-for-postgraphile-users">
            <Icon icon={faRocket} size="lg" />
            Gra<em>fast</em> engine reduces database load
          </a>
        </li>
        <li>
          <a href="/postgraphile/5/exporting-schema">
            <Icon icon={faEject} size="lg" />
            &ldquo;Eject&rdquo; function for evolution and serverless
          </a>
        </li>
        <li>
          <a href="/postgraphile/5/polymorphism">
            <Icon icon={faMasksTheater} size="lg" />
            Abstract types (interfaces and unions)
          </a>
        </li>
        <li>
          <a href="/postgraphile/5/extend-schema">
            <Icon icon={faSeedling} size="lg" />
            Simpler, smoother and safer <tt>extendSchema()</tt>
          </a>
        </li>
        <li>
          <a href="/postgraphile/5/customization-overview">
            <Icon icon={faPalette} size="lg" />
            More customizable; make it your own!
          </a>
        </li>
        <li>
          <a href="/postgraphile/5/config/">
            <Icon icon={faGears} size="lg" />
            Overhauled configuration and plugin system
          </a>
        </li>
        <li>
          <a href="/postgraphile/5/requirements#typescript-v500-optional">
            <Icon icon={faDumbbell} size="lg" />
            Stronger types throughout; even plugins
          </a>
        </li>
      </ul>
    </ReleaseBanner>
  );
}
