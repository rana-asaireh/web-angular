import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';

const routes: Routes = [
  {path: '', component: EvaluationFormsListComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EvaluationFormRoutingModule { }
