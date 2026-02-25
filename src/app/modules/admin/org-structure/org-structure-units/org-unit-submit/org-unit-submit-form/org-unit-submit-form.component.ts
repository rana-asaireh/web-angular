import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, NgForm, Validators } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Level, OrgStructure, Unit } from '@shared/models/org-structure';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Language } from '@shared/models/language';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AdminsList } from '@shared/models/admin.model';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-org-unit-submit-form',
	templateUrl: './org-unit-submit-form.component.html',
	styleUrls: ['./org-unit-submit-form.component.scss'],
})
export class OrgUnitSubmitFormComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() unit: Unit | null = null;
	@Input() organization: OrgStructure | null = null;
	@Input() parentUintList: any | null = null;
	@Input() hiringManagersList: any | null = null;
	@Input() businessPartnersList?: AdminsList;
	@Input() adminsList!: AdminsList;
	@Input() availableLanguages: Language[] = [];
	@Output() formSubmitted = new EventEmitter();
	@Output() formCreated = new EventEmitter<NgForm | null>();
	@Output() levelChanged = new EventEmitter<any>();
	@ViewChild('f') formReference: NgForm | null = null;
	enableMultiLevelApprovals = false;
	enableAssignRecruiter = false;
	inputNames: string[] = [];
	adminsOptionsList!: Option[];
	form: FormGroup = new FormGroup({});
	level: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.org_structure.unit.levels',
		placeholder: 'others.select',
		validation: { required: true },
	});
	parent: InputBase<string> = new Dropdown({
		key: 'parent',
		label: 'settings.org_structure.unit.parent_v1',
		placeholder: 'others.select',
		validation: { required: true },
		config: {
			isSearchable: true,
		},
	});

	hiringManagers: InputBase<string[]> = new Dropdown({
		key: 'hiringManagers',
		label: 'settings.org_structure.unit.hiring_manager',
		placeholder: 'others.select',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		config: {
			multiple: true,
			isSearchable: true,
		},
	});
	BusinessPartner: InputBase<string[]> = new Dropdown({
		key: 'business_partners',
		label: 'settings.org_structure.unit.BusinessPartner',
		placeholder: 'others.select',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		config: {
			multiple: true,
			isSearchable: true,
		},
	});
	approvers: Dropdown<string[]> = new Dropdown({
		key: 'approvers',
		label: 'settings.org_structure.unit.approvers',
		placeholder: 'others.select',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		config: {
			multiple: true,
			isSearchable: true,
		},
	});
	canAssignRecruiter: InputBase<string | boolean> = new Checkbox({
		key: 'can_assign_recruiter',
		label: 'man_power_plan.approver_can_assign_recruiter',
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	offerRequisitionApprovers: DynamicInput = {
		key: 'offer_requisition_approvers',
		label: 'man_power_plan.offer_requisition_approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
		},
	};
	jobVacancyApprovers: DynamicInput = {
		key: 'job_vacancy_approvers',
		label: 'settings.org_structure.job_vacancy_approvers',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
		},
	};
	selectedLevel: Level | undefined;
	currentLanguage = '';
	isApproverCycleForOfferRequisitionEnabled!: boolean;
	isJobVacancyApproverCycleEnabled!: boolean;
	websiteSettings!: WebsiteSettings;

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private fullNamePipe: FullNamePipe,
		private fb: FormBuilder,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private usersService: UsersService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadWebsiteSettings();
		this.initializeForm();
	}

	initializeForm(): void {
		const { level, parent, can_assign_recruiter, hiring_managers, business_partners } = this.unit || {};
		this.level.value = (level as any) || '';
		this.parent.value = (parent as any) || '';
		this.BusinessPartner.value = business_partners?.map(({ _id }) => _id) || [];
		this.canAssignRecruiter.value = can_assign_recruiter || false;
		this.hiringManagers.value = hiring_managers?.map(({ _id }) => _id) || [];
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.level,
			this.parent,
			this.BusinessPartner,
			this.hiringManagers,
			this.canAssignRecruiter,
		]);

		this.addTranslationsControl();

		if (this.unit) {
			this.patchFormValues();
		}
	}

	addTranslationsControl(): void {
		this.form.addControl(
			'translations',
			this.fb.array(
				this.availableLanguages.map((language: Language) => {
					return new FormGroup({
						[language.abbreviation]: new FormGroup({
							name: new FormControl(
								this.unit?.translations?.[language.abbreviation].name
									? this.unit?.translations?.[language.abbreviation].name
									: '',
								Validators.required,
							),
						}),
					});
				}),
			),
		);
	}

	loadWebsiteSettings(): void {
		const {
			approver_cycle_for_offer_requisition,
			can_assign_recruiter,
			job_vacancy_approver_cycle_enabled,
			enable_multi_level_approvals,
		} = this.websiteSettingsService.getWebsiteSettings();
		this.isApproverCycleForOfferRequisitionEnabled = approver_cycle_for_offer_requisition;
		this.enableAssignRecruiter = can_assign_recruiter;
		this.isJobVacancyApproverCycleEnabled = job_vacancy_approver_cycle_enabled;
		this.enableMultiLevelApprovals = enable_multi_level_approvals;
	}

	nameGroup(index: number): FormGroup {
		const translationFormArray: FormArray = this.form.get('translations') as FormArray;
		const translationFormGroup: FormGroup = translationFormArray?.controls[index] as FormGroup;
		return translationFormGroup.controls[this.availableLanguages[index].abbreviation] as FormGroup;
	}

	getDynamicNameInput(nameIndex: number): InputBase<string> {
		return new TextBox({
			key: 'name',
			label: `settings.org_structure.unit_name_in_${this.availableLanguages[nameIndex].abbreviation}`,
			placeholder: 'others.enter_v2',
			validation: {
				required: true,
			},
		});
	}

	mapUnitsToDropOptions(
		unitList: any[],
	): {
		id: number;
		key: string;
		value: string;
	}[] {
		return unitList.map((unit, index) => {
			return {
				id: index,
				key: unit._id,
				value: unit.translations[this.currentLanguage].name,
			};
		});
	}

	mapHiringManagersToDropOptions(
		hiringMangers: any[],
	): {
		id: number;
		key: string;
		value: string;
	}[] {
		return hiringMangers.map((hiringManger, index) => {
			return {
				id: index,
				key: hiringManger._id,
				value: this.fullNamePipe.transform(hiringManger),
				searchKeywords: hiringManger.email,
			};
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.organization?.currentValue) {
			this.level.options = this.organization?.levels.map((level, $index) => {
				return {
					key: level._id,
					value: level.name,
					id: $index,
				};
			});
		}

		if (changes.parentUintList && this.parentUintList?.length) {
			this.parent.options = this.mapUnitsToDropOptions(this.parentUintList);
			const selectedParent = this.parent.options.find(parent => parent.key === this.form.controls.parent.value);
			if (!selectedParent) {
				this.form.controls.parent.setValue(null);
			}
		}
		if (changes.hiringManagersList && this.hiringManagersList?.docs?.length) {
			this.hiringManagers.options = this.mapHiringManagersToDropOptions(this.hiringManagersList.docs);
		}
		if (changes.businessPartnersList && this.businessPartnersList?.docs?.length) {
			this.BusinessPartner.options = this.mapHiringManagersToDropOptions(this.businessPartnersList.docs);
		}
		const admins = this.adminsList?.docs;
		if (changes.adminsList) {
			this.approvers.options = this.mapHiringManagersToDropOptions([...admins]);
			this.adminsOptionsList = this.usersService.mapUsersToOptions(admins);
		}
	}

	patchFormValues(): void {
		if (this.level?.config) {
			this.level.config.isDisabled = true;
		}
		this.onLevelChanged({ id: this.unit?.level });
	}

	ngAfterViewInit(): void {
		this.formCreated.emit(this.formReference);
	}

	onSubmit(): void {
		this.form.markAsTouched();
		if (this.form.valid) {
			this.formSubmitted.emit(this.form.value);
		}
	}
	onLevelChanged(event: any, resetParent = false): void {
		this.selectedLevel = this.organization?.levels.find(org => {
			return org._id === event.id;
		});
		if (this.isSelectedLevelTheTopOne()) {
			this.form.removeControl('parent');
		} else {
			this.form.addControl('parent', new FormControl('', Validators.required));
			if (resetParent) {
				this.form.get('parent')?.reset();
				this.parent.options = [];
			}
		}
		this.levelChanged.emit(event);
	}
	isSelectedLevelTheTopOne(): boolean {
		return this.selectedLevel?.order === 1;
	}
}
