import { Routes } from '@angular/router';
import { CountriesAndCitiesComponent } from '../countries-and-cities/countries-and-cities.component';
import { HospitalsComponent } from '../hospitals/hospitals.component';
import { RejectionReasonsComponent } from '../rejection-reasons/rejection-reasons.component';
import { UniversitiesComponent } from '../universities/universities.component';
import { ListComponent } from '../list/list.component';
import { JobPostDropdownListGuard } from './guards/job-post-dropdown-list.guard';
import { CancellationReasonsComponent } from '@modules/admin/dropdown-values/cancellation-reasons/cancellation-reasons.component';

const routes: Routes = [
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'universities', component: UniversitiesComponent },
	{ path: 'rejection-reasons', component: RejectionReasonsComponent },
	{ path: 'cancellation-reasons', component: CancellationReasonsComponent },
	{ path: 'hospitals', component: HospitalsComponent },
	{ path: ':dropdownType', component: ListComponent, canActivate: [JobPostDropdownListGuard] },
];

export default routes;
