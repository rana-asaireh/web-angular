import { JobTemplateService } from '../../services/job-template.service';
import { OrgStructure, Unit, Level } from '@shared/models/org-structure';
import {
	Component,
	OnInit,
	Output,
	EventEmitter,
	Input,
	OnChanges,
	SimpleChanges,
	ChangeDetectorRef,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase, Option as BaseOption } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { JobPostSubmitService } from '../../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { SalaryScaleService } from '../../../offer-settings/salary-scale/service/salary-scale.service';
import { ListService } from '../../../dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DynamicInput, Option, SearchEvent } from '@shared/models/dynamic-input.model';
import { UsersService } from '../../../users/services/users.service';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { combineLatest, Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { SalaryRangeService } from '../../../offer-settings/salary-scale/salary-range/salary-range.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryScaleUnit } from '@shared/models/salary-scale-units.model';
import { MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';
import { ActivatedRoute } from '@angular/router';
import { Params } from '@angular/router';

@Component({
	selector: 'hyr-job-templates-form',
	templateUrl: './job-templates-form.component.html',
	styleUrls: ['./job-templates-form.component.scss'],
})
export class JobTemplatesFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() formValue: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() defaultLanguage = '';
	@Input() isLoading = false;
	@Input() selectedLanguage = '';
	@Output() formSubmitted = new EventEmitter();
	@Output() changeLanguage = new EventEmitter();
	hiringManagers: Option[] = [];
	label = 'settings.admin.forms.create_to';
	orgStructureList: any[] = [];
	selectedOrgStructure: OrgStructure | null = null;
	salaryScaleLevels: SalaryScaleLevel[] = [];
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	title: InputBase<string> = new TextBox({
		key: 'title',
		type: 'text',
		label: 'settings.job_templates.title',
		validation: { required: true, max: MAX_INPUT_CHARACTERS_LIMIT },
	});
	code: InputBase<string> = new TextBox({
		key: 'job_code',
		type: 'text',
		label: 'settings.job_templates.job_code',
		validation: { required: true, max: MAX_INPUT_CHARACTERS_LIMIT },
	});
	functionalArea: InputBase<any> = new Dropdown({
		key: 'functional_area',
		value: '',
		label: 'job_seeker.functional_area',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	sector: InputBase<any> = new Dropdown({
		key: 'sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobRequirements: InputBase<string> = new TextArea({
		key: 'job_requirements',
		type: 'text',
		label: 'settings.job_templates.job_requirements',
	});
	jobDescription: InputBase<string> = new TextArea({
		key: 'job_description',
		type: 'text',
		label: 'settings.job_templates.job_description',
	});
	jobTitle: InputBase<string> = new TextBox({
		key: 'job_title',
		type: 'text',
		label: 'settings.job_templates.job_title',
		validation: { required: true, max: MAX_INPUT_CHARACTERS_LIMIT },
	});
	orgStructure: InputBase<string> = new Dropdown({
		key: 'org_structure',
		label: 'man_power_plan.org_structure',
		config: {
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
			isSearchable: true,
		},
	});
	orgStructureLevelSchemas: Dropdown<{}>[] = [];
	education: InputBase<any> = new Dropdown({
		key: 'minimum_education',
		value: '',
		label: 'man_power_plan.minimum_education',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	skills: InputBase<any> = new Dropdown({
		key: 'skills',
		value: '',
		label: 'man_power_plan.skills',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
			currentOption: [],
		},
	});
	yearsOfExperienceFrom = new TextBox({
		key: 'years_of_experience_from',
		value: '',
		label: '',
		placeholder: 'man_power_plan.from',
		type: 'number',
		validation: {
			min: 0,
			required: false,
		},
		config: {
			hideTopLabel: true,
		},
	});
	yearsOfExperienceTo = new TextBox({
		key: 'years_of_experience_to',
		value: '',
		label: '',
		placeholder: 'man_power_plan.to',
		type: 'number',
		validation: {
			min: 0,
			required: false,
		},
		config: {
			hideTopLabel: true,
		},
	});
	recruiters: DynamicInput = {
		key: 'recruiters',
		label: 'man_power_plan.recruiters_v2',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
		},
	};
	hiringManagerInputs: DynamicInput[] = [];
	approverInputs: DynamicInput[] = [];
	businessPartnerInputs: DynamicInput[] = [];
	approversFormGroup = new FormGroup({});
	hiringManagersFormGroup = new FormGroup({});
	businessPartnersFormGroup = new FormGroup({});
	filteredHiringManagers: { [key: string]: string } = {};
	filteredBusinessPartners: Params = {};
	businessPartners: Option[] = [];
	filterByOrg = false;
	disableHiringManagersAndApprovers = false;
	isUpdateMode = true;

	constructor(
		private inputsService: InputsGeneratorService,
		private orgStructureService: OrgStructureService,
		public jobPostSubmitService: JobPostSubmitService,
		private fb: FormBuilder,
		private salaryScaleService: SalaryScaleService,
		private ref: ChangeDetectorRef,
		private listService: ListService,
		private jobTemplteService: JobTemplateService,
		private usersService: UsersService,
		private currentUserService: CurrentUserService,
		public salaryRangeService: SalaryRangeService,
		private route: ActivatedRoute,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes.formValue?.currentValue &&
			this.sector.config &&
			this.functionalArea.config &&
			this.education.config
		) {
			this.isLoading = true;
			if (changes.formValue.currentValue.sector) {
				this.sector = this.setupCurrentOption(
					{
						id: -1,
						key: changes.formValue.currentValue.sector._id,
						value: changes.formValue.currentValue.sector.job_post,
					},
					this.sector,
				);
			}
			if (changes.formValue.currentValue.functional_area) {
				this.functionalArea = this.setupCurrentOption(
					{
						id: -1,
						key: changes.formValue.currentValue.functional_area._id,
						value: changes.formValue.currentValue.functional_area.job_post,
					},
					this.functionalArea,
				);
			}
			if (changes.formValue.currentValue.minimum_education) {
				this.education = this.setupCurrentOption(
					{
						id: -1,
						key: changes.formValue.currentValue.minimum_education._id,
						value: changes.formValue.currentValue.minimum_education.job_post,
					},
					this.education,
				);
			}
			if (changes.formValue.currentValue.skills) {
				this.skills = this.setupCurrentOption(
					changes.formValue.currentValue.skills.map((skill: any, index: number) => {
						return {
							id: -1 - index,
							key: skill._id,
							value: skill.job_post,
						};
					}),
					this.skills,
				);
			}

			this.orgStructureService.getCurrentUserOrgStructures().subscribe({
				next: (currentUserOrgStructures: any) => {
					this.orgStructureList = currentUserOrgStructures?.docs;
					const optionExists = this.orgStructureList.some(
						orgStructure => orgStructure._id === changes.formValue.currentValue.org_structure,
					);

					if (optionExists || !changes.formValue.currentValue.org_structure) {
						this.updateOrgStructure(changes);
					} else {
						this.orgStructureService.getItem(changes?.formValue?.currentValue?.org_structure).subscribe({
							next: (orgStructure: OrgStructure) => {
								this.orgStructureList.push(orgStructure);
								this.updateOrgStructure(changes);
							},
							error: () => {
								this.isLoading = false;
							},
						});
					}
				},
				error: () => {
					this.isLoading = false;
				},
			});
			this.label = 'settings.admin.forms.edit';
		} else if (!this.isUpdateMode) {
			this.getSuggestedJobCode();
		}
		if (changes.websiteSettings?.currentValue && this.websiteSettings) {
			this.setDefaultValues(this.websiteSettings);
		}
	}

	ngOnInit(): void {
		this.checkIsUpdateMode();
		this.formGroup.addControl('job_code', this.inputsService.generateFormControl(this.code));
		this.formGroup.addControl('sector', this.inputsService.generateFormControl(this.sector));
		this.formGroup.addControl('functional_area', this.inputsService.generateFormControl(this.functionalArea));
		this.formGroup.addControl('job_requirements', this.inputsService.generateFormControl(this.jobRequirements));
		this.formGroup.addControl('job_description', this.inputsService.generateFormControl(this.jobDescription));
		this.formGroup.addControl('job_title', this.inputsService.generateFormControl(this.jobTitle));
		this.formGroup.addControl('title', this.inputsService.generateFormControl(this.title));
		this.formGroup.addControl('org_structure', this.inputsService.generateFormControl(this.orgStructure));
		this.formGroup.addControl('minimum_education', this.inputsService.generateFormControl(this.education));
		this.formGroup.addControl('skills', this.inputsService.generateFormControl(this.skills));
		this.formGroup.addControl(
			'years_of_experience_from',
			this.inputsService.generateFormControl(this.yearsOfExperienceFrom),
		);
		this.formGroup.addControl(
			'years_of_experience_to',
			this.inputsService.generateFormControl(this.yearsOfExperienceTo),
		);

		this.formGroup.addControl('approvers', this.approversFormGroup);
		this.formGroup.addControl('hiring_managers', this.hiringManagersFormGroup);
		this.formGroup.addControl('business_partners', this.businessPartnersFormGroup);
		this.getFunctionalAreasList();
		this.getSectorsList();
		this.getOrgStructuresList();
		this.salaryScaleService.getSalaryScaleLevels().subscribe(data => {
			this.salaryScaleLevels = data;
			this.addSalaryScaleLevels({});
		});
		this.getEducationList();
		this.getSkillList();
		this.filterByOrg = this.websiteSettings.filter_by_org;
		this.disableHiringManagersAndApprovers = this.websiteSettings.connect_org_structure_with_job_template;
	}

	checkIsUpdateMode(): void {
		this.isUpdateMode = !!this.route.snapshot.params.id;
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.formGroup.get('salary_scale_units') as FormGroup;
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.formSubmitted.emit(this.formGroup.value);
		}
	}

	updateOrgStructure(changes: SimpleChanges): void {
		this.setupDropDownOptions(this.orgStructureList, this.orgStructure);
		this.onOrgStructureChangeObservable({ id: changes.formValue.currentValue.org_structure }).subscribe({
			next: () => {
				this.ref.detectChanges();
				const orgStructureLevels = {};

				changes.formValue.currentValue.org_structure_units?.forEach((unit: Unit, index: number) => {
					if (this.selectedOrgStructure) {
						orgStructureLevels[this.selectedOrgStructure.levels[index]?._id] = unit;
					}
				});
				const salaryScaleUnitsChanges = changes?.formValue?.currentValue?.salary_scale_units;
				if (salaryScaleUnitsChanges) {
					this.addSalaryScaleLevels({ salaryScaleUnits: salaryScaleUnitsChanges });
				}
				this.ref.detectChanges();
				this.formGroup.patchValue({
					...changes.formValue.currentValue,
					sector: changes.formValue.currentValue.sector?._id,
					functional_area: changes.formValue.currentValue.functional_area?._id,
					org_structure_units: orgStructureLevels,
					...(changes.formValue.currentValue.minimum_education && {
						minimum_education: changes.formValue.currentValue.minimum_education._id,
					}),
					...(changes.formValue.currentValue.skills && {
						skills: changes.formValue.currentValue.skills.map((skill: any) => skill._id),
					}),
					recruiters: changes.formValue.currentValue?.recruiters?.map((admin: Admin) => admin._id),
					job_title:
						changes.formValue.currentValue?.translations?.[this.defaultLanguage]?.job_title ||
						changes.formValue.currentValue?.job_title,
					job_description:
						changes.formValue.currentValue?.translations?.[this.defaultLanguage]?.job_description ||
						changes.formValue.currentValue?.job_description,
					job_requirements:
						changes.formValue.currentValue?.translations?.[this.defaultLanguage]?.job_requirements ||
						changes.formValue.currentValue?.job_requirements,
				});

				this.recruiters = {
					...this.recruiters,
					config: {
						...this.recruiters.config,
						currentOption: changes.formValue.currentValue?.recruiters?.map((admin: Admin) => {
							return {
								id: 0,
								key: admin._id,
								value: admin.full_name,
							};
						}),
					},
				};
				const hiringManagers = {};
				const businessPartners = {};
				const approvers = {};
				this.selectedOrgStructure?.levels.forEach((level, index) => {
					const businessPartnerAdmins = this.formValue.business_partners?.[index]?.admins || [];
					this.onOrgStructureLevelUnitSelected({ level, levelIndex: index, firstCall: true });
					hiringManagers[level._id] = this.formValue.hiring_managers[index]?.admins.map(
						(admin: Admin) => admin._id,
					);
					businessPartners[level._id] = businessPartnerAdmins?.map(({ _id }: Admin) => _id);
					approvers[level._id] = this.formValue.approvers[index]?.admins.map((admin: Admin) => admin._id);
					this.approverInputs[index] = {
						...this.approverInputs[index],
						config: {
							...this.approverInputs[index].config,
							currentOption: this.formValue.approvers[index]?.admins.map((admin: Admin) => {
								return {
									id: 0,
									key: admin._id,
									value: admin.full_name || '',
								};
							}),
						},
					};
					this.hiringManagerInputs[index] = {
						...this.hiringManagerInputs[index],
						config: {
							...this.hiringManagerInputs[index].config,
							currentOption: this.formValue.hiring_managers[index]?.admins.map((admin: Admin) => {
								return {
									id: 0,
									key: admin._id,
									value: admin.full_name || '',
								};
							}),
						},
					};
					this.businessPartnerInputs[index] = {
						...this.businessPartnerInputs[index],
						config: {
							...this.businessPartnerInputs[index].config,
							currentOption: businessPartnerAdmins?.map(({ _id, full_name }: Admin) => ({
								id: 0,
								key: _id,
								value: full_name,
							})),
						},
					};
				});
				this.ref.detectChanges();
				this.updateYearsOfExperienceValidation();
				this.formGroup.patchValue({
					hiring_managers: hiringManagers,
					business_partners: businessPartners,
					approvers,
				});
				this.isLoading = false;
			},
			error: () => {
				this.isLoading = false;
			},
		});
	}

	getFunctionalAreasList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.functionalAreas,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe((data: any) => {
				this.setupDropDownOptions(data.docs, this.functionalArea);
			});
	}

	getOrgStructuresList($event?: SearchEvent): void {
		this.orgStructureService
			.getCurrentUserOrgStructures({ search: $event?.data?.term || '' })
			.subscribe((currentUserOrgStructures: any) => {
				this.setupDropDownOptions(currentUserOrgStructures.docs, this.orgStructure);
				this.orgStructureList = currentUserOrgStructures.docs;
			});
	}

	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: InputBase): InputBase<{}> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}

	addSalaryScaleLevels({ salaryScaleUnits = [] }: { salaryScaleUnits?: SalaryScaleUnit[] }): void {
		this.salaryScaleLevelsSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			salaryScaleLevels: this.salaryScaleLevels,
			selectedUnits: salaryScaleUnits,
			formGroup: this.formGroup,
			controlName: 'salary_scale_units',
		});
	}

	setupDropDownOptions(responseData: any[], input: InputBase): void {
		input.options?.splice(
			0,
			input.options.length,
			...responseData?.map((option: any, index: number) => {
				return {
					id: index,
					key: option._id,
					value: option.job_post || option.job_seeker || option.name,
				};
			}),
		);
	}

	get jobDescriptionField(): AbstractControl {
		return this.formGroup.controls.job_description;
	}

	get jobRequirementsField(): AbstractControl {
		return this.formGroup.controls.job_requirements;
	}

	valueChanged(value: string, field: AbstractControl): void {
		field.setValue(value);
	}

	getSectorsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe((data: any) => {
				this.setupDropDownOptions(data.docs, this.sector);
			});
	}

	get orgStructureLevelControlLevels(): FormGroup {
		return this.formGroup.get('org_structure_units') as FormGroup;
	}

	onOrgStructureChange(event: { id: string; input?: Input }): void {
		this.onOrgStructureChangeObservable(event, true).subscribe(() => {});
	}

	onOrgStructureChangeObservable(
		event: { id: string; input?: Input },
		isOnOrgStructerDropDownChange = false,
	): Observable<void> {
		return new Observable(subscriber => {
			this.selectedOrgStructure = this.orgStructureList.find(
				(orgStructure: OrgStructure) => orgStructure._id === event.id,
			) as OrgStructure;
			if (this.selectedOrgStructure) {
				// drop previous levels
				this.formGroup.removeControl('org_structure_units');
				this.orgStructureLevelSchemas = [];
				const formGroup = {};

				this.selectedOrgStructure.levels?.forEach((level, index) => {
					const schema = new Dropdown({
						key: level._id,
						label: level.name,
						// show units for the first level only, other levels' units will be shown based on the parent level selection
						options:
							index === 0
								? (level.units as Array<Unit>).map((unit, unitIndex) => {
										return {
											id: unitIndex,
											key: unit._id || '',
											value: unit.name || '',
										};
								  })
								: [],
					});
					this.orgStructureLevelSchemas.push(schema);
					formGroup[level._id] = this.inputsService.generateFormControl(schema);
				});
				const params = [{ name: 'status', value: 'active' }];
				if (
					this.filterByOrg || this.websiteSettings?.multi_employer_enabled
						? !this.currentUserService.isSiteEmployer()
						: !this.currentUserService.isSuperAdmin()
				) {
					params.push({
						name: 'org_structures',
						value: this.selectedOrgStructure?._id || '',
					});
				}
				combineLatest([
					this.usersService.getUsersList({ status: 'active' }),
					this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER, params),
					this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params),
					this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.BUSINESS_PARTNER, params),
				]).subscribe(([adminsList, hiringManagersList, recruitersList, businessPartnersList]) => {
					this.hiringManagerInputs = [];
					this.approverInputs = [];
					this.businessPartnerInputs = [];
					this.resetHiringManagersAndApproversFormGroup();
					this.hiringManagers = this.convertAdminsListToOptions(hiringManagersList?.docs);
					this.businessPartners = this.convertAdminsListToOptions(businessPartnersList?.docs);
					const recruiters: Option[] = this.convertAdminsListToOptions(recruitersList?.docs);
					const approvers: Option[] = this.convertAdminsListToOptions(adminsList?.docs);
					this.selectedOrgStructure?.levels?.forEach((level, levelIndex) => {
						this.hiringManagerInputs.push({
							key: level._id,
							label: level.name,
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: [],
							config: {
								multiple: true,
							},
						});
						this.businessPartnerInputs.push({
							key: level._id,
							label: level.name,
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: this.businessPartners,
							config: {
								multiple: true,
							},
						});
						this.approverInputs.push({
							key: level._id,
							label: level.name,
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: approvers,
							config: {
								multiple: true,
								currentOption: {},
							},
						});
						this.onOrgStructureLevelUnitSelected({ level, levelIndex, firstCall: true });
						this.ref.detectChanges();
					});
					this.recruiters = {
						...this.recruiters,
						options: recruiters,
						config: {
							...this.recruiters.config,
							...(isOnOrgStructerDropDownChange && {
								currentOption: [],
							}),
						},
					};
					if (isOnOrgStructerDropDownChange) {
						this.formGroup.get('recruiters')?.reset();
					}
					subscriber.next();
				});
				const levelsFormControlsGroup = this.fb.group(formGroup);
				this.formGroup.addControl('org_structure_units', levelsFormControlsGroup);
			}
			// we need to remove levels
			else {
				this.formGroup.removeControl('org_structure_levels');
				this.orgStructureLevelSchemas = [];
				this.hiringManagerInputs = [];
				this.approverInputs = [];
				this.businessPartnerInputs = [];
				this.resetHiringManagersAndApproversFormGroup();
				this.businessPartners = [];
				this.filteredBusinessPartners = {};
				subscriber.next();
			}
		});
	}

	resetHiringManagersAndApproversFormGroup(): void {
		this.hiringManagersFormGroup = new FormGroup({});
		this.formGroup.setControl('hiring_managers', this.hiringManagersFormGroup);
		this.approversFormGroup = new FormGroup({});
		this.formGroup.setControl('approvers', this.approversFormGroup);
		this.businessPartnersFormGroup = new FormGroup({});
		this.formGroup.setControl('business_partners', this.businessPartnersFormGroup);
	}

	onOrgStructureLevelUnitRemoved(index: number): void {
		// remove the options for the lower levels
		this.orgStructureLevelSchemas.forEach((levelSchema, i) => {
			if (i >= index + 1 && this.selectedOrgStructure) {
				levelSchema.options = [];
				const control = this.orgStructureLevelControlLevels.get(this.selectedOrgStructure.levels[i]._id);
				control?.reset();
			}
		});
	}
	onOrgStructureLevelUnitSelected({
		level,
		levelIndex,
		firstCall,
	}: {
		level: Level;
		levelIndex: number;
		firstCall?: boolean;
	}): void {
		this.orgStructureLevelUnitSelectedObservable(level, firstCall).subscribe(() => {
			if (!firstCall) {
				const selectedUnitId = this.orgStructureLevelControlLevels.get(level._id)?.value;
				const selectedUnit = (level.units as Array<Unit>).find(unit => {
					return unit._id === selectedUnitId;
				});
				if (selectedUnit) {
					this.resetHiringManagersAndApproverFromIndex({ levelIndex });
					this.hiringManagerInputs[levelIndex] = {
						...this.hiringManagerInputs[levelIndex],
						config: {
							...this.hiringManagerInputs[levelIndex].config,
							currentOption: selectedUnit.hiring_managers?.map((hiringManager: Admin, index: number) => {
								return {
									id: index,
									key: hiringManager._id,
									value: hiringManager.full_name,
								};
							}),
						},
					};

					this.approverInputs[levelIndex] = {
						...this.approverInputs[levelIndex],
						config: {
							...this.approverInputs[levelIndex].config,
							currentOption: selectedUnit.approvers?.map((approver: Admin, index: number) => {
								return {
									id: index,
									key: approver._id,
									value: approver.full_name,
								};
							}),
						},
					};
					this.ref.detectChanges();
					this.hiringManagersFormGroup.patchValue({
						[this.hiringManagerInputs[levelIndex].key]: selectedUnit.hiring_managers?.map(
							(hiringManager: Admin) => hiringManager._id,
						),
					});
					this.businessPartnersFormGroup.patchValue({
						[this.businessPartnerInputs[levelIndex].key]: selectedUnit.business_partners?.map(
							({ _id }: Admin) => _id,
						),
					});
					this.approversFormGroup.patchValue({
						[this.approverInputs[levelIndex].key]: selectedUnit.approvers?.map(
							(approver: Admin) => approver._id,
						),
					});
				} else {
					this.resetHiringManagersAndApproverFromIndex({ levelIndex });
				}
			}
		});
	}
	resetHiringManagersAndApproverFromIndex({ levelIndex }: { levelIndex: number }): void {
		this.hiringManagerInputs.slice(levelIndex).forEach(input => {
			this.hiringManagersFormGroup.get(input.key)?.reset();
		});
		this.approverInputs.slice(levelIndex).forEach(input => {
			this.approversFormGroup.get(input.key)?.reset();
		});
	}

	orgStructureLevelUnitSelectedObservable(level: Level, firstCall?: boolean): Observable<void> {
		return new Observable<void>(subscribe => {
			const selectedUnitId = this.orgStructureLevelControlLevels.get(level._id)?.value;
			const selectedUnit = (level.units as Array<Unit>).find(unit => {
				return unit._id === selectedUnitId;
			});
			if (selectedUnit) {
				if (this.selectedOrgStructure) {
					// for the next level, only show units that selectedUnit is its parent
					const nextLevelIndex = this.selectedOrgStructure.levels.indexOf(level) + 1;
					const nextLevel = this.selectedOrgStructure.levels[nextLevelIndex];
					if (nextLevel) {
						// get next level schema
						const schema = this.orgStructureLevelSchemas.find(item => {
							return item.key === nextLevel._id;
						});
						if (!firstCall) {
							const control = this.orgStructureLevelControlLevels.get(nextLevel._id);
							control?.reset();
							this.onOrgStructureLevelUnitRemoved(nextLevelIndex);
						}
						if (schema) {
							schema.options?.splice(0, schema.options?.length);
							nextLevel.units.forEach((unit, index) => {
								if (unit.parent === selectedUnitId) {
									schema.options?.push({
										id: index,
										key: unit._id || '',
										value: unit.name || '',
									});
								}
							});
						}
					}

					const hiringManagerInputIndex = this.hiringManagerInputs.findIndex(
						input => input.key === level._id,
					);
					if (hiringManagerInputIndex !== -1) {
						this.filteredHiringManagers[level._id] = '';
						if (
							!this.filterByOrg &&
							(this.currentUserService.isSiteEmployer() || this.currentUserService.isSuperAdmin())
						) {
							this.hiringManagerInputs[hiringManagerInputIndex] = {
								...this.hiringManagerInputs[hiringManagerInputIndex],
								options: this.hiringManagers,
							};
							this.filteredHiringManagers[level._id] = 'ORG';
							subscribe.next();
						} else {
							this.hiringManagerInputs[hiringManagerInputIndex] = {
								...this.hiringManagerInputs[hiringManagerInputIndex],
								options: this.convertAdminsListToOptions(selectedUnit.hiring_managers || []),
							};

							if (
								!this.hiringManagerInputs[hiringManagerInputIndex].options?.length &&
								(this.currentUserService.isSiteEmployer() ||
									this.currentUserService.isSuperAdmin() ||
									!this.currentUserService.getUserData().user.admin_org_structures?.length)
							) {
								// If no HMs are assigned to this unit
								const parentUnit = (level.units as Array<Unit>).find(unit => {
									return unit._id === selectedUnit.parent;
								});

								if (parentUnit?.hiring_managers?.length) {
									this.hiringManagerInputs[hiringManagerInputIndex] = {
										...this.hiringManagerInputs[hiringManagerInputIndex],
										options: this.convertAdminsListToOptions(parentUnit.hiring_managers || []),
									};
									subscribe.next();
								} else {
									if (this.hiringManagers?.length) {
										this.filteredHiringManagers[level._id] = 'ORG';
										this.hiringManagerInputs[hiringManagerInputIndex] = {
											...this.hiringManagerInputs[hiringManagerInputIndex],
											options: this.hiringManagers,
										};
										subscribe.next();
									} else {
										this.filteredHiringManagers[level._id] = 'ALL';
										this.usersService
											.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER, [
												{ name: 'status', value: 'active' },
											])
											.subscribe((allHiringManagers: AdminsList) => {
												this.hiringManagerInputs[hiringManagerInputIndex] = {
													...this.hiringManagerInputs[hiringManagerInputIndex],
													options: this.convertAdminsListToOptions(allHiringManagers.docs),
												};
												subscribe.next();
											});
									}
								}
							} else {
								subscribe.next();
							}
						}
					} else {
						subscribe.next();
					}
				} else {
					subscribe.next();
				}
			} else {
				subscribe.next();
			}
		});
	}

	getEducationList(term = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(data => {
				this.setupDropDownOptions(data.docs, this.education);
			});
	}

	getSkillList(term = ''): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.skills, { name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(data => {
				this.setupDropDownOptions(data?.docs || [], this.skills);
				this.skills = { ...this.skills };
			});
	}

	yearsOfExperienceUpdated(event?: any): void {
		const inputObj = event.input || event.event.input;
		const value = event.control ? event.control.value : event.event.control.value;
		if (!this.formGroup.value.years_of_experience_from && !this.formGroup.value.years_of_experience_to) {
			this.formGroup.get('years_of_experience_from')?.clearValidators();
			this.formGroup.get('years_of_experience_from')?.updateValueAndValidity();
			this.formGroup.get('years_of_experience_to')?.clearValidators();
			this.formGroup.get('years_of_experience_to')?.updateValueAndValidity();
			(this.yearsOfExperienceFrom.validation || {}).required = false;
			(this.yearsOfExperienceTo.validation || {}).required = false;
		} else if (inputObj.key === 'years_of_experience_from' && this.yearsOfExperienceTo.validation) {
			this.formGroup.get('years_of_experience_to')?.setValidators(Validators.required);
			this.formGroup.get('years_of_experience_to')?.updateValueAndValidity();
			this.yearsOfExperienceTo.validation.required = true;
			this.yearsOfExperienceTo.validation.min = Number(value) + 1;
		} else if (inputObj.key === 'years_of_experience_to') {
			this.formGroup.get('years_of_experience_from')?.setValidators(Validators.required);
			this.formGroup.get('years_of_experience_from')?.updateValueAndValidity();
			(this.yearsOfExperienceFrom.validation || {}).required = true;
		}
		this.updateYearsOfExperienceValidation();
	}

	updateYearsOfExperienceValidation(): void {
		const { yearsOfExperienceFromValue, yearsOfExperienceToValue } = this.getExperienceControlsAndValues();
		this.yearsOfExperienceFrom = {
			...this.yearsOfExperienceFrom,
			validation: {
				...this.yearsOfExperienceFrom.validation,
				min: 0,
				max: yearsOfExperienceToValue ? yearsOfExperienceToValue - 1 : undefined,
			},
		};
		this.yearsOfExperienceTo = {
			...this.yearsOfExperienceTo,
			validation: {
				...this.yearsOfExperienceTo.validation,
				min: yearsOfExperienceFromValue ? yearsOfExperienceFromValue + 1 : undefined,
			},
		};
	}

	getExperienceControlsAndValues(): {
		yearsOfExperienceFromValue: number | null;
		yearsOfExperienceToValue: number | null;
	} {
		const yearsOfExperienceFromControl = this.formGroup.get('years_of_experience_from');
		const yearsOfExperienceToControl = this.formGroup.get('years_of_experience_to');

		return {
			yearsOfExperienceFromValue: yearsOfExperienceFromControl?.value
				? Number(yearsOfExperienceFromControl.value)
				: null,
			yearsOfExperienceToValue: yearsOfExperienceToControl?.value
				? Number(yearsOfExperienceToControl.value)
				: null,
		};
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		const { job_post_sector, job_post_minimum_education } = websiteSettings?.default_values || {};
		if (job_post_sector) {
			this.formGroup.controls.sector?.patchValue(job_post_sector._id);
			this.sector = this.setupCurrentOption(
				{
					id: -1,
					key: job_post_sector._id,
					value: job_post_sector.job_post,
				},
				{ ...this.sector, value: job_post_sector._id },
			);
			if (job_post_minimum_education) {
				this.formGroup.controls.minimum_education?.patchValue(job_post_minimum_education._id);
				this.education = this.setupCurrentOption(
					{
						id: -1,
						key: job_post_minimum_education._id,
						value: job_post_minimum_education.job_post,
					},
					{ ...this.education, value: job_post_minimum_education._id },
				);
			}
		}
	}
	getSuggestedJobCode(): void {
		this.jobTemplteService.getSuggestedJobCode().subscribe((result: { job_code: number }) => {
			this.formGroup.get('job_code')?.patchValue(result.job_code);
		});
	}

	approversDropdownSearch(event: SearchEvent): void {
		this.usersService
			.getUsersList({ status: 'active', name: event.data?.term || '' })
			.subscribe((adminsList: AdminsList) => {
				event.input.options = this.convertAdminsListToBaseOptions(adminsList?.docs || []);
			});
	}

	recruitersDropdownSearch(event: SearchEvent): void {
		const params = [
			{
				name: 'status',
				value: 'active',
			},
			{ name: 'name', value: event.data?.term || '' },
		];
		if (
			(this.filterByOrg || this.websiteSettings?.multi_employer_enabled
				? !this.currentUserService.isSiteEmployer()
				: !this.currentUserService.isSuperAdmin()) &&
			this.selectedOrgStructure?._id
		) {
			params.push({
				name: 'org_structures',
				value: this.selectedOrgStructure?._id || '',
			});
		}
		this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params).subscribe((adminsList: AdminsList) => {
			event.input.options = this.convertAdminsListToBaseOptions(adminsList?.docs || []);
		});
	}

	businessPartnersDropdownSearch(event: SearchEvent): void {
		if (this.filteredBusinessPartners[event.input?.key]) {
			const params = [
				{
					name: 'status',
					value: 'active',
				},
				{ name: 'name', value: event.data?.term || '' },
			];
			if (this.selectedOrgStructure?._id) {
				params.push({
					name: 'org_structures',
					value: this.selectedOrgStructure?._id || '',
				});
			}
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.BUSINESS_PARTNER, params)
				.subscribe(({ docs }: AdminsList) => {
					event.input.options = this.convertAdminsListToBaseOptions(docs || []);
				});
		}
	}

	hiringManagersDropdownSearch(event: SearchEvent): void {
		if (this.filteredHiringManagers[event.input?.key]) {
			const params = [
				{
					name: 'status',
					value: 'active',
				},
				{ name: 'name', value: event.data?.term || '' },
			];
			if (
				this.filteredHiringManagers[event.input?.key] !== 'ALL' &&
				(this.filterByOrg || this.websiteSettings?.multi_employer_enabled
					? !this.currentUserService.isSiteEmployer
					: !this.currentUserService.isSuperAdmin())
			) {
				params.push({
					name: 'org_structures',
					value: this.selectedOrgStructure?._id || '',
				});
			}
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER, params)
				.subscribe((adminsList: AdminsList) => {
					event.input.options = this.convertAdminsListToBaseOptions(adminsList?.docs || []);
				});
		}
	}

	convertAdminsListToOptions(adminsList: Admin[]): Option[] {
		if (!adminsList?.length) {
			return [];
		}

		return adminsList.map((admin: Admin) => {
			return {
				_id: admin._id,
				option: admin.full_name,
			};
		});
	}

	convertAdminsListToBaseOptions(adminsList: Admin[]): BaseOption[] {
		return adminsList.map((admin: Admin, index: number) => {
			return {
				id: index,
				key: admin._id,
				value: admin.full_name,
			};
		});
	}
}
