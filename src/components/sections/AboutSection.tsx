import Image from "next/image";
import { Dictionary } from "@/i18n/getDictionary";

export function AboutSection({ dictionary }: { dictionary: Dictionary }) {
  const { about, personal } = dictionary;

  return (
    <section id="about" className="panel">
      <div className="wrap r">
        <div className="card" style={{ flex: "0 1 600px" }}>
          <Image
            className="portrait"
            src="/images/Foto profissional minha.png"
            alt={personal.name}
            width={112}
            height={112}
          />
          <p className="k">{about.kicker}</p>
          <h2>{about.title}</h2>
          {personal.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="tags">
            {personal.highlights.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
