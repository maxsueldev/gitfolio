import Container from "./Container";
import { useUser } from "../hooks/UseUser";

const Header = () => {
  const { photoUrl } = useUser();

  return (
    <header className="bg-foreground">
      <Container>
        <div className="py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-10 border-white rounded-full"></div>
            <p className="text-white text-md font-bold font-space-grotesk">
              gitfolio
            </p>
          </div>
          <img
            src={photoUrl}
            alt="Imagem de perfil do GitHub"
            className="w-8 h-8 rounded-full"
          />
        </div>
      </Container>
    </header>
  );
};

export default Header;
