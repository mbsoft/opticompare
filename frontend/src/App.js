import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ComparisonDashboard from "@/pages/ComparisonDashboard";

function App() {
  return (
    <div className="App min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ComparisonDashboard />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" theme="light" />
    </div>
  );
}

export default App;
