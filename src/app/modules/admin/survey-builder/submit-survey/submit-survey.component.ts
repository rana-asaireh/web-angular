import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { CreateSurveySubmitModel, SurveyGetModel } from '@shared/models/survey.model';
import { SurveyService } from '../service/survey.service';
import { INPUT_ACTION, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { PaginationService } from '@shared/components/pagination/pagination.service';
@Component({
	selector: 'hyr-submit-survey',
	templateUrl: './submit-survey.component.html',
	styleUrls: ['./submit-survey.component.scss'],
})
export class SubmitSurveyComponent implements OnInit {
	isLoading = false;
	surveyId: string | null = '';
	action = INPUT_ACTION.CREATE;
	surveyDetails: SurveyGetModel | undefined;

	constructor(
		private surveyService: SurveyService,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translate: TranslateService,
		private router: Router,
		private paginationService: PaginationService,
	) {
		// Get survey id
		this.surveyId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		if (this.surveyId) {
			this.action = INPUT_ACTION.UPDATE;
			this.checkIfUpdateAction();
		}
	}

	checkIfUpdateAction(): void {
		if (this.surveyService) {
			this.getSurveyDetails();
		}
	}

	getSurveyDetails(): void {
		// get survey details
		this.surveyService.getItem(this.surveyId).subscribe(
			data => {
				this.surveyDetails = data;
			},
			() => {},
		);
	}

	submitSurvey = (surveyData: CreateSurveySubmitModel) => {
		if (!this.isLoading) {
			this.isLoading = true;
			if (this.action === INPUT_ACTION.CREATE) {
				this.isLoading = true;
				this.surveyService.create(surveyData).subscribe(
					() => {
						this.isLoading = false;
						this.toastService.show(
							this.translate.instant('settings.survey.new_survey_added_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);

						setTimeout(() => {
							this.router.navigate(['/admin/survey-builder'], {
								queryParams: {
									...this.activatedRoute.snapshot.queryParams,
									page: this.paginationService.getSelectedPage(),
								},
							});
						}, REDIRECT_AFTER_TIME);
					},
					_ => {
						this.isLoading = false;
					},
				);
			} else {
				this.surveyService.update(surveyData, this.surveyId).subscribe(
					() => {
						this.isLoading = false;
						this.toastService.show(this.translate.instant('settings.survey.survey_updated_successfully'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.getSurveyDetails();
					},
					_ => {
						this.isLoading = false;
					},
				);
			}
		}
	};
}
