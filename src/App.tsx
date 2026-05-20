
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Login } from "./pages/Login"
import DashboardPage from "./pages/DashboardPage"
import MyStashPage from "./pages/MyStashPage"
import { useAuthStore } from "./store/authStore.ts"
import { Toaster } from "react-hot-toast"

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((state) => state.token)
  return token ? <>{children}</> : <Navigate to="/login" />
}



export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
         <Route path="/register " element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/my-stash" element={<PrivateRoute><MyStashPage /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}