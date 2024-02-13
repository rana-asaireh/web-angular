import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { buttonType } from '@shared/models/button.model';
import { User } from '@shared/models/user.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { MultiEmployerService } from '@v2/multi-Employer/service/multi-employer.service';

@Component({
	selector: 'hyr-multi-employer-company-item',
	templateUrl: './multi-employer-company-item.component.html',
	styleUrls: ['./multi-employer-company-item.component.scss'],
})
export class MultiEmployerCompanyItemComponent implements OnChanges {
	@Input() employerData!: User;
	@Input() currentUserLanguage = '';
	@Input() websiteSettings!: WebsiteSettings;
	@Output() updateEmployersList = new EventEmitter<any>();
	actions: { key: string; buttonType: buttonType; disabled: boolean }[] = [];
	city = '';
	country = '';
	isLoading = false;
	profileImage: SafeUrl | undefined;
	careerFairFeatureEnabled = false;
	abilityToCreateTags = false;
	abilityToSearchJobSeekers = false;
	publishJobWithoutApproval = false;

	constructor(
		private multiEmployerService: MultiEmployerService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
	) {}

	ngOnChanges(): void {
		this.initEmployerActionsAndData();
		this.getProfileImage();
	}

	initEmployerActionsAndData(): void {
		this.careerFairFeatureEnabled = this.currentUserService.hasPermission(
			ADMIN_ROLES.CAREER_FAIR_FEATURE_ENABLED,
			this.employerData,
		);
		this.abilityToCreateTags = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_CREATE_TAGS,
			this.employerData,
		);
		this.abilityToSearchJobSeekers = this.currentUserService.hasPermission(
			ADMIN_ROLES.ABILITY_TO_SEARCH_JOB_SEEKERS,
			this.employerData,
		);
		this.publishJobWithoutApproval = this.currentUserService.hasPermission(
			ADMIN_ROLES.PUBLISH_JOBS_WITHOUT_APPROVAL,
			this.employerData,
		);
		const employerDataInfo = this.employerData?.employer_info;
		const employerCompanyInfo = employerDataInfo?.employer_company;

		this.actions = [
			employerDataInfo?.activated
				? {
						key: EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: { key: EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER, buttonType: 'btn-primary', disabled: false },

			this.publishJobWithoutApproval
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_PUBLISH,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_PUBLISH,
						buttonType: 'btn-primary',
						disabled: !employerDataInfo?.activated,
				  },

			this.abilityToCreateTags
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_CREATE_TAGS,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_CREATE_TAGS,
						buttonType: 'btn-primary',
						disabled: !employerDataInfo?.activated,
				  },

			this.abilityToSearchJobSeekers
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_SEARCH_JOB_SEEKERS,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_SEARCH_JOB_SEEKERS,
						buttonType: 'btn-primary',
						disabled: !employerDataInfo?.activated,
				  },

			...(this.websiteSettings?.career_fair_enabled
				? [
						this.careerFairFeatureEnabled
							? {
									key: EMPLOYER_ACTIONS.DISABLE_CAREER_FAIR_FEATURE,
									buttonType: 'btn-outline-primary' as buttonType,
									disabled: false,
							  }
							: {
									key: EMPLOYER_ACTIONS.ENABLE_CAREER_FAIR_FEATURE,
									buttonType: 'btn-primary' as buttonType,
									disabled: !employerDataInfo?.activated,
							  },
				  ]
				: []),
		];

		this.city =
			employerCompanyInfo?.city?.translations[this.currentUserLanguage]?.job_post ||
			employerCompanyInfo?.city?.job_post;
		this.country =
			employerCompanyInfo?.country?.translations[this.currentUserLanguage]?.job_post ||
			employerCompanyInfo?.country?.job_post;
	}

	getProfileImage(): void {
		if (this.employerData?.employer_info?.employer_company?.profile_picture) {
			this.filesService
				.getFile(this.employerData?.employer_info?.employer_company?.profile_picture)
				.subscribe(res => {
					const objectURL = URL.createObjectURL(res);
					this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
				});
		}
	}

	openActionsModal({ actionKey }: { actionKey: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'multi_employer.edit_employer_permissions',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'multi_employer.edit_employer_permission_confirmation',
			{ actionName: this.translateService.instant(`multi_employer.${actionKey}`) },
		);

		modalReference.result.then(
			() => {
				this.takeActionClicked({ actionKey });
			},
			() => {},
		);
	}

	takeActionClicked({ actionKey }: { actionKey: string }): void {
		this.isLoading = true;
		this.multiEmployerService.employerAction({ employerId: this.employerData._id, action: actionKey }).subscribe(
			() => {
				this.updateEmployersList.emit();
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
