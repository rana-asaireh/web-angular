import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Component, OnInit, Input, OnChanges, SimpleChanges, Output, EventEmitter, OnDestroy } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	FilterAccordionSectionChild,
} from '@shared/models/filterAccordionSection.model';
import { Observable, Subject } from 'rxjs';
import { TalentAcquisitionFiltersServiceService } from 'src/app/modules/admin/talent-acquisition/talent-acquisition-filters/talent-acquisition-filters-service.service';
import { DEBOUNCE_TIME } from '@shared/constants';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CandidateSearchService } from 'src/app/modules/admin/talent-acquisition/candidate-search/services/candidate-search.service';

@Component({
	selector: 'hyr-job-post-accordion-content',
	templateUrl: './job-post-accordion-content.component.html',
	styleUrls: ['./job-post-accordion-content.component.scss'],
})
export class JobPostAccordionContentComponent implements OnInit, OnChanges, OnDestroy {
	@Input() section: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isStatus = false;
	@Input() searchTerm = '';
	@Output() filterChanged = new EventEmitter<any>();
	@Output() dropDownSearch = new EventEmitter<any>();
	@Output() searchTermUpdated = new EventEmitter<any>();

	formGroup: FormGroup = new FormGroup({});
	sendDateTo = true;
	itemLimit = 5;
	checkboxes: Checkbox[] = [];
	showMore = false;
	statusInfo: any[] = [];
	dateFrom = new Datepicker({
		key: 'dateFrom',
		label: 'man_power_plan.from',
		placeholder: 'man_power_plan.from',
		config: {
			hideTopLabel: true,
			defaultEmpty: true,
		},
	});
	dateTo = new Datepicker({
		key: 'dateTo',
		label: 'man_power_plan.to',
		placeholder: 'man_power_plan.to',
		validation: {},
		config: {
			hideTopLabel: true,
			defaultEmpty: true,
		},
	});
	sectionSearch = new TextBox({
		key: 'searchInput',
		label: '',
		config: {
			hideTopLabel: true,
		},
	});
	textBoxChangedSubject: Subject<any> = new Subject<string>();

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionFilterService: TalentAcquisitionFiltersServiceService,
		public websiteSettingsService: WebsiteSettingsService,
		private candidateSearchService: CandidateSearchService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inputData || changes.searchTerm) {
			this.init();
		}
	}

	ngOnInit(): void {
		if (this.section.type === 'accordion') {
			this.formGroup.addControl('searchInput', this.inputsGenerator.generateFormControl(this.sectionSearch));
		}
	}

	init(): void {
		this.sendDateTo = true;
		this.checkboxes = [];
		this.showMore = false;
		this.statusInfo = [];
		this.formGroup = new FormGroup({});
		if (this.form.controls[this.section.key]) {
			// remove control
			this.form.removeControl(this.section.key);
		}
		this.form.addControl(this.section.key, this.formGroup);
		if (this.section.isDateRange) {
			this.formGroup.addControl('dateFrom', this.inputsGenerator.generateFormControl(this.dateFrom));
			this.formGroup.addControl('dateTo', this.inputsGenerator.generateFormControl(this.dateTo));
			return;
		}
		if (this.section.type === 'custom') {
			this.addControlsToForm(this.section, this.formGroup);
		} else {
			this.checkboxes = this.generateCheckboxes(this.section, this.formGroup);
		}
		if (this.isStatus) {
			this.styleStatusText();
		}
	}

	addControlsToForm(section: FilterAccordionSection, sectionFormGroup: FormGroup, withoutSearchInput = false): void {
		if (sectionFormGroup) {
			section.children.forEach((child: any) => {
				if (
					this.isDropdown(child) ||
					this.isTextBox(child) ||
					this.isPhoneInput(child) ||
					this.isCheckbox(child) ||
					child.isRange
				) {
					sectionFormGroup.addControl(child.key, this.inputsGenerator.generateFormControl(child));
				} else if (child.type === 'subSection') {
					const childFromGroup = new FormGroup({});
					sectionFormGroup.addControl(child.key, childFromGroup);
					if (child.showSearchBar && !withoutSearchInput) {
						child.searchInputSchema = new TextBox({
							key: 'searchInput',
							label: '',
							config: {
								hideTopLabel: true,
							},
						});
						childFromGroup.addControl(
							child.searchInputSchema.key,
							this.inputsGenerator.generateFormControl(child.searchInputSchema),
						);
						childFromGroup
							.get(child.searchInputSchema.key)
							?.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged())
							.subscribe(() => {
								this.emitSubSectionSearchChanged({
									event: {
										control: childFromGroup.get(child.searchInputSchema.key) || undefined,
										input: child.searchInputSchema,
									},
									subSectionKey: child.key,
								});
							});
					}
					// here we need to generate checkboxes for each child
					child.checkboxes = this.generateCheckboxes(child, childFromGroup);
				}
			});
		}
	}

	generateCheckboxes(section: FilterAccordionSection, formGroup: FormGroup | null): Checkbox[] {
		const checkboxes: Checkbox[] = [];
		section.children.forEach(item => {
			const checkbox = new Checkbox({
				key: (item as FilterAccordionSectionBasicChild).id || '',
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
					additionalClasses: 'p-0',
				},
			});

			checkboxes.push(checkbox);

			if (formGroup instanceof FormGroup) {
				formGroup.addControl(
					(item as FilterAccordionSectionBasicChild).id || '',
					this.inputsGenerator.generateFormControl(checkbox),
				);
			}
		});
		return checkboxes;
	}
	toggleShowMore(): void {
		this.showMore = !this.showMore;
	}

	styleStatusText(): void {
		for (const status of this.section.children) {
			const arr = status.name.split(' - ');
			if (arr.length === 2) {
				if (arr[1] === 'Pending') {
					this.statusInfo.push({ name: arr[0] + ' - ', coloredName: arr[1], color: 'text-warning' });
				} else if (arr[1] === 'Approved' || arr[1] === 'Active') {
					this.statusInfo.push({ name: arr[0] + ' - ', coloredName: arr[1], color: 'text-success' });
				} else if (arr[1] === 'Rejected' || arr[1] === 'Expired') {
					this.statusInfo.push({ name: arr[0] + ' - ', coloredName: arr[1], color: 'text-danger' });
				} else {
					this.statusInfo.push({
						name: arr[0] + ' - ',
						coloredName: arr[1],
						color: 'text-headings opacity-3',
					});
				}
			}
		}
	}

	checkboxInputUpdated($event: any): void {
		this.filterChanged.emit($event);
	}

	dateFromUpdated(): void {
		this.filterChanged.emit();
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		return dateToObj < dateFromObj;
	}

	dateToUpdated(): void {
		if (this.formGroup.controls.dateTo.dirty && this.formGroup.controls.dateTo.valid && this.sendDateTo) {
			this.filterChanged.emit();
		}
	}

	isDatePicker(child: any): boolean {
		return child instanceof Datepicker;
	}

	isDropdown(child: any): boolean {
		return child instanceof Dropdown;
	}

	isTextBox(child: any): boolean {
		return child instanceof TextBox;
	}

	isPhoneInput(child: any): boolean {
		return child instanceof PhoneInput;
	}

	isCheckbox(child: any): boolean {
		return child instanceof Checkbox;
	}

	emitDropDownSearch(event: any): void {
		this.dropDownSearch.emit(event);
	}

	getSubSectionFormGroup(child: FilterAccordionSectionBasicChild): FormGroup {
		return this.formGroup.get(child.key || '') as FormGroup;
	}

	rangeChanged(child: FilterAccordionSectionBasicChild, $event: any): void {
		this.form
			.get(this.section.key)
			?.get(child.key || '')
			?.setValue($event);
		this.filterChanged.emit();
	}

	ngOnDestroy(): void {
		if (this.form.controls[this.section.key]) {
			// remove control
			this.form.removeControl(this.section.key);
		}
	}

	emitFilterChanged(): void {
		this.filterChanged.emit();
	}
	emitSubSectionSearchChanged($event: {
		subSectionKey?: string;
		event: {
			control?: AbstractControl;
			input?: InputBase<any>;
		};
	}): void {
		// TODO: expose to external service
		let loadData: Observable<any> = new Observable();
		switch ($event.subSectionKey) {
			case 'country':
				loadData = this.talentAcquisitionFilterService.getCountriesList($event?.event.control?.value);
				break;
			case 'sectors':
				loadData = this.talentAcquisitionFilterService.loadSectors($event?.event.control?.value);
				break;
			case 'functionalAreas':
				loadData = this.talentAcquisitionFilterService.loadFunctionalArea($event?.event.control?.value);
				break;
			case 'studyMajorsList':
				loadData = this.talentAcquisitionFilterService.loadStudyMajorsList($event?.event.control?.value);
				break;
			case 'languages':
				loadData = this.talentAcquisitionFilterService.loadLanguagesList($event?.event.control?.value);
				break;
			case 'nationalities':
				loadData = this.talentAcquisitionFilterService.getCountriesList($event?.event.control?.value);
				break;
			default:
				break;
		}
		loadData?.subscribe(data => {
			const subSection = this.section.children.find((subSec: any) => {
				return (subSec as FilterAccordionSectionBasicChild).key === $event.subSectionKey;
			});
			subSection.children = this.getSectionChildren(data);
			subSection.checkboxes = this.generateCheckboxes(
				subSection,
				this.formGroup.get($event.subSectionKey || '') as FormGroup,
			);
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker || item.job_post || item.value,
			};
		});
	}

	inputFocusOut(input: InputBase<any>): void {
		if (this.isPhoneInput(input) || this.isTextBox(input)) {
			this.emitFilterChanged();
		}
	}

	textBoxUpdated(event: any, child: FilterAccordionSectionChild): void {
		if ((child as TextBox).config?.isAutocomplete) {
			if (this.textBoxChangedSubject.observers.length === 0) {
				this.textBoxChangedSubject.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(data => {
					this.getSuggestions(data.term, data.input);
				});
			}
			this.textBoxChangedSubject.next({ term: event.control.value, input: child });
		}
	}

	getSuggestions(term: string, input: TextBox): void {
		const field = input.key === 'grade' ? 'last_grade' : input.key;
		this.candidateSearchService.getSuggestions(term, field).subscribe(data => {
			(input.config || {}).autoCompleteOptions = data.map(option => option.key);
		});
	}
}
