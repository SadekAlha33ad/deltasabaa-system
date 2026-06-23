import React, { Suspense } from 'react'
import { useAuth } from '@context/AuthContext'

interface PermissionGuardProps {
  requiredPermission: string; requiredScope?: string; children: React.ReactNode
  fallback?: React.ReactNode; hideOnDeny?: boolean
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  requiredPermission, requiredScope, children, fallback = null, hideOnDeny = false,
}) => {
  const { user, isAuthenticated, isLoading, hasPermission } = useAuth()
  if (isLoading) return <Suspense fallback={<div className="animate-pulse bg-tactical-700 h-8 w-32 rounded" />}><span /></Suspense>
  if (!isAuthenticated || !user) return hideOnDeny ? null : <>{fallback}</>
  const hasAccess = hasPermission(requiredPermission, requiredScope)
  return hasAccess ? <>{children}</> : (hideOnDeny ? null : <>{fallback}</>)
}

export const usePermission = () => { const { hasPermission } = useAuth(); return { hasPermission } }
