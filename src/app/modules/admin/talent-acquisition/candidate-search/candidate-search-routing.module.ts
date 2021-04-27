import { CandidateProfileComponent } from './candidate-profile/candidate-profile.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CandidatesListComponent } from './candidates-list/candidates-list.component';

const routes: Routes = [
	{
		path: '',
		component: CandidatesListComponent,
	},
	{
		path: 'profile/:id',
		component: CandidateProfileComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class CandidateSearchRoutingModule {}
