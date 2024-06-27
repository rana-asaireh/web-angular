import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SurveyGetModel, Surveys } from '@shared/models/survey.model';
import { TableColumn, TableRow } from '@shared/models/table.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SurveyLayoutService } from '../service/survey-layout.service';
import { SurveyThemeService } from '../service/survey-theme.service';
import { SurveyService } from '../service/survey.service';
import { REQUEST_STATUS } from '@shared/constants/general';
import { SurveyLayoutPreviewModalComponent } from '../survey-builder-layout-list/survey-layout-editor/survey-layout-preview/survey-layout-preview-modal/survey-layout-preview-modal.component';
import { SURVEY_USER_ROLES_OPTIONS } from '@shared/constants/roles';

@Component({
	selector: 'hyr-survey-table',
	templateUrl: './survey-table.component.html',
	styleUrls: ['./survey-table.component.scss'],
})
export class SurveyTableComponent implements OnInit, OnChanges {
	@Input() applicationId!: string;
	@Input() addSurveyClicked = 0;
	columns: TableColumn[] = [];
	rows: TableRow[] = [];
	surveysList: Surveys | null = null;
	columnLabels: { label: string }[] = [];
	defaultCurrency = '';
	tableReady = false;
	SURVEY_STATUS = REQUEST_STATUS;
	sentSurvey!: SurveyGetModel;
	surveyThemeContent = '';
	pendingStatusTranslations = REQUEST_STATUS.PENDING;
	doneStatusTranslations = REQUEST_STATUS.DONE;
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private surveyService: SurveyService,
		private modalService: NgbModal,
		private surveyLayoutService: SurveyLayoutService,
		private surveyThemeService: SurveyThemeService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.prepareColumnsLabels();
		this.pendingStatusTranslations = this.translateService.instant(`settings.survey.${this.SURVEY_STATUS.PENDING}`);
		this.doneStatusTranslations = this.translateService.instant(`settings.survey.${this.SURVEY_STATUS.DONE}`);
		this.defaultCurrency = this.websiteSettingsService.getWebsiteSettings().default_currency;
		this.getTableData();
	}

	prepareColumnsLabels(): void {
		this.columnLabels = [
			{ label: this.translateService.instant('settings.survey.user_name') },
			{ label: this.translateService.instant('settings.survey.user_role') },
			{ label: this.translateService.instant('settings.survey.survey_name') },
			{ label: this.translateService.instant('settings.survey.survey_status') },
			{ label: this.translateService.instant('settings.survey.view_survey') },
		];
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.addSurveyClicked?.currentValue) {
			this.getTableData();
		}
	}

	getTableData(): void {
		this.surveyService.getSubmitted({ application: this.applicationId }).subscribe((res: any) => {
			this.surveysList = res;
			this.rows = res.map((survey: any) => {
				const roleTranslations = {
					[SURVEY_USER_ROLES_OPTIONS.HIRING_MANAGER]: 'talent_acquisition.hiring_managers',
					[SURVEY_USER_ROLES_OPTIONS.AGENCY]: 'talent_acquisition.agency',
					[SURVEY_USER_ROLES_OPTIONS.OFFICER]: 'talent_acquisition.officer',
					[SURVEY_USER_ROLES_OPTIONS.CANDIDATE]: 'talent_acquisition.candidates',
					[SURVEY_USER_ROLES_OPTIONS.RECRUITER]: 'talent_acquisition.recruiter',
				};
				const userRoleKey = roleTranslations[survey.user_role] || '';
				const userRole = this.translateService.instant(userRoleKey);
				return [
					{
						value: survey.sent_to.full_name,
					},
					{
						value: userRole,
					},
					{
						value: survey.survey_id.name,
					},
					{
						value: this.translateService.instant(`settings.survey.${survey.status}`),
					},
					survey.status === REQUEST_STATUS.DONE
						? {
								isLink: true,
								value: survey._id,
						  }
						: {},
				];
			});
		});
	}

	getSentSurveyData(surveyId: string): void {
		this.surveyService.getSentSurveyDetails(surveyId).subscribe((res: any) => {
			this.sentSurvey = res.submitted_survey;
			this.previewSurvey();
		});
	}

	getThemeContent(surveyId: string | undefined): void {
		if (surveyId) {
			this.surveyThemeService.getActive().subscribe((res: any) => {
				this.surveyThemeContent = res.content;
				this.getSentSurveyData(surveyId);
			});
		}
	}

	previewSurvey(): void {
		const formValue: any = {
			general_comments: this.sentSurvey.comment || '',
			recommendation_options: this.sentSurvey.recommendation_options || [],
		};
		this.sentSurvey.categories.forEach(category => {
			formValue[category._id] = {};
			formValue[category._id][category._id + 'Comments'] = category.comment || '';
			category.criteria.forEach(criterion => {
				formValue[category._id][criterion.display_name] = criterion.value;
			});
		});
		if (this.sentSurvey) {
			this.surveyLayoutService.getActiveLayout().subscribe(layout => {
				const modal = this.modalService.open(SurveyLayoutPreviewModalComponent, { size: 'xl', centered: true });
				modal.componentInstance.content = layout?.content;
				modal.componentInstance.categories = this.sentSurvey?.categories;
				modal.componentInstance.markingCriteria = this.sentSurvey?.survey_marking_criteria;
				modal.componentInstance.themeContent = this.surveyThemeContent;
				modal.componentInstance.isPreview = true;
				modal.componentInstance.recommendationOptions = this.sentSurvey?.recommendation_options;
				modal.componentInstance.formValue = formValue;
				modal.result
					.then(
						() => {},
						() => {},
					)
					.catch(() => {})
					.finally();
			});
		}
	}
}
