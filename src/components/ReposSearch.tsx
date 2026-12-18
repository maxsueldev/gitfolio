import { useState, type FormEvent } from "react";
import Container from "./Container";
import Input from "./Input";
import { useUser } from "../hooks/UseUser";

const ReposSearch = () => {
  const { searchRepos, filteredRepositories } = useUser();
  const [value, setValue] = useState("");
  const [filterSelected, setFilterSelected] = useState("Nome");
  const [hasHomepage, setHasHomepage] = useState<boolean | null>(null);

  // Lista de filtros para busca de projeto(s)
  const filters = ["Nome", "Descrição", "Linguagem"];

  // Faz a busca dos projetos, sem requisição a API, já pelos projetos obtidos
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    searchRepos(filterSelected, value, hasHomepage);
  };

  return (
    <Container className="xl:pl-3">
      <div className="p-6 my-4 md:my-6 md:px-9 bg-white rounded-2xl text-sm border border-border">
        <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
          <Input
            placeholder="Buscar projeto"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />

          <div className="mt-2 flex flex-wrap gap-2 items-center">
            <p className="mr-1">Filtrar por: </p>
            {filters.map((filter) => (
              <span
                key={filter}
                onClick={() => setFilterSelected(filter)}
                className={`px-3 py-1 border border-border rounded-lg text-xs cursor-pointer ${
                  filterSelected === filter
                    ? "bg-foreground text-white"
                    : "text-muted-foreground"
                }`}
              >
                {filter}
              </span>
            ))}

            <input
              id="homepage"
              type="checkbox"
              checked={hasHomepage === true}
              onChange={(e) => {
                setHasHomepage(e.target.checked ? true : null);
              }}
            />
            <label htmlFor="homepage" className="text-muted-foreground">
              Possui homepage
            </label>
          </div>

          <div className="md:flex md:justify-end md:gap-3 md:items-end">
            <p className="mt-1 text-right">
              {filteredRepositories.length} resultados
            </p>

            <button
              type="submit"
              className="py-2 px-3 mt-1 bg-primary text-white rounded-xl w-full md:w-[25%]"
            >
              Buscar
            </button>
          </div>
        </form>
      </div>
    </Container>
  );
};

export default ReposSearch;
