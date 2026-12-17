import Container from "./Container";
import { IoStarSharp } from "react-icons/io5";
import { FaCodeFork } from "react-icons/fa6";

interface ICardProjectProps {
  name: string;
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
  description,
  visibility,
  stargazers_count,
  language,
  forks_count,
  homepage,
  pushed_at,
}: ICardProjectProps) => {
  const languageColors: Record<string, string> = {
    html: "#E34F26",
    javascript: "#F7DF1E",
    css: "#1572B6",
    typescript: "#3178C6",
    php: "#777BB4",
  };

  const getTimeAgo = (date: string | null): string => {
    if (!date) return "Sem atualização";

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
    <Container>
      <div className="p-6 my-4 bg-white rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <p className="text-base text-accent font-bold wrap-break-words min-w-0">
            {name}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 text-sm rounded-2xl text-muted-foreground border border-border">
              {visibility}
            </span>
            <div className="px-3 py-1 flex gap-1 items-center border border-border text-foreground text-xs rounded-md">
              <IoStarSharp />
              <span>Star {stargazers_count}</span>
            </div>
          </div>
        </div>

        <p className="my-2 text-sm text-muted-foreground">{description}</p>

        <div className="mt-4 flex gap-6 items-center text-xs text-muted-foreground">
          <div className="flex gap-1 items-center">
            <div
              className="w-3 h-3 rounded-full"
              style={{
                backgroundColor:
                  languageColors[language?.toLowerCase() ?? ""] ?? "#94A3B8",
              }}
            ></div>
            <p>{language}</p>
          </div>
          <div className="flex gap-1 items-center">
            <IoStarSharp />
            <p>{stargazers_count}</p>
          </div>
          <div className="flex gap-1 items-center">
            <FaCodeFork />
            <p>{forks_count}</p>
          </div>
        </div>

        <div className="mt-3 text-xs flex flex-wrap justify-between">
          {homepage && (
            <a href={homepage} target="_blank" className="text-accent">
              {homepage?.replace(/^https?:\/\/(www\.)?/, "").slice(0, 20)}...
            </a>
          )}
          <p className="text-muted-foreground">
            atualizado há {getTimeAgo(pushed_at)}
          </p>
        </div>
      </div>
    </Container>
  );
};

export default CardProject;
