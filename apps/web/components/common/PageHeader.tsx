interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <>
      <h1 className="mb-2 font-serif text-3xl font-bold">{title}</h1>
      {description && (
        <p className="text-secondary mb-8 font-serif text-base font-semibold">{description}</p>
      )}
    </>
  );
}
