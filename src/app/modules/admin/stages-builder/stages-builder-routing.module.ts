import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { EditGuard } from './guards/edit.guard';
import { ListGuard } from './guards/list.guard';
import { StageTemplateUpdateGuard } from './guards/stage-template-update.guard';
import { StageFormComponent } from './stage-form/stage-form.component';
import { StagesBuilderComponent } from './stages-builder/stages-builder.component';
import { StagesTemplatesFormComponent } from './stages-templates/stages-templates-form/stages-templates-form.component';

const routes: Routes = [
	{ path: '', component: StagesBuilderComponent, canActivate: [ListGuard] },
	{ path: 'create', component: StageFormComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: StageFormComponent, canActivate: [EditGuard] },
	{ path: ':page', component: StagesBuilderComponent, canActivate: [ListGuard] },
	{
		path: 'templates',
		children: [
			{
				path: 'update/:templateId',
				component: StagesTemplatesFormComponent,
				canActivate: [StageTemplateUpdateGuard],
			},
			{
				path: 'update/:templateId/create',
				component: StageFormComponent,
				canActivate: [CreateGuard],
			},
			{ path: 'update/:id/update/:templateId', component: StageFormComponent, canActivate: [EditGuard] },
		],
	},
	{ path: 'templates/:page', component: StagesBuilderComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StagesBuilderRoutingModule {}
