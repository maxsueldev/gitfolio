import { useState, type FormEvent } from "react";
import { useUser } from "../hooks/UseUser";
import Container from "./Container";
import Input from "./Input";

const UserSearch = () => {
  const { getDataUser } = useUser();
  const [username, setUsername] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      await getDataUser(username);
    } catch (error: unknown) {
      error instanceof Error
        ? error.message
        : "Não foi possível buscar o usuário.";
    }
  };

  return (
    <Container>
      <div className="mt-4">
        <form className="flex gap-2" onSubmit={handleSubmit}>
          <Input
            placeholder="Buscar usuário"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <button
            type="submit"
            className="py-1 px-3 bg-white border border-muted-foreground rounded-xl"
          >
            "Buscar"
          </button>
        </form>
      </div>
    </Container>
  );
};

export default UserSearch;
