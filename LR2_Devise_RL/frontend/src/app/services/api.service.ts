import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Device, Flight, FlightReport, Mission } from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getDevices() { return this.http.get<Device[]>('/api/devices'); }
  getDevice(id: number) { return this.http.get<Device>('/api/devices/' + id); }
  createDevice(device: Device) { return this.http.post<Device>('/api/devices', device); }
  updateDevice(device: Device) {
    return this.http.put<void>('/api/devices/' + device.id, device);
  }
  deleteDevice(id: number) { return this.http.delete<void>('/api/devices/' + id); }

  getMissions() { return this.http.get<Mission[]>('/api/missions'); }
  getMission(id: number) { return this.http.get<Mission>('/api/missions/' + id); }
  createMission(mission: Mission) { return this.http.post<Mission>('/api/missions', mission); }
  updateMission(mission: Mission) {
    return this.http.put<void>('/api/missions/' + mission.id, mission);
  }
  deleteMission(id: number) { return this.http.delete<void>('/api/missions/' + id); }

  getFlights() { return this.http.get<Flight[]>('/api/flightresults'); }
  getFlight(id: number) { return this.http.get<Flight>('/api/flightresults/' + id); }
  startFlight(deviceId: number, missionId: number) {
    return this.http.post<Flight>('/api/flightresults/start', { deviceId, missionId });
  }
  completeFlight(id: number, flightTime: number, actualDistance: number) {
    return this.http.put<Flight>('/api/flightresults/' + id + '/complete',
      { flightTime, actualDistance });
  }
  cancelFlight(id: number) {
    return this.http.put<Flight>('/api/flightresults/' + id + '/cancel', {});
  }
  deleteFlight(id: number) { return this.http.delete<void>('/api/flightresults/' + id); }

  getReport(successful: boolean) {
    const path = successful ? 'successful-flights' : 'flights';
    return this.http.get<FlightReport[]>('/api/reports/' + path);
  }
}
