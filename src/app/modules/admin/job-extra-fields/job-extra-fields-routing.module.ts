import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ViewGuard } from './guards/view.guard';
import { JobExtraInputFieldListComponent } from './components/job-extra-input-field-list/job-extra-input-field-list.component';
import { JobPostExtraFieldSubmissionFromComponent } from './components/job-post-extra-field-submission-from/job-post-extra-field-submission-from.component';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', component: JobExtraInputFieldListComponent, canActivate: [ViewGuard, NewVersionNavigationGuard] },
	{ path: 'create', component: JobPostExtraFieldSubmissionFromComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: JobPostExtraFieldSubmissionFromComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExtraFieldsBuilderRoutingModule {}
