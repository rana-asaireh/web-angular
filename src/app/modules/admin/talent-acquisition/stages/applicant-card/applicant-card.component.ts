import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { Stage } from '@shared/models/stages.model';
import { Tag } from '@shared/models/tag.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ChecklistWithUploadModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TagsService } from '@v2/profile-v2/services/tags.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { APPLICATION_STAGES } from '@shared/constants/stages';

@Component({
	selector: 'hyr-applicant-card',
	templateUrl: './applicant-card.component.html',
	styleUrls: ['./applicant-card.component.scss'],
})
export class ApplicantCardComponent implements OnInit, OnChanges {
	@Input() applicantData!: Applicant;
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() actions: string[] = [];
	@Input() openApplicationDetails = true;
	@Input() hideTags = false;
	@Input() showJobTitle = false;
	@Input() isSelected: boolean | undefined = false;
	@Input() interviewStage = false;
	@Input() query: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() activeStage!: Stage;
	@Output() applicantToggled = new EventEmitter();
	@Output() reloadApplication = new EventEmitter();
	@ViewChild('addTagModal') addTagModal: any;
	internalDatabaseSectionCollapsed = true;
	defaultCurrency = '';
	currentStageName: Stage | undefined;
	hasPendingInterview = false;
	selectApplicant = new Checkbox({
		key: 'selectApplicant',
		label: '',
		value: this.isSelected,
		config: {
			hideTopLabel: true,
		},
	});
	isTagSubmitButtonDisabled = false;
	currentLanguage = 'EN';
	canViewApplicantDetails = false;
	isSuperAdmin = false;
	isSiteEmployer = false;
	numberOfSkillsToShow = 3;
	APPLICATION_STAGES = APPLICATION_STAGES;

	constructor(
		private router: Router,
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private tagsService: TagsService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
		this.formatTags(this.applicantData.jobseeker?.tags);
		this.setCurrentStage();
		this.canViewApplicantDetails =
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION);
		if (this.applicantData.interview_slot_object?.stage === this.applicantData.current_stage.stage?._id) {
			this.hasPendingInterview = true;
		}
		this.defaultCurrency =
			this.applicantData?.jobseeker?.preferred_currency?.abbreviation || this.websiteSettings?.default_currency;
	}

	canAddTags(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_ADD_TAG) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		);
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.applicantData) {
			this.setCurrentStage();
		}

		if (simpleChanges?.isSelected?.currentValue !== undefined) {
			this.selectApplicant.value = simpleChanges.isSelected.currentValue;
			this.formGroup?.controls?.selectApplicant?.setValue(simpleChanges.isSelected.currentValue);
		}
	}

	setCurrentStage(): void {
		this.currentStageName = this.applicantData?.job_post?.stages_clone?.find(
			(stage: Stage) => stage?._id === this.applicantData?.current_stage.stage?._id,
		);
	}

	formatTags(tagsToFormat: Tag[]): void {
		this.applicantData.jobseeker.tags = tagsToFormat.map((tag: Tag) => {
			return {
				...tag,
				can_remove: tag.created_by_employer,
			};
		});
	}

	confirmRemoveTag(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_want_to_remove_this_tag`,
		);
		modal.componentInstance.header = this.translateService.instant(`man_power_plan.delete`);
		modal.result.then(() => {
			this.applicantData.jobseeker.tags.splice(index as number, 1);
			this.submitTags(this.applicantData.jobseeker.tags);
		});
	}

	showAddTagsModal(): void {
		this.modalService.open(this.addTagModal, { centered: true }).result.then(
			() => {},
			() => {},
		);
	}

	hasActiveInterview(): boolean {
		if (this.applicantData.interview) {
			return this.applicantData.interview_object?.stage === this.applicantData?.current_stage?.stage?._id;
		}
		return false;
	}

	generateTags($event: any): void {
		this.isTagSubmitButtonDisabled = true;
		const tags = this.tagsService.generateTags($event);
		this.submitTags(tags);
	}

	submitTags(tags: any): void {
		this.talentAcquisitionService.submitTags(this.applicantData._id, tags).subscribe(
			(data: any) => {
				this.formatTags(data);
				this.isTagSubmitButtonDisabled = false;
				this.closeModal();
			},
			() => {
				this.isTagSubmitButtonDisabled = false;
			},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	translateField(item: any): string {
		return (
			item?.translations?.[this.currentLanguage]?.job_post ||
			item?.translations?.[this.currentLanguage]?.job_seeker ||
			item?.translations?.[this.currentLanguage]?.name ||
			item?.job_post ||
			item?.job_seeker ||
			item?.name ||
			''
		);
	}

	checkboxUpdated(event: any): void {
		this.applicantData.selected = event.control.value;
		this.isSelected = event.control.value;
		this.applicantToggled.emit(this.applicantData._id);
	}

	openApplication(): void {
		if (this.openApplicationDetails) {
			if (this.canViewApplicantDetails) {
				this.router.navigate([`/admin/talent-acquisition/application-details/${this.applicantData._id}`], {
					queryParams: this.query,
				});
			}
		} else {
			const modal = this.modalService.open(ChecklistWithUploadModalComponent, {
				centered: true,
				size: 'lg',
			});
			modal.componentInstance.currentStage = this.currentStageName;
			modal.componentInstance.application = this.applicantData;
			modal.componentInstance.jobPost = this.jobDetails;
			modal.result.then(
				_ => {},
				() => {},
			);
		}
	}
}
