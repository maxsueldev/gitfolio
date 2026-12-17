import type { IContainer } from "../interface/IContainer";

const Container = ({ children, className = "" }: IContainer) => {
  return (
    <div
      className={`px-4 sm:px-10 md:px-14 lg:px-18 xl:px-10 mx-auto w-full max-w-7xl ${className}`}
    >
      {children}
    </div>
  );
};

export default Container;
