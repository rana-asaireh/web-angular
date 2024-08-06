import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ExtraFieldsComponent } from './components/extra-fields/extra-fields.component';
import { ExtraFieldFormComponent } from './components/extra-field-form/extra-field-form.component';

const routes: Routes = [
	{
		path: ':group',
		component: ExtraFieldsComponent,
	},
	{
		path: ':group/create',
		component: ExtraFieldFormComponent,
	},
	{
		path: ':group/update/:id',
		component: ExtraFieldFormComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ExtraFieldsV2RoutingModule {}
