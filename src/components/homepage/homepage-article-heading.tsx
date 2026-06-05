import { cn } from "@/lib/utils";

type HomepageArticleHeadingProps = {
  level: "h1" | "h2" | "h3" | "h4";
  content: string;
  id?: string;
  className?: string;
};

export function HomepageArticleHeading({
  level,
  content,
  id,
  className,
}: HomepageArticleHeadingProps) {
  const classNames = cn(
    level === "h1" && "homepage-article-h1",
    level === "h2" && "homepage-article-h2",
    level === "h3" && "homepage-article-h3",
    level === "h4" && "homepage-article-h4",
    className,
  );

  if (level === "h1") {
    return (
      <h1 id={id} className={classNames}>
        {content}
      </h1>
    );
  }

  if (level === "h2") {
    return (
      <h2 id={id} className={classNames}>
        {content}
      </h2>
    );
  }

  if (level === "h3") {
    return (
      <h3 id={id} className={classNames}>
        {content}
      </h3>
    );
  }

  return (
    <h4 id={id} className={classNames}>
      {content}
    </h4>
  );
}
