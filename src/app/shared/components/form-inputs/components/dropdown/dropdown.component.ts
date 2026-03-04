import {
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	ViewChild,
	OnChanges,
	SimpleChanges,
	ChangeDetectorRef,
	ElementRef,
	Renderer2,
	OnDestroy,
} from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { InputBase, Option } from '../../input-base';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SkillsService } from 'src/app/modules/admin/dropdown-values/skills/skills.service';
import { USER_TYPES } from '@shared/constants/users';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { formInputSize } from '@shared/models/form-input.model';
import { AddTagFn } from '@ng-select/ng-select/lib/ng-select.component';

@Component({
	selector: 'hyr-dropdown',
	templateUrl: './dropdown.component.html',
	styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements OnInit, OnChanges, OnDestroy {
	menuModel: undefined | string | string[];
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() disabled = false;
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
	// The dynamically found scrollable parent of the dropdown
	scrollableParent: HTMLElement | Window | null = null;
	// The listener function for the scroll event, stored so it can be removed later
	scrollListener?: () => void;

	constructor(
		private skillService: SkillsService,
		private cdr: ChangeDetectorRef,
		private renderer: Renderer2, // // Used to add and remove the scroll event listener in a safe and Angular-compliant way
		private el: ElementRef,
	) {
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
		scrollContainer?.scrollTo({ left: 0, top: 0, behavior: 'auto' });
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
		this.addScrollListener();
		this.dropdownOpened.emit({ id, input: this.input });
	}

	closed(): void {
		this.removeScrollListener();
	}

	get addTagFn(): boolean | AddTagFn {
		const configTag = this.input?.config?.addTag;
		return typeof configTag === 'function' ? configTag : configTag ? this.addNewTag.bind(this) : false;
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
		if (this.input?.config?.can_accept_custom_values) {
			return new Promise(resolve => {
				this.skillService.createStatus(name, USER_TYPES.JOB_SEEKER, 0).subscribe(data => {
					this.input.options?.unshift({
						id: this.input.options.length,
						key: data._id,
						value: data.job_post,
					});
					resolve(data._id);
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
			// isStandalone indicates an OnPush context (DropdownStandaloneComponent), requiring manual change detection.
			if (this.input.config?.markForCheck || this.input.config?.isStandalone) {
				this.cdr.markForCheck();
			}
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

	searchInputKeyDown(event: KeyboardEvent): void {
		if (!this.input?.config?.appendToRelativeWrapper) {
			return;
		}

		this.select?.handleKeyDown(event);
	}

	/**
	 * Recursively traverses up the DOM tree to find the first parent element that is scrollable.
	 * This is necessary because the dropdown might be inside a modal or other container
	 * that has its own scrollbar.
	 * @param node The starting HTML element
	 * @returns The scrollable parent element, or null if none is found.
	 */
	getScrollableParent({ node }: { node: HTMLElement | null }): HTMLElement | Window | null {
		if (node == null) {
			// If reached top of DOM, consider window as fallback scrollable container
			return window;
		}
		if (node.scrollHeight > node.clientHeight) {
			const style = getComputedStyle(node);
			if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
				return node;
			}
		}
		return this.getScrollableParent({ node: node.parentElement as HTMLElement });
	}

	/**
	 * Finds the scrollable parent and attaches a scroll event listener to it.
	 * When the parent is scrolled, the dropdown is closed
	 */
	addScrollListener(): void {
		this.scrollableParent = this.getScrollableParent({ node: this.el.nativeElement });
		if (this.scrollableParent) {
			this.scrollListener = this.renderer.listen(this.scrollableParent, 'scroll', () => {
				if (this.select?.isOpen && this.select.dropdownPanel?._dropdown) {
					this.isSelectHidden()
						? this.setDropdownVisibility({ hidden: true })
						: this.setDropdownVisibility({ hidden: false });
				}
			});
		}
	}

	setDropdownVisibility({ hidden }: { hidden: boolean }): void {
		if (!this.select?.dropdownPanel?._dropdown) {
			return; // dropdown already destroyed
		}

		this.renderer.setStyle(this.select.dropdownPanel._dropdown, 'visibility', hidden ? 'hidden' : 'visible');

		if (!hidden) {
			this.select.dropdownPanel.adjustPosition();
		}
	}

	isSelectHidden(): boolean {
		if (!this.select || !this.select.element) {
			return true;
		}
		const container = this.select.element.querySelector('.ng-select-container');
		if (!container) {
			return true;
		}

		const containerRect = container.getBoundingClientRect();
		// Check if the container is outside the vertical bounds of the viewport
		if (containerRect.top > window.innerHeight || containerRect.bottom < 0) {
			return true;
		}

		// If there's a scrollable parent (and it's not the window),
		// check whether the container is vertically outside of that parent's visible area
		if (this.scrollableParent && this.scrollableParent !== window) {
			const parentRect = (this.scrollableParent as HTMLElement).getBoundingClientRect();
			const isOutsideParent = containerRect.top > parentRect.bottom || containerRect.bottom < parentRect.top;
			if (isOutsideParent) {
				return true;
			}
		}
		return false;
	}

	/**
	 * Removes the scroll event listener to prevent memory leaks when the component is destroyed
	 * or the dropdown is closed.
	 */
	removeScrollListener(): void {
		if (this.scrollListener) {
			this.scrollListener();
		}
	}

	ngOnDestroy(): void {
		this.removeScrollListener();
	}
}
