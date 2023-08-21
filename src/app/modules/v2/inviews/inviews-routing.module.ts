import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InviewsTargetedProfileListComponent } from './inviews-targeted-profile-list/inviews-targeted-profile-list.component';
import { InviewsTargetedProfileComponent } from './inviews-targeted-profile/inviews-targeted-profile.component';

const routes: Routes = [
	{ path: '', component: InviewsTargetedProfileListComponent },
	{
		path: 'create',
		component: InviewsTargetedProfileComponent,
	},
	{ path: 'update/:id', component: InviewsTargetedProfileComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InviewsRoutingModule {}
