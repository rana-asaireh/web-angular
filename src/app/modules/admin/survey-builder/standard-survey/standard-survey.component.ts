import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { EvaluationFormService } from '../../evaluation-form/service/evaluation-form.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-standard-survey',
	templateUrl: './standard-survey.component.html',
	styleUrls: ['./standard-survey.component.scss'],
})
export class StandardSurveyComponent implements OnInit {
	id = '';
	categories: any;

	constructor(
		private location: Location,
		private evaluationFormService: EvaluationFormService,
		private route: ActivatedRoute,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('id') + '';
		});
		this.evaluationFormService.getItem(this.id).subscribe(
			(data: any) => {
				this.categories = data.categories;
			},
			() => {
				this.toastService.show('Failed to load form', {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	goBack(): void {
		this.location.back();
	}
}
