import { Component, Input, OnInit } from '@angular/core';
import { EvaluationFormLayoutService } from '@modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { Applicant } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-shared-evaluation-form-preview',
	templateUrl: './shared-evaluation-form-preview.component.html',
	styleUrls: ['./shared-evaluation-form-preview.component.scss'],
})
export class SharedEvaluationFormPreviewComponent implements OnInit {
	@Input() interviews!: InterviewGETModel[];
	@Input() application!: Applicant;
	evaluationFormLayoutContent!: string;
	scoreFullMark = 5;

	constructor(
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.initData();
	}

	initData(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
		const { evaluation_form_score } = this.websiteSettingsService.getWebsiteSettings();
		this.scoreFullMark = evaluation_form_score;
	}
}
