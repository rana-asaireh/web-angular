import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Option } from '@shared/components/form-inputs/input-base';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { Stage, StagesList, StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { StagesBuilderService } from 'src/app/modules/admin/stages-builder/stages-builder.service';
import { Subscription } from 'rxjs';

@Component({
	selector: 'hyr-job-stage-list',
	templateUrl: './job-stage-list.component.html',
	styleUrls: ['./job-stage-list.component.scss'],
})
export class JobStageListComponent implements OnInit, OnChanges, OnDestroy {
	@Input() stageClone!: Stage[];
	@Input() stageList!: Stage[];
	@Input() numberOfApplications!: number;
	@Input() form: FormGroup = new FormGroup({});
	@Input() stageTemplate?: string;
	@Input() stageTemplateRetrigger = 0;
	@Input() canEditOnPublish!: boolean;
	@Output() inviewsStagesChanged = new EventEmitter();
	@Output() stageTemplateDeleted = new EventEmitter();
	hiringProgramSubscription?: Subscription;
	stagesDropdown: DynamicInput = {
		key: 'stages',
		label: 'man_power_plan.select_the_stages_you_want_to_use',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
			closeOnSelect: false,
			withCheckboxes: true,
		},
		options: [],
		validations: {
			exists: true,
		},
	};
	stagesTemplate?: DynamicInput;
	isCopy = false;
	stageTemplateEnabled = false;
	isInviewsEnabled = false;
	restrictStageModificationForRecruiters = false;

	constructor(
		private translateService: TranslateService,
		private router: Router,
		private stagesBuilderService: StagesBuilderService,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private ref: ChangeDetectorRef,
	) {
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.stageTemplateEnabled = websiteSettings.stage_templates_enabled;
		this.isInviewsEnabled = websiteSettings?.inviews_settings?.enabled;
		this.restrictStageModificationForRecruiters = !!websiteSettings?.restrict_stage_modification_for_recruiters;

		if (websiteSettings.stage_templates_enabled) {
			this.buildTemplatesInput();
		}
	}

	buildTemplatesInput(): void {
		this.stagesBuilderService.getTemplates().subscribe((templates: StageTemplateList) => {
			this.stagesTemplate = {
				...this.stagesTemplate,
				key: 'stage_template',
				label: 'man_power_plan.stage_template',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				config: {
					classes: 'mb-2',
				},
				validations: {
					exists: true,
				},
				options: templates.docs?.map((template: StageTemplate) => {
					return {
						_id: template._id || '',
						option: template.name,
					};
				}),
			};
			if (this.stageTemplate) {
				this.handleStageTemplateChange();
			}
			if (!this.stageClone?.length) {
				this.ref.detectChanges();
				if (templates.docs?.length === 1) {
					this.form.patchValue({
						[this.stagesTemplate.key]: templates.docs[0]._id,
					});
					this.stageTemplateChanged(false);
				}
			}
		});
	}

	ngOnInit(): void {
		this.hiringProgramSubscription = this.form.controls?.hiring_program?.valueChanges.subscribe(() => {
			this.stageTemplateChanged();
		});
	}
	ngOnChanges(changes: SimpleChanges): void {
		this.isCopy = this.router.url.includes('requisition_type');
		if (!!changes?.stageTemplateRetrigger?.currentValue) {
			this.stageTemplateChanged();
		}
		if (!!changes.stageTemplate?.currentValue) {
			this.handleStageTemplateChange();
		}
		if (!!changes.stageClone?.currentValue || !!changes.stageList?.currentValue) {
			this.handleStageCloneOrListChange();
		}
		if (changes.numberOfApplications && this.numberOfApplications && !this.isCopy) {
			this.form.get(this.stagesDropdown.key)?.disable();
		}
	}

	initializeForm(stagesValue: string[]): void {
		this.ref.detectChanges();
		this.form.patchValue({
			[this.stagesDropdown.key]: stagesValue,
		});
	}

	filterDeletedStagesFromStageClone(): void {
		const stageIds = new Set(this.stageList.map(({ _id }: Stage) => _id));
		this.stageClone = this.stageClone.filter(({ _id }: Stage) => stageIds.has(_id));
	}

	private getSelectedStages({ isCopy }: { isCopy: boolean }): Stage[] {
		const hasStageClones = !!this.stageClone.length;
		const useStageClone = this.stageTemplateEnabled ? !isCopy && hasStageClones : hasStageClones;
		return useStageClone ? this.stageClone : this.stageList;
	}

	initializeStageListAndStagesDropdown(isCopy: boolean): void {
		// `this.isCopy` may differ from the `isCopy` parameter.
		if (this.isCopy || !this.numberOfApplications) {
			this.filterDeletedStagesFromStageClone();
		}
		if (!isCopy) {
			this.stageList = this.updateStageList();
		}
		this.stagesDropdown = {
			...this.stagesDropdown,
			options: this.getStagesDropdownOptions({ stageList: this.stageList }),
		};
		const selectedStages = this.getSelectedStages({ isCopy });
		if (this.isInviewsEnabled) {
			this.changeInviewsStages(selectedStages);
		}

		this.initializeForm(selectedStages.map(stage => stage._id));
	}

	changeInviewsStages(stages: Stage[]): void {
		this.inviewsStagesChanged.emit(stages.filter(stage => stage.actions?.[0]?.name === STAGE_ACTIONS.INVIEWS));
	}

	stagesChanged(event: { event: { id: Option[] } }): void {
		const selectedStages = event.event.id;
		// keep the stages in the right order and keep the fixed stages
		const orderedSelected = this.stageList.filter(
			stage => selectedStages.find(selectedStage => selectedStage.key === stage._id) || stage.fixed,
		);

		if (this.isInviewsEnabled) {
			this.changeInviewsStages(orderedSelected);
		}

		this.form.get(this.stagesDropdown.key)?.patchValue(orderedSelected.map(stage => stage._id));
	}

	stageTemplateCleared(event: { event: SearchEvent }): void {
		this.stagesDropdown = {
			...this.stagesDropdown,
			options: [],
		};
		this.form.get(this.stagesDropdown.key)?.patchValue([]);
		this.stageTemplateSearch(event.event);
	}

	stageTemplateChanged(clearClone = true): void {
		if (this.form.value.stage_template) {
			this.loadStages(this.form.value.stage_template, clearClone);
		}
	}

	stageTemplateSearch(event: SearchEvent): void {
		this.stagesBuilderService
			.getTemplates({ query: event?.data?.term || '' })
			.subscribe((stageTemplates: StageTemplateList) => {
				event.input.options = stageTemplates.docs?.map((template: StageTemplate, index: number) => {
					return {
						id: index,
						key: template._id || '',
						value: template.name,
					};
				});
			});
	}

	loadStages(stageTemplate: string, clearClone = false): void {
		this.stagesBuilderService
			.getList({ template: stageTemplate, sort: 'order:asc', limit: 4000 })
			.subscribe((stages: StagesList) => {
				this.stageList = stages.docs;
				if (clearClone) {
					this.stageClone = [];
				}
				this.initializeStageListAndStagesDropdown(this.isCopy);
			});
	}

	handleStageTemplateChange(): void {
		if (!this.stagesTemplate) {
			return;
		}
		const currentStageTemplate = this.stagesTemplate.options?.find(({ _id }) => _id === this.stageTemplate);
		if (!currentStageTemplate) {
			this.fetchStageTemplateById();
		}
	}

	fetchStageTemplateById(): void {
		this.stagesBuilderService.fetchStageTemplateById({
			stageTemplate: this.stageTemplate,
			stagesTemplate: this.stagesTemplate,
			numberOfApplications: this.numberOfApplications,
			isCopy: this.isCopy,
			updateStageTemplate: ({ stageTemplateDoc }) => this.updateStageTemplate({ stageTemplateDoc }),
			loadStages: (stageTemplate: string) => this.loadStages(stageTemplate),
			handleDeletedStageTemplate: () => this.handleDeletedStageTemplate(),
		});
	}

	handleDeletedStageTemplate(): void {
		this.stageTemplateDeleted.emit();
		this.stageList = [];
		this.stageClone = [];
		this.initializeStageListAndStagesDropdown(this.isCopy);
	}

	handleStageCloneOrListChange(): void {
		if (this.stageTemplateEnabled && this.stageTemplate) {
			this.loadStages(this.stageTemplate || '', false);
		} else {
			if (this.stageList?.length) {
				this.initializeStageListAndStagesDropdown(this.isCopy);
			}
		}
	}

	updateStageList(): Stage[] {
		const cloneIds = new Set<string>(this.stageClone.map(stage => stage._id));
		const mergedStages = [...this.stageClone];

		mergedStages.push(...this.stageList.filter(stage => !cloneIds.has(stage._id)));

		mergedStages.sort((a, b) => a.order - b.order);
		return mergedStages;
	}

	updateStageTemplate({ stageTemplateDoc }: { stageTemplateDoc: StageTemplate }): void {
		this.stagesTemplate = this.stagesBuilderService.updateStageTemplate({
			stageTemplateDoc,
			stagesTemplate: this.stagesTemplate,
		});
	}

	getStagesDropdownOptions({ stageList }: { stageList: Stage[] }) {
		return stageList.map(({ _id, name, translations, fixed }) => {
			const currentLang = this.translateService.currentLang.toUpperCase();
			if (translations && currentLang !== LANGUAGE.EN) {
				name = translations[currentLang]?.name || name;
			}
			return {
				_id,
				option: name,
				disabled: fixed,
			};
		});
	}

	get isEditDisabledStages(): boolean {
		return (
			this.isEditDisabled ||
			(this.restrictStageModificationForRecruiters &&
				this.currentUserService.isRecruiter() &&
				!this.currentUserService.isSuperAdmin())
		);
	}

	get isEditDisabled(): boolean {
		return (!!this.numberOfApplications && !this.isCopy) || !this.canEditOnPublish;
	}

	ngOnDestroy() {
		this.hiringProgramSubscription?.unsubscribe();
	}
}
