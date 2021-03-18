import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ActivatedRoute, ParamMap } from '@angular/router';

@Component({
	selector: 'hyr-candidate-search-page',
	templateUrl: './candidate-search-page.component.html',
	styleUrls: ['./candidate-search-page.component.scss'],
})
export class CandidateSearchPageComponent implements OnInit {
	constructor(
		private location: Location,
		private inputsGenerator: InputsGeneratorService,
		private route: ActivatedRoute,
	) {}

	jobId = '';
	form: FormGroup = new FormGroup({});
	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'bg-white',
		},
	});
	selectAllPages = new Checkbox({
		key: 'selectAllPages',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'bg-white',
		},
	});

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
		});
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPages', this.inputsGenerator.generateFormControl(this.selectAllPages));
	}

	goBack(): void {
		this.location.back();
	}
}
