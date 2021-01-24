import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'hyr-submit-evaluation',
    templateUrl: './submit-evaluation.component.html',
    styleUrls: ['./submit-evaluation.component.scss']
})
export class SubmitEvaluationComponent implements OnInit {
    isLoading = false;
    errorMsg = '';
    constructor(private evaluationForm: EvaluationFormService, private modalService: NgbModal) { }

    ngOnInit(): void {
    }

    submitEvaluationForm = (evaluationFormData: any) => {
        this.isLoading = true;
        this.errorMsg = '';

        this.evaluationForm.create(evaluationFormData).subscribe(
            () => {
                this.isLoading = false;
            },
            (error) => {
                this.isLoading = false;
                this.errorMsg = error?.error?.message;
            }
        )

    }
}
