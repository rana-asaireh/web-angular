import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostListService } from '../../../man-power-plan/job-posts-list/job-post-list.service';
import { UsersList } from '@shared/models/user.model';
import { UsersService } from '../../../users/services/users.service';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';
import { ListService } from '../../../dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { CountriesAndCitiesService } from '../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { Level, OrgStructure, OrgStructureDocs, Unit } from '@shared/models/org-structure';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { DashboardService } from '../../service/dashboard.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { StagesBuilderService } from '../../../stages-builder/stages-builder.service';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { SearchEvent } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-advanced-search',
	templateUrl: './advanced-search.component.html',
	styleUrls: ['./advanced-search.component.scss'],
})
export class AdvancedSearchComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() websiteSettings!: WebsiteSettings;
	@Output() searchSubmitted = new EventEmitter();
	jobType: InputBase<string> = new Dropdown({
		key: 'job_type',
		label: 'dashboard.job_type',
	});
	jobStatus: InputBase<string> = new Dropdown({
		key: 'job_status',
		label: 'dashboard.job_status',
	});
	byUser: InputBase<string> = new Dropdown({
		key: 'by_user',
		label: 'dashboard.by_user',
		config: {
			isSearchable: true,
			isReadOnly: false,
		},
	});
	country: InputBase<string> = new Dropdown({
		key: 'country',
		label: 'dashboard.country_v2',
		config: {
			isSearchable: true,
		},
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		label: 'dashboard.city',
		config: {
			isSearchable: true,
		},
	});
	postedFrom = new Datepicker({
		key: 'posted_from',
		label: 'dashboard.job_posted',
		placeholder: 'dashboard.from',
		config: {
			defaultEmpty: true,
		},
	});
	postedTo = new Datepicker({
		key: 'posted_to',
		label: '',
		placeholder: 'dashboard.to',
		validation: {},
		config: {
			defaultEmpty: true,
			isDisabled: true,
		},
	});
	orgStructure: InputBase<string> = new Dropdown({
		key: 'org_structure',
		label: 'dashboard.org_structure',
		config: {
			isSearchable: true,
		},
	});
	selectedCountryId = '';
	orgStructureList: OrgStructure[] = [];
	selectedOrgStructure: OrgStructure | undefined | null = undefined;
	orgStructureLevelSchemas: Dropdown<{}>[] = [];
	queryString!: URLSearchParams;
	showMyJobsPermission = false;
	isSuperAdmin = false;
	isSiteManager = false;
	isSiteEmployer = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private usersService: UsersService,
		private currentUserService: CurrentUserService,
		private listService: ListService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private orgStructureService: OrgStructureService,
		private fb: FormBuilder,
		private toastService: ToastService,
		private translateService: TranslateService,
		private dashboardService: DashboardService,
		private modalService: NgbModal,
		private stagesBuilderService: StagesBuilderService,
	) {}

	ngOnInit(): void {
		this.showMyJobsPermission = this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS);
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteManager = this.currentUserService.isSiteManager();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		this.initializeForm();
		this.loadJobTypes();
		this.loadJobStatuses();
		this.getCountriesList();
		if (
			this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_FILTER_CONTROL) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER) ||
			this.showMyJobsPermission
		) {
			this.loadAdmins();
			this.getOrgStructureList();
		} else {
			this.formGroup.controls[this.byUser.key].disable();
			this.formGroup.controls[this.orgStructure.key].disable();
		}
	}

	initializeForm(): void {
		this.formGroup.addControl(this.jobType.key, this.inputsGenerator.generateFormControl(this.jobType));
		this.formGroup.addControl(this.jobStatus.key, this.inputsGenerator.generateFormControl(this.jobStatus));
		this.formGroup.addControl(this.postedFrom.key, this.inputsGenerator.generateFormControl(this.postedFrom));
		this.formGroup.addControl(this.postedTo.key, this.inputsGenerator.generateFormControl(this.postedTo));
		this.formGroup.addControl(this.byUser.key, this.inputsGenerator.generateFormControl(this.byUser));
		this.formGroup.addControl(this.country.key, this.inputsGenerator.generateFormControl(this.country));
		this.formGroup.addControl(this.city.key, this.inputsGenerator.generateFormControl(this.city));
		this.formGroup.addControl(this.orgStructure.key, this.inputsGenerator.generateFormControl(this.orgStructure));
		if (this.byUser.config) {
			this.byUser.config.isReadOnly =
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER) &&
				!this.isSuperAdmin &&
				!this.isSiteManager &&
				!this.isSiteEmployer &&
				!this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_FILTER_CONTROL) &&
				!this.showMyJobsPermission;
		}
	}

	loadJobTypes(term?: string): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.jobTypes, { name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe((data: any) => {
				this.jobType.options = populateDropDownItems(data.docs);
			});
	}

	loadJobStatuses(): void {
		this.jobPostListService.getStatuses().subscribe((data: any) => {
			this.jobStatus.options = populateDropDownItems(data);
		});
	}

	loadAdmins($event: any = ''): void {
		if (
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER) &&
			!this.isSuperAdmin &&
			!this.isSiteManager &&
			!this.isSiteEmployer &&
			!this.showMyJobsPermission
		) {
			const currentUser = this.currentUserService.getUserData().user;
			this.formGroup.get('by_user')?.setValue(currentUser._id);
			this.byUser.options = populateDropDownItems([currentUser]);
			this.onSubmit();
		} else {
			this.usersService
				.getUsersList({ page: 1, ...($event?.data?.term && { name: $event?.data?.term }) })
				.subscribe((data: UsersList) => {
					this.byUser.options = populateDropDownItems(data.docs);
				});
		}
	}

	getCountriesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.country.options = populateDropDownItems(data.docs);
			});
	}

	getCitiesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCitiesList(
				this.selectedCountryId,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.city.options = populateDropDownItems(data.docs);
			});
	}

	getOrgStructureList(event?: SearchEvent): void {
		this.orgStructureService
			.getCurrentUserOrgStructures({ search: event?.data.term || '', showAllOrgs: true })
			.subscribe((data: OrgStructureDocs) => {
				this.orgStructureList = data.docs;
				this.orgStructure.options = populateDropDownItems(data.docs);
			});
	}

	getLevelControlName(prefix: string, level: SalaryScaleLevel | Level): string {
		return prefix + removeSpaces(level?.name) + level?.order;
	}

	addLevelsFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.formGroup.removeControl('org_structure_units');
			// add level controls from the new selected ogr structure
			this.orgStructureLevelSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach((level, index) => {
				const schema = new Dropdown({
					key: this.getLevelControlName('org_structure_units', level),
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
				formGroup[
					this.getLevelControlName('org_structure_units', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.formGroup.addControl('org_structure_units', levelsFormControlsGroup);
		}
	}

	get orgStructureLevelControlLevels(): FormGroup {
		return this.formGroup.controls.org_structure_units as FormGroup;
	}

	onOrgStructureChange(event: { id: string; input?: Input }): void {
		this.selectedOrgStructure = this.orgStructureList.find(
			(orgStructure: OrgStructure) => orgStructure._id === event.id,
		);
		this.addLevelsFormGroup();
	}

	onOrgStructureLevelUnitSelected(level: Level): void {
		const selectedUnitId = this.orgStructureLevelControlLevels.get(
			this.getLevelControlName('org_structure_units', level),
		)?.value;
		const selectedUnit = (level.units as Array<Unit>).find(unit => {
			return unit._id === selectedUnitId;
		});

		if (selectedUnit && this.selectedOrgStructure) {
			// for the next level, only show units that selectedUnit is its parent
			const nextLevelIndex = this.selectedOrgStructure.levels.indexOf(level) + 1;
			const nextLevel = this.selectedOrgStructure.levels[nextLevelIndex];

			if (nextLevel) {
				// get next level schema
				const schema = this.orgStructureLevelSchemas.find(item => {
					return item.key === this.getLevelControlName('org_structure_units', nextLevel);
				});
				if (schema) {
					schema.options?.splice(0, schema.options?.length);
					nextLevel.units.forEach((un, index) => {
						if (un.parent === selectedUnitId) {
							schema.options?.push({
								id: index,
								key: un._id || '',
								value: un.name || '',
							});
						}
					});
				}
			}
		}
	}

	onOrgStructureRemoved(): void {
		this.getOrgStructureList();
		this.orgStructureLevelControlLevels?.reset();
		this.orgStructureLevelSchemas = [];
	}

	onOrgStructureLevelUnitRemoved(index: number): void {
		// remove the options for the lower levels
		this.orgStructureLevelSchemas.forEach((levelSchema, i) => {
			if (i >= index + 1 && this.selectedOrgStructure) {
				levelSchema.options = [];
				const control = this.orgStructureLevelControlLevels.get(
					this.getLevelControlName('org_structure_units', this.selectedOrgStructure.levels[i]),
				);
				control?.reset();
			}
		});
	}

	// update cities list on country change
	countryChanged(event: any): void {
		this.selectedCountryId = event.id;
		if (this.selectedCountryId) {
			// reset cities and universities
			this.formGroup.controls.city?.patchValue([]);
			this.getCitiesList();
		}
	}

	countryCleared(): void {
		this.formGroup.controls.city?.patchValue([]);
		this.city.options = [];
		this.getCountriesList();
	}

	dateUpdated(event: any): void {
		const date = new Date(fromNgbDateToDate(event.date));

		// update min for post to date
		if (event.input.key === 'posted_from') {
			date.setDate(date.getDate() + 2);
			if (this.postedTo.validation) {
				this.postedTo.validation.min = generateDateObject(date);
			}
		}

		if (this.postedTo.config) {
			this.postedTo.config.isDisabled = false;
		}
	}

	onSubmit(): void {
		// generate query string
		this.queryString = this.dashboardService.generateQueryString(this.formGroup);
		this.searchSubmitted.emit(this.queryString.toString());
	}

	exportToExcel(): void {
		if (this.websiteSettings.stage_templates_enabled) {
			this.stagesBuilderService
				.getTemplates({ limit: '1000' })
				.subscribe((stageTemplateList: StageTemplateList) => {
					const stageTemplateInput: DynamicInput = {
						key: 'stage_templates',
						label: 'man_power_plan.stage_template',
						type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
						options: stageTemplateList.docs.map((template: StageTemplate) => {
							return {
								_id: template._id || '',
								option: template.name,
							};
						}),
						config: {
							multiple: true,
							closeOnSelect: false,
						},
					};
					const modalReference = this.modalService.open(ModalComponent);
					modalReference.componentInstance.type = MODAL_TYPES.FORM;
					modalReference.componentInstance.inputs = [stageTemplateInput];
					modalReference.componentInstance.header = this.translateService.instant(
						'man_power_plan.stage_template',
					);
					modalReference.result
						.then((formValue: { stage_templates: string[] }) => {
							this.submitExportRequest(formValue.stage_templates);
						})
						.catch(() => {});
				});
		} else {
			this.submitExportRequest();
		}
	}

	resetInputs() {
		if (this.postedTo?.config) {
			this.postedTo.config.isDisabled = true;
		}
	}

	submitExportRequest(stageTemplates?: string[]): void {
		this.queryString = this.dashboardService.generateQueryString(this.formGroup);
		this.queryString.set('lang', this.currentUserService?.getCurrentLanguage()?.toUpperCase());
		if (stageTemplates?.length) {
			stageTemplates.forEach((stageTemplate: string) => {
				this.queryString.append('stage_templates', stageTemplate);
			});
		}
		this.jobPostListService.exportDashboardJobs(this.queryString.toString()).subscribe(() => {
			this.toastService.show(this.translateService.instant('dashboard.export_dashboard_to_excel'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}
}
