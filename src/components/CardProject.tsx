import { IoStarSharp } from "react-icons/io5";
import { FaCodeFork } from "react-icons/fa6";

interface ICardProjectProps {
  name: string;
  html_url: string;
  description: string | null;
  visibility: string;
  stargazers_count: number;
  language: string | null;
  forks_count: number;
  homepage: string | null;
  pushed_at: string | null;
}

const CardProject = ({
  name,
  html_url,
  description,
  visibility,
  stargazers_count,
  language,
  forks_count,
  homepage,
  pushed_at,
}: ICardProjectProps) => {
  // Cada linguagem principal do projeto tem um dot ao lado com a cor específica
  const languageColors: Record<string, string> = {
    html: "#E34F26",
    javascript: "#F7DF1E",
    css: "#1572B6",
    typescript: "#3178C6",
    php: "#777BB4",
  };

  // Transforma o tempo de ultima modificação em "Atualizado há x dias/meses/anos"
  const getTimeAgo = (date: string | null): string => {
    if (!date) return "sem atualização";

    const now = new Date();
    const updatedAt = new Date(date);

    const diffInSeconds = Math.floor(
      (now.getTime() - updatedAt.getTime()) / 1000,
    );

    const formatter = new Intl.RelativeTimeFormat("pt-BR", {
      numeric: "always",
    });

    const units = [
      { unit: "year", seconds: 31536000 },
      { unit: "month", seconds: 2592000 },
      { unit: "day", seconds: 86400 },
      { unit: "hour", seconds: 3600 },
      { unit: "minute", seconds: 60 },
      { unit: "second", seconds: 1 },
    ] as const;

    for (const { unit, seconds } of units) {
      const value = Math.floor(diffInSeconds / seconds);

      if (value >= 1) {
        return formatter.format(-value, unit);
      }
    }

    return "agora";
  };

  return (
    <div className="w-full min-w-0 h-full p-5 md:p-6 bg-white rounded-2xl flex flex-col border border-border">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {/* Nome do projeto */}
        <a
          href={html_url}
          target="_blank"
          className="min-w-0 flex-1 text-base text-accent font-bold [overflow-wrap:anywhere]"
        >
          {name}
        </a>

        {/* Visibilidade (Só exibe os projetos públicos - public) */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <span className="px-2 text-sm rounded-2xl text-muted-foreground border border-border">
            {visibility}
          </span>

          {/* Quantidade de estrelas */}
          <div className="px-3 py-1 flex gap-1 items-center border border-border text-foreground text-xs rounded-md whitespace-nowrap">
            <IoStarSharp />
            <span>Star {stargazers_count}</span>
          </div>
        </div>
      </div>

      {/* Descrição */}
      <p className="my-2 text-sm text-muted-foreground break-words [overflow-wrap:anywhere]">
        {description || "Sem descrição disponível."}
      </p>

      {/* Informações (linguagem, estrelas e forks) */}
      <div className="mt-4 flex flex-wrap gap-6 items-center text-xs text-muted-foreground">
        <div className="flex gap-1 items-center">
          {/* Dot colorido de acordo com a linguagem */}
          <div
            className="w-3 h-3 rounded-full shrink-0"
            style={{
              backgroundColor:
                languageColors[language?.toLowerCase() ?? ""] ?? "#94A3B8",
            }}
          />

          {/* Linguagem principal do projeto */}
          <p>{language ?? "Não identificada"}</p>
        </div>

        {/* Quantidade de estrelas */}
        <div className="flex gap-1 items-center">
          <IoStarSharp />
          <p>{stargazers_count}</p>
        </div>

        {/* Quantidade de forks */}
        <div className="flex gap-1 items-center">
          <FaCodeFork />
          <p>{forks_count}</p>
        </div>
      </div>

      {/* Homepage e atualização */}
      <div className="mt-2 flex flex-wrap justify-between items-center gap-2 text-xs">
        {homepage ? (
          <a
            href={homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent max-w-full truncate"
          >
            {homepage?.replace(/^https?:\/\/(www\.)?/, "").slice(0, 20)}...
          </a>
        ) : (
          <span />
        )}

        <p className="text-muted-foreground whitespace-nowrap">
          atualizado {getTimeAgo(pushed_at)}
        </p>
      </div>
    </div>
  );
};

export default CardProject;
