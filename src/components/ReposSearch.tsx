import { useState, type FormEvent } from "react";
// import { useUser } from "../hooks/UseUser";
import Container from "./Container";
import Input from "./Input";

const ReposSearch = () => {
  //   const { getDataRepos } = useUser();
  const [reposSearch, setReposSearch] = useState("");
  const [filterSelected, setFilterSelected] = useState("Nome");

  const filters = ["Nome", "Descrição", "Linguagem", "Homepage"];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    //   await getDataRepos(reposSearch);
  };

  return (
    <Container>
      <div className="p-6 my-4 bg-white rounded-2xl text-sm">
        <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
          <Input
            placeholder="Buscar projeto"
            value={reposSearch}
            onChange={(event) => setReposSearch(event.target.value)}
          />

          <div className="mt-2 flex flex-wrap gap-2">
            <p className="mr-1">Filtrar por: </p>
            {filters.map((filter) => (
              <span
                key={filter}
                onClick={() => setFilterSelected(filter)}
                className={`px-3 py-1 border border-border rounded-lg text-xs ${
                  filterSelected === filter
                    ? "bg-foreground text-white"
                    : "text-muted-foreground"
                }`}
              >
                {filter}
              </span>
            ))}
          </div>

          <p className="mt-1 text-right">87 resultados</p>

          <button
            type="submit"
            className="py-2 px-3 bg-primary text-white rounded-xl"
          >
            Buscar
          </button>
        </form>
      </div>
    </Container>
  );
};

export default ReposSearch;
