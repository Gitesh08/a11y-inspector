// Deliberate problems, plus correct code that must not be reported.
export function Sample({ items, onPick, ...rest }) {
  return (
    <section>
      <img src="/a.png" />
      <img src="/b.png" alt="" />
      <div className="card" onClick={() => onPick(items[0] > 2)}>Open</div>
      <div role="button" tabIndex={0} onClick={onPick} onKeyDown={(e) => e.key === 'Enter' && onPick()}>Fine</div>
      <button onClick={onPick}><svg viewBox="0 0 8 8"><path d="M0 0h8" /></svg></button>
      <button onClick={onPick} aria-label="Close"><svg viewBox="0 0 8 8" /></button>
      <button {...rest} />
      <button onClick={onPick}>{items.length} items</button>
      <input placeholder="Search" />
      <label htmlFor="q">Search</label>
      <input id="q" placeholder="Shoes" />
      <label>Email <input type="email" /></label>
      <span tabIndex={3}>Third</span>
      <a onClick={onPick}>Remove</a>
      <button className="outline-none">Bad focus</button>
      <button className="outline-none focus-visible:ring-2">Good focus</button>
    </section>
  );
}
