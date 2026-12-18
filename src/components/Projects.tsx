import { useEffect, useState } from "react";
import { useUser } from "../hooks/UseUser";
import Container from "./Container";
import CardProject from "./CardProject";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 8;

const Projects = () => {
  const { filteredRepositories } = useUser();

  const [currentPage, setCurrentPage] = useState(1);

  // Quantidade total de páginas
  const totalPages = Math.ceil(filteredRepositories.length / ITEMS_PER_PAGE);

  // Índices dos repositórios da página atual
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  // Repositórios que serão exibidos
  const currentRepositories = filteredRepositories.slice(startIndex, endIndex);

  // Volta para a primeira página quando os filtros mudarem
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredRepositories]);

  const paginationPropos = {
    currentPage,
    setCurrentPage,
    totalPages,
  };

  return (
    <Container className="xl:pl-3">
      <Pagination {...paginationPropos} />

      <div className="pb-4 lg:pb-6 mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {currentRepositories.map((repository) => (
          <CardProject key={repository.id} {...repository} />
        ))}
      </div>

      <Pagination {...paginationPropos} />
    </Container>
  );
};

export default Projects;
