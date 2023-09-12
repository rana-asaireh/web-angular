import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Stage } from '@shared/models/stages.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MoveToUnsuccessfulModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/move-to-unsuccessful-modal/move-to-unsuccessful-modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { BULK_FEEDBACK_SELECTION_CRITERIA } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { MODAL_TYPES } from '@shared/components/modal/modal.component';
@Component({
	selector: 'hyr-bulk-feedback-modal',
	templateUrl: './bulk-feedback-modal.component.html',
	styleUrls: ['./bulk-feedback-modal.component.scss'],
})
export class BulkFeedbackModalComponent implements OnInit, AfterViewInit {
	@Input() stagesList: Stage[] = [];
	@Input() activeStage: Stage = {
		_id: '',
		name: '',
		order: 0,
		total_job_applications: 0,
		actions: [],
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = { title: 'talent_acquisition.bulk_feedback', submitLabel: 'talent_acquisition.send' };
	showNotifyCandidateInput = true;
	showPreviousStage = false;
	nextStage!: Stage;
	previousStage!: Stage;
	formGroup: FormGroup = new FormGroup({});
	sliderRange = { from: 0, to: 100 };
	sliderRangeMax = 100;
	stage: InputBase<string> = new Dropdown({
		key: 'stage',
		label: 'talent_acquisition.move_to',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	selectionCriteria: DynamicInput = {
		key: 'selectionCriteria',
		label: '',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			vertical: true,
		},
		options: [
			{
				_id: BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES,
				option: BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES,
				label: 'talent_acquisition.' + BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES,
			},
			{
				_id: BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY,
				option: BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY,
				label: 'talent_acquisition.' + BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY,
			},
		],
		answer: [BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES],
	};
	filter: DynamicInput = {
		key: 'filter',
		label: '',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			vertical: true,
		},
		options: [
			{
				_id: 'age',
				option: 'age',
				label: 'talent_acquisition.age',
			},
			{
				_id: 'years_of_experience',
				option: 'years_of_experience',
				label: 'talent_acquisition.years_of_experience',
			},
			{
				_id: 'expected_salary',
				option: 'expected_salary',
				label: 'talent_acquisition.expected_monthly_salary',
			},
		],
	};

	notifyCandidate: DynamicInput | undefined;
	language = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private webSiteSettingsServise: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('stage', this.inputsGenerator.generateFormControl(this.stage));
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadWebsiteSettings();
	}

	ngAfterViewInit(): void {
		this.selectionCriteriaChanged();
	}

