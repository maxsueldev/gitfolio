import Header from "./components/Header";
import ProfilePanel from "./components/ProfilePanel";
import Projects from "./components/Project";
import ReposSearch from "./components/ReposSearch";
import UserSearch from "./components/UserSearch";

function App() {
  return (
    <>
      <Header />
      <UserSearch />
      <ProfilePanel />
      <ReposSearch />
      <Projects />
    </>
  );
}

export default App;
