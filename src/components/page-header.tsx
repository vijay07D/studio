type PageHeaderProps = {
  title: string;
  description?: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="space-y-1">
      <h1 className="font-headline text-3xl font-black tracking-tight text-foreground">
        {title}
      </h1>
      {description && (
        <p className="text-sm font-medium text-muted-foreground tracking-tight">
          {description}
        </p>
      )}
    </div>
  );
}