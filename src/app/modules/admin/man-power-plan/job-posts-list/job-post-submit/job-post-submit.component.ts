import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { BasicDetails, JobPost, UnitApprover } from '@shared/models/job-post.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { JobPostListService } from '../job-post-list.service';
import { JobPostSubmitService } from './job-post-submit.service';
import { jobPostMock } from '../mock_data';
import { OrgStructure, Unit } from '@shared/models/org-structure';

@Component({
	selector: 'hyr-job-post-submit',
	templateUrl: './job-post-submit.component.html',
	styleUrls: ['./job-post-submit.component.scss'],
})
export class JobPostSubmitComponent implements OnInit {
	@Input() id = '';
	@Input() formInitialValue: any = null;
	@Output() fullDetailsOpened: EventEmitter<any> = new EventEmitter();
	isFullDetails = false;
	form: FormGroup = new FormGroup({});
	orgStructureList: OrgStructure[] = [];

	loading = false;
	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private jobPostSubmitService: JobPostSubmitService,
		private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		this.orgStructureService.getCurrentUserOrgStructures().subscribe(list => {
			this.orgStructureList = list;
			// if id passed, then we are editing job post
			if (this.id) {
				this.isFullDetails = true;
				// here we need to load job post data
				// TODO: use real call
				this.formInitialValue = this.jobPostSubmitService.fromAPIModelToFormModel(jobPostMock);
			}
		});
	}

	closeModal(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			if (this.id) {
				// update
			} else {
				this.createJobPost();
			}
		}
	}

	createJobPost(): void {
		const formData = this.form.value;
		const levelsApprovers: UnitApprover[] = [];
		const orgStructure = this.orgStructureList?.find(org => {
			return formData.orgStructure === org._id;
		});
		if (orgStructure) {
			const hiringManagers: any[] = [];
			orgStructure.levels.forEach(level => {
				const levelApproversControlName = this.jobPostSubmitService.getLevelControlName(
					'orgStructureLevelApprovers',
					level,
				);
				const levelControlName = this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level);
				const levelSelectedUnitId = formData.orgStructureLevels[levelControlName];
				levelsApprovers.push({
					unit_id: levelSelectedUnitId,
					admins: formData.orgStructureLevelApprovers[levelApproversControlName],
				});
				const unit = (level.units as Unit[]).find(u => u._id === levelSelectedUnitId);
				if (unit) {
					hiringManagers.push({
						admins: unit.hiring_managers?.map(approver => approver._id) || [],
						unit_id: levelSelectedUnitId,
					});
				}
			});

			if (this.isFullDetails) {
				this.jobPostListService
					.createWithFullDetails(
						this.jobPostSubmitService.fromFormModelToAPIModel(
							formData,
							levelsApprovers,
							hiringManagers,
						) as JobPost,
					)
					.subscribe(
						() => {
							this.toastService.show('man_power_plan.create_successful', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.activeModal.close();
						},
						error => {
							this.toastService.show(error?.error?.message, {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
			} else {
				this.jobPostListService
					.createWithBasicDetails(
						this.jobPostSubmitService.fromFormModelToAPIModel(
							formData,
							levelsApprovers,
							hiringManagers,
							true,
						) as BasicDetails,
					)
					.subscribe(
						() => {
							this.toastService.show('man_power_plan.create_successful', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.activeModal.close();
						},
						error => {
							this.toastService.show(error?.error?.message, {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
			}
		}
	}

	seeFullDetails(): void {
		// here we need to save the data already entered and bring it up on the full form\
		this.isFullDetails = true;
		this.fullDetailsOpened.emit(true);
	}
}
