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
import { OLD_PATHS } from '@new-version-app/constants/routes.constants';
import { StagesTemplateGuard } from './guards/stages-template.guard';
import { StagesBuilderGuard } from './guards/stages-builder.guard';
import { StagesTemplatesListComponent } from './stages-templates/stages-templates-list/stages-templates-list.component';

const routes: Routes = [
	{
		path: '',
		component: StagesBuilderComponent,
		canActivate: [ListGuard, StagesBuilderGuard, NewVersionNavigationGuard],
	},
	{ path: 'create', component: StageFormComponent, canActivate: [CreateGuard, StagesBuilderGuard] },
	{ path: 'update/:id', component: StageFormComponent, canActivate: [EditGuard, StagesBuilderGuard] },
	{
		path: 'templates',
		children: [
			{
				path: '',
				component: StagesTemplatesListComponent,
				canActivate: [StagesTemplateGuard, ListGuard, NewVersionNavigationGuard],
			},
			{
				path: 'update/:templateId',
				component: StagesTemplatesFormComponent,
				canActivate: [StageTemplateUpdateGuard, NewVersionNavigationGuard],
				data: { fullPath: OLD_PATHS.STAGES_TEMPLATE_UPDATE },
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
