import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InputBase, Option } from '@shared/components/form-inputs/input-base';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { FIXED_ROLES_KEYS } from '@shared/constants';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostListService } from '../../job-post-list.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/job-post.model';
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
	@Input() bulkApprove = false;
	@Input() selectAllJobs = false;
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
	recruitersListFormArray: FormArray = new FormArray([]);
	filters: any;

	recruiters: InputBase<string> = new Dropdown({
		key: 'recruiters',
		label: '',
		value: '',
		placeholder: 'man_power_plan.recruiters',
		options: [],
		config: {
			hideTopLabel: true,
			multiple: true,
			isSearchable: true,
			currentOption: [],
		},
	});

	recruitersSchema = new Dropdown({
		key: 'recruiters',
		label: '',
		config: {
			hideTopLabel: true,
			multiple: true,
			inputClasses: 'mb-3',
			labelSize: 'fs-15',
			isSearchable: true,
		},
		options: [],
	});

	constructor(
		public activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private usersService: UsersService,
		private inputGeneratorService: InputsGeneratorService,
		private jobPostListService: JobPostListService,
	) {}

	ngOnInit(): void {
		if (!this.bulkApprove) {
			this.setRecruitersInDropdown();
			this.form.addControl('recruiters', this.inputGeneratorService.generateFormControl(this.recruiters));
		} else {
			if (this.selectAllJobs) {
				this.loadAllJobs();
			} else {
				this.setupOrgStructuresRecruiters();
			}
		}
		this.form.addControl(
			'orgStructureRecruiters',
			new FormArray([
				new FormGroup({
					approvers: this.inputGeneratorService.generateFormControl(this.recruiters),
				}),
			]),
		);
	}

	loadAllJobs(reason?: string): void {
		this.jobPostListService
			.getAllPendingJobs({
				ids: [],
				lang: this.currentUserService.getCurrentLanguage(),
				fetch_only: true,
				...(reason && { reason }),
			})
			.subscribe(responses => {
				this.jobPostList = responses;
				this.setupOrgStructuresRecruiters();
			});
	}

	get orgStructureRecruiters(): FormArray {
		return this.form.get('orgStructureRecruiters') as FormArray;
	}

	orgStructureRecruitersGroup(index: number): FormGroup {
		return this.orgStructureRecruiters.controls[index] as FormGroup;
	}

	addRecruiters(): void {
		this.orgStructureRecruiters.push(
			new FormGroup({
				recruiters: this.inputGeneratorService.generateFormControl(this.recruiters),
			}),
		);
	}

	setRecruiters(index: number): InputBase<string> {
		this.recruiters.options = this.orgStructureList[index].recruitersList;
		return this.recruiters;
	}

	setupOrgStructuresRecruiters(): void {
		const orgStrMap = {};
		this.jobPostList?.forEach(job => {
			if (!orgStrMap[job.basic_details.org_structure._id]) {
				orgStrMap[job.basic_details.org_structure._id] = {
					orgStructure: job.basic_details.org_structure,
					jobs: [job],
					recruitersList: [],
				};
			} else {
				orgStrMap[job.basic_details.org_structure._id].jobs.push(job);
			}
		});
		this.orgStructureList = Object.values(orgStrMap);
		this.orgStructureList.forEach(orgStructure => {
			this.selectedOrgStructures.push(orgStructure.orgStructure._id);
		});
		this.getAllRecruitersBasedOnSelectedOrgStructures();
	}

	fillRecruiterListBasedOnOrgStructure(orgStructureId: string): void {
		this.usersService
			.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, [
				{ name: 'limit', value: '1000' },
				{ name: 'status', value: 'active' },
				{ name: 'org_structures', value: orgStructureId },
			])
			.subscribe((allRecruiters: Admin[]) => {
				this.listOfRecruiters = allRecruiters;
			});
	}

	onSubmit(): void {
		if (this.bulkApprove) {
			console.log(this.form.value.recruiters);
			console.log(this.orgStructureList);
			// this.jobPostListService
			// 	.bulkAssignRecruiter({
			// 		recruiters: this.form.value.recruiters,
			// 		orgStructureList: this.orgStructureList,
			// 	})
			// 	.subscribe(
			// 		() => {
			// 			this.activeModal.close(1);
			// 		},
			// 		() => {},
			// 	);
		} else {
			this.jobPostListService.assignRecruiter(this.jobPostId, this.form.value.recruiters).subscribe(
				() => {
					this.activeModal.close(1);
				},
				() => {},
			);
		}
	}

	getAllRecruitersBasedOnSelectedOrgStructures(): void {
		const orgStructuresId: string[] = [];
		this.orgStructureList.forEach(orgStructure => {
			orgStructuresId.push(this.selectAllJobs ? '' + orgStructure.orgStructure : orgStructure.orgStructure._id);
		});
		this.jobPostListService.getOrgStructuresRecruiters(orgStructuresId).subscribe((allRecruiters: Admin[]) => {
			this.listOfRecruiters = allRecruiters;
			this.initRecruitersList();
		});
	}

	initRecruitersList(): void {
		this.listOfRecruiters?.forEach((recruiter, index) => {
			const recruiterOrgStructure = recruiter.admin_org_structures;
			recruiterOrgStructure.forEach(orgStructure => {
				const orgStructureListIndex = this.orgStructureList.findIndex(
					org => (this.selectAllJobs ? '' + org.orgStructure : org.orgStructure._id) === orgStructure,
				);
				const recruiterOption = { id: index, value: recruiter.full_name, key: recruiter._id };
				this.orgStructureList[orgStructureListIndex]?.recruitersList.push(recruiterOption);
			});
		});
		this.addRecruiters();
	}

	setupRecruitersFormArray(): void {
		const orgStructureListLength = this.orgStructureList.length;
		for (let i = 0; i < orgStructureListLength; i++) {
			const control = this.inputGeneratorService.generateFormControl(this.recruitersSchema);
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
		if (
			!options.length &&
			(this.currentUserService.isSuperAdmin() ||
				!this.currentUserService.getUserData().user.admin_org_structures?.length)
		) {
			this.usersService
				.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, [
					{ name: 'limit', value: '1000' },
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
