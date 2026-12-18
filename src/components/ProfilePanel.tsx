import { useUser } from "../hooks/UseUser";
import Container from "./Container";

import { MdWork } from "react-icons/md";
import { FaLocationDot } from "react-icons/fa6";
import { MdMailOutline } from "react-icons/md";
import { FaTwitter } from "react-icons/fa6";
import { BiWorld } from "react-icons/bi";
import type { ILanguage } from "../interface/ILanguage";

const ProfilePanel = () => {
  const {
    loading,
    error,
    photoUrl,
    name,
    login,
    bio,
    location,
    email,
    publicRepos,
    followers,
    following,
    company,
    blog,
    twitterUsername,
    languages,
  } = useUser();

  return (
    <Container className="xl:pr-3">
      {/* Mensagem de erro é exibida quando error receber valor */}
      {error && (
        <div className="py-2 mt-4 md:mt-6 text-center bg-red-500">
          <span className="text-sm text-white">{error}</span>
        </div>
      )}

      {loading ? (
        // Spinner de carregamento de dados
        <div role="status" className="mt-12 flex justify-center">
          <span className="h-14 w-14 animate-spin rounded-full border-4 border-muted border-t-foreground">
            <span className="sr-only">Carregando perfil...</span>
          </span>
        </div>
      ) : (
        <div className="my-4 md:my-6 relative">
          {/* Cabeçalho */}
          <div className="pt-4 pr-5 pb-10 md:pb-8 bg-foreground/90 rounded-t-2xl border border-border">
            <div className="flex items-center justify-end gap-2">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </div>
          </div>

          <div className="px-6 pt-16 pb-6 md:pt-6 md:px-9 bg-white rounded-b-xl border border-border">
            <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] lg:gap-4 lg:items-start xl:grid-cols-1">
              <div className="md:flex md:gap-4">
                {/* Imagem de perfil do usuário */}
                <img
                  className="w-21 h-22 md:w-30 md:h-31 rounded-2xl absolute top-8 left-6 md:relative md:top-0 md:left-0"
                  src={photoUrl}
                  alt="Imagem de perfil do GitHub"
                />

                <div>
                  {/* Nome */}
                  <h1 className="font-space-grotesk text-2xl font-bold">
                    {name}
                  </h1>

                  {/* Login do GitHub */}
                  <p className="text-muted-foreground text-sm">@{login}</p>

                  {/* Bio */}
                  <p className="my-2 text-sm">{bio}</p>

                  {/* Empresa */}
                  {company && (
                    <div className="mt-2 flex gap-2 items-center text-muted-foreground text-sm">
                      <MdWork /> <p>{company}</p>
                    </div>
                  )}

                  {/* Se não for null, exibe site pessoal */}
                  {blog && (
                    <div className="mt-2 flex gap-2 items-center text-sm text-muted-foreground">
                      <BiWorld />
                      <a href={blog} target="_blank" className="text-accent">
                        Site pessoal
                      </a>
                    </div>
                  )}

                  {/* Se não for null, exibe endereço (Estado/País) */}
                  {location && (
                    <div className="flex gap-2 items-center text-muted-foreground text-sm">
                      <FaLocationDot /> <p>{location}</p>
                    </div>
                  )}

                  {/* Se não for null, exibe email */}
                  {email && (
                    <div className="flex gap-2 items-center text-muted-foreground text-sm">
                      <MdMailOutline /> <p>{email}</p>
                    </div>
                  )}

                  {/* Se não for null, exibe twitter/x */}
                  {twitterUsername && (
                    <div className="flex gap-2 items-center text-muted-foreground text-sm">
                      <FaTwitter /> <p>{twitterUsername}</p>
                    </div>
                  )}
                </div>
              </div>
              <div>
                {/* Cards de números */}
                <div className="mt-6 lg:mt-0 border border-border rounded-xl grid grid-cols-3">
                  {/* Quantidade de repositórios */}
                  <div className="py-2 text-center">
                    <p className="font-space-grotesk text-lg font-bold">
                      {publicRepos}
                    </p>
                    <p className="text-xs">repos</p>
                  </div>
                  {/* Quantidade de seguidores */}
                  <div className="py-2 text-center border-x border-muted">
                    <p className="font-space-grotesk text-lg font-bold">
                      {followers}
                    </p>
                    <p className="text-xs">seguidores</p>
                  </div>
                  {/* Quantidade de seguindo */}
                  <div className="py-2 text-center">
                    <p className="font-space-grotesk text-lg font-bold">
                      {following}
                    </p>
                    <p className="text-xs">seguindo</p>
                  </div>
                </div>

                <div className="my-4">
                  <p className="mb-2 text-sm">TECNOLOGIAS</p>
                  {/* Badges de principais linguagens onde é feito cálculo das mais utilizadas nos repositórios do usuário */}
                  <div className="flex flex-wrap gap-2 text-muted-foreground">
                    {languages.map((language: ILanguage) => (
                      <p
                        key={language.name}
                        className="px-3 py-1 text-foreground bg-muted text-xs rounded-xl"
                      >
                        {language.name}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Botão de acesso ao GitHub do usuário */}
            <a
              href={`https://github.com/${login}`}
              target="_blank"
              className="py-2 mt-4 lg:mt-6 rounded-xl text-sm w-full lg:w-fit lg:px-8 lg:m-auto block bg-foreground text-white text-center"
            >
              Ver no GitHub
            </a>
          </div>
        </div>
      )}
    </Container>
  );
};

export default ProfilePanel;
