import { Dictionary } from "@/i18n/getDictionary";

export function HeroSection({ dictionary }: { dictionary: Dictionary }) {
  const { hero, personal } = dictionary;
  const [first, ...rest] = personal.name.split(" ");

  return (
    <section id="top" className="panel">
      <div className="wrap">
        <div className="card" style={{ flex: "0 1 600px" }}>
          <p className="k cy">{hero.tagline}</p>
          <h1>
            {first}
            <br />
            {rest.join(" ")}
          </h1>
          <p className="lead">{personal.subtitle}</p>
          <div className="btns">
            <a className="btn" href="#about">
              {hero.enterCta}
            </a>
            <a className="btn o" href={personal.github} target="_blank" rel="noopener noreferrer">
              GITHUB ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
