import { Button, Indicator, Menu, Stack } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { useId } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { IssueStatus } from '../../api/issueStatusApi';
import {
  canAccess,
  directNavigationItems,
  toolNavigationItems,
  type NavigationItem,
} from '../../app/navigation';
import { useCurrentUser } from '../../features/user/useCurrentUser';
import { issueSeverityColors } from '../certificates/issueSummary';

interface NavMenuProps {
  orientation?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
  issueStatus?: IssueStatus;
}

export function NavMenu({ orientation = 'horizontal', onNavigate, issueStatus }: NavMenuProps) {
  const { pathname } = useLocation();
  const { data: currentUser } = useCurrentUser();
  const menuId = useId();
  const vertical = orientation === 'vertical';
  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  const isVisible = (item: NavigationItem) =>
    !item.permission || (currentUser && canAccess(currentUser, item.permission));
  const directLinks = directNavigationItems.filter(isVisible);
  const toolLinks = toolNavigationItems.filter(isVisible);

  const linkButtons = directLinks.map((item) => {
    const severity = item.issueFlag ? issueStatus?.[item.issueFlag] : null;
    const color = severity ? issueSeverityColors[severity] : undefined;
    const description = severity ? `Highest unresolved issue severity: ${severity}` : undefined;
    const descriptionId = description ? `${menuId}-${item.issueFlag}` : undefined;
    return (
      <Indicator
        key={item.to}
        disabled={!severity}
        color={color}
        display="flex"
        size={8}
        offset={6}
        zIndex={1}
        styles={{ indicator: { pointerEvents: 'none' } }}
      >
        <Button
          component={Link}
          to={item.to}
          variant={isActive(item.to) ? 'light' : 'subtle'}
          color={isActive(item.to) ? 'blue' : 'gray'}
          className="nav-button"
          onClick={onNavigate}
          fullWidth={vertical}
          justify={vertical ? 'flex-start' : 'center'}
          aria-describedby={descriptionId}
        >
          {item.label}
          {description && (
            <span hidden id={descriptionId}>
              {description}
            </span>
          )}
        </Button>
      </Indicator>
    );
  });

  return (
    <Stack gap={4} className={vertical ? undefined : 'nav-menu-horizontal'}>
      {linkButtons}
      {toolLinks.length > 0 && (
        <Menu position="bottom-start" withinPortal transitionProps={{ duration: 0 }}>
          <Menu.Target>
            <Button
              variant={pathname.startsWith('/tools') ? 'light' : 'subtle'}
              color={pathname.startsWith('/tools') ? 'blue' : 'gray'}
              rightSection={<IconChevronDown size={14} />}
              className="nav-button"
              fullWidth={vertical}
              justify={vertical ? 'space-between' : 'center'}
            >
              Tools
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Certificate tools</Menu.Label>
            {toolLinks.map((item) => (
              <Menu.Item
                component={Link}
                to={item.to}
                key={item.to}
                onClick={onNavigate}
                color={isActive(item.to) ? 'blue' : undefined}
                data-active={isActive(item.to) || undefined}
                className={isActive(item.to) ? 'nav-submenu-active' : undefined}
                aria-current={isActive(item.to) ? 'page' : undefined}
              >
                {item.label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      )}
    </Stack>
  );
}
