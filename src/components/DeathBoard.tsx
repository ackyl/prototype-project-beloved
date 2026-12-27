import { BOARD } from "../game/data/deaths";
import { TRAIT_ORDER, TRAITS } from "../game/data/traits";
import type { Game } from "../game/state";
import { Icon } from "./Icon";
import { stars } from "./DeathCard";
import { BodySprite } from "./BodySprite";

export function DeathBoard({ g, close }: { g: Game; close: () => void }) {
  const found = BOARD.filter((d) => g.board[d.id]).length;
  return (
    <div className="dialog board" role="dialog" aria-modal="true" aria-labelledby="board-title">
      <div className="dialog-head">
        <div>
          <h2 id="board-title">Defect Board</h2>
          <p className="micro">
            {found} of {BOARD.length} filed · 0 fixed · {g.attempts} {g.attempts === 1 ? "run" : "runs"}
            {g.carted ? ` · ${g.carted} of you disposed of by Bas` : ""}
          </p>
        </div>
        <button className="square" aria-label="Close Defect Board" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <section className="shelf" aria-labelledby="shelf-title">
        <h3 id="shelf-title">
          Reusable remains <span className="micro">{Object.keys(g.traits).length} of {TRAIT_ORDER.length} properties found</span>
        </h3>
        <ul>
          {TRAIT_ORDER.map((id) => {
            const t = TRAITS[id],
              found = g.traits[id];
            const count = g.bodies.filter((b) => b.trait === id).length;
            return (
              <li key={id} className={found ? "found" : "locked"}>
                <BodySprite trait={id} scale={2} dim={!found} />
                {found ? (
                  <>
                    <strong>{t.name}</strong>
                    <span className="line">{t.line}</span>
                    <span className="meta">
                      First: run {found.first} · {count} in the block
                    </span>
                  </>
                ) : (
                  <>
                    <strong>???</strong>
                    <span className="line">Some defects leave a body that can still do something.</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <h3 className="deaths-title">Defects</h3>
      <ol className="polaroids">
        {g.rebuilt ? (
          <li className="found withheld">
            <span className="num">#000</span>
            <strong>[ withheld ]</strong>
            <span className="joke">Reported by: you. Filed eleven years before you were installed.</span>
            <span className="verdict">Closed: do not reopen</span>
          </li>
        ) : null}
        {BOARD.map((d) => {
          const entry = g.board[d.id];
          return (
            <li key={d.id} className={entry ? "found" : "locked"}>
              <span className="num">#{d.n}</span>
              {entry ? (
                <>
                  <strong>{d.name}</strong>
                  <span className="joke">{d.joke}</span>
                  <span className="verdict">Closed: {d.verdict}</span>
                  <span className="meta">
                    <b className="stars">{stars(d.stars)}</b> ×{entry.count}
                    {d.trait ? <span className="leaves"> · leaves {TRAITS[d.trait].name.toLowerCase()}</span> : null}
                  </span>
                </>
              ) : (
                <>
                  <strong>{d.secret ? "Off the test plan" : "Untested"}</strong>
                  <span className="hint">Rook: “{d.hint}”</span>
                  {d.corpses ? <span className="meta">Needs old bodies</span> : null}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
