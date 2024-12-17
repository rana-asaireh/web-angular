import { Routes } from '@angular/router';
import { CountriesAndCitiesComponent } from '../countries-and-cities/countries-and-cities.component';
import { LocationsComponent } from '../locations/locations.component';
import { UniversitiesComponent } from '../universities/universities.component';
import { ListComponent } from '../list/list.component';

const routes: Routes = [
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'universities', component: UniversitiesComponent },
	{ path: 'locations', component: LocationsComponent },
	{ path: ':dropdownType', component: ListComponent },
];

export default routes;
