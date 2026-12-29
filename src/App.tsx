import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import Providers from "./Providers";

function App() {
  return (
    <Providers>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Providers>
  );
}

export default App;
