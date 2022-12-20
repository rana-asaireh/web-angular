import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import {
	Category,
	Criterion,
	EvaluationFormGetModel,
	EvaluationMarkingCriterion,
} from '@shared/models/evaluation-forms.model';
import { DEFAULT_EVALUATION_FORM_SCORE, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ConvertScorePipe } from '@shared/pipes/convert-score.pipe';

@Component({
	selector: 'hyr-submit-evaluation',
	templateUrl: './submit-evaluation.component.html',
	styleUrls: ['./submit-evaluation.component.scss'],
})
export class SubmitEvaluationComponent implements OnInit {
	isLoading = false;
	evaluationFormId: string | null = '';
	action = 'create';
	evaluationFormDetails: EvaluationFormGetModel | undefined;
	enableLineScore!: boolean;
	evaluationFormScore!: number;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private evaluationForm: EvaluationFormService,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translate: TranslateService,
		private router: Router,
		private convertScore: ConvertScorePipe,
	) {
		// Get evaluation id
		this.evaluationFormId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.enableLineScore = !!websiteSettings.enable_line_score_evaluation_form;
			this.evaluationFormScore = websiteSettings.evaluation_form_score;
			if (this.evaluationFormId) {
				this.action = 'update';
				this.checkIfUpdateAction();
			}
		});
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
				this.enableLineScore &&
				this.evaluationFormDetails &&
				this.evaluationFormScore !== DEFAULT_EVALUATION_FORM_SCORE
					? this.convertWeightScore(this.evaluationFormDetails, this.evaluationFormScore)
					: (this.evaluationFormScore = DEFAULT_EVALUATION_FORM_SCORE);
			},
			() => {},
		);
	}

	convertWeightScore(
		evaluationFormData: EvaluationFormGetModel,
		fullScore: number,
		currentScore: number = 100,
	): void {
		evaluationFormData?.evaluation_marking_criteria.forEach(
			(evaluationMarkingCriteria: EvaluationMarkingCriterion) => {
				evaluationMarkingCriteria.value = this.convertScore.transform(
					evaluationMarkingCriteria.value,
					fullScore,
					currentScore,
				);
			},
		);
		evaluationFormData?.categories.forEach((category: Category) => {
			category.weight = this.convertScore.transform(category.weight, fullScore, currentScore);
			category.criteria.forEach((criterion: Criterion) => {
				if (criterion.weight) {
					criterion.weight = this.convertScore.transform(criterion.weight, fullScore, currentScore);
				}
			});
		});
	}

	submitEvaluationForm = (evaluationFormData: any) => {
		if (!this.isLoading) {
			this.isLoading = true;
			if (this.evaluationFormScore !== DEFAULT_EVALUATION_FORM_SCORE) {
				this.convertWeightScore(evaluationFormData, 100, this.evaluationFormScore);
			}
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
