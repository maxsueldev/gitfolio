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

// URL da API do GitHub
const GITHUB_API_URL = "https://api.github.com";
// Usuário default da aplicação. É carregado ao iniciar
const DEFAULT_USERNAME = "maxsueldev";

// Erro personalizado para identificar falhas nas requisições à API
class GitHubApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "GitHubApiError";
  }
}

// Converte os erros a partir do status para serem compreensíveis
const getErrorMessage = (error: unknown) => {
  if (error instanceof GitHubApiError) {
    if (error.status === 404) return "Usuário não encontrado";
    if (error.status === 403) return "Limite da API do GitHub atingido";
    return `Falha ao buscar dados do GitHub (${error.status})`;
  }

  return "Não foi possível conectar ao GitHub";
};

// Dados e definições disponibilizados pelo contexto de usuário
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

// Estrutura de perfil do usuário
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

// Estrutura dos repositórios
export interface IGitHubRepository {
  id: number;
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

interface GitHubReposData {
  repositories: IGitHubRepository[];
  languages: ILanguage[];
}

interface UserProviderProps {
  children: ReactNode;
}

const getLanguages = (repositories: IGitHubRepository[]): ILanguage[] => {
  const languageCounts: Record<string, number> = {};

  // Percorre os repositórios e contabiliza a quantidade de cada linguagem
  repositories.forEach((repo) => {
    if (!repo.language) return;

    languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
  });

  // Calcula o total de repositórios que possuem uma linguagem identificada
  const total = Object.values(languageCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  if (total === 0) return [];

  return (
    Object.entries(languageCounts)
      .map(([name, count]) => ({
        name,
        count,
      }))
      // Ordena as linguagens a partir da mais utilizada
      .sort((a, b) => b.count - a.count)
      // Limita ás 9 mais utilizadas
      .slice(0, 9)
  );
};

export const UserProvider = ({ children }: UserProviderProps) => {
  // Carregamento e mensagens de erro
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const activeRequestRef = useRef<AbortController | null>(null);

  // Dados do perfil do GitHub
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

  // Dados de linguagens e repositórios
  const [languages, setLanguages] = useState<ILanguage[]>([]);
  const [repositories, setRepositories] = useState<IGitHubRepository[]>([]);

  // Armazena os repositórios após a aplicação dos filtros
  const [filteredRepositories, setFilteredRepositories] = useState<
    IGitHubRepository[]
  >([]);

  // Busca os dados do perfil de usuário na API do GitHub
  const fetchUserData = useCallback(
    async (username: string, signal: AbortSignal) => {
      // Requisição a API
      const response = await fetch(
        `${GITHUB_API_URL}/users/${encodeURIComponent(username)}`,
        { signal },
      );

      // Verifica se a requisição foi concluída com sucesso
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

  // Atualiza os dados do contexto com os dados recebidos pela requisição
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

  // Busca todos os repositórios do usuário, percorrendo as páginas da API
  const getDataRepos = useCallback(
    async (username: string, signal: AbortSignal): Promise<GitHubReposData> => {
      const repositories: IGitHubRepository[] = [];

      // Define a página inicial e controla a continuidade das requisições
      let page = 1;
      let hasMoreRepositories = true;

      while (hasMoreRepositories) {
        // Faz uma requisição, com 100 repositórios por página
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

        // Converte a resposta para uma list de repositórios
        const data = (await response.json()) as IGitHubRepository[];

        // Adiciona os repositórios recebidos à lista
        repositories.push(...data);

        hasMoreRepositories = data.length === 100;

        // Avança para a próxima página
        page++;
      }

      return {
        repositories,
        languages: getLanguages(repositories),
      };
    },
    [],
  );

  // Busca os dados do perfil e seus repositórios, atualizando o contexto
  const getDataUser = useCallback(
    async (username: string) => {
      // Remove espaços desnecessários do nome de usuário
      const normalizedUsername = username.trim();

      // Cancela uma requisição anterior, caso ainda esteja em andamento
      activeRequestRef.current?.abort();
      activeRequestRef.current = null;

      // Impede a busca quando o campo de usuário está vazio
      if (!normalizedUsername) {
        setLoading(false);
        setError("Digite um usuário do GitHub");
        return;
      }

      // Cria um controlador para permitir o cancelamento das requisições
      const controller = new AbortController();
      activeRequestRef.current = controller;

      setLoading(true);
      setError("");

      try {
        // Busca os dados do perfil e os repositórios simultaneamente
        const [userData, reposData] = await Promise.all([
          fetchUserData(normalizedUsername, controller.signal),
          getDataRepos(normalizedUsername, controller.signal),
        ]);

        // Ignora a resposta caso outra requisição tenha sido iniciada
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

  // Filtra os repositórios por texto e pela presença de homepage
  const searchRepos = (
    filter: string,
    value: string,
    hasHomepage: boolean | null = null,
  ) => {
    // Filtra a lista original para evitar o acúmulo de filtros anteriores
    const filteredRepos = repositories.filter((repo) => {
      let matchesText = true;

      // Aplica a busca textual somente quando existe um valor informado
      if (value.trim()) {
        switch (filter) {
          // Busca pelo nome
          case "Nome":
            matchesText = repo.name.toLowerCase().includes(value.toLowerCase());
            break;

          // Busca pela descrição
          case "Descrição":
            matchesText =
              repo.description?.toLowerCase().includes(value.toLowerCase()) ??
              false;
            break;

          // Compara a linguagem principal do repositório
          case "Linguagem":
            matchesText = repo.language?.toLowerCase() === value.toLowerCase();
            break;
        }
      }

      // Verifica se o repositório atende ao filtro de homepage.
      // null não aplica filtro; true possui homepage e false não possui homepage
      const matchesHomepage =
        hasHomepage === null ||
        (hasHomepage ? Boolean(repo.homepage?.trim()) : !repo.homepage?.trim());

      return matchesText && matchesHomepage;
    });

    // Atualiza a lista de repositórios filtrados e retorna o resultado
    setFilteredRepositories(filteredRepos);
    return filteredRepos;
  };

  // Carrega automaticamente os dados do usuário default ao iniciar o contexto
  useEffect(() => {
    // Cancela qualquer requisição anterior e inicia um novo controlador
    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    const loadDefaultUser = async () => {
      try {
        // Busca simultaneamente o perfil e todos os seus repositórios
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

    // Cancela a requisição quando o componente é desmontado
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
