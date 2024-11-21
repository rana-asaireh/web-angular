import { Routes } from '@angular/router';
import { CountriesAndCitiesComponent } from '../countries-and-cities/countries-and-cities.component';
import { HospitalsComponent } from '../hospitals/hospitals.component';
import { RejectionReasonsComponent } from '../rejection-reasons/rejection-reasons.component';
import { UniversitiesComponent } from '../universities/universities.component';
import { ListComponent } from '../list/list.component';

const routes: Routes = [
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'universities', component: UniversitiesComponent },
	{ path: 'rejection-reasons', component: RejectionReasonsComponent },
	{ path: 'hospitals', component: HospitalsComponent },
	{ path: ':dropdownType', component: ListComponent },
];

export default routes;
