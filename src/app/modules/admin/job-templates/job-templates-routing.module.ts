import { JobTemplatesListComponent } from './job-templates-list/job-templates-list.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobTemplatesSubmitComponent } from './job-templates-submit/job-templates-submit.component';

const routes: Routes = [
	{ path: '', component: JobTemplatesListComponent },
	{ path: 'create', component: JobTemplatesSubmitComponent },
	{ path: ':id', component: JobTemplatesSubmitComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobTemplatesRoutingModule {}
