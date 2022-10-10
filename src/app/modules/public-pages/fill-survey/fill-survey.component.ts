import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SurveyLayout } from '@shared/models/survey-layout.model';
import { SurveyTheme } from '@shared/models/survey-theme.model';
import {
	Category,
	RecommendationOption,
	SentSurveyGetModel,
	SurveyGetModel,
	SurveyMarkingCriterion,
} from '@shared/models/survey.model';
import { combineLatest, Observable } from 'rxjs';
import { SurveyLayoutService } from '../../admin/survey-builder/service/survey-layout.service';
import { SurveyThemeService } from '../../admin/survey-builder/service/survey-theme.service';
import { SurveyService } from '../../admin/survey-builder/service/survey.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-fill-survey-form',
	templateUrl: './fill-survey.component.html',
	styleUrls: ['./fill-survey.component.scss'],
})
export class FillSurveyComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	sentSurveyId!: string;
	survey: SurveyGetModel | null = null;
	surveyActiveTheme!: SurveyTheme;
	surveyActiveLayout!: SurveyLayout;
	surveyCategories!: Category[];
	surveyMarkingCriteria!: SurveyMarkingCriterion[];
	surveyRecommendationOptions!: RecommendationOption[];
	surveyLayoutContent!: string;
	surveyThemeContent!: string;
	surveyName!: string;
	candidateName!: string;
	jobTitle!: string;
	ready = false;
	submittedSurvey = false;
	constructor(
		private router: Router,
		private surveyService: SurveyService,
		private surveyThemeService: SurveyThemeService,
		private surveyLayoutService: SurveyLayoutService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.sentSurveyId = '' + this.router.url.split('/').pop();
		this.translateService.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.surveySetup();
		});
	}

	surveySetup(): void {
		combineLatest([this.getSurvey(), this.getActiveSurveyTheme(), this.getActiveSurveyLayout()]).subscribe(
			([survey, surveyTheme, surveyLayout]) => {
				if (!!survey?.submitted_survey) {
					this.ready = false;
					const modal = this.modalService.open(ModalComponent, { centered: true });
					modal.componentInstance.body = this.translateService.instant(
						'settings.survey.filled_survey_error_msg',
					);
					modal.result.then(
						() => {
							this.router.navigate(['/']);
						},
						() => {
							this.router.navigate(['/']);
						},
					);
					return;
				}
				this.submittedSurvey = !!survey?.submitted_survey;
				this.survey = survey?.survey_id;
				this.surveyActiveTheme = surveyTheme;
				this.surveyActiveLayout = surveyLayout;
				this.surveyCategories = survey?.survey_id?.categories;
				this.surveyMarkingCriteria = survey?.survey_id?.survey_marking_criteria;
				this.surveyRecommendationOptions = survey?.survey_id?.recommendation_options;
				this.surveyName = survey.survey_id.name;
				this.surveyLayoutContent = surveyLayout?.content;
				this.surveyThemeContent = surveyTheme?.content;
				this.candidateName = survey?.job_application?.jobseeker?.full_name;
				this.jobTitle = survey?.job_application?.job_post?.basic_details?.title;
				this.ready = true;
			},
		);
	}

	getSurvey(): Observable<SentSurveyGetModel> {
		return this.surveyService.getSentSurveyDetails(this.sentSurveyId);
	}

	getActiveSurveyTheme(): Observable<SurveyTheme> {
		return this.surveyThemeService.getActive();
	}

	getActiveSurveyLayout(): Observable<SurveyLayout> {
		return this.surveyLayoutService.getActiveLayout();
	}
}
