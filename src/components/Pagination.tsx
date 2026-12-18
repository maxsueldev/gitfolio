import type { Dispatch, SetStateAction } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

interface PaginationProps {
  currentPage: number;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  totalPages: number;
}

const getPaginationItems = (currentPage: number, totalPages: number) => {
  // Se houver até 7 páginas, exibe todas sem utilizar reticências
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  // Define o intervalo de páginas próximas à página atual, sem incluir a primeira e a última
  let startPage = Math.max(2, currentPage - 1);
  let endPage = Math.min(totalPages - 1, currentPage + 1);

  // Mantém as três primeiras páginas visíveis quando estiver no início da paginação
  if (currentPage <= 2) endPage = 3;

  // Mantém as três últimas páginas visíveis quando estiver no final da paginação
  if (currentPage >= totalPages - 2) {
    startPage = totalPages - 3;
  }

  // Inicia a lista de páginas com 1
  const pages: (number | "...")[] = [1];

  // Adiciona reticências quando houver páginas ocultas entre a primeira e a página inicial
  if (startPage > 2) pages.push("...");

  // Adiciona à lista todas as páginas
  for (let page = startPage; page <= endPage; page++) {
    pages.push(page);
  }

  // Adiciona reticências quando houver páginas ocultas entre o intervalo e a última página
  if (endPage < totalPages - 1) pages.push("...");

  // Adiciona a última página à lista
  pages.push(totalPages);

  return pages;
};

const Pagination = ({
  currentPage,
  setCurrentPage,
  totalPages,
}: PaginationProps) => {
  // Troca a navegação de páginas a partir do clique
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  return (
    totalPages > 1 && (
      <div className="py-2 md:py-3 w-full bg-white border border-border rounded-2xl flex justify-center items-center gap-1 sm:gap-2 flex-wrap">
        {/* Anterior */}
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-2 sm:px-3 py-1 sm:py-2 cursor-pointer rounded-lg border border-border text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FaArrowLeft />
        </button>

        {/* Números das páginas */}
        {getPaginationItems(currentPage, totalPages).map((page, index) =>
          page === "..." ? (
            <span
              key={`ellipsis-${index}`}
              className="px-0.5 sm:px-1 text-muted-foreground"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              aria-current={currentPage === page ? "page" : undefined}
              className={`w-8 h-7 sm:w-10 sm:h-9 cursor-pointer rounded-lg border text-sm transition-colors ${
                currentPage === page
                  ? "bg-black text-white"
                  : "border-border text-foreground hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ),
        )}

        {/* Próxima */}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-2 sm:px-3 py-1 sm:py-2 cursor-pointer rounded-lg border border-border text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FaArrowRight />
        </button>
      </div>
    )
  );
};

export default Pagination;
