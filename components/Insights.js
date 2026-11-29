import { summarize } from "@/lib/analysis";
import { full } from "@/lib/format";

export default function Insights({ insights, indicatorLabel }) {
  const { items, leader } = insights;
  return (
    <section className="insights" aria-label="Insights">
      <h3>Insights</h3>
      {leader && items.filter((i) => i.enough).length > 1 && (
        <p><strong>{leader.name}</strong> has the highest latest value ({full(leader.lastValue)}, {leader.lastYear}).</p>
      )}
      <ul>
        {items.map((i) => (
          <li key={i.code}>
            {summarize(i, indicatorLabel)}
            {i.enough && i.biggest && (
              <> Biggest yearly change: {i.biggest.changePct >= 0 ? "+" : ""}{i.biggest.changePct.toFixed(1)}% in {i.biggest.year}.</>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
