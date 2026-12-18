import { twMerge } from "tailwind-merge";
import type { IContainer } from "../interface/IContainer";

const Container = ({ children, className = "" }: IContainer) => {
  return (
    // Define a largura do container em cada tamanho de tela
    <div
      className={twMerge(
        `px-4 sm:px-10 md:px-14 lg:px-18 xl:px-16 mx-auto w-full max-w-7xl ${className}`,
      )}
    >
      {children}
    </div>
  );
};

export default Container;
