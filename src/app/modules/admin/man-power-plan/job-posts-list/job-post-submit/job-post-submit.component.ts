import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AdminsList } from '@shared/models/admin.model';
import { UnitApprover } from '@shared/models/job-post.model';
import { OrgStructureDocs } from '@shared/models/org-structure';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { combineLatest } from 'rxjs';
// import { SalaryScaleService } from '../../../offer-settings/salary-scale/service/salary-scale.service';
import { OrgStructureUnitsService } from '../../../org-structure/org-structure-units/services/org-structure-units.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { JobPostListService } from '../job-post-list.service';

@Component({
	selector: 'hyr-job-post-submit',
	templateUrl: './job-post-submit.component.html',
	styleUrls: ['./job-post-submit.component.scss'],
})
export class JobPostSubmitComponent implements OnInit, OnChanges {
	@Input() id = '';
	@Input() formInitialValue: any = null;
	@Output() fullDetailsOpened: EventEmitter<any> = new EventEmitter();
	isFullDetails = false;
	form: FormGroup = new FormGroup({});
	salaryScaleLevels: SalaryScaleLevel[] = [];
	salaryScaleUnits: any = [];
	orgStructureList: OrgStructureDocs | null = null;
	adminList: AdminsList | null = null;
	recruiters: AdminsList | null = null;
	loading = false;
	constructor(
		/* private salaryScaleService: SalaryScaleService, */
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		combineLatest([
			/* this.salaryScaleService.getSalaryScaleLevels(),
			this.salaryScaleService.getSalaryScaleUnits(), */
			this.orgStructureService.getAll({ limit: 1000 }),
			this.orgStructureUnitsService.getAdmins(1000),
		]).subscribe(([/* levels, units,  */ orgStructureList, adminList]) => {
			/* this.salaryScaleLevels = levels;
			this.salaryScaleUnits = units; */
			this.orgStructureList = orgStructureList;
			this.adminList = adminList;
			// TODO: this list should be loaded from recruiters only api
			this.recruiters = { ...adminList };
		});
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.id && changes.id.currentValue) {
			this.isFullDetails = true;
		}
	}

	closeModal(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			if (this.id) {
				// update
			} else {
				const formData = this.form.value;
				console.log(formData);
				const levelsApprovers: UnitApprover[] = [];
				const orgStructure = this.orgStructureList?.docs.find(org => {
					return formData.orgStructure === org._id;
				});
				if (orgStructure) {
					const hiringManagers: any[] = [];
					orgStructure.levels.forEach(level => {
						const levelApproversControlName = this.jobPostListService.getLevelControlName(
							'orgStructureLevelApprovers',
							level,
						);
						const levelControlName = this.jobPostListService.getLevelControlName(
							'orgStructureLevels',
							level,
						);
						const levelSelectedUnitId = formData.orgStructureLevels[levelControlName];
						levelsApprovers.push({
							unit_id: levelSelectedUnitId,
							approvers: formData.orgStructureLevelApprovers[levelApproversControlName],
						});
						const unit = level.units.find(u => u._id === levelSelectedUnitId);
						if (unit) {
							hiringManagers.push({
								approvers: unit.hiring_managers?.map(approver => approver._id) || [],
								unit_id: levelSelectedUnitId,
							});
						}
					});

					const dataToSave = {
						basic_details: {
							org_structure_units: Object.values(formData.orgStructureLevels),
							title: formData.title,
							org_structure: formData.orgStructure,
							recruiters: formData.recruiters,
							approvers: levelsApprovers,
							budgeted: formData.budgeted,
							number_of_vacancies: formData.numberOfVacancies,
							hiring_managers: hiringManagers,
						},
					};
					this.jobPostListService.createJobPost(dataToSave as any).subscribe(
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
	}

	seeFullDetails(): void {
		// here we need to save the data already entered and bring it up on the full form\
		this.fullDetailsOpened.emit(this.form.value);
	}
}
