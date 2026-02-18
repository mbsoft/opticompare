import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ComparisonDashboard from "@/pages/ComparisonDashboard";

function App() {
  return (
    <div className="App min-h-screen bg-[#0a0a0a]">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ComparisonDashboard />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" theme="dark" />
    </div>
  );
}

export default App;
