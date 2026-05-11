import { NavItem } from '../models/nav-item';

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Login',
    icon: 'login',
    route: '/auth/login'
  },
    {
    label: 'Register',
    icon: 'how_to_reg',
    route: '/auth/register'
  },
  {
    label: 'Jobs',
    icon: 'work',
    route: '/jobs'
  },
  {
    label: 'About',
    icon: 'info',
    route: '/about'
  }
];
