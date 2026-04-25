import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Avatar,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  Divider,
  Button,
  Tooltip,
} from '@fluentui/react-components';
import {
  BookRegular,
  SignOutRegular,
  PersonRegular,
  WeatherSunnyRegular,
  WeatherMoonRegular,
} from '@fluentui/react-icons';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { queryClient } from '../api/queryClient';

const useStyles = makeStyles({
  bar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 32px',
    height: '48px',
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundInverted,
    boxShadow: tokens.shadow4,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  brandText: {
    color: tokens.colorNeutralForegroundInverted,
    fontWeight: '700',
    fontSize: '14px',
    letterSpacing: '0.02em',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  userName: {
    color: tokens.colorNeutralForegroundInverted,
    fontSize: '13px',
  },
  themeToggle: {
    color: tokens.colorNeutralForegroundInverted,
    minWidth: 'unset',
    padding: '4px',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.15)',
    },
  },
});

export function Navbar() {
  const styles = useStyles();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { theme, toggleTheme } = useThemeStore();

  const handleLogout = () => {
    logout();
    queryClient.clear();
    navigate('/login');
  };

  return (
    <nav className={styles.bar}>
      <div className={styles.brand}>
        <BookRegular style={{ color: 'white', fontSize: '20px' }} />
        <Text className={styles.brandText}>
          Biblioteca Municipal · Casa de la Cultura de Lavalleja
        </Text>
      </div>

      <div className={styles.userSection}>
        <Tooltip
          content={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          relationship="label"
        >
          <Button
            className={styles.themeToggle}
            appearance="transparent"
            icon={theme === 'dark' ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
            onClick={toggleTheme}
          />
        </Tooltip>
        <Text className={styles.userName}>{user?.name}</Text>
        <Menu>
          <MenuTrigger>
            <Avatar
              name={user?.name ?? ''}
              color="brand"
              size={28}
              style={{ cursor: 'pointer' }}
            />
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem icon={<PersonRegular />} disabled>
                {user?.email}
              </MenuItem>
              <Divider />
              <MenuItem icon={<SignOutRegular />} onClick={handleLogout}>
                Cerrar sesión
              </MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
      </div>
    </nav>
  );
}
