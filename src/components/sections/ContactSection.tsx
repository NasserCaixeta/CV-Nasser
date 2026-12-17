import { Dictionary } from "@/i18n/getDictionary";

export function ContactSection({ dictionary }: { dictionary: Dictionary }) {
  const { contact, personal, footer } = dictionary;

  return (
    <section id="contact" className="panel">
      <div className="wrap c">
        <div className="card contact-card">
          <p className="k">{contact.kicker}</p>
          <h2 className="contact-title">{contact.title}</h2>
          <p className="contact-sub">{contact.subtitle}</p>
          <a className="mail" href={`mailto:${personal.email}`}>
            {personal.email}
          </a>
          <div className="btns center">
            <a className="btn" href={personal.linkedin} target="_blank" rel="noopener noreferrer">
              LINKEDIN ↗
            </a>
            <a className="btn o" href={personal.github} target="_blank" rel="noopener noreferrer">
              GITHUB ↗
            </a>
          </div>
          <p className="foot">
            © {new Date().getFullYear()} {personal.name} · {footer.builtWith}
          </p>
          <p className="foot credits">{footer.credits}</p>
        </div>
      </div>
    </section>
  );
}
