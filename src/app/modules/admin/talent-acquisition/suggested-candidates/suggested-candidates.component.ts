import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobPostSubmitService } from '../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-suggested-candidates',
	templateUrl: './suggested-candidates.component.html',
	styleUrls: ['./suggested-candidates.component.scss'],
})
export class SuggestedCandidatesComponent implements OnInit {
	constructor(
		private location: Location,
		private inputsGenerator: InputsGeneratorService,
		private route: ActivatedRoute,
		private jobPostSubmitService: JobPostSubmitService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	jobId = '';
	form: FormGroup = new FormGroup({});
	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	selectAllPages = new Checkbox({
		key: 'selectAllPages',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	jobTitle = '';
	currency = '';
	// TODO: change this according to what BE returns
	candidates = [];

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			this.jobPostSubmitService.getJobPost(this.jobId).subscribe(response => {
				this.jobTitle = response.basic_details.title;
			});
		});
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.currency = settings.default_currency;
		});
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPages', this.inputsGenerator.generateFormControl(this.selectAllPages));
	}

	goBack(): void {
		this.location.back();
	}
}
