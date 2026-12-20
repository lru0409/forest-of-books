interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold">{title}</h1>
      {description && <p className="text-secondary mb-8 text-base">{description}</p>}
    </>
  );
}
