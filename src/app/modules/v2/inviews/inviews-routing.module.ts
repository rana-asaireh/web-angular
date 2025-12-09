import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InviewsTargetedProfileListComponent } from './inviews-targeted-profile-list/inviews-targeted-profile-list.component';
import { InviewsTargetedProfileComponent } from './inviews-targeted-profile/inviews-targeted-profile.component';
import { ListGuard } from '@v2/inviews/guards/list.guard';
import { CreateGuard } from '@v2/inviews/guards/create.guard';
import { UpdateGuard } from '@v2/inviews/guards/update.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', component: InviewsTargetedProfileListComponent, canActivate: [ListGuard, NewVersionNavigationGuard] },
	{
		path: 'create',
		component: InviewsTargetedProfileComponent,
		canActivate: [CreateGuard],
	},
	{ path: 'update/:id', component: InviewsTargetedProfileComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InviewsRoutingModule {}
