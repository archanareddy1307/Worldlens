import { full } from "@/lib/format";

export default function DataTable({ rows, codes, names, caption, onDownload }) {
  return (
    <>
      <div className="tablehead">
        <h3>Yearly values</h3>
        <button className="secondary" onClick={onDownload}>Download CSV</button>
      </div>
      <div className="tablewrap" tabIndex={0} aria-label="Scrollable table of yearly values">
        <table>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr><th scope="col">Year</th>{codes.map((c) => <th scope="col" key={c}>{names[c] || c}</th>)}</tr>
          </thead>
          <tbody>
            {[...rows].reverse().map((r) => (
              <tr key={r.year}><th scope="row">{r.year}</th>{codes.map((c) => <td key={c}>{full(r[c])}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
