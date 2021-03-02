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
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() filterChanged = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	dropdowns: any = {};
	expandedSections: string[] = [];

	constructor(private inputsGenerator: InputsGeneratorService) {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.sections) {
			if (changes.sections.previousValue) {
				this.removeOldControls(changes.sections.previousValue);
			}
			this.addDropDowns();
			// expand all
			(changes.sections.currentValue || []).forEach((_: any, index: number) => {
				this.expandedSections.push('panel-' + (index + 1));
			});
		}
	}

	ngAfterViewInit(): void {
		this.formGroup.controls.query.valueChanges.pipe(debounceTime(1000)).subscribe(data => {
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

	removeOldControls(previousSections: any[]): void {
		this.dropdowns = [];
		for (const section of previousSections) {
			this.formGroup.removeControl(section.key);
		}
	}

	queryFieldChanged(query: string): void {
		if (query) {
			this.emitFormData();
		}
	}

	emitFilterChanged(section: any, formGroupValue: any): void {
		this.filterChanged.emit({ section, formGroupValue });
	}

	emitFormData(): void {
		const value = this.formGroup.value;
		if (!value.filter) {
			// remove filter property returned by hyr-search-bar
			delete value.filter;
		}
		this.formSubmitted.emit(value);
	}
}
