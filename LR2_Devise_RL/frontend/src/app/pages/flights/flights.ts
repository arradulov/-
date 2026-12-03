import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Device, Flight, Mission } from '../../models';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError, sortItems, statusLabel } from '../../shared/helpers';
import { Icon } from '../../shared/icon';

@Component({ imports: [FormsModule, RouterLink, Icon], templateUrl: './flights.html' })
export class FlightsPage {
  readonly flights = signal<Flight[]>([]);
  readonly devices = signal<Device[]>([]);
  readonly missions = signal<Mission[]>([]);
  readonly loading = signal(true);
  readonly working = signal(false);
  readonly error = signal('');
  query = '';
  filter = '';
  view = 'table';
  sortBy: keyof Flight = 'id';
  direction = -1;
  statusLabel = statusLabel;

  constructor(private api: ApiService, public auth: AuthService) { this.load(); }
  load() {
    this.loading.set(true);
    this.error.set('');
    forkJoin({ flights: this.api.getFlights(), devices: this.api.getDevices(),
      missions: this.api.getMissions() }).subscribe({
      next: data => {
        this.flights.set(data.flights);
        this.devices.set(data.devices);
        this.missions.set(data.missions);
        this.loading.set(false);
      },
      error: error => { this.error.set(apiError(error)); this.loading.set(false); }
    });
  }
  deviceName(id: number) { return this.devices().find(device => device.id === id)?.name ?? '#' + id; }
  missionName(id: number) { return this.missions().find(mission => mission.id === id)?.name ?? '#' + id; }
  get activeCount() { return this.flights().filter(flight => flight.status === 'InProgress').length; }
  get completedCount() { return this.flights().filter(flight => flight.status === 'Completed').length; }
  get shown() {
    const query = this.query.trim().toLowerCase();
    return sortItems(this.flights().filter(flight =>
      (!this.filter || flight.status === this.filter)
      && (String(flight.id).includes(query) || this.deviceName(flight.deviceId).toLowerCase().includes(query)
        || this.missionName(flight.missionId).toLowerCase().includes(query))),
      this.sortBy, this.direction);
  }
  sort(key: keyof Flight) {
    this.direction = this.sortBy === key ? -this.direction : 1;
    this.sortBy = key;
  }
  cancel(flight: Flight) {
    if (!confirm('Отменить полёт #' + flight.id + '?')) return;
    this.working.set(true);
    this.api.cancelFlight(flight.id).subscribe({
      next: () => { this.working.set(false); this.load(); },
      error: error => { this.error.set(apiError(error)); this.working.set(false); }
    });
  }
  delete(flight: Flight) {
    if (!confirm('Удалить полёт #' + flight.id + ' и его результат?')) return;
    this.working.set(true);
    this.api.deleteFlight(flight.id).subscribe({
      next: () => { this.working.set(false); this.load(); },
      error: error => { this.error.set(apiError(error)); this.working.set(false); }
    });
  }
}
