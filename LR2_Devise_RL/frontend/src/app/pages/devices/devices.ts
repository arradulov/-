import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Device, Flight } from '../../models';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError, sortItems } from '../../shared/helpers';
import { Icon } from '../../shared/icon';

@Component({
  imports: [FormsModule, RouterLink, Icon],
  templateUrl: './devices.html'
})
export class DevicesPage {
  readonly devices = signal<Device[]>([]);
  readonly flights = signal<Flight[]>([]);
  readonly error = signal('');
  readonly loading = signal(true);
  readonly deleting = signal(false);
  query = '';
  filter = 'all';
  view = 'table';
  sortBy: keyof Device = 'id';
  direction = 1;

  constructor(private api: ApiService, public auth: AuthService) { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    forkJoin({ devices: this.api.getDevices(), flights: this.api.getFlights() }).subscribe({
      next: data => {
        this.devices.set(data.devices);
        this.flights.set(data.flights);
        this.loading.set(false);
      },
      error: error => { this.error.set(apiError(error)); this.loading.set(false); }
    });
  }

  isBusy(id: number) {
    return this.flights().some(flight => flight.deviceId === id && flight.status === 'InProgress');
  }
  state(device: Device) {
    return this.isBusy(device.id) ? 'busy' : device.batteryLevel < 20 ? 'low' : 'ready';
  }
  stateLabel(device: Device) {
    return this.isBusy(device.id) ? 'В полёте' : device.batteryLevel < 20 ? 'Нужна зарядка' : 'Готово к полёту';
  }
  get readyCount() { return this.devices().filter(device => this.state(device) === 'ready').length; }
  get busyCount() { return this.devices().filter(device => this.isBusy(device.id)).length; }
  get shown() {
    const query = this.query.trim().toLowerCase();
    const filtered = this.devices().filter(device =>
      (device.name.toLowerCase().includes(query) || String(device.id).includes(query))
      && (this.filter === 'all' || this.state(device) === this.filter));
    return sortItems(filtered, this.sortBy, this.direction);
  }
  sort(key: keyof Device) {
    this.direction = this.sortBy === key ? -this.direction : 1;
    this.sortBy = key;
  }
  delete(device: Device) {
    if (!confirm('Удалить устройство «' + device.name + '»?')) return;
    this.deleting.set(true);
    this.api.deleteDevice(device.id).subscribe({
      next: () => { this.deleting.set(false); this.load(); },
      error: error => { this.error.set(apiError(error)); this.deleting.set(false); }
    });
  }
}
