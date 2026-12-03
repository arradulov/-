import { Component, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Device, Flight, Mission } from '../../models';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError, statusLabel } from '../../shared/helpers';

@Component({ imports: [FormsModule, RouterLink, DecimalPipe], templateUrl: './flight-form.html' })
export class FlightFormPage {
  readonly flight = signal<Flight | null>(null);
  readonly devices = signal<Device[]>([]);
  readonly missions = signal<Mission[]>([]);
  readonly flights = signal<Flight[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly isNew: boolean;
  deviceId = 0;
  missionId = 0;
  flightTime: number | null = null;
  actualDistance: number | null = null;
  statusLabel = statusLabel;

  constructor(private api: ApiService, public auth: AuthService,
    route: ActivatedRoute, private router: Router) {
    const id = Number(route.snapshot.paramMap.get('id'));
    this.isNew = !route.snapshot.paramMap.has('id');
    forkJoin({ devices: this.api.getDevices(), missions: this.api.getMissions(),
      flights: this.api.getFlights() }).subscribe({
      next: data => {
        this.devices.set(data.devices);
        this.missions.set(data.missions);
        this.flights.set(data.flights);
        if (this.isNew) this.loading.set(false);
        else this.api.getFlight(id).subscribe({
          next: flight => { this.flight.set(flight); this.loading.set(false); },
          error: error => { this.error.set(apiError(error)); this.loading.set(false); }
        });
      },
      error: error => { this.error.set(apiError(error)); this.loading.set(false); }
    });
  }
  unavailable(device: Device) {
    return device.batteryLevel < 20 || this.flights().some(flight =>
      flight.deviceId === device.id && flight.status === 'InProgress');
  }
  deviceName(id: number) { return this.devices().find(device => device.id === id)?.name ?? '#' + id; }
  missionName(id: number) { return this.missions().find(mission => mission.id === id)?.name ?? '#' + id; }
  get successful() {
    const flight = this.flight();
    const mission = this.missions().find(mission => mission.id === flight?.missionId);
    return flight?.status === 'Completed' && mission && flight.flightTime > 0
      && flight.actualDistance >= mission.distance && flight.flightTime <= mission.timeLimit;
  }
  start(form: NgForm) {
    if (form.invalid || !this.deviceId || !this.missionId || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.api.startFlight(this.deviceId, this.missionId).subscribe({
      next: flight => { this.saving.set(false); void this.router.navigate(['/flights', flight.id]); },
      error: error => { this.error.set(apiError(error)); this.saving.set(false); }
    });
  }
  complete(form: NgForm) {
    const flight = this.flight();
    if (form.invalid || !flight || this.flightTime === null || this.flightTime <= 0
      || this.actualDistance === null || this.actualDistance < 0 || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.api.completeFlight(flight.id, this.flightTime, this.actualDistance).subscribe({
      next: result => {
        this.flight.set(result);
        this.saving.set(false);
        this.message.set('Полёт завершён. Результат сохранён.');
      },
      error: error => { this.error.set(apiError(error)); this.saving.set(false); }
    });
  }
  cancel() {
    const flight = this.flight();
    if (!flight || !confirm('Отменить полёт #' + flight.id + '?')) return;
    this.saving.set(true);
    this.error.set('');
    this.api.cancelFlight(flight.id).subscribe({
      next: result => { this.flight.set(result); this.saving.set(false); this.message.set('Полёт отменён. Устройство свободно.'); },
      error: error => { this.error.set(apiError(error)); this.saving.set(false); }
    });
  }
}
