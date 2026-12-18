import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Admin from "./Components/Screens/Admin";
import Experiment from "./Components/Screens/NewExperiment";
import Header from "./Components/UI/Header";
import MainPage from "./Components/Screens/MainPage";
import Sessions from "./Components/Screens/Sessions";
import StartExperiment from "./Components/Screens/StartExperiment";
import { LanguageProvider } from "./context/LanguageContext";
import InformationScreen from "./Components/Screens/InformationScreen";
import ConsentScreen from "./Components/Screens/ConsentScreen";
import QuestionnaireScreen from "./Components/Screens/QuestionnaireScreen";
import EndScreen from "./Components/Screens/EndScreen";
import DemographicsScreen from "./Components/Screens/DemographicsScreen";
import "./index.css";

function AppContent() {
  const path = useLocation().pathname;
  return (
    <>
      {console.log(path)}
      {!path.startsWith("/session") && <Header />}
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/runs" element={<Sessions />} />
        <Route path="/" element={<MainPage />} />
        <Route path="/admin/new" element={<Experiment />} />
        <Route path="/start/:param" element={<StartExperiment />} />
        <Route
          path="/session/:session_id/info"
          element={<InformationScreen />}
        />
        <Route
          path="/session/:session_id/consent"
          element={<ConsentScreen />}
        />
        <Route
          path="/session/:session_id/questionnaire/:index"
          element={<QuestionnaireScreen />}
        />
        <Route path="/session/:session_id/end" element={<EndScreen />} />
        <Route
          path="/session/:session_id/demographics"
          element={<DemographicsScreen />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
