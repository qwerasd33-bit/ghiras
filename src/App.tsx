import React from 'react';
import { AppShell } from './components/AppShell';
import { EntryGateway } from './components/EntryGateway';
import { GhirasProvider, useGhiras } from './context/GhirasContext';
import { AdminPortal } from './portals/AdminPortal';
import { CommitteePortal } from './portals/CommitteePortal';
import { ConsultantPortal } from './portals/ConsultantPortal';
import { FinancePortal } from './portals/FinancePortal';
import { MediaPortal } from './portals/MediaPortal';
import { ParentPortal } from './portals/ParentPortal';
import { StudentPortal } from './portals/StudentPortal';
import { SupervisorPortal } from './portals/SupervisorPortal';
import { SupportServicesPortal } from './portals/SupportServicesPortal';

const PortalRouter: React.FC = () => {
  const { session } = useGhiras();

  if (!session) {
    return <EntryGateway />;
  }

  return (
    <AppShell>
      {session.role === 'student' && <StudentPortal />}
      {session.role === 'parent' && <ParentPortal />}
      {session.role === 'supervisor' && <SupervisorPortal />}
      {session.role === 'committee' && <CommitteePortal />}
      {session.role === 'finance' && <FinancePortal />}
      {session.role === 'support' && <SupportServicesPortal />}
      {session.role === 'media' && <MediaPortal />}
      {session.role === 'consultant' && <ConsultantPortal />}
      {session.role === 'admin' && <AdminPortal />}
    </AppShell>
  );
};

export default function App() {
  return (
    <GhirasProvider>
      <PortalRouter />
    </GhirasProvider>
  );
}
