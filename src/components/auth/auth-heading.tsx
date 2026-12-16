interface AuthHeadingProps {
  title: string;
  children?: React.ReactNode;
}

export function AuthHeading({ title, children }: AuthHeadingProps) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl tracking-display">{title}</h1>
      {children && <p className="mt-2 text-muted-foreground">{children}</p>}
    </div>
  );
}
