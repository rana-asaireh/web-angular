import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { ActivatedRoute } from '@angular/router';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-submit-evaluation',
	templateUrl: './submit-evaluation.component.html',
	styleUrls: ['./submit-evaluation.component.scss'],
})
export class SubmitEvaluationComponent implements OnInit {
	isLoading = false;
	evaluationFormId: string | null = '';
	action = 'create';
	evaluationFormDetails = { name: '', categories: [] };

	constructor(
		private evaluationForm: EvaluationFormService,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translate: TranslateService,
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

		if (this.action === 'create') {
			this.evaluationForm.create(evaluationFormData).subscribe(
				() => {
					this.isLoading = false;
					this.toastService.show(
						this.translate.instant('settings.evaluation_form.new_evaluation_form_added_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				},
				error => {
					this.isLoading = false;

					this.toastService.show(error?.error?.message, {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			);
		} else {
			this.evaluationForm.update(evaluationFormData, this.evaluationFormId).subscribe(
				() => {
					this.toastService.show(
						this.translate.instant('settings.evaluation_form.evaluation_form_updated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.isLoading = false;

					this.getEvaluationFormDetails();
				},
				error => {
					this.isLoading = false;

					this.toastService.show(error?.error?.message, {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			);
		}
	};
}
