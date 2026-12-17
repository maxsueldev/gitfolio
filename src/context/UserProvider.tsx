import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { UserContext } from "./UserContext";
import type { ILanguage } from "../interface/ILanguage";

const GITHUB_API_URL = "https://api.github.com";
const DEFAULT_USERNAME = "maxsueldev";

class GitHubApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "GitHubApiError";
  }
}

const getErrorMessage = (error: unknown) => {
  if (error instanceof GitHubApiError) {
    if (error.status === 404) return "Usuário não encontrado";
    if (error.status === 403) return "Limite da API do GitHub atingido";
    return `Falha ao buscar dados do GitHub (${error.status})`;
  }

  return "Não foi possível conectar ao GitHub";
};

export interface IUserContext {
  loading: boolean;
  error: string;
  getDataUser: (username: string) => Promise<void>;
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  login: string;
  setLogin: Dispatch<SetStateAction<string>>;
  bio: string;
  setBio: Dispatch<SetStateAction<string>>;
  location: string;
  setLocation: Dispatch<SetStateAction<string>>;
  email: string;
  setEmail: Dispatch<SetStateAction<string>>;
  photoUrl: string;
  setPhotoUrl: Dispatch<SetStateAction<string>>;
  publicRepos: number;
  setPublicRepos: Dispatch<SetStateAction<number>>;
  followers: number;
  setFollowers: Dispatch<SetStateAction<number>>;
  following: number;
  setFollowing: Dispatch<SetStateAction<number>>;
  company: string;
  setCompany: Dispatch<SetStateAction<string>>;
  blog: string;
  setBlog: Dispatch<SetStateAction<string>>;
  twitterUsername: string;
  setTwitterUsername: Dispatch<SetStateAction<string>>;
  languages: ILanguage[];
  setLanguages: Dispatch<SetStateAction<ILanguage[]>>;
  repositories: IGitHubRepository[];
  setRepositories: Dispatch<SetStateAction<IGitHubRepository[]>>;
  filteredRepositories: IGitHubRepository[];
  searchRepos: (
    filter: string,
    value: string,
    hasHomepage?: boolean | null,
  ) => IGitHubRepository[];
}

interface GitHubUserData {
  name: string | null;
  login: string;
  bio: string | null;
  location: string | null;
  email: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  company: string | null;
  blog: string | null;
  twitter_username: string | null;
}

export interface IGitHubRepository {
  id: number;
  name: string;
  description: string | null;
  visibility: string;
  stargazers_count: number;
  language: string | null;
  forks_count: number;
  homepage: string | null;
  pushed_at: string | null;
}

interface GitHubReposData {
  repositories: IGitHubRepository[];
  languages: ILanguage[];
}

interface ISearchRepos {
  filter: string;
  value: string;
}

interface UserProviderProps {
  children: ReactNode;
}

const getLanguages = (repositories: IGitHubRepository[]): ILanguage[] => {
  const languageCounts: Record<string, number> = {};

  repositories.forEach((repo) => {
    if (!repo.language) return;

    languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
  });

  const total = Object.values(languageCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  if (total === 0) return [];

  return Object.entries(languageCounts)
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 9);
};

