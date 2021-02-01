import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '../../../../shared/constants';

@Component({
	selector: 'hyr-standard-evaluation',
	templateUrl: './standard-evaluation.component.html',
	styleUrls: ['./standard-evaluation.component.scss'],
})
export class StandardEvaluationComponent implements OnInit {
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
