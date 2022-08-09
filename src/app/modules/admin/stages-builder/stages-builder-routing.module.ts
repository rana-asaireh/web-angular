import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { EditGuard } from './guards/edit.guard';
import { StageFormComponent } from './stage-form/stage-form.component';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';
import { StagesBuilderComponent } from './stages-builder/stages-builder.component';
import { StagesTemplatesFormComponent } from './stages-templates/stages-templates-form/stages-templates-form.component';
import { StagesTemplatesListComponent } from './stages-templates/stages-templates-list/stages-templates-list.component';

const routes: Routes = [
	{ path: '', component: StagesBuilderComponent, canActivate: [EditGuard] },
	{ path: 'create', component: StageFormComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: StageFormComponent, canActivate: [EditGuard] },
	{
		path: 'templates',
		children: [
			{
				path: '',
				component: StagesTemplatesListComponent,
			},
			{
				path: 'update/:templateId',
				component: StagesTemplatesFormComponent,
			},
			{
				path: '',
				component: StagesBuilderListComponent,
			},
			{
				path: 'update/:templateId/create',
				component: StageFormComponent,
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StagesBuilderRoutingModule {}
