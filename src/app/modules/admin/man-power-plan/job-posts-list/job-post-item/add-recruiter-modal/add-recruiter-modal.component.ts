import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InputBase, Option } from '@shared/components/form-inputs/input-base';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostListService } from '../../job-post-list.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/job-post.model';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-add-recruiter-modal',
	templateUrl: './add-recruiter-modal.component.html',
	styleUrls: ['./add-recruiter-modal.component.scss'],
})
export class AddRecruiterModalComponent implements OnInit {
	@Input() orgStructureId!: string;
	@Input() jobPostId!: string;
	@Input() jobPost!: JobPost;
	@Input() jobPostList: JobPost[] = [];
	@Input() allSelectedJobPostList: JobPost[] = [];
	@Input() bulkApprove = false;
	@Input() selectAllJobs = false;
	@Input() selectedJobs!: string[];
	form: FormGroup = new FormGroup({});
	orgStructureList: {
		orgStructure: OrgStructure;
		jobs: JobPost[];
		recruitersList: { id: number; value: string; key: string }[];
	}[] = [];
	recruitersList: AdminsList | null = null;
	listOfRecruiters: Admin[] | null = null;
	selectedOrgStructures: string[] = [];
	orgStructureRecruitersSchemas: any[] = [];
	isRecruitersDropdownRequired = false;
	recruitersListFormArray: FormArray = new FormArray([]);
	controls: InputBase<string>[] = [];
	jobsListExists = true;
	recruiters!: InputBase<string>;
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.add_recruiters_to_this_job',
		isCloseButtonShown: false,
		isSubmitButtonShown: false,
		withPadding: false,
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
		private websiteSettingService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isRecruitersDropdownRequired = this.websiteSettingService.getWebsiteSettings().prevent_adding_job_without_recruiter;
		this.initializeRecruiterDropdown();
		if (!this.bulkApprove) {
			this.setRecruitersInDropdown();
			this.form.addControl('recruiters', this.inputGeneratorService.generateFormControl(this.recruiters));
		} else {
			if (this.selectAllJobs) {
				this.loadAllJobs();
			} else {
				this.setupOrgStructuresRecruiters();
			}
			this.form.addControl('orgStructureRecruiters', new FormArray([]));
		}

		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	initializeRecruiterDropdown(): void {
		this.recruiters = new Dropdown({
			key: 'recruiters',
			label: 'man_power_plan.recruiters_v2',
			value: '',
			placeholder: 'man_power_plan.recruiters_v2',
			options: [],
			config: {
				hideTopLabel: this.bulkApprove,
				multiple: true,
				isSearchable: true,
				currentOption: [],
			},
			validation: { required: this.isRecruitersDropdownRequired },
		});
	}

	checkIfJobsExcluded(): void {
		const excludedIds: string[] = [];
		this.selectedJobs.forEach(jobId => {
			const jobIdWithoutEx = jobId.replace('EX-', '');
			excludedIds.push(jobIdWithoutEx);
		});
		this.jobPostList.forEach(job => {
			if (excludedIds.includes(job._id)) {
				this.jobPostList.splice(this.jobPostList.indexOf(job), 1);
			}
		});
		if (!this.jobPostList.length) {
			this.jobsListExists = false;
		}
		this.setupOrgStructuresRecruiters();
	}

	loadAllJobs(reason?: string): void {
		this.isLoading = true;
		this.jobPostListService
			.getAllPendingJobs({
				ids: [],
				lang: this.currentUserService.getCurrentLanguage(),
				fetch_only: true,
				...(reason && { reason }),
			})
			.subscribe(
				responses => {
					this.jobPostList = responses;
					this.checkIfJobsExcluded();
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	get orgStructureRecruiters(): FormArray {
		return this.form.get('orgStructureRecruiters') as FormArray;
	}

	orgStructureRecruitersGroup(index: number): FormGroup {
		return this.orgStructureRecruiters.controls[index] as FormGroup;
	}

	addRecruiters(index: number): void {
		const recruitersCopy = { ...this.recruiters };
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

	fillRecruiterListBasedOnOrgStructure(orgStructureId: string): void {
		this.usersService
			.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, [
				{ name: 'limit', value: '4000' },
				{ name: 'status', value: 'active' },
				{ name: 'org_structures', value: orgStructureId },
			])
			.subscribe((allRecruiters: Admin[]) => {
				this.listOfRecruiters = allRecruiters;
			});
	}

	prepareApiDataForBulkApprove(): void {
		this.orgStructureList.forEach((orgStructure, index: number) => {
			if (this.form.value.orgStructureRecruiters[index].recruiters) {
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
						this.activeModal.close(1);
					},
					() => {
						this.isSubmitting = false;
					},
				);
		} else {
			const bodyPayload = { recruiters: this.form.value.recruiters || [] };
			this.jobPostListService.assignRecruiter({ id: this.jobPostId, bodyPayload }).subscribe(
				() => {
					this.activeModal.close(1);
				},
				() => {
					this.isSubmitting = false;
				},
			);
		}
	}

	getAllRecruitersBasedOnSelectedOrgStructures(): void {
		const orgStructuresId: string[] = [];
		this.orgStructureList.forEach(orgStructure => {
			orgStructuresId.push(orgStructure.orgStructure._id);
		});
		this.jobPostListService.getOrgStructuresRecruiters(orgStructuresId).subscribe((allRecruiters: Admin[]) => {
			this.listOfRecruiters = allRecruiters;
			this.initRecruitersList();
		});
	}

	initRecruitersList(): void {
		/* TODO: remove this process to the backend side, the front end should receive
			an object like this: : {orgStrId: string , recruiters: Admin[]}
		*/
		this.controls = [];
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
	}

	setupRecruitersFormArray(): void {
		const orgStructureListLength = this.orgStructureList.length;
		for (let i = 0; i < orgStructureListLength; i++) {
			const control = this.inputGeneratorService.generateFormControl(this.recruiters);
			this.recruitersListFormArray.push(control);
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
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, [
					{ name: 'limit', value: '4000' },
					{ name: 'status', value: 'active' },
					{ name: 'org_structures', value: this.orgStructureId },
				])
				.subscribe((allRecruiters: AdminsList) => {
					allRecruiters.docs.forEach((recruiters: Admin, index: number) => {
						this.recruiters.options?.push({
							id: index,
							value: recruiters.full_name,
							key: recruiters._id,
						});
					});
				});
		}
	}
}
