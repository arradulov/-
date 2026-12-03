import { Component, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FlightReport } from '../../models';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { apiError, sortItems, statusLabel } from '../../shared/helpers';
import { Icon } from '../../shared/icon';

@Component({ imports: [FormsModule, RouterLink, DecimalPipe, Icon], templateUrl: './reports.html' })
export class ReportsPage {
  readonly reports = signal<FlightReport[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  successful = false;
  query = '';
  view = 'table';
  sortBy: keyof FlightReport = 'id';
  direction = -1;
  statusLabel = statusLabel;

  constructor(private api: ApiService, public auth: AuthService) { this.load(false); }
  load(successful: boolean) {
    this.successful = successful;
    this.loading.set(true);
    this.error.set('');
    this.reports.set([]);
    this.api.getReport(successful).subscribe({
      next: rows => {
        this.reports.set(rows.map(row => ({ ...row,
          status: row.status ?? 'Completed', isSuccessful: successful || row.isSuccessful })));
        this.loading.set(false);
      },
      error: error => { this.error.set(apiError(error)); this.loading.set(false); }
    });
  }
  get shown() {
    const query = this.query.trim().toLowerCase();
    return sortItems(this.reports().filter(row =>
      (row.deviceName + ' ' + row.missionName + ' ' + row.id).toLowerCase().includes(query)),
      this.sortBy, this.direction);
  }
  sort(key: keyof FlightReport) {
    this.direction = this.sortBy === key ? -this.direction : 1;
    this.sortBy = key;
  }
}
