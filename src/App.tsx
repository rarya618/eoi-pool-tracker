import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ScoringLayout from "./components/ScoringLayout";
import ScoringRedirect from "./components/ScoringRedirect";
import Calculator from "./pages/Calculator";
import Trends from "./pages/Trends";
import Rounds from "./pages/Rounds";
import About from "./pages/About";
import Account from "./pages/Account";
import Privacy from "./pages/Privacy";
import Profile from "./pages/Profile";
import DataProvider from "./lib/DataProvider";
import PlannerProvider from "./lib/PlannerProvider";
import { AuthProvider } from "./lib/AuthProvider";

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <PlannerProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/new/calculator" replace />} />
                <Route path=":scoring" element={<ScoringLayout />}>
                  <Route index element={<Navigate to="calculator" replace />} />
                  <Route path="calculator" element={<Calculator />} />
                  <Route path="trends" element={<Trends />} />
                  <Route path="rounds" element={<Rounds />} />
                </Route>
                <Route path="calculator" element={<ScoringRedirect to="new" />} />
                <Route path="trends" element={<ScoringRedirect to="old" />} />
                <Route path="rounds" element={<ScoringRedirect to="old" />} />
                <Route path="about" element={<About />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="account" element={<Account />} />
                <Route path="profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </PlannerProvider>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