export const UserProvider = ({ children }: UserProviderProps) => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const activeRequestRef = useRef<AbortController | null>(null);
  const [name, setName] = useState("");
  const [login, setLogin] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [publicRepos, setPublicRepos] = useState(0);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [company, setCompany] = useState("");
  const [blog, setBlog] = useState("");
  const [twitterUsername, setTwitterUsername] = useState("");

  const [languages, setLanguages] = useState<ILanguage[]>([]);
  const [repositories, setRepositories] = useState<IGitHubRepository[]>([]);
  const [filteredRepositories, setFilteredRepositories] = useState<
    IGitHubRepository[]
  >([]);

  const fetchUserData = useCallback(
    async (username: string, signal: AbortSignal) => {
      const response = await fetch(
        `${GITHUB_API_URL}/users/${encodeURIComponent(username)}`,
        { signal },
      );

      if (!response.ok) {
        throw new GitHubApiError(
          response.status,
          `Falha ao buscar usuário (${response.status} ${response.statusText})`,
        );
      }

      return (await response.json()) as GitHubUserData;
    },
    [],
  );

  const applyUserData = useCallback((data: GitHubUserData) => {
    setName(data.name ?? "");
    setLogin(data.login);
    setBio(data.bio ?? "");
    setLocation(data.location ?? "");
    setEmail(data.email ?? "");
    setPhotoUrl(data.avatar_url ?? "");
    setPublicRepos(data.public_repos ?? 0);
    setFollowers(data.followers ?? 0);
    setFollowing(data.following ?? 0);
    setBlog(data.blog ?? "");
    setCompany(data.company ?? "");
    setTwitterUsername(data.twitter_username ?? "");
  }, []);

  const getDataRepos = useCallback(
    async (username: string, signal: AbortSignal): Promise<GitHubReposData> => {
      const repositories: IGitHubRepository[] = [];

      let page = 1;
      let hasMoreRepositories = true;

      while (hasMoreRepositories) {
        const response = await fetch(
          `${GITHUB_API_URL}/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}`,
          { signal },
        );

        if (!response.ok) {
          throw new GitHubApiError(
            response.status,
            `Falha ao buscar repositórios (${response.status} ${response.statusText})`,
          );
        }

        const data = (await response.json()) as IGitHubRepository[];

        repositories.push(...data);

        hasMoreRepositories = data.length === 100;
        page++;
      }

      return {
        repositories,
        languages: getLanguages(repositories),
      };
    },
    [],
  );

  const getDataUser = useCallback(
    async (username: string) => {
      const normalizedUsername = username.trim();
      activeRequestRef.current?.abort();
      activeRequestRef.current = null;

      if (!normalizedUsername) {
        setLoading(false);
        setError("Digite um usuário do GitHub");
        return;
      }

      const controller = new AbortController();
      activeRequestRef.current = controller;

      setLoading(true);
      setError("");

      try {
        const [userData, reposData] = await Promise.all([
          fetchUserData(normalizedUsername, controller.signal),
          getDataRepos(normalizedUsername, controller.signal),
        ]);

        if (activeRequestRef.current !== controller) return;

        applyUserData(userData);
        setRepositories(reposData.repositories);
        setFilteredRepositories(reposData.repositories);
        setLanguages(reposData.languages);
        setError("");
      } catch (error: unknown) {
        if (
          controller.signal.aborted ||
          activeRequestRef.current !== controller
        ) {
          return;
        }

        setError(getErrorMessage(error));
        console.error(error);
      } finally {
        if (activeRequestRef.current === controller) {
          activeRequestRef.current = null;
          setLoading(false);
        }
      }
    },
    [applyUserData, fetchUserData, getDataRepos],
  );

  const searchRepos = (
    filter: string,
    value: string,
    hasHomepage: boolean | null = null,
  ) => {
    const filteredRepos = repositories.filter((repo) => {
      let matchesText = true;

      if (value.trim()) {
        switch (filter) {
          case "Nome":
            matchesText = repo.name.toLowerCase().includes(value.toLowerCase());
            break;

          case "Descrição":
            matchesText =
              repo.description?.toLowerCase().includes(value.toLowerCase()) ??
              false;
            break;

          case "Linguagem":
            matchesText = repo.language?.toLowerCase() === value.toLowerCase();
            break;
        }
      }

      const matchesHomepage =
        hasHomepage === null ||
        (hasHomepage ? Boolean(repo.homepage?.trim()) : !repo.homepage?.trim());

      return matchesText && matchesHomepage;
    });

    setFilteredRepositories(filteredRepos);
    return filteredRepos;
  };

  useEffect(() => {
    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    const loadDefaultUser = async () => {
      try {
        const [userData, reposData] = await Promise.all([
          fetchUserData(DEFAULT_USERNAME, controller.signal),
          getDataRepos(DEFAULT_USERNAME, controller.signal),
        ]);

        if (activeRequestRef.current !== controller) return;

        applyUserData(userData);
        setRepositories(reposData.repositories);
        setFilteredRepositories(reposData.repositories);
        setLanguages(reposData.languages);
      } catch (error: unknown) {
        if (
          controller.signal.aborted ||
          activeRequestRef.current !== controller
        ) {
          return;
        }

        setError(getErrorMessage(error));
        console.error("Erro ao carregar o usuário padrão:", error);
      } finally {
        if (activeRequestRef.current === controller) {
          activeRequestRef.current = null;
          setLoading(false);
        }
      }
    };

    void loadDefaultUser();

    return () => {
      controller.abort();
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null;
      }
    };
  }, [applyUserData, fetchUserData, getDataRepos]);

  return (
    <UserContext.Provider
      value={{
        loading,
        error,
        getDataUser,
        name,
        setName,
        login,
        setLogin,
        bio,
        setBio,
        location,
        setLocation,
        email,
        setEmail,
        photoUrl,
        setPhotoUrl,
        publicRepos,
        setPublicRepos,
        followers,
        setFollowers,
        following,
        setFollowing,
        company,
        setCompany,
        blog,
        setBlog,
        twitterUsername,
        setTwitterUsername,
        languages,
        setLanguages,
        repositories,
        setRepositories,
        filteredRepositories,
        searchRepos,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
