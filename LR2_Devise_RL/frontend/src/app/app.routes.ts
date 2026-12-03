import { Routes } from '@angular/router';
import { DevicesPage } from './pages/devices/devices';
import { DeviceFormPage } from './pages/devices/device-form';
import { MissionsPage } from './pages/missions/missions';
import { MissionFormPage } from './pages/missions/mission-form';
import { FlightsPage } from './pages/flights/flights';
import { FlightFormPage } from './pages/flights/flight-form';
import { ReportsPage } from './pages/reports/reports';
import { LoginPage } from './pages/login/login';
import { adminGuard, authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'devices', pathMatch: 'full' },
  { path: 'login', component: LoginPage, title: 'Вход · Drone Lab' },
  { path: 'devices', component: DevicesPage, title: 'Устройства · Drone Lab' },
  { path: 'devices/new', component: DeviceFormPage, canActivate: [adminGuard], title: 'Добавление устройства · Drone Lab' },
  { path: 'devices/:id/edit', component: DeviceFormPage, canActivate: [adminGuard], title: 'Изменение устройства · Drone Lab' },
  { path: 'devices/:id', component: DeviceFormPage, title: 'Устройство · Drone Lab' },
  { path: 'missions', component: MissionsPage, title: 'Миссии · Drone Lab' },
  { path: 'missions/new', component: MissionFormPage, canActivate: [adminGuard], title: 'Добавление миссии · Drone Lab' },
  { path: 'missions/:id/edit', component: MissionFormPage, canActivate: [adminGuard], title: 'Изменение миссии · Drone Lab' },
  { path: 'missions/:id', component: MissionFormPage, title: 'Миссия · Drone Lab' },
  { path: 'flights', component: FlightsPage, title: 'Полёты · Drone Lab' },
  { path: 'flights/new', component: FlightFormPage, canActivate: [adminGuard], title: 'Запуск полёта · Drone Lab' },
  { path: 'flights/:id', component: FlightFormPage, title: 'Полёт · Drone Lab' },
  { path: 'reports', component: ReportsPage, canActivate: [authGuard], title: 'Отчёты · Drone Lab' },
  { path: '**', redirectTo: 'devices' }
];
