import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobRequisitionsComponent } from './job-requisitions.component';

const routes: Routes = [
	{
		path: '',
		component: JobRequisitionsComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobRequisitionsRoutingModule {}
