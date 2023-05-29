import { ChangeDetectorRef, Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ScaleLevel } from '@shared/models/salary-scale';
import { Language } from '@shared/models/language';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { User, UsersList } from '@shared/models/user.model';
import { Observable } from 'rxjs';

@Component({
	selector: 'hyr-salary-scale-units-submit-form',
	templateUrl: './salary-scale-units-submit-form.component.html',
	styleUrls: ['./salary-scale-units-submit-form.component.scss'],
})
export class SalaryScaleUnitsSubmitFormComponent implements OnChanges, OnInit {
	@Input() levels: any[] = [];
	@Input() units: any[] = [];
	@Input() selectedUnit: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() availableLanguages: Language[] = [];
	levelsInput: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.offer_settings.modal_level_label',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: false,
		},
	});
	approvers: DynamicInput = {
		key: 'approvers',
		label: 'settings.offer_settings.approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
		},
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private usersService: UsersService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.fillApproversDropdown();
	}

	ngOnChanges(): void {
		this.formGroup.addControl(
			'translations',
			this.fb.array(
				this.availableLanguages.map((language: Language) => {
					return new FormGroup({
						[language.abbreviation]: new FormGroup({
							name: new FormControl(),
						}),
					});
				}),
			),
		);
		this.levelsInput.value = this.selectedUnit?.level;
		this.levelsInput.options = this.levels?.map((level: ScaleLevel, index: number) => {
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
		}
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
			placeholder: `settings.org_structure.unit_name_in_${this.availableLanguages[nameIndex].abbreviation}`,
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
}
