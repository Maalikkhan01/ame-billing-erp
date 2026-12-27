import AppRoutes from "./routes/AppRoutes";
import LoadingBoundary from "./components/loading/LoadingBoundary";

function App() {
  return <LoadingBoundary><AppRoutes /></LoadingBoundary>;
}

export default App;
