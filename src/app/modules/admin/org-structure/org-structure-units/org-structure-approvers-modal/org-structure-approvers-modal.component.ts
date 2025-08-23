import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FinalApprovers, OrgStructure } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { MultiLevelApprovers } from '@shared/models/org-structure';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';
import { UsersService } from '@modules/admin/users/services/users.service';
import { Option } from '@shared/models/dynamic-input.model';
import type { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-org-structure-approvers-modal',
	templateUrl: './org-structure-approvers-modal.component.html',
	styleUrls: ['./org-structure-approvers-modal.component.scss'],
})
export class OrgStructureApproversModalComponent implements OnInit {
	@Input() approversLevels!: { [key: string]: FinalApprovers[] };
	@Input() formGroup = new FormGroup({});
	@Input() selectedLevelId = '';
	@Input() currentUnitId = '';
	@Input() orgStructure!: OrgStructure;
	@Input() canFilterByOrgStructure = false;
	approvers!: MultiLevelApprovers;
	modalSchema: ModalWrapper = {
		title: 'settings.requisitions.update_approvers',
		submitLabel: 'others.update',
	};
	adminsList: Admin[] = [];
	adminsOptionsList!: Option[];

	constructor(
		private activeModal: NgbActiveModal,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private usersService: UsersService,
	) {}

	ngOnInit(): void {
		this.getApproversFromSelectedUnit();
		this.loadAdminsList();
	}

	loadAdminsList(): void {
		const params: { [param: string]: string | string[] } = {
			status: 'active',
			limit: '4000',
		};
		if (this.canFilterByOrgStructure) {
			params.org_structures = this.orgStructure?._id ? [this.orgStructure._id] : [];
		}
		this.orgStructureUnitsService.getAdmins(params).subscribe(
			data => {
				this.adminsList = data.docs;
				this.adminsOptionsList = this.usersService.mapUsersToOptions(data.docs);
			},
			() => {},
		);
	}

	getApproversFromSelectedUnit(): void {
		this.approvers = { multi_level: true, approvers: this.approversLevels?.[this.selectedLevelId] || [] };
	}

	getAdminsObject(): FinalApprovers[] {
		// Merge adminsList and approvers.approvers, then map to FinalApprovers using formGroup values
		const selectedApprovers: FinalApprovers[] = [];
		const existingApproverAdmins: Admin[] = this.approvers.approvers.reduce(
			(acc: Admin[], level: FinalApprovers) => acc.concat(level.admins as any),
			[],
		);
		// Combine the main list with existing approvers without removing duplicates.
		const allPossibleAdmins = this.adminsList.concat(existingApproverAdmins);
		// Remove duplicate admins by _id
		const uniqueAdminsMap = new Map<string, Admin>();
		allPossibleAdmins.forEach(admin => {
			if (admin?._id) {
				uniqueAdminsMap.set(admin._id, admin);
			}
		});
		const uniqueAdmins = Array.from(uniqueAdminsMap.values());

		this.formGroup.value?.approvers?.forEach((level: any, index: number) => {
			// Find Admins by selected IDs from uniqueAdmins
			const selectedAdmins = uniqueAdmins.filter(admin => level?.admins?.includes(admin._id)) as any;
			selectedApprovers.push({ order: index, unit_id: this.currentUnitId, admins: selectedAdmins });
		});
		// Map Admins to FinalApprovers (assuming minimal mapping, adjust as needed)
		return selectedApprovers;
	}

	updateApprovers(): void {
		this.formGroup.markAllAsTouched();

		if (this.formGroup.valid) {
			const final = this.getAdminsObject();
			this.approversLevels[this.selectedLevelId] = final;
			this.activeModal.close(this.approversLevels);
		}
	}
}
