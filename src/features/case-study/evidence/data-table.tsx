import type { Evidence } from '@/lib/content';
import styles from './data-table.module.css';

type Props = Pick<Extract<Evidence, { type: 'table' }>, 'columns' | 'rows'>;
type Cell = Props['rows'][number][number];

function Value({ cell }: { cell: Cell }) {
  if (cell === null) return <span className={styles.gap} />;
  if (typeof cell === 'string') return cell;
  return (
    <span className={styles.mark} data-tone={cell.tone}>
      {cell.text}
    </span>
  );
}

export function DataTable({ columns, rows }: Props) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, column) => (
              <td key={columns[column]}>
                <Value cell={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
