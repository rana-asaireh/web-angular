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
	showCategory = false;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnChanges(): void {}

	getChecklistItemValueById(checklistItemId: string): ChecklistResponse | undefined {
		return this.checklistValues?.find((item: ChecklistResponse) => item.checklist._id === checklistItemId);
	}

	showChecklistItem(item: any): boolean {
		// return true if the current user role is listed in the "incharge" roles
		// if super admin, can do anything
		if (this.currentUserService.isSuperAdmin() || this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			this.showCategory = true;
			return true;
		}
		// check if candidate
		if (this.currentUserService.getUserType() === 'Jobseeker' && item.incharge.includes('Candidate')) {
			// TODO: set user types as constants
			// country restrictions for candidates
			const userNationality = this.currentUserService.getUserData()?.user?.nationality;
			if (
				this.category.candidate_nationalities &&
				this.category.candidate_nationalities.length &&
				userNationality
			) {
				const matchedNationality = this.category.candidate_nationalities?.find(
					(nationality: any) => nationality._id === userNationality,
				);
				this.showCategory = !!matchedNationality;
				return !!matchedNationality;
			}
			this.showCategory = true;
			return true;
		}
		// check for agency
		if (this.currentUserService.getUserType() === 'Agency') {
			// TODO: set user types as constants
			return item.incharge.includes('Agency') || item.incharge.includes('Candidate');
		}
		return false;
	}
}
