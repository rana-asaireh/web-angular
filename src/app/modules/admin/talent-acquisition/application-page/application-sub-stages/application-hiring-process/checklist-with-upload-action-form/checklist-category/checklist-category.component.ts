import { IN_CHARGE, USER_TYPES } from '@shared/constants';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES } from '@shared/constants';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
})
export class ChecklistCategoryComponent implements OnChanges {
	@Input() category!: ActionCategory;
	@Input() currentStage!: Stage;
	@Input() applicationId = '';
	@Input() checklistValues!: ChecklistResponse[];
	@Output() checklistItemUpdated = new EventEmitter();

	constructor(private currentUserService: CurrentUserService) {}

	ngOnChanges(): void {
		this.category.check_list = this.category?.check_list?.filter(item => {
			return this.showChecklistItem(item);
		});
	}

	getChecklistItemValueById(checklistItemId: string): ChecklistResponse | undefined {
		return this.checklistValues?.find((item: ChecklistResponse) => item.checklist._id === checklistItemId);
	}

	showChecklistItem(item: any): boolean {
		// return true if the current user role is listed in the "incharge" roles
		// if super admin, can do anything, if recruiter, need to see it to approve/reject
		if (this.currentUserService.isSuperAdmin() || this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			return true;
		}
		// check for agency
		if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			return item.incharge.includes(USER_TYPES.AGENCY);
		}
		// check if candidate and do country restrictions
		if (
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER &&
			item.incharge.includes(IN_CHARGE.CANDIDATE)
		) {
			const userNationality = this.currentUserService.getUserData()?.user?.nationality;
			if (
				this.category.candidate_nationalities &&
				this.category.candidate_nationalities.length &&
				userNationality
			) {
				const matchedNationality = this.category.candidate_nationalities?.find(
					(nationality: any) => nationality._id === userNationality,
				);
				return !!matchedNationality;
			}
			return true;
		}

		return false;
	}
}
