import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Component, OnInit, Input, OnChanges, SimpleChanges, Output, EventEmitter, OnDestroy } from '@angular/core';
import { AbstractControl, FormGroup, Validators } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FilterAccordionSection, FilterAccordionSectionBasicChild } from '@shared/models/filterAccordionSection.model';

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
	@Output() subSectionSearchChanged = new EventEmitter<any>();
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
	constructor(private inputsGenerator: InputsGeneratorService) {}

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

	addControlsToForm(section: FilterAccordionSection, sectionFormGroup: FormGroup): void {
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
					if (child.showSearchBar) {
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
							?.valueChanges.pipe(debounceTime(500), distinctUntilChanged())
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

	generateCheckboxes(section: FilterAccordionSection, formGroup: FormGroup): Checkbox[] {
		const checkboxes = [];
        if (section.children?.length) {
            const selectAllCheckbox = new Checkbox({
                key: 'selectAll' + section.key,
                label: '',
                value: false,
                config: {
                    hideTopLabel: true,
                },
            });
            checkboxes.push(selectAllCheckbox);
            formGroup.addControl('selectAll' + section.key, this.inputsGenerator.generateFormControl(selectAllCheckbox));

        }
		section.children.forEach(item => {
			const checkbox = new Checkbox({
				key: (item as FilterAccordionSectionBasicChild).id || '',
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			checkboxes.push(checkbox);
			formGroup.addControl(
				(item as FilterAccordionSectionBasicChild).id || '',
				this.inputsGenerator.generateFormControl(checkbox),
			);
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
		if ($event?.input?.key?.includes('selectAll')) {
			this.checkIfWeNeedToSelectAllCheckboxes(this.checkboxes, this.formGroup);
		} else if ($event?.data?.input?.key?.includes('selectAll')) {
			const child = this.section.children.find((c: any) => {
				return c.key === $event.childKey;
			});
			this.checkIfWeNeedToSelectAllCheckboxes(child.checkboxes, this.getSubSectionFormGroup(child));
		}
		this.filterChanged.emit($event);
	}

	checkIfWeNeedToSelectAllCheckboxes(checkboxes: Checkbox[], formGroup: FormGroup): void {
		const formGroupControls = formGroup.controls;
		const selectAllValue = formGroupControls[checkboxes[0].key].value;
		const keys = Object.keys(formGroupControls);
		for (const key of keys) {
			// if selectAllValue = true, select, else, unselect all
			formGroupControls[key].setValue(selectAllValue);
		}
	}

	dateFromUpdated(event: any): void {
		this.dateTo.validation = { min: event.date };
		this.formGroup.controls.dateTo.setValidators(Validators.min(event.date));
		if (this.dateToIsLessThanFrom(event.date, this.formGroup.controls.dateTo.value)) {
			this.sendDateTo = false;
			this.formGroup.controls.dateTo.setValue(event.date);
			this.sendDateTo = true;
		}
		const dateFrom = 'dateFrom';
		if (this.formGroup.controls[dateFrom].dirty) {
			this.filterChanged.emit();
		}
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
		this.subSectionSearchChanged.emit($event);
	}

	inputFocusOut(input: InputBase<any>): void {
		if (this.isPhoneInput(input) || this.isTextBox(input)) {
			this.emitFilterChanged();
		}
	}
}
