import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JobVacancyRequisitionComponent } from './components/job-vacancy-requisition/job-vacancy-requisition.component';
import { JobVacancyRequisitionSubmitComponent } from './components/job-vacancy-requisition-submit/job-vacancy-requisition-submit.component';
import { UpdateVacancyRequsitionGuard } from './guards/update-vacancy-requisition.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: 'job-vacancy-requisition',
		canActivate: [UpdateVacancyRequsitionGuard, NewVersionNavigationGuard],
		children: [
			{
				path: '',
				component: JobVacancyRequisitionComponent,
			},
			{
				path: ':structureType',
				component: JobVacancyRequisitionSubmitComponent,
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSettingsRoutingModule {}
