import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Category, SurveyMarkingCriterion, RecommendationOption } from '@shared/models/survey.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { print } from '@shared/utilities/print';

@Component({
	selector: 'hyr-survey-layout-preview',
	templateUrl: './survey-layout-preview.component.html',
	styleUrls: ['./survey-layout-preview.component.scss'],
})
export class SurveyLayoutPreviewComponent implements OnInit {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() content = '';
	@Input() markingCriteria: SurveyMarkingCriterion[] = [];
	@Input() recommendationOptions: RecommendationOption[] = [];
	@Input() surveyName = '';
	@Input() interviewId = '';
	@Input() themeContent = '';
	@Input() surveyId = '';
	@Input() layoutVariables: { [key: string]: string } = {};
	contentToBeViewed: any = null;
	modalSchema: ModalWrapper = { title: '', submitLabel: 'others.print', type: 'submit', submitDisabled: false };

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		public modal: NgbActiveModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			const translationRegex = /\[(([^\]]+)|(R))*\]/gm;
			this.content = this.content
				?.replace(/\$\{company_name\}/g, settings.company_name)
				.replace(/\$\{content\}/g, '<hyr-standard-survey-form></hyr-standard-survey-form>')
				.replace(/\$\{logo\}/g, '<hyr-logo></hyr-logo>')
				.replace(/\<table\>/g, '<table style="display:table;width:100%;border-style:hidden">')
				// This is for to translate values inside the template
				.replace(translationRegex, (_, inside) => this.translateService.instant(inside));
			if (this.layoutVariables) {
				Object.keys(this.layoutVariables).forEach(field => {
					this.content = this.content.replace('${' + field + '}', this.layoutVariables[field]);
				});
			}
			this.contentToBeViewed = {
				content: this.content,
				inputs: {
					categories: this.categories,
					form: this.form,
					isPreview: this.isPreview,
					formValue: this.formValue,
					disableForm: this.disableForm,
					totalScore: this.totalScore,
					markingCriteria: this.markingCriteria,
					recommendationOptions: this.recommendationOptions,
					surveyId: this.surveyId,
					surveyName: this.surveyName,
					interviewId: this.interviewId,
					themeContent: this.themeContent,
				},
			};
		});
	}

	print(): void {
		print({ areaIdName: 'survey' });
	}
}
