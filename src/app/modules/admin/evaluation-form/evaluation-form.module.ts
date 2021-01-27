import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';

import { EvaluationFormRoutingModule } from './evaluation-form-routing.module';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';
import { SubmitEvaluationComponent } from './submit-evaluation/submit-evaluation.component';
import { StandardEvaluationComponent } from './standard-evaluation/standard-evaluation.component';
import { SubmitEvaluationFormComponent } from './submit-evaluation/submit-evaluation-form/submit-evaluation-form.component';
import { StandardEvaluationFormComponent } from './standard-evaluation/standard-evaluation-form/standard-evaluation-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SelectCategoryComponent } from './submit-evaluation/select-category/select-category.component';
import { FormTopSectionComponent } from './submit-evaluation/form-top-section/form-top-section.component';
import { CriteriaFormComponent } from './submit-evaluation/criteria-form/criteria-form.component';
import { AddCategoryFormComponent } from './submit-evaluation/select-category/add-category-form/add-category-form.component';


@NgModule({
    declarations: [
        EvaluationFormsListComponent,
        SubmitEvaluationComponent,
        StandardEvaluationComponent,
        SubmitEvaluationFormComponent,
        StandardEvaluationFormComponent,
        SelectCategoryComponent,
        FormTopSectionComponent,
        CriteriaFormComponent,
        AddCategoryFormComponent
    ],
    imports: [
        CommonModule,
        EvaluationFormRoutingModule,
        SharedModule,
        ReactiveFormsModule,
    ],
    exports: [
    ],
})
export class EvaluationFormModule { }
