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
	@Input() hidFilter = false;
	@Input() filterOptions: { id: number; key: string; value: string }[] = [];
	@Output() formSubmitted = new EventEmitter<any>();

	form: FormGroup = new FormGroup({});
	formData = {};

	query: InputBase<string> = new TextBox({
		key: 'query',
		type: 'text',
		label: 'Search',
		config: {
			hideTopLabel: true,
		},
		validation: { required: false },
	});

	filter: InputBase<string> = new Dropdown({
		key: 'filter',
		type: 'text',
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
	constructor(private inputsGenerator: InputsGeneratorService, public translateService: TranslateService) {}

	ngOnInit(): void {
		this.form = this.inputsGenerator.generateFormGroup([this.query, this.filter]);
		this.query.label = this.translateService.instant('others.shared.search_bar.label');
		this.filter.options = this.filter?.options?.map((item: any) => {
			item.value = `settings.admin.status.${item.key}`;
			return item;
		});
	}
	onSubmit = async () => {
		this.formData = this.form.value;
		this.formSubmitted.emit(this.formData);
	};
}
