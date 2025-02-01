import { Component, EventEmitter, Input, OnInit, Output, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { InputBase, Option } from '../../input-base';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SkillsService } from 'src/app/modules/admin/dropdown-values/skills/skills.service';
import { USER_TYPES } from '@shared/constants/users';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { formInputSize } from '@shared/models/form-input.model';

@Component({
	selector: 'hyr-dropdown',
	templateUrl: './dropdown.component.html',
	styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements OnInit, OnChanges {
	menuModel: undefined | string | string[];
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() dropdownChanged = new EventEmitter<any>();
	@Output() dropdownOpened = new EventEmitter<any>();
	@Output() dropdownCleared = new EventEmitter<any>();
	@Output() dropdownRemove = new EventEmitter<any>();
	@Output() dropdownSearch = new EventEmitter<any>();
	@Output() dropdownScrolledToEnd = new EventEmitter<any>();
	@Output() dropdownScrolled = new EventEmitter<any>();
	@Output() dropdownValueAssignedOnLoad = new EventEmitter<any>();
	@Output() addTag = new EventEmitter<any>();
	@Input() tagsList: any[] = [];
	@Input() controlName: any;
	@Input() size: formInputSize = 'md';
	@ViewChild('select') select!: any;
	@ViewChild('searchBarElement') searchBarElement: any;
	searchChanged: Subject<string> = new Subject<string>();
	term = '';
	maxTimeToHideLoader = 4000;
	isLoaderHidden = false;
	selectedIdsOptionsMap = new Map<string, Option>();
	constructor(private skillService: SkillsService) {
		this.input = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {
				// pass current option to populate option item if the selected option not in first page
				currentOption: {},
			},
			subLabel: '',
		};
	}

	searched(event: any): any {
		// scroll all the way up before firing the dropdownSearch event
		const scrollContainer = this.select?.element?.querySelector('.ng-dropdown-panel-items');
		scrollContainer?.scrollTo({
			left: 0,
			top: 0,
			behavior: 'auto',
		});
		if (this.searchChanged.observers.length === 0) {
			this.searchChanged.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(filterQuery => {
				this.dropdownSearch.emit({ data: { term: filterQuery, items: event.items }, input: this.input });
			});
		}
		this.term = event.term;
		this.searchChanged.next(event.term);
	}

	changed(id: string | string[]): void {
		// To prevent emitting form control event bubbling
		if (typeof id === 'object' && 'bubbles' in id) {
			return;
		}

		this.storeSelectedOptions(id);
		if (
			this.input.config?.allOption &&
			this.input.config?.multiple &&
			id.includes(this.input.config?.allOption?._id)
		) {
			this.form.patchValue({
				[this.input.key]: [this.input.config?.allOption?._id],
			});
			// TODO :: should update dependent components
			this.dropdownChanged.emit({ id: [this.input.config?.allOption?._id], input: this.input });
		} else {
			// TODO :: should update dependent components
			this.dropdownChanged.emit({ id, input: this.input });
		}
	}

	removed(id: string): void {
		this.dropdownRemove.emit({ id });
	}

	cleared(id: string): void {
		this.dropdownCleared.emit({ id, input: this.input });
	}

	opened(id: string): void {
		setTimeout(() => {
			if (this.searchBarElement) {
				this.searchBarElement.nativeElement.focus();
			}
		});

		this.dropdownOpened.emit({ id, input: this.input });
	}

	// for tags menu
	addNewTag(name: string): any {
		//  TODO:: generic request for all dropdown values, the code of skill service should be removed when backend is reimplemented and should be replaced with the code below
		// this.dropdownListService
		// 			.createItem(this.dropdownKey, {
		// 				name: valueToLookFor,
		// 				type: USER_TYPES.JOB_SEEKER,
		// 				order: 0,
		// 				job_seeker: valueToLookFor,
		// 			})
		// 			.subscribe(data => {
		// 							this.input.options?.unshift({
		// 			id: this.input.options.length,
		// 			key: data._id,
		// 			value: data.job_post,
		// 		});

		// 		resolve({
		// 			id: this.input?.options?.length,
		// 			key: data._id,
		// 			value: data.job_post,
		// 		});
		// 	});
		if (this.input?.config?.can_accept_custom_values && !this.input?.config?.submitNewValueOnInsert) {
			return new Promise(resolve => {
				this.skillService.createStatus(name, USER_TYPES.JOB_SEEKER, 0).subscribe(data => {
					this.input.options?.unshift({
						id: this.input.options.length,
						key: data._id,
						value: data.job_post,
					});

					resolve({
						id: this.input?.options?.length,
						key: data._id,
						value: data.job_post,
					});
				});
			});
		}
		return name;
	}

	scrolledToEnd(): void {
		this.dropdownScrolledToEnd.emit({ input: this.input, term: this.term });
	}

	scrolled(event: any): void {
		const scrollContainer = this.select.element.querySelector('.ng-dropdown-panel-items');
		this.dropdownScrolled.emit({ event, input: this.input, scrollContainer });
	}

	ngOnInit(): void {
		// max time to hide loader if no options available
		setTimeout(() => {
			this.isLoaderHidden = true;
		}, this.maxTimeToHideLoader);
	}

	ngOnChanges(changes: SimpleChanges): void {
		// init the value
		if (this.input.value || this.input?.config?.isFilterField) {
			this.menuModel = this.input.value;
			this.dropdownValueAssignedOnLoad.emit({ id: this.input.value, input: this.input });
		}
		// if currentOption property available in config and the current value not available in options list , then will push it
		if (changes.input && changes.input.currentValue.config && changes.input.currentValue.config.currentOption) {
			let currentOptions: any = [];
			if (Array.isArray(changes.input.currentValue.config.currentOption)) {
				currentOptions = changes.input.currentValue.config.currentOption;
			} else {
				currentOptions.push(changes.input.currentValue.config.currentOption);
			}
			currentOptions
				.filter((option: Option) => option.key)
				?.forEach((currentOption: any) => {
					if (!this.input.options?.find((option: any) => option.key === currentOption.key)) {
						this.input.options?.splice(
							0,
							this.input.options.length,
							...this.input.options.concat(currentOption),
						);
					}
				});
		}

		if (changes.input) {
			this.storeSelectedOptions(this.form?.controls?.[this.input.key]?.value, false);
			this.setCachedOptionsToInputOptions();
		}

		if (!this.input.value && this.input?.config?.isFilterField) {
			this.form.patchValue({ [this.input.key]: this.input.value });
		}
	}

	get field(): AbstractControl | null {
		return this.form.get(this.input.key);
	}
	searchInputUpdated(event: any): void {
		this.select.filter(event.target.value);
	}

	storeSelectedOptions(selectedIds: string | string[], withClear = true): void {
		if (withClear) {
			this.selectedIdsOptionsMap = new Map<string, Option>();
		}
		const ids = typeof selectedIds === 'string' ? [selectedIds] : selectedIds;
		ids.forEach(id => {
			if (!this.selectedIdsOptionsMap.get(id)) {
				const selectedOption = this.input.options?.find(option => option.key === id);
				if (selectedOption) {
					this.selectedIdsOptionsMap.set(id, selectedOption);
				}
			}
		});
	}

	setCachedOptionsToInputOptions(): void {
		const formValues = this.form?.controls?.[this.input.key]?.value;
		if (!formValues) {
			return;
		}
		const selectedIds: string[] = typeof formValues === 'string' ? [formValues] : formValues;
		selectedIds.forEach(id => {
			const currentIdOption = this.input.options?.find(option => option.key === id);
			const cachedOption = this.selectedIdsOptionsMap.get(id);
			if (!currentIdOption && cachedOption) {
				this.input.options?.unshift(cachedOption);
			}
		});
	}
}
