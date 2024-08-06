import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ViewGuard } from './guards/view.guard';
import { JobExtraInputFieldListComponent } from './components/job-extra-input-field-list/job-extra-input-field-list.component';
import { JobPostExtraFieldSubmissionFromComponent } from './components/job-post-extra-field-submission-from/job-post-extra-field-submission-from.component';

const routes: Routes = [
	{ path: '', component: JobExtraInputFieldListComponent, canActivate: [ViewGuard] },
	{ path: 'create', component: JobPostExtraFieldSubmissionFromComponent, canActivate: [ViewGuard] },
	{ path: 'update/:id', component: JobPostExtraFieldSubmissionFromComponent, canActivate: [ViewGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExtraFieldsBuilderRoutingModule {}
