import Container from "./Container";
import { useUser } from "../hooks/UseUser";
import Input from "./Input";
import { useState, type FormEvent } from "react";

const Header = () => {
  const { getDataUser } = useUser();

  const { photoUrl } = useUser();
  const [username, setUsername] = useState("");

  // Faz uma requisição a API para pegar os dados do usuario, setar e passar pro contexto de usuário
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await getDataUser(username);
  };

  return (
    <header className="bg-foreground">
      <Container>
        <div className="py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-10 border-white rounded-full"></div>
            {/* Nome da aplicação */}
            <p className="text-white text-md font-bold font-space-grotesk">
              gitfolio
            </p>
          </div>
          <div className="flex gap-4 items-center">
            {/* Form de busca de usuário */}
            <form className="hidden lg:flex gap-2" onSubmit={handleSubmit}>
              <Input
                placeholder="Buscar usuário"
                value={username}
                className="lg:h-7"
                onChange={(event) => setUsername(event.target.value)}
              />
            </form>

            {/* Foto do usuário */}
            <img
              src={photoUrl}
              alt="Imagem de perfil do GitHub"
              className="w-8 h-8 md:w-9 md:h-9 rounded-full"
            />
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Header;
