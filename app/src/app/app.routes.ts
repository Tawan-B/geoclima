import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Educacional } from './pages/educacional/educacional';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'educacional',
    component: Educacional
  }
];
