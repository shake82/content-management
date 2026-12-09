import { AppShell } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet } from 'react-router-dom';
import type { IssueStatus } from '../../api/issueStatusApi';
import { navigationBreakpoint } from '../../app/navigation';
import { AppHeader } from './AppHeader';
import { NavMenu } from '../navigation/NavMenu';

export function AppLayout({ issueStatus }: { issueStatus?: IssueStatus }) {
  const [opened, { toggle, close }] = useDisclosure(false);
  return (
    <AppShell
      header={{ height: 68 }}
      navbar={{
        width: 260,
        breakpoint: navigationBreakpoint,
        collapsed: { desktop: true, mobile: !opened },
      }}
      padding={{ base: 'md', sm: 'xl' }}
    >
      <AppShell.Header className="app-header">
        <AppHeader mobileOpened={opened} onMobileToggle={toggle} issueStatus={issueStatus} />
      </AppShell.Header>
      <AppShell.Navbar p="md">
        <NavMenu orientation="vertical" onNavigate={close} issueStatus={issueStatus} />
      </AppShell.Navbar>
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
