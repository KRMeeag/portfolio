type Props = { records: { title: string; detail: string; when: string }[] };

/** Roles and awards: what, where and when. */
export function RecordList({ records }: Props) {
  return (
    <ul className="mt-2 divide-y-[1.5px] divide-line">
      {records.map(({ title, detail, when }) => (
        <li
          key={`${title} ${detail}`}
          className="grid items-baseline gap-x-6 gap-y-0.5 py-3.75 md:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div>
            <h3 className="text-[1.1875rem] leading-[1.3] font-[750]">{title}</h3>
            <p className="font-medium text-soft">{detail}</p>
          </div>
          <span className="text-base font-semibold whitespace-nowrap text-soft tabular-nums">
            {when}
          </span>
        </li>
      ))}
    </ul>
  );
}
