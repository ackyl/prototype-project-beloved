import { deathById, UNCATALOGUED } from "../game/data/deaths";
import { TRAITS, type TraitId } from "../game/data/traits";
import type { LastDeath } from "../game/state";
import { BodySprite } from "./BodySprite";

/** The property panel: name, the body itself, and one short sentence. */
export function PropertyNote({ trait, isNew }: { trait: TraitId; isNew: boolean }) {
  const t = TRAITS[trait];
  return (
    <div className={`property${isNew ? " new" : ""}`}>
      <BodySprite trait={trait} scale={2} />
      <p>
        <span className="property-top">{isNew ? "New body property" : "Remains"}</span>
        <b>{t.name}</b>
        {isNew ? <span className="property-line">{t.line}</span> : null}
      </p>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(3, "0");
export const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

/** A defect report, filed by the defect. */
export function DeathCard({ death }: { death: LastDeath }) {
  const def = death.id ? deathById[death.id] : null,
    { name, joke, note, verdict } = def ?? UNCATALOGUED;
  return (
    <div className={`death-card${death.isNew ? " new" : ""}`} role="status">
      <p className="card-top">
        <span>Run {pad(death.attempt)}</span>
        {!def ? (
          <b className="badge repeat">Not logged</b>
        ) : death.isNew ? (
          <b className="badge">New defect</b>
        ) : (
          <b className="badge repeat">Repeat ×{death.count}</b>
        )}
      </p>
      <h2>
        {def ? <span className="num">#{def.n}</span> : null}
        {name}
      </h2>
      <p className="joke">{joke}</p>
      <dl className="report">
        <div>
          <dt>Severity</dt>
          <dd>{def && death.isNew ? <b className="stars" aria-label={`${def.stars} out of 5`}>{stars(def.stars)}</b> : "Fatal, again"}</dd>
        </div>
        <div>
          <dt>Notes</dt>
          <dd>{note}</dd>
        </div>
      </dl>
      <p className="verdict">
        <span>Closed:</span> {verdict}
      </p>
      {death.trait ? <PropertyNote trait={death.trait} isNew={death.traitNew} /> : null}
      {death.bonus.map((id) => (
        <p className="bonus" key={id}>
          Also filed: #{deathById[id].n} {deathById[id].name}
        </p>
      ))}
    </div>
  );
}
