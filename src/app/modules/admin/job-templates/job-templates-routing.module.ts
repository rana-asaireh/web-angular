import { JobTemplatesListGuard } from './guards/job-templates-list.guard';
import { JobTemplatesCreateGuard } from './guards/job-templates-create.guard';
import { JobTemplatesListComponent } from './job-templates-list/job-templates-list.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobTemplatesSubmitComponent } from './job-templates-submit/job-templates-submit.component';
import { JobTemplatesUpdateGuard } from './guards/job-templates-update.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', component: JobTemplatesListComponent, canActivate: [JobTemplatesListGuard, NewVersionNavigationGuard] },
	{ path: 'create', component: JobTemplatesSubmitComponent, canActivate: [JobTemplatesCreateGuard] },
	{ path: ':id', component: JobTemplatesSubmitComponent, canActivate: [JobTemplatesUpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobTemplatesRoutingModule {}
