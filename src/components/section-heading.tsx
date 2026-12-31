type Props = {
  id: string;
  heading: string;
  intro: string;
  className?: string;
  introClassName?: string;
};

/** The large heading of a section, with the line that says what is in it. */
export function SectionHeading(props: Props) {
  const { id, heading, intro, className = '', introClassName = '' } = props;

  return (
    <div className={className}>
      <h2
        id={id}
        className="text-[3.5rem] display leading-[0.94] md:text-[clamp(4.5rem,7.4vw,6.75rem)]"
      >
        {heading}
      </h2>
      <p className={`text-lg leading-[1.4] font-medium md:text-[1.3125rem] ${introClassName}`}>
        {intro}
      </p>
    </div>
  );
}
