type PageIntroProps = {
  title: string;
  description: string;
};

export default function PageIntro({ title, description }: PageIntroProps) {
  return (
    <div className="space-y-2">
      <h1 className="text-title-sm md:text-title">{title}</h1>
      <p className="text-grey">{description}</p>
    </div>
  );
}
