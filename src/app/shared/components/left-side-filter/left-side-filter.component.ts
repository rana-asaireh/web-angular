import {
	Component,
	OnInit,
	Input,
	Output,
	EventEmitter,
	OnChanges,
	SimpleChanges,
	ChangeDetectorRef,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
// import { debounceTime } from 'rxjs/operators';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sections: any[] = [];
	@Input() searchTerm = '';
	@Input() hideSearchBar = false;
	@Input() showSubmitButton = true;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() dropdownUpdated = new EventEmitter<any>();
	@Output() dropDownSearch = new EventEmitter<any>();
	@Output() subSectionSearchChanged = new EventEmitter<any>();
	@Output() checkBoxUpdated = new EventEmitter<any>();
	@Output() searchUpdated = new EventEmitter<any>();
	@Output() filterChanged = new EventEmitter<any>();
	@Output() queryChanged = new EventEmitter<any>();
	@Output() searchReset = new EventEmitter<any>();
	dropdowns: any = {};
	inputRanges: any = [];
	searchInput: InputBase<string> = new TextBox({
		key: 'searchInput',
		label: 'search',
		config: {
			hideTopLabel: true,
		},
	});
	searchDebounce: Subject<string> = new Subject<string>();

	expandedSections: string[] = [];
	constructor(private inputsGenerator: InputsGeneratorService, private ref: ChangeDetectorRef) {}
	ngOnInit(): void {
		this.formGroup.addControl('searchInput', this.inputsGenerator.generateFormControl(this.searchInput));
		// debounce for accordion text input
		this.searchDebounce.pipe(debounceTime(1000), distinctUntilChanged()).subscribe(event => {
			console.log(event);
			this.searchUpdated.emit(event);
		});
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.sections) {
			if (changes?.searchTerm?.currentValue) {
				const sections = [...this.sections];
				this.sections = [];
				setTimeout(() => {
					this.sections = sections;
				}, 0);
			}

			if (changes.sections.previousValue) {
				this.removeOldControls(changes.sections.previousValue);
			}
			this.ref.detectChanges();
			if (changes?.sections?.currentValue?.length) {
				this.generateFieldsInputs();
			}
		}
		// expand all
		this.expandedSections = [];
		if (changes.sections) {
			(changes.sections.currentValue || []).forEach((_: any, index: number) => {
				this.expandedSections.push('panel-' + (index + 1));
			});
		}
	}

	generateFieldsInputs(): void {
		this.sections.forEach((section: any) => {
			if (section.type === 'dropdown') {
				const inputSchema = new Dropdown({
					key: section.key,
					label: section.title,
					config: {
						multiple: section.multiple ? section.multiple : false,
						isSearchable: true,
					},
					options: (section.children as Array<any>).map((value: any, index: number) => {
						return {
							id: index,
							key: value.id,
							value: value.name,
						};
					}),
				});

				this.dropdowns[section.key] = inputSchema;
				this.formGroup.addControl(section.key, this.inputsGenerator.generateFormControl(inputSchema));
			} else if (section.type === 'input-range') {
				this.inputRanges[section.key] = [];
				this.formGroup.addControl(section.key, this.inputsGenerator.generateFormControl(section));
				console.log({ section, formgroou: this.formGroup });
			}
		});
	}
	removeOldControls(previousSections: any[]): void {
		this.dropdowns = [];
		for (const section of previousSections) {
			// remove only 'dropdown' and 'input-range', accordion will be handled by job-post-accordion
			if (section.key === 'input-range' || section.key === 'dropdown') {
				this.formGroup.removeControl(section.key);
			}
		}
	}
	emitFormData(): void {
		const value = this.formGroup.value;
		if (!value.filter) {
			// remove filter property returned by hyr-search-bar
			delete value.filter;
		}
		this.formSubmitted.emit(value);
	}

	dropdownChanged(event: any): void {
		this.dropdownUpdated.emit(event);
	}

	emitDropDownSearch(event: any): void {
		this.dropDownSearch.emit(event);
	}

	emitSubSectionSearchChanged(event: any): void {
		event.event.key = event.key;
		this.subSectionSearchChanged.emit(event.event);
	}

	checkBoxChanged(event: any): void {
		this.checkBoxUpdated.emit(event);
	}

	searchChanged(event: any): void {
		if (event.control) {
			this.queryChanged.emit(this.formGroup.value);
		} else {
			this.searchDebounce.next(event);
		}
	}

	emitFilterChanged(section: any, formGroupValue: any): void {
		this.filterChanged.emit({ section, formGroupValue });
	}

	rangeChanged(section: any, $event: any): void {
		this.formGroup.get(section?.key)?.setValue($event);
		this.filterChanged.emit({ section, formGroupValue: this.formGroup.value });
	}
}
