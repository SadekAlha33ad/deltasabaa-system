import React from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export const Layout: React.FC = () => (
  <div className="min-h-screen bg-tactical-900 flex">
    <Sidebar />
    <div className="flex-1 flex flex-col ml-64">
      <Header />
      <main className="flex-1 p-6 overflow-auto"><Outlet /></main>
    </div>
  </div>
)
