import { ChangeDetectorRef, Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Language } from '@shared/models/language';
import { DynamicInput, Option, SearchEvent } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { User, UsersList } from '@shared/models/user.model';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryScaleUnit } from '@shared/models/salary-scale-units.model';

@Component({
	selector: 'hyr-salary-scale-units-submit-form',
	templateUrl: './salary-scale-units-submit-form.component.html',
	styleUrls: ['./salary-scale-units-submit-form.component.scss'],
})
export class SalaryScaleUnitsSubmitFormComponent implements OnChanges, OnInit {
	@Input() levels: SalaryScaleLevel[] = [];
	@Input() units: SalaryScaleUnit[] = [];
	@Input() selectedUnit: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() availableLanguages: Language[] = [];
	levelsInput: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.offer_settings.modal_level_label',
		placeholder: 'others.select',
		validation: {
			required: true,
		},
		config: {
			isDisabled: false,
		},
	});
	approvers: DynamicInput = {
		key: 'approvers',
		label: 'settings.offer_settings.approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
	};
	parentInput: DynamicInput | undefined;
	currentLanguage = '';
	selectedLevel?: SalaryScaleLevel;
	selectedLevelId = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private usersService: UsersService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.fillApproversDropdown();
		this.generateParentInput();
		this.handleParentControl();
	}

	ngOnChanges(): void {
		this.formGroup.addControl(
			'translations',
			this.fb.array(
				this.availableLanguages.map((language: Language) => {
					return new FormGroup({
						[language.abbreviation]: new FormGroup({
							name: new FormControl('', Validators.required),
						}),
					});
				}),
			),
		);
		this.levelsInput.value = this.selectedUnit?.level;
		this.levelsInput.options = this.levels?.map((level, index: number) => {
			return {
				id: index,
				key: level._id,
				value: level.name,
			};
		});
		this.formGroup.addControl('level', this.inputsGenerator.generateFormControl(this.levelsInput));
		if (this.selectedUnit) {
			this.ref.detectChanges();
			this.formGroup.patchValue({
				translations: this.availableLanguages?.map((lang: Language) => {
					return {
						[lang.abbreviation]: this.selectedUnit?.translations?.[lang.abbreviation],
					};
				}),
				level: this.selectedUnit.level,
				approvers: this.selectedUnit.approvers.map((approver: User) => approver._id),
			});
			this.approvers = {
				...this.approvers,
				config: {
					...this.approvers.config,
					currentOption: this.selectedUnit.approvers.map((approver: User) => {
						return {
							id: approver._id,
							key: approver._id,
							value: approver.full_name || '',
						};
					}),
				},
			};
			this.selectedLevelId = this.selectedUnit.level;
		}
	}

	generateParentInput(): void {
		this.parentInput = {
			key: 'parent',
			label: 'settings.org_structure.unit.parent_v1',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: [],
			config: {
				isSearchable: true,
			},
			answer: [this.selectedUnit?.parent || ''],
		};
	}

	loadApprovers(term?: string): Observable<UsersList> {
		return this.usersService.getUsersList({ name: term || '', email: term || '' });
	}

	fillApproversDropdown(): void {
		this.loadApprovers().subscribe((users: UsersList) => {
			this.approvers = {
				...this.approvers,
				options: users.docs?.map((user: User) => {
					return {
						_id: user._id,
						option: user.full_name || '',
					};
				}),
			};
		});
	}

	nameGroup(index: number): FormGroup {
		const translationFormArray: FormArray = this.formGroup.get('translations') as FormArray;
		const translationFormGroup: FormGroup = translationFormArray?.controls[index] as FormGroup;
		return translationFormGroup.controls[this.availableLanguages[index].abbreviation] as FormGroup;
	}

	getDynamicNameInput(nameIndex: number): InputBase<string> {
		return new TextBox({
			key: 'name',
			label: `settings.org_structure.unit_name_in_${this.availableLanguages[nameIndex].abbreviation}`,
			placeholder: `others.enter_v2`,
			validation: {
				required: true,
			},
		});
	}

	approversDropdownSearched($event: SearchEvent): void {
		this.searchApprovers($event);
	}

	approversDropdownCleared($event: { event: SearchEvent }): void {
		this.searchApprovers($event.event);
	}

	searchApprovers($event: SearchEvent): void {
		this.loadApprovers($event?.data?.term).subscribe((usersList: UsersList) => {
			$event.input.options = usersList.docs?.map((user: User, index: number) => {
				return {
					id: index,
					key: user._id,
					value: user.full_name || '',
				};
			});
		});
	}

	onLevelChanged($event: { id: string }): void {
		this.selectedLevelId = $event.id;
		this.handleParentControl();
	}

	handleParentControl(): void {
		if (!this.parentInput) {
			return;
		}
		const selectedLevelIndex = this.levels.findIndex(level => {
			return level._id === this.selectedLevelId;
		});
		this.selectedLevel = this.levels[selectedLevelIndex];
		if (!this.selectedLevel || this.selectedLevel?.order === 1) {
			this.parentInput.options = [];
			this.formGroup.removeControl('parent');
			return;
		}
		this.formGroup.addControl('parent', new FormControl(''));
		const selectedLevelParent = this.levels[selectedLevelIndex - 1];
		this.parentInput = {
			...this.parentInput,
			options: this.generateParentControlOptions({ selectedLevelParent }),
		};
	}

	generateParentControlOptions({ selectedLevelParent }: { selectedLevelParent: SalaryScaleLevel }): Option[] {
		return (
			selectedLevelParent?.units?.map(({ _id, translations }) => ({
				_id,
				option: translations?.[this.currentLanguage]?.name || '',
			})) || []
		);
	}
}
