import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { TextBox } from '../form-inputs/components/text-box/text-box';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-search-bar',
	templateUrl: './search-bar.component.html',
	styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent implements OnInit {
	@Input() isLoading = false;
	@Input() hideFilter = false;
	@Input() showRangeTo = false;
	@Input() showRangeFrom = false;
	@Input() filterOptions: { id: number; key: string; value: string }[] = [];
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() queryFieldChange = new EventEmitter<any>();

	form: FormGroup = new FormGroup({});
	formData = {};

	query: InputBase<string> = new TextBox({
		key: 'query',
		label: 'Search',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});

	filter: InputBase<string> = new Dropdown({
		key: 'filter',
		label: 'Search',
		config: {
			hideTopLabel: true,
		},
		options:
			this.filterOptions && this.filterOptions.length
				? this.filterOptions
				: [
						{ id: 1, key: 'all', value: '' },
						{ id: 2, key: 'active', value: '' },
						{ id: 3, key: 'deleted', value: '' },
				  ],
		validation: { required: false },
	});
	rangeFrom: InputBase<string> = new TextBox({
		key: 'rangeFrom',
		label: 'others.range_from',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});
	rangeTo: InputBase<string> = new TextBox({
		key: 'rangeTo',
		label: 'others.range_to',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});
	constructor(private inputsGenerator: InputsGeneratorService, public translateService: TranslateService) {}

	ngOnInit(): void {
		const formInputs = [this.query, this.filter];
		if (this.showRangeFrom) {
			formInputs.push(this.rangeFrom);
		}
		if (this.showRangeTo) {
			formInputs.push(this.rangeTo);
		}
		this.form = this.inputsGenerator.generateFormGroup(formInputs);
		this.query.label = this.translateService.instant('others.shared.search_bar.label');
		this.filter.options = this.filter?.options?.map((item: any) => {
			item.value = `settings.admin.status.${item.key}`;
			return item;
		});
		this.filter.options =
			this.filterOptions && this.filterOptions.length
				? this.filterOptions
				: [
						{ id: 1, key: 'all', value: 'all' },
						{ id: 2, key: 'active', value: 'active' },
						{ id: 3, key: 'deleted', value: 'deleted' },
				  ];
	}
	onSubmit = async () => {
		this.formData = this.form.value;
		this.formSubmitted.emit(this.formData);
	};

	queryFieldChanged(event: any): void {
		this.queryFieldChange.emit(event);
	}
}
