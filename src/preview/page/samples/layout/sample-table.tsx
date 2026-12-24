import type { ReactNode } from "react"

interface SampleTableProps<TRow extends string, TColumn extends string> {
  /** For screen readers. */
  readonly label: string
  /** What the names of the rows are, such as "Variant". */
  readonly rowKind: string
  readonly rows: ReadonlyArray<TRow>
  readonly columnKind: string
  readonly columns: ReadonlyArray<TColumn>
  /**
   * What tests and `install-test` find a cell by, such as "button/outline/lg".
   * A cell that shows a state has the state at the end. The name is not on the
   * sample itself, because a class could react to it.
   */
  readonly nameOf: (row: TRow, column: TColumn) => string
  readonly renderSample: (row: TRow, column: TColumn) => ReactNode
  readonly className?: string
}

const LABEL = "text-left text-xs font-normal text-muted-foreground"

/** A table with a sample in each cell. */
export function SampleTable<TRow extends string, TColumn extends string>({
  label,
  rowKind,
  rows,
  columnKind,
  columns,
  nameOf,
  renderSample,
  className,
}: SampleTableProps<TRow, TColumn>) {
  return (
    <table className={className}>
      <caption className="sr-only">{label}</caption>
      <thead>
        <tr>
          <td />
          <th scope="colgroup" colSpan={columns.length} className={LABEL}>
            <span className="px-2">{columnKind}</span>
          </th>
        </tr>
        <tr>
          <th scope="col" className={LABEL}>
            {rowKind}
          </th>
          {columns.map((column) => (
            <th
              key={column}
              scope="col"
              className={`${LABEL} px-2 py-1 whitespace-nowrap`}
            >
              {inWords(column)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row}>
            <th scope="row" className={`${LABEL} pr-4 whitespace-nowrap`}>
              {inWords(row)}
            </th>
            {columns.map((column) => (
              <td
                key={column}
                data-sample={nameOf(row, column)}
                className="p-2"
              >
                {renderSample(row, column)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** "icon-xs" is "icon xs", as in the editor's panel. */
function inWords(name: string): string {
  return name.replaceAll("-", " ")
}
