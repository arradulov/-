import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Mission } from '../../models';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError, sortItems } from '../../shared/helpers';
import { Icon } from '../../shared/icon';

@Component({ imports: [FormsModule, RouterLink, Icon], templateUrl: './missions.html' })
export class MissionsPage {
  readonly missions = signal<Mission[]>([]);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly error = signal('');
  query = '';
  view = 'table';
  sortBy: keyof Mission = 'id';
  direction = 1;

  constructor(private api: ApiService, public auth: AuthService) { this.load(); }
  load() {
    this.loading.set(true);
    this.error.set('');
    this.api.getMissions().subscribe({
      next: missions => { this.missions.set(missions); this.loading.set(false); },
      error: error => { this.error.set(apiError(error)); this.loading.set(false); }
    });
  }
  get shown() {
    const query = this.query.trim().toLowerCase();
    return sortItems(this.missions().filter(mission =>
      mission.name.toLowerCase().includes(query) || String(mission.id).includes(query)),
      this.sortBy, this.direction);
  }
  sort(key: keyof Mission) {
    this.direction = this.sortBy === key ? -this.direction : 1;
    this.sortBy = key;
  }
  delete(mission: Mission) {
    if (!confirm('Удалить миссию «' + mission.name + '»?')) return;
    this.deleting.set(true);
    this.api.deleteMission(mission.id).subscribe({
      next: () => { this.deleting.set(false); this.load(); },
      error: error => { this.error.set(apiError(error)); this.deleting.set(false); }
    });
  }
}
