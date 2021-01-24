import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../service/evaluation-form.service';

@Component({
    selector: 'hyr-submit-evaluation',
    templateUrl: './submit-evaluation.component.html',
    styleUrls: ['./submit-evaluation.component.scss']
})
export class SubmitEvaluationComponent implements OnInit {
    isLoading = false;
    errorMsg = '';
    successMsg = '';

    constructor(private evaluationForm: EvaluationFormService) { }

    ngOnInit(): void {
    }

    submitEvaluationForm = (evaluationFormData: any) => {
        this.isLoading = true;
        this.errorMsg = '';
        this.successMsg = '';

        this.evaluationForm.create(evaluationFormData).subscribe(
            () => {
                this.successMsg = 'evaluation_form.new_evaluation_form_added_successfully';
                this.isLoading = false;
            },
            (error) => {
                this.isLoading = false;
                this.errorMsg = error?.error?.message;
            }
        )

    }
}
