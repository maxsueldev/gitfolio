import { useUser } from "../hooks/UseUser";
import CardProject from "./CardProject";

const Projects = () => {
  const { repositories } = useUser();

  return repositories.map((repository) => (
    <CardProject key={repository.id} {...repository} />
  ));
};

export default Projects;
