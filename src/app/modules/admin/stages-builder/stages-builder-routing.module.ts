import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { EditGuard } from './guards/edit.guard';
import { ListGuard } from './guards/list.guard';
import { StageTemplateUpdateGuard } from './guards/stage-template-update.guard';
import { StageFormComponent } from './stage-form/stage-form.component';
import { StagesBuilderComponent } from './stages-builder/stages-builder.component';
import { StagesTemplatesFormComponent } from './stages-templates/stages-templates-form/stages-templates-form.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

//To Do:  To change the inner code of NewVersionNavigationGuard after refactoring stages-builder-list component
const routes: Routes = [
	{ path: '', component: StagesBuilderComponent, canActivate: [ListGuard, NewVersionNavigationGuard] },
	{ path: 'create', component: StageFormComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: StageFormComponent, canActivate: [EditGuard] },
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
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StagesBuilderRoutingModule {}
