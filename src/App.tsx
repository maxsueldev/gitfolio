import Header from "./components/Header";
import ProfilePanel from "./components/ProfilePanel";
import Projects from "./components/Projects";
import ReposSearch from "./components/ReposSearch";
import UserSearch from "./components/UserSearch";

function App() {
  return (
    <>
      <Header />
      <UserSearch />
      <div className="pb-6 xl:pt-2 xl:grid xl:grid-cols-[0.7fr_1.3fr]">
        <ProfilePanel />
        <div>
          <ReposSearch />
          <Projects />
        </div>
      </div>
    </>
  );
}

export default App;
