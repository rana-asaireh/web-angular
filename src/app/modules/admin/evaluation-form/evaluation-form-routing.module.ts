import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';
import { SubmitEvaluationComponent } from './submit-evaluation/submit-evaluation.component';
import { StandardEvaluationComponent } from './standard-evaluation/standard-evaluation.component';
// import { CreateGuard } from './guards/create.guard';
// import { UpdateGuard } from './guards/update.guard';

const routes: Routes = [
	{ path: '', component: EvaluationFormsListComponent },
	{ path: 'standard', component: StandardEvaluationComponent },
	{ path: 'create', component: SubmitEvaluationComponent /* canActivate: [CreateGuard] */ },
	{ path: 'update/:id', component: SubmitEvaluationComponent /* canActivate: [UpdateGuard] */ },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EvaluationFormRoutingModule {}
