import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Calculator from "./pages/Calculator";
import Trends from "./pages/Trends";
import Rounds from "./pages/Rounds";
import About from "./pages/About";
import Account from "./pages/Account";
import Profile from "./pages/Profile";
import DataProvider from "./lib/DataProvider";
import { AuthProvider } from "./lib/AuthProvider";

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="calculator" element={<Calculator />} />
              <Route path="trends" element={<Trends />} />
              <Route path="rounds" element={<Rounds />} />
              <Route path="about" element={<About />} />
              <Route path="account" element={<Account />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
