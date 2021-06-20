import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { JobPostDetailsPageComponent } from './job-posts-list/job-post-details-page/job-post-details-page.component';
import { VacancySubmitComponent } from './job-posts-list/vacancy-submit/vacancy-submit/vacancy-submit.component';

const routes: Routes = [
	{ path: '', component: JobPostsListComponent },
	{ path: 'add-vacancy', component: VacancySubmitComponent },
	{ path: 'edit-vacancy/:id', component: VacancySubmitComponent },
	{ path: 'details', component: JobPostDetailsPageComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ManPowerPlanRoutingModule {}
