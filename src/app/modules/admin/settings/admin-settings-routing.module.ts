import { ThemeComponent } from './theme/theme.component';
import { AccessGuard } from './theme/guards/access.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EvaluationFormLayoutEditorComponent } from './theme/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-editor.component';

const routes: Routes = [
	{ path: 'theme', component: ThemeComponent, canActivate: [AccessGuard] },
	{ path: 'theme/evaluation-form-layout/create', component: EvaluationFormLayoutEditorComponent },
	{ path: 'theme/evaluation-form-layout/update', component: EvaluationFormLayoutEditorComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminSettingsRoutingModule {}
