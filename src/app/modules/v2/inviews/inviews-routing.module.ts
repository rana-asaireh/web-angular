import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InviewsTargetedProfileListComponent } from './inviews-targeted-profile-list/inviews-targeted-profile-list.component';
import { InviewsJobsModalComponent } from './inviews-jobs-modal/inviews-jobs-modal.component';

const routes: Routes = [
	{ path: '', component: InviewsTargetedProfileListComponent },
	{
		path: 'create',
		component: InviewsJobsModalComponent,
	},
	{ path: 'update/:id', component: InviewsJobsModalComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InviewsRoutingModule {}