	loadWebsiteSettings(): void {
		this.webSiteSettingsServise.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.showPreviousStage = settings.allow_move_to_previous_stage;
			this.initNotifyCandidateInput(!!!settings.notify_candidate);
			if (settings.matching_score_enabled) {
				this.filter = {
					...this.filter,
					options: [
						...(this.filter.options || []),
						{
							_id: 'matching_score',
							option: 'matching_score',
							label: 'talent_acquisition.matching_score',
						},
					],
				};
			}
		});
		this.getDestinationStages();
		this.ref.detectChanges();
	}

	initNotifyCandidateInput(notifyCandidateValue: boolean): void {
		this.notifyCandidate = {
			key: 'notify_candidate',
			label: 'talent_acquisition.notify_candidate',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: notifyCandidateValue,
			config: {
				hideTopLabel: true,
			},
		};
	}

	hideNotifyCandidate(): boolean {
		return !!(
			!!this.nextStage?.actions?.length &&
			(this.nextStage?.actions[0]?.name === STAGE_ACTIONS.INTERVIEW ||
				this.nextStage?.name === STAGE_ACTIONS.JUNK)
		);
	}

	stageChanged(event: { id: string; input: InputBase<string> }): void {
		//hide or show Notify Candidate checkbox depending of the chosen stage
		this.showNotifyCandidateInput = !!(
			(this.nextStage && event.id === this.nextStage?._id && !this.hideNotifyCandidate()) ||
			(event.id !== this.nextStage?._id && event.id !== this.previousStage._id)
		);
	}

	// get destination stages to move to
	getDestinationStages(): void {
		const options = [];
		const currentStageIndex = this.stagesList.findIndex(stage => stage._id === this.activeStage._id);
		if (
			!this.isSharedStage() &&
			(!this.activeStage.actions?.length ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_BULK_FEEDBACK_STAGE))
		) {
			// add next stage as an option
			this.nextStage = this.stagesList[currentStageIndex + 1];
			if (this.nextStage && !this.activeStage?.final_stage) {
				options.push(this.nextStage);
			}
		}
		this.previousStage = this.stagesList?.[currentStageIndex - 1];
		// unsuccessful should always be an option
		const unsuccessfulStage = this.stagesList.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
		if (unsuccessfulStage && !this.activeStage?.final_stage) {
			options.push(unsuccessfulStage);
		}
		if (
			this.showPreviousStage &&
			!this.previousStage?.fixed_name &&
			this.previousStage.order !== STAGE_ORDER.APPLIED
		) {
			switch (this.activeStage.order) {
				case STAGE_ORDER.JUNK:
					this.previousStage = this.stagesList.find(stage => stage.order === STAGE_ORDER.REVIEWED) as Stage;
					break;
				case STAGE_ORDER.UNSUCCESSFUL:
					this.previousStage = {
						_id: '-1',
						name: this.translateService.instant('man_power_plan.previous_stage'),
					} as Stage;
					break;
			}
			options.push(this.previousStage);
		}
		this.stage.options = options.map((item, index) => {
			const stageName = item.translations?.[this.language]?.name || item.name;
			return {
				id: index,
				key: item._id,
				value:
					item._id === this.previousStage._id ? `<span class="text-danger">${stageName}</span>` : stageName,
				html: item.name,
			};
		});
	}

	sliderRangeChanged($event: any): void {
		this.sliderRange = $event;
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const unsuccessfulStage = this.stagesList.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
			let modalReference: NgbModalRef;
			if (unsuccessfulStage?._id === this.formGroup.value.stage) {
				modalReference = this.modalService.open(MoveToUnsuccessfulModalComponent);
				modalReference.componentInstance.stage = unsuccessfulStage?.name;
				modalReference.result.then(
					(rejectionReason: { reason?: string; caused_by: string; rejection_reason: string }) => {
						this.submitForm(rejectionReason);
					},
					() => {},
				);
			} else if (this.previousStage._id === this.formGroup.value.stage) {
				modalReference = this.modalService.open(ModalComponent);
				modalReference.componentInstance.header = this.translateService.instant(
					'man_power_plan.move_back_header',
				);
				modalReference.componentInstance.body = this.translateService.instant('man_power_plan.move_back_body', {
					stage: this.previousStage.translations?.[this.language]?.name || this.previousStage.name,
				});
				modalReference.componentInstance.type = MODAL_TYPES.CONFIRMATION;
				modalReference.result.then(() => {
					this.submitForm();
				});
			} else {
				this.submitForm();
			}
		}
	}

	submitForm(
		rejectionReason: {
			reason?: string;
			caused_by?: string;
			rejection_reason?: string;
			notify_candidate?: boolean;
		} = {},
	): void {
		this.formSubmitted.emit({
			selectedStage: this.formGroup.value.stage,
			filter: this.formGroup.value.filter,
			range: this.sliderRange,
			selectionCriteria: this.formGroup.value.selectionCriteria,
			notify_candidate: this.showNotifyCandidateInput ? this.formGroup.value.notify_candidate : false,
			bulk_back_to_stage: this.formGroup.value?.stage === this.previousStage?._id,
			...rejectionReason,
		});
	}

	selectionCriteriaChanged(): void {
		if (this.formGroup.value.selectionCriteria === BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY) {
			this.formGroup.get(this.filter.key)?.enable();
		} else {
			this.formGroup.get(this.filter.key)?.disable();
		}
	}

	filterChanged(): void {
		if (this.formGroup.value.filter === 'expected_salary') {
			this.sliderRangeMax = 50000;
		} else {
			this.sliderRangeMax = 100;
		}
	}

	isSharedStage(): boolean {
		return !!(this.activeStage?.actions?.length && this.activeStage?.actions?.[0].name === 'profile_approval');
	}
}
