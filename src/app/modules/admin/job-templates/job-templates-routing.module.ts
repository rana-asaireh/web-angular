import { JobTemplatesListGuard } from './guards/job-templates-list.guard';
import { JobTemplatesUpsertGuard } from './guards/job-templates-upsert.guard';
import { JobTemplatesListComponent } from './job-templates-list/job-templates-list.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobTemplatesSubmitComponent } from './job-templates-submit/job-templates-submit.component';

const routes: Routes = [
	{ path: '', component: JobTemplatesListComponent, canActivate: [JobTemplatesListGuard] },
	{ path: 'create', component: JobTemplatesSubmitComponent, canActivate: [JobTemplatesUpsertGuard] },
	{ path: ':id', component: JobTemplatesSubmitComponent, canActivate: [JobTemplatesListGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobTemplatesRoutingModule {}
