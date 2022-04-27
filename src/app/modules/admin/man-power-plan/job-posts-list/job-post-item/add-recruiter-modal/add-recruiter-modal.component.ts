import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Option } from '@shared/components/form-inputs/input-base';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { FIXED_ROLES_KEYS } from '@shared/constants';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostListService } from '../../job-post-list.service';

@Component({
	selector: 'hyr-add-recruiter-modal',
	templateUrl: './add-recruiter-modal.component.html',
	styleUrls: ['./add-recruiter-modal.component.scss'],
})
export class AddRecruiterModalComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	@Output() closeModal = new EventEmitter<any>();
	@Input() orgStructureId!: string;
	@Input() jobPostId!: string;
	recruitersList: AdminsList | null = null;
	recruiters = new Dropdown({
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
		this.setRecruitersInDropdown();
		this.form.addControl('recruiters', this.inputGeneratorService.generateFormControl(this.recruiters));
	}

	onSubmit(): void {
		this.jobPostListService.assignRecruiter(this.jobPostId, this.form.value.recruiters).subscribe(
			() => {
				this.activeModal.close('approved');
			},
			() => {},
		);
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
				.subscribe((allRecruitres: AdminsList) => {
					allRecruitres.docs.forEach((recruiters: Admin, index: number) => {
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
