import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { UserContext } from "./UserContext";
import type { ILanguage } from "../interface/ILanguage";

const GITHUB_API_URL = "https://api.github.com";
const DEFAULT_USERNAME = "maxsueldev";

export interface IUserContext {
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

interface GitHubRepository {
  name: string;
  language: string | null;
}

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider = ({ children }: UserProviderProps) => {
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

  const fetchUserData = useCallback(async (username: string) => {
    const response = await fetch(
      `${GITHUB_API_URL}/users/${encodeURIComponent(username)}`,
    );

    if (!response.ok) {
      throw new Error(
        `Falha ao buscar usuário (${response.status} ${response.statusText})`,
      );
    }

    return (await response.json()) as GitHubUserData;
  }, []);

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

  const getBestTechnologies = useCallback(
    async (username: string): Promise<ILanguage[]> => {
      const repositories: GitHubRepository[] = [];

      let page = 1;
      let hasMoreRepositories = true;

      while (hasMoreRepositories) {
        const response = await fetch(
          `${GITHUB_API_URL}/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}`,
        );

        if (!response.ok) {
          throw new Error(
            `Falha ao buscar repositórios (${response.status} ${response.statusText})`,
          );
        }

        const data = (await response.json()) as GitHubRepository[];

        repositories.push(...data);

        hasMoreRepositories = data.length === 100;
        page++;
      }

      const languageCounts: Record<string, number> = {};

      repositories.forEach((repo) => {
        if (!repo.language) return;

        languageCounts[repo.language] =
          (languageCounts[repo.language] || 0) + 1;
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
          percentage: Number(((count / total) * 100).toFixed(1)),
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 9);
    },
    [],
  );

  const getDataUser = useCallback(
    async (username: string) => {
      const [userData, bestTechnologies] = await Promise.all([
        fetchUserData(username),
        getBestTechnologies(username),
      ]);

      applyUserData(userData);
      setLanguages(bestTechnologies);
    },
    [applyUserData, fetchUserData, getBestTechnologies],
  );

  useEffect(() => {
    let cancelled = false;

    const loadDefaultUser = async () => {
      try {
        const [userData, bestTechnologies] = await Promise.all([
          fetchUserData(DEFAULT_USERNAME),
          getBestTechnologies(DEFAULT_USERNAME),
        ]);

        if (cancelled) return;

        applyUserData(userData);
        setLanguages(bestTechnologies);
      } catch (error: unknown) {
        if (cancelled) return;

        console.error(
          "Erro ao carregar o usuário padrão e suas tecnologias:",
          error,
        );
      }
    };

    void loadDefaultUser();

    return () => {
      cancelled = true;
    };
  }, [applyUserData, fetchUserData, getBestTechnologies]);

  return (
    <UserContext.Provider
      value={{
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
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
