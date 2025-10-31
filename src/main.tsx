import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import DashboardPage from "./pages/DashboardPage";
import Header from "./components/Header";
import GroupsListPage from "./pages/GroupsListPage";
import GroupDetailPage from "./pages/GroupDetailPage";
import ExpenseDetailPage from "./pages/ExpenseDetailPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* Header global en todas las pantallas */}
      <Header />

      {/* Páginas */}
      <Routes>
        <Route path="/" element={<GroupsListPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/groups/:id" element={<GroupDetailPage />} />
        <Route path="/expenses/:expenseId" element={<ExpenseDetailPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

