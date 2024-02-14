import { Routes } from '@angular/router';
import { CompanyClassificationsComponent } from '../company-classifications/company-classifications.component';
import { CompanySizesComponent } from '../company-sizes/company-sizes.component';
import { CompanyTypesComponent } from '../company-types/company-types.component';

const routes: Routes = [
	{ path: 'company-sizes', component: CompanySizesComponent },
	{ path: 'company-types', component: CompanyTypesComponent },
	{ path: 'company-classifications', component: CompanyClassificationsComponent },
];

export default routes;
