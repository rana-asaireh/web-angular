import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { InternalDatabaseFields } from '@shared/models/internal-database.model';
import { OrgStructureDocs, OrgStructure } from '@shared/models/org-structure';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-employee-additional-information-section',
	templateUrl: './employee-additional-information-section.component.html',
	styleUrls: ['./employee-additional-information-section.component.scss'],
})
export class EmployeeAdditionalInformationSectionComponent implements OnInit, OnChanges {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedTalents: any[] = [];
	@Input() internalDatabaseFields?: InternalDatabaseFields;

	currentStatus: DynamicInput = {
		key: 'current_status',
		placeholder: '',
		label: 'internal_database.current_status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CURRENT_STATUS,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		options: [],
	};
	eclJoiningDate = new Datepicker({
		key: 'ecl_joining_date',
		placeholder: 'others.select',
		label: 'internal_database.ecl_joining_date',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	demobDatePlanned = new Datepicker({
		key: 'demobilization_date_planned',
		placeholder: 'others.select',
		label: 'internal_database.demob_date_planned',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	demobDateConfirmed = new Datepicker({
		key: 'demobilization_date_confirmed',
		placeholder: 'others.select',
		label: 'internal_database.demob_date_confirmed',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	newProjectName = new TextBox({
		key: 'new_project_name',
		placeholder: 'others.enter_v2',
		label: 'internal_database.new_project_name',
	});
	plannedJoiningDate = new Datepicker({
		key: 'planned_joining_date',
		placeholder: 'others.select',

		label: 'internal_database.planned_joining_date',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	lastGrade = new TextBox({
		key: 'last_grade',
		placeholder: 'others.enter_v2',

		label: 'internal_database.last_grade',
	});
	performanceMeasurement: DynamicInput = {
		key: 'performance_measurement',
		label: 'internal_database.performance_measurement',
		placeholder: 'others.enter_v2',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			min: 0,
			max: 100,
		},
	};
	remark: DynamicInput = {
		key: 'remark',
		placeholder: '',
		label: 'internal_database.remark',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
		options: [],
	};
	orgStructure: DynamicInput = {
		key: 'org_structure',
		label: 'internal_database.org_structure',
		placeholder: 'others.select',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
	};
	websiteSettings?: WebsiteSettings;

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private orgStructureService: OrgStructureService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.addControlsToForm();
		this.loadSettings();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes.internalDatabaseFields?.currentValue &&
			this.internalDatabaseFields?.additional_info?.org_structure
		) {
			this.orgStructure = {
				...this.orgStructure,
				config: {
					currentOption: {
						id: -1,
						key: this.internalDatabaseFields.additional_info.org_structure._id,
						value: this.internalDatabaseFields.additional_info.org_structure.name,
					},
				},
			};
		}
	}

	addControlsToForm(): void {
		if (!this.isEditMode) {
			(this.eclJoiningDate.config || {}).isDisabled = true;
			(this.demobDatePlanned.config || {}).isDisabled = true;
			(this.demobDateConfirmed.config || {}).isDisabled = true;
			(this.plannedJoiningDate.config || {}).isDisabled = true;
		}
		this.form.addControl(
			this.eclJoiningDate.key,
			this.inputGeneratorService.generateFormControl(this.eclJoiningDate),
		);
		this.form.addControl(
			this.demobDatePlanned.key,
			this.inputGeneratorService.generateFormControl(this.demobDatePlanned),
		);
		this.form.addControl(
			this.demobDateConfirmed.key,
			this.inputGeneratorService.generateFormControl(this.demobDateConfirmed),
		);
		this.form.addControl(
			this.newProjectName.key,
			this.inputGeneratorService.generateFormControl(this.newProjectName),
		);
		this.form.addControl(
			this.plannedJoiningDate.key,
			this.inputGeneratorService.generateFormControl(this.plannedJoiningDate),
		);
		this.form.addControl(this.lastGrade.key, this.inputGeneratorService.generateFormControl(this.lastGrade));
	}

	loadSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
			if (this.websiteSettings?.targeted_org_structure_enabled) {
				this.loadOrgStructures();
			}
		});
	}

	loadOrgStructures(): void {
		this.orgStructureService.getAll().subscribe((orgStructures: OrgStructureDocs) => {
			this.orgStructure = {
				...this.orgStructure,
				options: orgStructures.docs.map((org: OrgStructure) => {
					return {
						_id: org._id,
						option: org.name,
					};
				}),
			};
		});
	}

	orgStructureSearch($event: { data: { term: string }; input: InputBase }): void {
		this.orgStructureService
			.getAll({ name: $event.data?.term || '' })
			.subscribe((orgStructures: OrgStructureDocs) => {
				$event.input.options = orgStructures.docs.map((orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure._id,
						value: orgStructure.name,
					};
				});
			});
	}
}
