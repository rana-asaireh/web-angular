import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InputBase, Option } from '@shared/components/form-inputs/input-base';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostListService } from '../../job-post-list.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { OrgStructure, RecruiterParam } from '@shared/models/job-post.model';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TranslateService } from '@ngx-translate/core';
import { SearchEvent } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-add-recruiter-modal',
	templateUrl: './add-recruiter-modal.component.html',
	styleUrls: ['./add-recruiter-modal.component.scss'],
})
export class AddRecruiterModalComponent implements OnInit {
	@Input() orgStructureId!: string;
	@Input() jobPostId!: string;
	@Input() jobPostList: JobPost[] = [];
	@Input() allSelectedJobPostList: JobPost[] = [];
	@Input() bulkApprove = false;
	@Input() selectAllJobs = false;
	@Input() selectedJobs!: string[];
	@Input() hint?: string;
	form: FormGroup = new FormGroup({});
	orgStructureList: {
		orgStructure: OrgStructure;
		jobs: JobPost[];
		recruitersList: { id: number; value: string; key: string }[];
	}[] = [];
	recruitersList: AdminsList | null = null;
	listOfRecruiters: Admin[] = [];
	isRecruitersDropdownRequired = false;
	recruitersListFormArray: FormArray = new FormArray([]);
	controls: InputBase<string>[] = [];
	jobsListExists = true;
	recruitersDropdown!: InputBase<string>;
	filterByOrg = false;
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.add_recruiters_to_this_job',
		isCloseButtonShown: false,
		isSubmitButtonShown: false,
		withPadding: false,
		scrollable: false,
	};
	currentUserLanguage = '';
	isLoading = false;
	isSubmitting = false;

	constructor(
		public activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private usersService: UsersService,
		private inputGeneratorService: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private translateService: TranslateService,
		private websiteSettingService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		const websiteSettings = this.websiteSettingService.getWebsiteSettings();
		this.filterByOrg = websiteSettings.filter_by_org;
		this.isRecruitersDropdownRequired = websiteSettings.prevent_adding_job_without_recruiter;

		this.recruitersDropdown = this.jobPostListService.initializeRecruiterDropdown({
			isBulkApprove: this.bulkApprove,
			isRecruitersDropdownRequired: this.isRecruitersDropdownRequired,
		});
		if (!this.bulkApprove) {
			this.setRecruitersInDropdown();
			this.form.addControl('recruiters', this.inputGeneratorService.generateFormControl(this.recruitersDropdown));
		} else {
			this.setupOrgStructuresRecruiters();
			this.form.addControl('orgStructureRecruiters', new FormArray([]));
		}

		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getJobPostTitles({ jobs }: { jobs: JobPost[] }): string {
		return jobs
			.map(job => {
				return job?.translations?.[this.currentUserLanguage]?.title || job.basic_details.title;
			})
			.join(this.translateService.instant('others.comma_v4'));
	}

	get orgStructureRecruiters(): FormArray {
		return this.form.get('orgStructureRecruiters') as FormArray;
	}

	orgStructureRecruitersGroup(index: number): FormGroup {
		return this.orgStructureRecruiters.controls[index] as FormGroup;
	}

	addRecruiters(index: number): void {
		const recruitersCopy = { ...this.recruitersDropdown };
		recruitersCopy.options = this.orgStructureList[index]?.recruitersList;
		this.controls.push(recruitersCopy);
		this.orgStructureRecruiters.push(
			new FormGroup({
				recruiters: this.inputGeneratorService.generateFormControl(recruitersCopy),
			}),
		);
	}

	setupOrgStructuresRecruiters(): void {
		const orgStrMap = {};
		this.jobPostList?.forEach(job => {
			if (job?.basic_details?.org_structure?._id) {
				if (!orgStrMap[job?.basic_details?.org_structure?._id]) {
					orgStrMap[job.basic_details.org_structure._id] = {
						orgStructure: job.basic_details.org_structure,
						jobs: [job],
						recruitersList: [],
					};
				} else {
					orgStrMap[job.basic_details.org_structure._id].jobs.push(job);
				}
			}
		});
		this.orgStructureList = Object.values(orgStrMap);
		this.getAllRecruitersBasedOnSelectedOrgStructures();
	}

	prepareApiDataForBulkApprove(): void {
		this.orgStructureList.forEach((orgStructure, index: number) => {
			if (this.form.value.orgStructureRecruiters[index]?.recruiters) {
				orgStructure.recruitersList = this.form.value.orgStructureRecruiters[index].recruiters;
			} else {
				orgStructure.recruitersList = [];
			}
		});
	}
	onSubmit(): void {
		this.form.markAllAsTouched();
		this.isSubmitting = true;
		if (this.bulkApprove) {
			this.prepareApiDataForBulkApprove();
			this.jobPostListService
				.bulkAssignRecruiter({
					orgStructureList: this.orgStructureList,
				})
				.subscribe(
					() => {
						this.activeModal.close({ isSubmitted: true });
					},
					() => {
						this.isSubmitting = false;
					},
				);
		} else {
			this.jobPostListService
				.assignRecruiter({ jobPostId: this.jobPostId, recruiters: this.form.value.recruiters || [] })
				.subscribe(
					() => {
						this.activeModal.close({ isSubmitted: true });
					},
					() => {
						this.isSubmitting = false;
					},
				);
		}
	}

	getAllRecruitersBasedOnSelectedOrgStructures(): void {
		if (this.filterByOrg) {
			const orgStructuresId: string[] = [];
			this.orgStructureList.forEach(orgStructure => {
				orgStructuresId.push(orgStructure.orgStructure._id);
			});
			this.jobPostListService.getOrgStructuresRecruiters(orgStructuresId).subscribe((allRecruiters: Admin[]) => {
				this.listOfRecruiters = allRecruiters;
				this.initRecruitersList();
			});
		} else {
			const params = this.buildRecruiterParams();
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params)
				.subscribe((allRecruiters: AdminsList) => {
					this.listOfRecruiters = allRecruiters?.docs || [];
					this.initRecruitersList();
				});
		}
	}

	initRecruitersList(): void {
		/* TODO: remove this process to the backend side, the front end should receive
           an object like this: : {orgStrId: string , recruiters: Admin[]}
       */
		this.controls = [];
		if (this.filterByOrg) {
			this.listOfRecruiters?.forEach((recruiter, index) => {
				recruiter.admin_org_structures.forEach(orgStructure => {
					const orgStructureListIndex = this.orgStructureList.findIndex(
						org => org.orgStructure._id === orgStructure,
					);
					const recruiterOption = { id: index, value: recruiter.full_name, key: recruiter._id };
					this.orgStructureList[orgStructureListIndex]?.recruitersList.push(recruiterOption);
				});
				this.addRecruiters(index);
			});
		} else {
			this.listOfRecruiters.forEach((recruiter, index) => {
				const recruiterOption = { id: index, value: recruiter.full_name, key: recruiter._id };
				this.orgStructureList.forEach(orgStructure => {
					orgStructure.recruitersList.push(recruiterOption);
				});
				this.addRecruiters(index);
			});
		}
	}

	convertAdminsToOptions(admins: Admin[]): Option[] {
		if (!admins?.length) {
			return [];
		}
		return populateDropDownItems(admins, 'full_name');
	}

	setRecruitersInDropdown(): void {
		const options = this.convertAdminsToOptions(this.recruitersList?.docs || []);
		if (!options.length) {
			const params = this.buildRecruiterParams();
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params)
				.subscribe((allRecruiters: AdminsList) => {
					this.recruitersDropdown.options = this.convertAdminsToOptions(allRecruiters.docs || []);
				});
		} else {
			this.recruitersDropdown.options = options;
		}
	}

	buildRecruiterParams({ extraParams = [] }: { extraParams?: RecruiterParam[] } = {}): RecruiterParam[] {
		const params: RecruiterParam[] = [
			{ name: 'limit', value: '4000' },
			{ name: 'status', value: 'active' },
		];

		if (this.filterByOrg && this.orgStructureId) {
			params.push({ name: 'org_structures', value: this.orgStructureId });
		}

		return [...params, ...extraParams];
	}

	recruitersDropdownSearch(event: SearchEvent): void {
		const params = this.buildRecruiterParams({
			extraParams: [{ name: 'name', value: event.data?.term || '' }],
		});
		this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, params).subscribe((adminsList: AdminsList) => {
			event.input.options = this.convertAdminsToOptions(adminsList?.docs || []);
		});
	}
}
