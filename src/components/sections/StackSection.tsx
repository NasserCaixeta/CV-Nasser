import { TechIcon } from "@/components/ui/TechIcon";
import { getStackByCategory } from "@/data/stack";
import { Dictionary } from "@/i18n/getDictionary";

export function StackSection({ dictionary }: { dictionary: Dictionary }) {
  const { stack } = dictionary;

  return (
    <section id="stack" className="panel">
      <div className="wrap r">
        <div className="card" style={{ flex: "0 1 640px" }}>
          <p className="k cy">{stack.kicker}</p>
          <h2>{stack.title}</h2>
          <div className="stack-groups">
            {stack.categories.map((category) => (
              <div key={category.key}>
                <h3>{category.title}</h3>
                <ul className="chips">
                  {getStackByCategory(category.key).map((tech) => (
                    <li key={tech.name}>
                      <TechIcon name={tech.name} icon={tech.icon} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
