import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { LanguageProvider } from "./hooks/useLanguage"
import App from "./App"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </BrowserRouter>
)
