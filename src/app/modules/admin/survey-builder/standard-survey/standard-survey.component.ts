import { Component, OnInit } from '@angular/core';
import { SurveyService } from '../../survey-builder/service/survey.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-standard-survey',
	templateUrl: './standard-survey.component.html',
	styleUrls: ['./standard-survey.component.scss'],
})
export class StandardSurveyComponent implements OnInit {
	id = '';
	categories: any;

	constructor(
		private surveyService: SurveyService,
		private route: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('id') + '';
		});
		this.surveyService.getItem(this.id).subscribe(
			(data: any) => {
				this.categories = data.categories;
			},
			() => {
				this.toastService.show(this.translateService.instant('settings.survey.failed_to_load_form'), {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
