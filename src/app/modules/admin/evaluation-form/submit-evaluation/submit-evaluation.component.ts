import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { REDIRECT_AFTER_TIME } from '../../../../shared/constants';

@Component({
	selector: 'hyr-submit-evaluation',
	templateUrl: './submit-evaluation.component.html',
	styleUrls: ['./submit-evaluation.component.scss'],
})
export class SubmitEvaluationComponent implements OnInit {
	isLoading = false;
	errorMsg = '';
	successMsg = '';
	evaluationFormId: string | null = '';
	action = 'create';
	evaluationFormDetails = { name: '', categories: [] };

	constructor(
		private evaluationForm: EvaluationFormService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {
		// Get evaluation id
		this.evaluationFormId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		if (this.evaluationFormId) {
			this.action = 'update';
			this.checkIfUpdateAction();
		}
	}

	checkIfUpdateAction(): void {
		if (this.evaluationForm) {
			this.getEvaluationFormDetails();
		}
	}

	getEvaluationFormDetails(): void {
		// get evaluation form details
		this.evaluationForm.getItem(this.evaluationFormId).subscribe(
			data => {
				this.evaluationFormDetails = data;
			},
			() => {},
		);
	}

	submitEvaluationForm = (evaluationFormData: any) => {
		this.isLoading = true;
		this.errorMsg = '';
		this.successMsg = '';

		if (this.action === 'create') {
			this.evaluationForm.create(evaluationFormData).subscribe(
				() => {
					this.successMsg = 'settings.evaluation_form.new_evaluation_form_added_successfully';
					this.isLoading = false;

					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/evaluation-form']);
					}, REDIRECT_AFTER_TIME);
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
		} else {
			this.evaluationForm.update(evaluationFormData, this.evaluationFormId).subscribe(
				() => {
					this.successMsg = 'settings.evaluation_form.new_evaluation_form_added_successfully';
					this.isLoading = false;

					this.getEvaluationFormDetails();
					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/evaluation-form']);
					}, REDIRECT_AFTER_TIME);
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
		}
	};
}
