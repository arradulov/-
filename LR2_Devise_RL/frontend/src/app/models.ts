export interface Device {
  id: number;
  name: string;
  batteryLevel: number;
  minSpeed: number;
  maxSpeed: number;
}

export interface Mission {
  id: number;
  name: string;
  distance: number;
  timeLimit: number;
}

export type FlightStatus = 'InProgress' | 'Completed' | 'Cancelled';

export interface Flight {
  id: number;
  deviceId: number;
  missionId: number;
  flightTime: number;
  actualDistance: number;
  status: FlightStatus;
}

export interface FlightReport {
  id: number;
  deviceName: string;
  missionName: string;
  flightTime: number;
  actualDistance: number;
  averageSpeed: number;
  status?: FlightStatus;
  isSuccessful?: boolean;
}

export interface LoginResponse {
  access_token: string;
  username: string;
}
