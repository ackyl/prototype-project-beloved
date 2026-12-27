import { useEffect, useRef, useState } from "react";
import { SceneArt } from "./SceneArt";

export function HowToPlay({ play, skip }: { play: () => void; skip: () => void }) {
  const [showControls, setShowControls] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [showControls]);

  return (
    <section className={showControls ? "dialog guide" : "dialog guide welcome"} role="dialog" aria-modal="true" aria-labelledby="guide-title">
      {!showControls && <SceneArt kind="question" className="cover" label="A small robot in a tall brass helmet, sitting on striped ground and reading its work order." />}
      <header className="guide-header">
        <div>
          {showControls && <p className="eyebrow">Project Beloved</p>}
          <h2 id="guide-title" ref={title} tabIndex={-1} data-dialog-focus>
            {showControls ? "How to Play" : "Work Order"}
          </h2>
        </div>
        <button className="guide-secondary" type="button" onClick={skip}>Skip</button>
      </header>
      {showControls ? (
        <div className="guide-content" key="controls" role="region" aria-label="Controls" tabIndex={0}>
          <p>
            There are 25 defects around the block. You find each one by dying of it. Some leave a body that can still
            do something. Stack, throw and reuse your old selves to reach new places. If you get stuck, ask Rook.
          </p>
          <dl className="guide-controls">
            <div><dt><span className="guide-key"><kbd>←</kbd> <kbd>→</kbd></span><span className="guide-touch">Joystick</span></dt><dd>Walk</dd></div>
            <div><dt><kbd className="guide-key">↑</kbd><span className="guide-touch">Jump</span></dt><dd>Jump<span className="guide-key">, or climb a nearby ladder</span></dd></div>
            <div><dt><kbd className="guide-key">↓</kbd><span className="guide-touch">Stick up / down</span></dt><dd><span className="guide-touch">Climb a ladder, or d</span><span className="guide-key">Climb down or d</span>rop through a platform</dd></div>
            <div>
              <dt><kbd className="guide-key">E</kbd><span className="guide-touch">Use</span></dt>
              <dd>Talk to colleagues or use objects</dd>
            </div>
            <div>
              <dt><kbd className="guide-key">Q</kbd><span className="guide-touch">Grab / Throw</span></dt>
              <dd>Pick up an object or throw what you’re carrying</dd>
            </div>
          </dl>
          <p className="guide-tip">
            Hold <span className="guide-key">↑</span><span className="guide-touch">the stick up</span> while throwing to aim high, or <span className="guide-key">↓</span><span className="guide-touch">down</span> to set the object down.
          </p>
          <p className="guide-tip">
            Open the Defect Board<span className="guide-key"> with <kbd>Tab</kbd></span> to see what you’ve filed. None of it gets fixed.
          </p>
        </div>
      ) : (
        <div className="guide-content" key="premise" role="region" aria-label="Premise" tabIndex={0}>
          <p>You’re a quality assurance unit. The work order says to <strong>test the block until something fails</strong>. So far, it’s always you.</p>
          <p>The replicator prints a replacement each time. You keep the memories. The block keeps the bodies.</p>
          <p>The order is addressed to “Beloved”. It isn’t signed. The handwriting looks like yours.</p>
        </div>
      )}
      <footer className="guide-footer">
        {showControls && (
          <button className="guide-secondary" type="button" onClick={() => setShowControls(false)}>Back</button>
        )}
        <button
          className="text-button guide-continue"
          type="button"
          onClick={showControls ? play : () => setShowControls(true)}
        >
          {showControls ? "Clock in" : "How to play →"}
        </button>
      </footer>
    </section>
  );
}
