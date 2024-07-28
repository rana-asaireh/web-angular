import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ExtraFieldsComponent } from './components/extra-fields/extra-fields.component';

const routes: Routes = [
	{
		path: ':group',
		component: ExtraFieldsComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ExtraFieldsRoutingModule {}
