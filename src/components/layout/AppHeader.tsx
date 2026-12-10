import { Box, Burger, Group, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import type { IssueStatus } from '../../api/issueStatusApi';
import { navigationBreakpoint } from '../../app/navigation';
import { CurrentUser } from '../../features/user/CurrentUser';
import { NavMenu } from '../navigation/NavMenu';
import { ThemeToggle } from './ThemeToggle';

interface AppHeaderProps {
  mobileOpened: boolean;
  onMobileToggle: () => void;
  issueStatus?: IssueStatus;
}

export function AppHeader({ mobileOpened, onMobileToggle, issueStatus }: AppHeaderProps) {
  return (
    <Group h="100%" px={{ base: 'md', sm: 'lg' }} justify="space-between" wrap="nowrap">
      <Group gap="sm" wrap="nowrap">
        <Burger
          opened={mobileOpened}
          onClick={onMobileToggle}
          hiddenFrom={navigationBreakpoint}
          color="white"
          size="sm"
          aria-label="Toggle navigation"
        />
        <Link className="app-brand-link" to="/" aria-label="PHO home">
          <img className="app-brand-icon" src="/elis-vault-icon-readable.svg" alt="ELIS vault" />
        </Link>
        <Box>
          <Text fw={700} c="white" lh={1.1}>
            PHO
          </Text>
          <Text size="xs" c="gray.5">
            Vault certificate inventory
          </Text>
        </Box>
      </Group>
      <Box visibleFrom={navigationBreakpoint} className="header-nav">
        <NavMenu issueStatus={issueStatus} />
      </Box>
      <Group gap="sm" wrap="nowrap">
        <ThemeToggle />
        <CurrentUser />
      </Group>
    </Group>
  );
}
