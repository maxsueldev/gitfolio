import { useUser } from "../hooks/UseUser";
import Container from "./Container";
import CardProject from "./CardProject";

const Projects = () => {
  const { filteredRepositories } = useUser();

  return (
    <Container className="xl:pl-3">
      <div className="pb-4 lg:pb-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {filteredRepositories.map((repository) => (
          <CardProject key={repository.id} {...repository} />
        ))}
      </div>
    </Container>
  );
};

export default Projects;
