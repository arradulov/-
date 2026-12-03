import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Device } from '../../models';
import { Observable } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError } from '../../shared/helpers';

@Component({ imports: [FormsModule, RouterLink], templateUrl: './device-form.html' })
export class DeviceFormPage {
  device: Device = { id: 0, name: '', batteryLevel: 100, minSpeed: 0, maxSpeed: 15 };
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly isNew: boolean;
  readonly editable: boolean;

  constructor(private api: ApiService, public auth: AuthService,
    route: ActivatedRoute, private router: Router) {
    const id = Number(route.snapshot.paramMap.get('id'));
    this.isNew = !route.snapshot.paramMap.has('id');
    this.editable = this.isNew || route.snapshot.url.some(part => part.path === 'edit');
    if (!this.isNew) {
      this.loading.set(true);
      this.api.getDevice(id).subscribe({
        next: device => { this.device = device; this.loading.set(false); },
        error: error => { this.error.set(apiError(error)); this.loading.set(false); }
      });
    }
  }

  save(form: NgForm) {
    if (form.invalid || !this.device.name.trim()
      || this.device.minSpeed > this.device.maxSpeed || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.device.name = this.device.name.trim();
    const request: Observable<Device | void> = this.isNew
      ? this.api.createDevice(this.device) : this.api.updateDevice(this.device);
    request.subscribe({
      next: () => { this.saving.set(false); void this.router.navigate(['/devices']); },
      error: error => { this.error.set(apiError(error)); this.saving.set(false); }
    });
  }
}
