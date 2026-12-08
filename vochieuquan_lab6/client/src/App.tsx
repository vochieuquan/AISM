import React from "react";
import { TestCaseManager } from "./pages/TestCaseManager";
import "./App.css";

export const App: React.FC = () => {
  return (
    <div className="app-root">
      <TestCaseManager />
    </div>
  );
};

export default App;
