import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Category, EvaluationMarkingCriterion, RecommendationOption } from '@shared/models/evaluation-forms.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-evaluation-form-layout-preview',
	templateUrl: './evaluation-form-layout-preview.component.html',
	styleUrls: ['./evaluation-form-layout-preview.component.scss'],
})
export class EvaluationFormLayoutPreviewComponent implements OnInit {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() content = '';
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() recommendationOptions: RecommendationOption[] = [];
	@Input() evaluationFormName = '';
	@Input() interviewId = '';
	@Input() themeContent = '';
	@Input() layoutVariables: { [key: string]: string } = {};
	logoFullPath: any;
	contentToBeViewed: any = null;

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
				.replace(/\$\{company_name\}/g, settings.company_name)
				.replace(/\$\{content\}/g, '<hyr-standard-evaluation-form></hyr-standard-evaluation-form>')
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
					evaluationFormName: this.evaluationFormName,
					interviewId: this.interviewId,
					themeContent: this.themeContent,
				},
			};
		});
	}

	print(): void {
		const form = document.getElementById('evaluation-form');
		const printWindow = window.open('', 'PRINT');
		if (form && printWindow) {
			printWindow.document.write('<html><head>');
			printWindow.document.write(document.head.innerHTML);
			printWindow.document.write('</head><body style="background-color: white;">');
			printWindow.document.write(form.innerHTML);
			printWindow.document.write('</body></html>');
			printWindow.document.close();
			printWindow.focus();
			printWindow.onload = () => {
				printWindow.print();
				printWindow.close();
			};
		}
	}
}
