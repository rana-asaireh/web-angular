import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { ActivatedRoute, Router } from '@angular/router';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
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
		private router: Router,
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
		if (!this.isLoading) {
			this.isLoading = true;
			if (this.action === 'create') {
				this.isLoading = true;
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

						setTimeout(() => {
							this.router.navigate(['/admin/evaluation-form']);
						}, REDIRECT_AFTER_TIME);
					},
					_ => {
						this.isLoading = false;
						console.log(this.isLoading);
					},
				);
			} else {
				this.evaluationForm.update(evaluationFormData, this.evaluationFormId).subscribe(
					() => {
						this.isLoading = false;
						this.toastService.show(
							this.translate.instant('settings.evaluation_form.evaluation_form_updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						setTimeout(() => {
							this.router.navigate(['/admin/evaluation-form']);
						}, REDIRECT_AFTER_TIME);
						this.getEvaluationFormDetails();
					},
					_ => {
						this.isLoading = false;
					},
				);
			}
		}
	};
}
