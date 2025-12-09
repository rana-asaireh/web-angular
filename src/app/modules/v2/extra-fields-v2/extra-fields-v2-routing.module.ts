import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ExtraFieldsComponent } from './components/extra-fields/extra-fields.component';
import { ExtraFieldFormComponent } from './components/extra-field-form/extra-field-form.component';
import { ListGuard } from './guards/list.guard';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: ':group',
		component: ExtraFieldsComponent,
		canActivate: [ListGuard, NewVersionNavigationGuard],
	},
	{
		path: ':group/create',
		component: ExtraFieldFormComponent,
		canActivate: [CreateGuard],
	},
	{
		path: ':group/update/:id',
		component: ExtraFieldFormComponent,
		canActivate: [UpdateGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ExtraFieldsV2RoutingModule {}
