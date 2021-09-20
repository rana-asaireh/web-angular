import { ThemeComponent } from './theme/theme.component';
import { AccessGuard } from './theme/guards/access.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EvaluationFormLayoutEditorComponent } from './theme/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-editor.component';
import { EvaluationFormLayoutUpdateGuard } from './theme/guards/evaluation-form-layout-update.guard';
import { EvaluationFormLayoutCreateGuard } from './theme/guards/evaluation-form-layout-create.guard';

const routes: Routes = [
	{ path: 'theme', component: ThemeComponent, canActivate: [AccessGuard] },
	{
		path: 'theme/evaluation-form-layout/create',
		component: EvaluationFormLayoutEditorComponent,
		canActivate: [EvaluationFormLayoutCreateGuard],
	},
	{
		path: 'theme/evaluation-form-layout/update/:id',
		component: EvaluationFormLayoutEditorComponent,
		canActivate: [EvaluationFormLayoutUpdateGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminSettingsRoutingModule {}
