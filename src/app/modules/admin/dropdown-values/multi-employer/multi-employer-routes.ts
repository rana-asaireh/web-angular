import { Routes } from '@angular/router';
import { CompanyClassificationsComponent } from '../company-classifications/company-classifications.component';
import { CompanySizesComponent } from '../company-sizes/company-sizes.component';
import { CompanyTypesComponent } from '../company-types/company-types.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: 'company-sizes', component: CompanySizesComponent, canActivate: [NewVersionNavigationGuard] },
	{ path: 'company-types', component: CompanyTypesComponent, canActivate: [NewVersionNavigationGuard] },
	{
		path: 'company-classifications',
		component: CompanyClassificationsComponent,
		canActivate: [NewVersionNavigationGuard],
	},
];

export default routes;
