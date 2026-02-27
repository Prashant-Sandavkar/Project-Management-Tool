import AppRouter from "./routes/AppRouter";
import { ToastProvider } from "./components/common/Toast";

function App() {
  return (
    <ToastProvider>
      <AppRouter />
    </ToastProvider>
  );
}

export default App;
