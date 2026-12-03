import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-icon',
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path [attr.d]="paths[name] || paths['grid']" />
  </svg>`,
  styles: [':host {display:inline-flex;width:1.2em;height:1.2em;flex-shrink:0} svg{width:100%;height:100%}']
})
export class Icon {
  @Input() name = '';
  paths: Record<string, string> = {
    devices: 'M8 8l8 8M8 16l8-8M9 5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM9 19a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    missions: 'M5 21V4m0 0c5-5 9 5 15 0v11c-6 5-10-5-15 0',
    flights: 'm3 11 18-8-8 18-2-8-8-2Zm8 2L21 3',
    reports: 'M5 3h10l4 4v14H5V3Zm10 0v5h4M9 16v2m3-6v6m3-9v9',
    plus: 'M12 5v14M5 12h14',
    search: 'm21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    table: 'M3 4h18v16H3V4Zm0 5h18M3 14h18M9 4v16',
    grid: 'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z',
    logout: 'M9 4H4v16h5m5-12 4 4-4 4m-5-4h13',
    refresh: 'M20 6v5h-5M4 18v-5h5m-5-2a8 8 0 0 1 13-6l3 3M4 16l3 3a8 8 0 0 0 13-6',
    lock: 'M6 11h12v10H6V11Zm3 0V6a3 3 0 0 1 6 0v5m-3 4v2'
  };
}
