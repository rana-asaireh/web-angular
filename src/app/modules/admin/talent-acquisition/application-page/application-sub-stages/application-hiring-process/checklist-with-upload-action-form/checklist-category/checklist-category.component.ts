import { IN_CHARGE, USER_TYPES } from '@shared/constants';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ActionCategory, CheckListItem, Stage } from '@shared/models/stages.model';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES } from '@shared/constants';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistCategoryComponent implements OnChanges, OnInit {
	@Input() category!: ActionCategory;
	@Input() currentStage: Stage | null = null;
	@Input() application!: Applicant;
	@Input() checklistValues!: ChecklistResponse[];
	@Input() jobPost: JobPostGETModel | null = null;
	@Output() checklistItemUpdated = new EventEmitter();
	checklistItems: CheckListItem[] = [];
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		if (this.category) {
			this.filterJobseekerFields();
			this.fillItems();
		}
	}

	fillItems(): void {
		this.checklistItems =
			this.category?.check_list?.filter(item => {
				return this.showChecklistItem(item);
			}) || [];
	}

	getChecklistItemValueById(checklistItemId: string): ChecklistResponse | undefined {
		return this.checklistValues?.find((item: ChecklistResponse) => item.checklist._id === checklistItemId);
	}

	showChecklistItem(item: CheckListItem): boolean {
		// check if job post location match
		const matchedProjectLocation = item?.project_locations?.some(
			(location: any) => location._id === this.jobPost?.extra_details?.job_country?._id,
		);
		// check if candidate nationality matches
		const candidateNationalityMatched = item?.candidate_nationalities?.some(
			(nationality: any) =>
				nationality._id ===
				(this.application.jobseeker.nationality._id || this.application.jobseeker.nationality),
		);
		// check if candidate country of residence matches
		const candidateCountryOfResidenceMatched = item?.countries_of_residence?.some(
			(country: any) =>
				country._id ===
				(this.application.jobseeker.current_country_of_residence._id ||
					this.application.jobseeker.current_country_of_residence),
		);

		if (
			// if exclude and not match or not exclude and match or no locations selected at all
			((item.exclude_project_locations && !matchedProjectLocation) ||
				(!item.exclude_project_locations && matchedProjectLocation) ||
				!item?.project_locations?.length) &&
			// if exclude and not match or not exclude and match or no nationalities selected at all
			((item.exclude_candidate_nationalities && !candidateNationalityMatched) ||
				(!item.exclude_candidate_nationalities && candidateNationalityMatched) ||
				!item?.candidate_nationalities?.length) &&
			// if exclude and not match or not exclude and match or no countries selected at all
			((item.exclude_countries_of_residence && !candidateCountryOfResidenceMatched) ||
				(!item.exclude_countries_of_residence && candidateCountryOfResidenceMatched) ||
				!item?.countries_of_residence?.length)
		) {
			// return true if the current user role is listed in the "incharge" roles
			// if super admin, can do anything, if recruiter, need to see it to approve/reject
			if (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)
			) {
				return true;
			}
			// check for agency
			if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				return item.incharge.includes(USER_TYPES.AGENCY) || item.can_confirm?.includes(IN_CHARGE.AGENCY);
			}
			// // check if candidate
			// if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			// 	console.log(item.name, '===? ', (
			// 		item.incharge.includes(IN_CHARGE.CANDIDATE) ||
			// 		item.can_confirm?.includes(IN_CHARGE.CANDIDATE) ||
			// 		item.available_for_job_seeker
			// 	))
			// 	return (
			// 		item.incharge.includes(IN_CHARGE.CANDIDATE) ||
			// 		item.can_confirm?.includes(IN_CHARGE.CANDIDATE) ||
			// 		item.available_for_job_seeker
			// 	);
			// }
		}
		return false;
	}

	trackById(_: number, item: CheckListItem): string {
		return item._id;
	}

	filterJobseekerFields(): void {
		const jobseeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
		if (jobseeker && this.category.check_list?.length) {
			this.category.check_list = this.category.check_list?.filter(
				item =>
					item.available_for_job_seeker ||
					item.incharge.some(incharge => incharge === IN_CHARGE.CANDIDATE) ||
					item.can_confirm.some(canConfirm => canConfirm === IN_CHARGE.CANDIDATE),
			);
		}
	}
}
