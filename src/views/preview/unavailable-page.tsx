import Notice from "./notice";

export default function UnavailablePage({ path }: { path: string }) {
  return (
    <Notice
      title="This page can’t load right now"
      description="Something went wrong on our side. Try again in a moment."
    >
      <a href={path} className="v-btn-primary">
        Try again
      </a>
    </Notice>
  );
}
