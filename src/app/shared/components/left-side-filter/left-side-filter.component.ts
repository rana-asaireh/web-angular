import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { debounceTime } from 'rxjs/operators';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() sections: any[] = [];
	// [
	//  {
	// 		type: 'dropdown' | 'accordion',
	// 		title: string,
	// 		key: string,
	// 		isDateRange: boolean,
	// 		isStatus: boolean,
	// 		multiple: boolean,
	// 		children: [
	// 		{name: string, id: string}
	// 		]
	// 	}
	//  ]

	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	dropdowns: any = {};

	constructor(private inputsGenerator: InputsGeneratorService) {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.sections) {
			this.removeDropDowns();
			this.addDropDowns();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			// this is to remove ExpressionChangedAfterItHasBeenCheckedError
			this.formGroup.reset();
		});
		const query = 'query';
		this.formGroup.controls[query].valueChanges.pipe(debounceTime(1000)).subscribe(data => {
			this.queryFieldChanged(data);
		});
	}

	ngOnInit(): void {}

	addDropDowns(): void {
		for (const section of this.sections) {
			if (section.type === 'dropdown') {
				const dropdown = new Dropdown({
					key: section.key,
					label: '',
					config: {
						multiple: section.multiple ? section.multiple : false,
					},
					options: (section.children as Array<any>).map((value: any, index: number) => {
						return {
							id: index,
							key: value.id,
							value: value.name,
						};
					}),
				});
				this.dropdowns[section.key] = dropdown;
				this.formGroup.addControl(section.key, this.inputsGenerator.generateFormControl(dropdown));
			}
		}
	}

	removeDropDowns(): void {
		if (this.dropdowns.length === 0) {
			return;
		}
		this.dropdowns = [];
		for (const section of this.sections) {
			if (section.type === 'dropdown') {
				this.formGroup.removeControl(section.key);
			}
		}
	}

	queryFieldChanged(query: string): void {
		if (!query) {
			return;
		}
		this.sendFormData();
	}

	sendFormData(): void {
		const value = this.formGroup.value;
		if (!value.filter) {
			delete value.filter;
		}
		this.formSubmitted.emit(value);
	}
}
