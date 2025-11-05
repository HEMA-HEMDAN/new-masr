import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Auth/Login.jsx";
import Register from "./pages/Auth/Register.jsx";
import Me from "./pages/Account/Me.jsx";
import CategoriesList from "./pages/Categories/List.jsx";
import CategoryDetail from "./pages/Categories/Detail.jsx";
import EntriesList from "./pages/Entries/List.jsx";
import EntryDetail from "./pages/Entries/Detail.jsx";
import MyProgress from "./pages/Progress/MyProgress.jsx";
import AdminLayout from "./components/Admin/AdminLayout.jsx";
import AdminDashboard from "./pages/Admin/Dashboard.jsx";
import AdminUsers from "./pages/Admin/Users.jsx";
import AdminCategories from "./pages/Admin/Categories.jsx";
import AdminEntries from "./pages/Admin/Entries.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    <Route
      path="/me"
      element={
        <ProtectedRoute>
          <Me />
        </ProtectedRoute>
      }
    />
    <Route
      path="/progress"
      element={
        <ProtectedRoute>
          <MyProgress />
        </ProtectedRoute>
      }
    />

    <Route path="/categories" element={<CategoriesList />} />
    <Route path="/categories/:id" element={<CategoryDetail />} />
    <Route path="/entries" element={<EntriesList />} />
    <Route path="/entries/:id" element={<EntryDetail />} />

    <Route
      path="/admin"
      element={
        <ProtectedRoute requireAdmin>
          <AdminLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<AdminDashboard />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="categories" element={<AdminCategories />} />
      <Route path="entries" element={<AdminEntries />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
