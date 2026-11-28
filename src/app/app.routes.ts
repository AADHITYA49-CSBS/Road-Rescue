import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'RoadRescue Chennai | Roadside Assistance',
    loadComponent: () =>
      import('./features/public/landing/landing.component').then((m) => m.LandingComponent),
  },
  {
    path: 'login',
    title: 'Login | RoadRescue Chennai',
    loadComponent: () =>
      import('./features/public/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Register | RoadRescue Chennai',
    loadComponent: () =>
      import('./features/public/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'admin/login',
    title: 'Admin Login | RoadRescue Chennai',
    data: { adminOnly: true },
    loadComponent: () =>
      import('./features/public/login/login.component').then((m) => m.LoginComponent),
  },

  // Customer Portal
  {
    path: 'customer',
    canActivate: [authGuard, roleGuard],
    data: { expectedRole: 'CUSTOMER' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Customer Dashboard | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/customer/dashboard/customer-dashboard.component').then(
            (m) => m.CustomerDashboardComponent,
          ),
      },
      {
        path: 'vehicles',
        title: 'My Vehicles | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/customer/vehicles/customer-vehicles.component').then(
            (m) => m.CustomerVehiclesComponent,
          ),
      },
      {
        path: 'services',
        title: 'Nearby Services | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/customer/services/customer-services.component').then(
            (m) => m.CustomerServicesComponent,
          ),
      },
      {
        path: 'request',
        title: 'Request Assistance | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/customer/request-form/customer-request-form.component').then(
            (m) => m.CustomerRequestFormComponent,
          ),
      },
      {
        path: 'requests',
        title: 'My Requests | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/customer/requests/customer-requests.component').then(
            (m) => m.CustomerRequestsComponent,
          ),
      },
    ],
  },

  // Service Provider Portal
  {
    path: 'provider',
    canActivate: [authGuard, roleGuard],
    data: { expectedRole: 'PROVIDER' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Provider Dashboard | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/provider/dashboard/provider-dashboard.component').then(
            (m) => m.ProviderDashboardComponent,
          ),
      },
      {
        path: 'services',
        title: 'Manage Services | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/provider/services/provider-services.component').then(
            (m) => m.ProviderServicesComponent,
          ),
      },
      {
        path: 'location',
        title: 'Business Location | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/provider/location/provider-location.component').then(
            (m) => m.ProviderLocationComponent,
          ),
      },
      {
        path: 'requests',
        title: 'Provider Requests | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/provider/requests/provider-requests.component').then(
            (m) => m.ProviderRequestsComponent,
          ),
      },
    ],
  },

  // Admin Portal
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { expectedRole: 'ADMIN' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Admin Dashboard | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'customers',
        title: 'Manage Customers | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/admin/customers/admin-customers.component').then(
            (m) => m.AdminCustomersComponent,
          ),
      },
      {
        path: 'providers',
        title: 'Manage Providers | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/admin/providers/admin-providers.component').then(
            (m) => m.AdminProvidersComponent,
          ),
      },
      {
        path: 'categories',
        title: 'Service Categories | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/admin/categories/admin-categories.component').then(
            (m) => m.AdminCategoriesComponent,
          ),
      },
      {
        path: 'listings',
        title: 'Service Listings | RoadRescue Chennai',
        loadComponent: () =>
          import('./features/admin/listings/admin-listings.component').then(
            (m) => m.AdminListingsComponent,
          ),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
