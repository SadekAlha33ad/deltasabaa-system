import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AuthProvider } from '@context/AuthContext'
import { Layout } from '@components/layout/Layout'
import { LoginPage } from '@pages/LoginPage'
import { DashboardPage } from '@pages/DashboardPage'
import { DeploymentsPage } from '@pages/DeploymentsPage'
import { FormsPage } from '@pages/FormsPage'
import { FormBuilderPage } from '@pages/FormBuilderPage'
import { ProtectedRoute } from '@components/auth/ProtectedRoute'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/', element: <AuthProvider><ProtectedRoute><Layout /></ProtectedRoute></AuthProvider>,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'deployments', element: <DeploymentsPage /> },
      { path: 'forms', element: <FormsPage /> },
      { path: 'forms/builder', element: <FormBuilderPage /> },
    ] },
])
