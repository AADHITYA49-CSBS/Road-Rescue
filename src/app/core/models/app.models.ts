export type UserRole = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED';

export type ProviderApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'REJECTED';

export type VehicleType = 'Two-Wheeler' | 'Auto-Rickshaw' | 'Car / SUV' | 'Van / LCV';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
}

export interface Vehicle {
  id: string;
  customerId: string;
  type: VehicleType;
  makeModel: string;
  registrationNumber: string;
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
  year: number;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  baseStartingPrice: number;
  icon: string;
  active: boolean;
}

export interface ServiceProvider {
  id: string;
  userId: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  corridor: string;
  address: string;
  lat: number;
  lng: number;
  available: boolean;
  approvalStatus: ProviderApprovalStatus;
}

export interface ServiceListing {
  id: string;
  providerId: string;
  providerName: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  price: number;
  active: boolean;
}

export interface AssistanceRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  providerId: string;
  providerName: string;
  vehicleId: string;
  vehicleLabel: string;
  categoryName: string;
  serviceTitle: string;
  locationText: string;
  lat: number;
  lng: number;
  issueDescription: string;
  status: RequestStatus;
  createdAt: string;
  rating?: number;
  reviewComment?: string;
}
