import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';
import { SubmitEvaluationComponent } from './submit-evaluation/submit-evaluation.component';
import { StandardEvaluationComponent } from './standard-evaluation/standard-evaluation.component';
import { ListGuard } from './guards/list.guard';

const routes: Routes = [
	{ path: '', component: EvaluationFormsListComponent, canActivate: [ListGuard] },
	{ path: 'standard', component: StandardEvaluationComponent, canActivate: [ListGuard] },
	{ path: 'create', component: SubmitEvaluationComponent, canActivate: [ListGuard] },
	{ path: 'update/:id', component: SubmitEvaluationComponent, canActivate: [ListGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EvaluationFormRoutingModule {}
