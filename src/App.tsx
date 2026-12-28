import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ScoringLayout from "./components/ScoringLayout";
import ScoringRedirect from "./components/ScoringRedirect";
import Calculator from "./pages/Calculator";
import Trends from "./pages/Trends";
import Rounds from "./pages/Rounds";
import About from "./pages/About";
import Account from "./pages/Account";
import Profile from "./pages/Profile";
import DataProvider from "./lib/DataProvider";
import PlannerProvider from "./lib/PlannerProvider";
import ScoringProvider from "./lib/ScoringProvider";
import { AuthProvider } from "./lib/AuthProvider";

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <PlannerProvider>
          <BrowserRouter>
            <ScoringProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<ScoringRedirect to="/calculator" />} />
                  <Route path=":scoring" element={<ScoringLayout />}>
                    <Route index element={<Navigate to="calculator" replace />} />
                    <Route path="calculator" element={<Calculator />} />
                    <Route path="trends" element={<Trends />} />
                    <Route path="rounds" element={<Rounds />} />
                  </Route>
                  <Route path="calculator" element={<ScoringRedirect />} />
                  <Route path="trends" element={<ScoringRedirect />} />
                  <Route path="rounds" element={<ScoringRedirect />} />
                  <Route path="about" element={<About />} />
                  <Route path="account" element={<Account />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </ScoringProvider>
          </BrowserRouter>
        </PlannerProvider>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
