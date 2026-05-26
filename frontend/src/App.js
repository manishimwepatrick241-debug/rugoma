
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout        from './components/Layout';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products  from './pages/Products';
import Incoming  from './pages/Incoming';
import Outgoing  from './pages/Outgoing';
import Reports   from './pages/Reports';

export default function App() {
  return (
    <Routes>
   
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={
        <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute> } />
      <Route path="/products" element={
        <ProtectedRoute><Layout><Products /></Layout></ProtectedRoute>} />
      <Route path="/incoming" element={
        <ProtectedRoute><Layout><Incoming /></Layout></ProtectedRoute>} />
      <Route path="/outgoing" element={
        <ProtectedRoute><Layout><Outgoing /></Layout></ProtectedRoute> } />
      <Route path="/reports" element={
        <ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>
      } />
    </Routes>
  );
}
