import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Mission } from '../../models';
import { Observable } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError } from '../../shared/helpers';

@Component({ imports: [FormsModule, RouterLink], templateUrl: './mission-form.html' })
export class MissionFormPage {
  mission: Mission = { id: 0, name: '', distance: 100, timeLimit: 60 };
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
      this.api.getMission(id).subscribe({
        next: mission => { this.mission = mission; this.loading.set(false); },
        error: error => { this.error.set(apiError(error)); this.loading.set(false); }
      });
    }
  }
  save(form: NgForm) {
    if (form.invalid || !this.mission.name.trim() || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.mission.name = this.mission.name.trim();
    const request: Observable<Mission | void> = this.isNew
      ? this.api.createMission(this.mission) : this.api.updateMission(this.mission);
    request.subscribe({
      next: () => { this.saving.set(false); void this.router.navigate(['/missions']); },
      error: error => { this.error.set(apiError(error)); this.saving.set(false); }
    });
  }
}
