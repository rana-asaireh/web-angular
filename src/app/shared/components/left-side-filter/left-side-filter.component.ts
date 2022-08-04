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
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { NavigationEnd, Router } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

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
	@Input() reInitFilterCategoryList = false;
	@Input() updateCachedSection = true;
	@Input() filters: Filters | null = null;
	@Input() originalFilters: Filters | null = null;
	@Input() selectedCheckboxes: any = {};
	@Input() disableReset = false;
	@Input() searchData!: ElasticResponse;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() dropdownUpdated = new EventEmitter<any>();
	@Output() dropDownSearch = new EventEmitter<any>();
	@Output() checkBoxUpdated = new EventEmitter<any>();
	@Output() searchUpdated = new EventEmitter<any>();
	@Output() filterChanged = new EventEmitter<any>();
	@Output() queryChanged = new EventEmitter<any>();
	@Output() searchReset = new EventEmitter<any>();
	@Output() fillFilterSections = new EventEmitter<any>();
	@Output() queryParamsChanged = new EventEmitter<any>();
	allFiltersAggregations: Filters | null = null;
	isStaticFilterChanged = false;
	dropdowns: any = {};
	inputRanges: any = [];
	currentSelectedCategory = '';
	selectedOptionValue = false;

	searchInput: InputBase<string> = new TextBox({
		key: 'searchInput',
		label: 'search',
		config: {
			hideTopLabel: true,
		},
	});
	expandedSections: string[] = [];
	expandSectionsAboveWindowSize = 1025;
	cachedSections: any = {};
	clickedFilterCategoryName = '';
	formSubmittedSubject = new Subject<any>();

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private router: Router,

		private processFilterService: ProcessFiltersService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('searchInput', this.inputsGenerator.generateFormControl(this.searchInput));
		this.router.events.subscribe((event: any) => {
			if (event instanceof NavigationEnd) {
				this.queryParamsChanged.emit();
			}
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (this.filters && !this.allFiltersAggregations) {
			this.allFiltersAggregations = this.processFilterService.getAllAggregations();
		}

		if (this.reInitFilterCategoryList) {
			this.selectedCheckboxes = {};
			this.cachedSections = {};
			this.clickedFilterCategoryName = '';
		}

		if (changes.sections) {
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
		if (changes.sections && window.innerWidth >= this.expandSectionsAboveWindowSize) {
			(changes.sections.currentValue || []).forEach((_: any, index: number) => {
				this.expandedSections.push('panel-' + (index + 1));
			});
			this.expandedSections.push('main-tab');
		}

		// if no countries and no cities selected then reset their lists to the default
		if (
			!this.selectedCheckboxes.country?.length &&
			!this.selectedCheckboxes.city?.length &&
			!this.selectedOptionValue &&
			this.clickedFilterCategoryName
		) {
			this.resetCountriesAndCitiesFilters();
		}
	}

	resetCountriesAndCitiesFilters(): void {
		if (this.filters) {
			this.filters.countries = this.allFiltersAggregations?.countries
				? [...this.allFiltersAggregations?.countries]
				: [];
			this.filters.cities = this.allFiltersAggregations?.cities ? [...this.allFiltersAggregations?.cities] : [];
			this.fillFilterSections.emit({ filters: this.filters });
			this.clickedFilterCategoryName = '';
		}
	}

	generateFieldsInputs(): void {
		if (this.updateCachedSection) {
			this.sections?.forEach((section: any) => {
				if (section.dropDownChildren || section.type === 'accordion') {
					if (this.clickedFilterCategoryName !== section.key || this.reInitFilterCategoryList) {
						this.cachedSections[section.key] = {};
						this.cachedSections[section.key].checkboxes = section.checkboxes;
						this.cachedSections[section.key].children = section.children;
					}
				} else {
					section.children?.forEach((child: any) => {
						if (this.clickedFilterCategoryName !== child.key || this.reInitFilterCategoryList) {
							this.cachedSections[child.key] = {};
							this.cachedSections[child.key].checkboxes = child.checkboxes;
							this.cachedSections[child.key].children = child.children;
						}
					});
				}
			});
		}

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
			}
		});
		this.reInitFilterCategoryList = false;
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

	resetFilters(): void {
		this.formGroup.reset();
		this.cachedSections = {};
		this.clickedFilterCategoryName = '';
		this.isStaticFilterChanged = true;
		this.searchReset.emit();
	}

	emitDropDownSearch(event: any): void {
		this.dropDownSearch.emit(event);
	}

	dynamicFilterChanged(): void {
		this.clickedFilterCategoryName = '';
	}

	resetIsStaticFilterChanged(): void {
		this.isStaticFilterChanged = false;
	}

	checkBoxChanged(event: any): void {
		this.checkBoxUpdated.emit(event);
	}

	searchChanged(event: any): void {
		if (event.control) {
			this.queryChanged.emit(this.formGroup.value);
		} else {
			this.searchUpdated.emit(event);
		}
	}

	emitFilterChanged(section: any, formGroupValue: any, $event: any): void {
		this.reInitFilterCategoryList = false;
		this.isStaticFilterChanged = true;
		if ($event) {
			this.clickedFilterCategoryName = $event?.childKey ? $event?.childKey : $event.key;

			// cache all active checkboxes
			if (!this.selectedCheckboxes[this.clickedFilterCategoryName]) {
				this.selectedCheckboxes[this.clickedFilterCategoryName] = [];
			}
			if ($event.data.control.value) {
				this.selectedCheckboxes[this.clickedFilterCategoryName].push($event.data.input.key);
			} else {
				const index = this.selectedCheckboxes[this.clickedFilterCategoryName].findIndex((data: string) => {
					return data === $event.data.input.key;
				});

				if (index > -1) {
					this.selectedCheckboxes[this.clickedFilterCategoryName].splice(index, 1);
				}
			}
		}

		this.selectedOptionValue = $event?.data?.control?.value;
		if (this.formSubmittedSubject.observers.length === 0) {
			this.formSubmittedSubject.pipe(debounceTime(1000), distinctUntilChanged()).subscribe(filterQuery => {
				this.filterChanged.emit(filterQuery);
			});
		}
		this.formSubmittedSubject.next({ section, formGroupValue, selectedCheckboxes: this.selectedCheckboxes });
	}

	rangeChanged(section: any, $event: any): void {
		this.formGroup.get(section?.key)?.setValue($event);
		if (this.formSubmittedSubject.observers.length === 0) {
			this.formSubmittedSubject.pipe(debounceTime(1000), distinctUntilChanged()).subscribe(filterQuery => {
				this.filterChanged.emit(filterQuery);
			});
		}
		this.formSubmittedSubject.next({ section, formGroupValue: this.formGroup.value });
	}
}
