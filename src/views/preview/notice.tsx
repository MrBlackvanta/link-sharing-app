type NoticeProps = React.PropsWithChildren<{
  title: string;
  description: string;
}>;

export default function Notice({ title, description, children }: NoticeProps) {
  return (
    <div className="space-y-6 text-center">
      <div className="space-y-2">
        <h1 className="text-title-sm">{title}</h1>
        <p className="text-grey">{description}</p>
      </div>
      {children}
    </div>
  );
}
