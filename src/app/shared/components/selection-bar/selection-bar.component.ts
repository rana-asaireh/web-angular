import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { BULK_ACTIONS } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { SelectionAction } from '@shared/models/applicant';
import { InterviewActionComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-action-form.component';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { getInterviewPayloadSlots } from '@shared/utilities/interview-utils';
import { dateToTimeZoneUTC } from '@shared/utilities/dates';
@Component({
	selector: 'hyr-selection-bar',
	templateUrl: './selection-bar.component.html',
	styleUrls: ['./selection-bar.component.scss'],
})
export class SelectionBarComponent implements OnInit, OnChanges {
	@Input() selectedItems: string[] = [];
	@Input() totalPages = 0;
	@Input() actions: SelectionAction[] = [];
	// otherInformation hold any other data needed in this component, like job_post, stage_id ...etc
	@Input() otherInformation: { job_post?: string; stage_id?: string } = {};
	@Output() selectCurrentPage = new EventEmitter<boolean>();
	@Output() selectAllPages = new EventEmitter<boolean>();
	@Output() resetFormData = new EventEmitter();
	form: FormGroup = new FormGroup({});
	selectedCount = 0;
	allSelected = false;
	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: 'man_power_plan.select_first_page',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});

	selectAllPagesInput = new Checkbox({
		key: 'selectAllPagesInput',
		label: 'man_power_plan.select_all_pages',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPagesInput', this.inputsGenerator.generateFormControl(this.selectAllPagesInput));
		this.fillActions();
	}

	fillActions(): void {
		this.actions = this.actions.filter(
			action => this.currentUserService.hasFixedRole(action.key) || this.currentUserService.isSuperAdmin(),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.selectedItems?.currentValue) {
			this.updateSelectionCounter();
		}
	}

	updateSelectionCounter(): void {
		this.selectedCount = this.selectedItems.length;
		if (!this.selectedCount) {
			this.selectFirstPage.label = 'man_power_plan.select_first_page';
		}
	}

	performAction(action: SelectionAction): void {
		if (action.key === BULK_ACTIONS.INTERVIEW) {
			this.openBulkInterview(action);
		} else {
			this.openActionConfirmationModal(action);
		}
	}

	// preform an action on selected item
	actionOnItem(action: string, data: any): void {
		if (action === BULK_ACTIONS.INTERVIEW) {
			const endsAt = dateToTimeZoneUTC(
				Date.UTC(
					data.interview_details.date.year,
					data.interview_details.date.month - 1,
					data.interview_details.date.day,
					data.interview_details.toTime.hour,
					data.interview_details.toTime.minute,
					0,
				),
				data.interview_details.timeZone,
			);

			const interview = {
				type: data.interview_details.interviewTimeType,
				interviewers: data.interview_details.interviewers,
				slots: getInterviewPayloadSlots(data.interview_details),
				ends_at: endsAt,
			};
			const body = {
				applications: data.applications,
				interview_details: interview,
			};
			const params = {
				job_post: this.otherInformation.job_post,
				stage: this.otherInformation.stage_id,
			};
			this.talentAcquisitionService.bulkMoveCandidateToInterview(body, params).subscribe(_ => {
				this.resetView();
			});
		}
	}

	resetView(): void {
		this.form?.controls?.selectFirstPage?.setValue(false);
		this.selectFirstPage.value = false;
		this.selectFirstPage.label = 'man_power_plan.select_first_page';
		this.selectedItems = [];
		this.resetFormData.emit();
	}

	openBulkInterview(action: SelectionAction): void {
		// will be replaced..
		const modalReference = this.modalService.open(InterviewActionComponent, {
			size: 'lg',
			centered: true,
		});
		modalReference.componentInstance.editMode = true;
		modalReference.componentInstance.bulkInterview = true;
		modalReference.result
			.then(interviewData => {
				this.actionOnItem(action.key, { interview_details: interviewData, applications: this.selectedItems });
			})
			.catch(() => {});
	}

	openActionConfirmationModal(action: SelectionAction): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel + '_multi');
		modalReference.result
			.then(() => {
				this.actionOnItem(action.key, {});
			})
			.catch(() => {});
	}

	openReasonForRejectionModal(action: SelectionAction): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.result
			.then(() => {
				this.actionOnItem(action.key, { reason: form.value.reason });
			})
			.catch(() => {});
	}

	checkboxUpdated(event: any): void {
		const checked = event.control.value;
		this.allSelected = false;
		this.selectFirstPage.value = checked;
		this.form.controls.selectFirstPage.setValue(checked);
		if (!event.control.selectAll) {
			this.selectCurrentPage.emit(checked);
		}
		this.updateSelectionCounter();
		if (checked) {
			this.selectAllPagesInput.value = false;
			this.form.controls.selectAllPagesInput.setValue(false);
		}
	}

	selectAllCheckboxUpdated(event: any): void {
		this.checkboxUpdated({ control: { value: false, selectAll: true } });
		this.allSelected = event.control.value;
		this.selectAllPages.emit(this.allSelected);
	}
}
