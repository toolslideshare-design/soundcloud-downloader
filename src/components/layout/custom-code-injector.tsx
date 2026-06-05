type CustomCodeInjectorProps = {
  html: string;
  target: "head" | "body";
};

export function CustomCodeInjector({ html, target }: CustomCodeInjectorProps) {
  const trimmed = html.trim();
  if (!trimmed) {
    return null;
  }

  const payload = JSON.stringify(trimmed);

  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `(function(){var c=${payload};var p=document.createElement("div");p.innerHTML=c;while(p.firstChild){document.${target}.appendChild(p.firstChild);}})();`,
      }}
    />
  );
}
