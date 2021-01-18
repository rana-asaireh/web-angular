import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EvaluationFormRoutingModule } from './evaluation-form-routing.module';
import { StandardEvaluationFormComponent } from './standard-evaluation-form/standard-evaluation-form.component';
import { SubmitEvaluationFormComponent } from './submit-evaluation-form/submit-evaluation-form.component';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';


@NgModule({
  declarations: [StandardEvaluationFormComponent, SubmitEvaluationFormComponent, EvaluationFormsListComponent],
  imports: [
    CommonModule,
    EvaluationFormRoutingModule
  ]
})
export class EvaluationFormModule { }
