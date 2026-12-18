import { useState, type FormEvent } from "react";
import { useUser } from "../hooks/UseUser";
import Container from "./Container";
import Input from "./Input";

const UserSearch = () => {
  const { getDataUser } = useUser();
  const [username, setUsername] = useState("");

  // Faz uma requisição a API para pegar os dados do usuario, setar e passar pro contexto de usuário
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await getDataUser(username);
  };

  return (
    <Container className="lg:hidden">
      <div className="mt-4 md:mt-6">
        <form className="flex gap-2" onSubmit={handleSubmit}>
          <Input
            placeholder="Buscar usuário"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <button
            type="submit"
            className="py-1 px-3 bg-white border border-border rounded-xl"
          >
            Buscar
          </button>
        </form>
      </div>
    </Container>
  );
};

export default UserSearch;
