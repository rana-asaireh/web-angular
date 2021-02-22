import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { debounceTime } from 'rxjs/operators';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit, AfterViewInit {
	@Input() sections: any[] = [
		{
			type: 'accordion',
			title: 'level1',
			children: [
				{
					name: 'unit 1',
					id: '1',
				},
				{
					name: 'unit 2',
					id: '2',
				},
				{
					name: 'unit 3',
					id: '3',
				},
				{
					name: 'unit 4',
					id: '4',
				},
				{
					name: 'unit 5',
					id: '5',
				},
				{
					name: 'unit 6',
					id: '6',
				},
			],
		},
		{
			type: 'accordion',
			title: 'Status',
			isStatus: true,
			children: [
				{ name: 'Requested - Pending', id: 1 },
				{ name: 'Requested - Approved', id: 2 },
			],
		},
		{
			type: 'accordion',
			title: 'Date Published',
			isDateRange: true,
		},
		{
			type: 'dropdown',
			title: 'Functional Area',
			children: [
				{ name: '1', id: '1' },
				{ name: '2', id: '2' },
			],
		},
		{
			type: 'dropdown',
			multiple: true,
			title: 'hey',
			children: [
				{ name: 'hghg', id: '1' },
				{ name: 'hghfghghhhhhh', id: '2' },
			],
		},
	];
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	dropdowns: any = {};

	constructor(private inputsGenerator: InputsGeneratorService) {}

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

	ngOnInit(): void {
		this.addDropDowns();
	}

	addDropDowns(): void {
		for (const section of this.sections) {
			if (section.type === 'dropdown') {
				const dropdown = new Dropdown({
					key: section.title,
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
				this.dropdowns[section.title] = dropdown;
				this.formGroup.addControl(section.title, this.inputsGenerator.generateFormControl(dropdown));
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
		console.log(value);
		this.formSubmitted.emit(value);
	}
}
