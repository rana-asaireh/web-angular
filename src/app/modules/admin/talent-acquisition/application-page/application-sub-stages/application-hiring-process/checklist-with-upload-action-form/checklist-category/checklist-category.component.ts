import { ChecklistResponse } from '@shared/models/checklist.mode';
import { ActionCategory, Approver, CheckListItem, Stage } from '@shared/models/stages.model';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { IN_CHARGE, USER_TYPES } from '@shared/constants/users';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistCategoryComponent implements OnChanges, OnInit {
	@Input() editableMode = true;
	@Input() category!: ActionCategory;
	@Input() currentStage: Stage | null = null;
	@Input() application!: Applicant;
	@Input() checklistValues!: ChecklistResponse[];
	@Input() jobPost: JobPostGETModel | null = null;
	@Output() checklistItemUpdated = new EventEmitter();
	@Output() documentUpdated = new EventEmitter();
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		if (this.category) {
			this.fillItems();
		}
	}

	fillItems(): void {
		const checkListWithCurrentApprover = this.category?.check_list?.map((checkListItem: CheckListItem) => {
			const checklist = this.checklistValues?.find(
				checklistValuesItem => checklistValuesItem?.checklist?._id === checkListItem?._id,
			)?.checklist;

			return {
				...checkListItem,
				current_approver: checklist?.current_approver as Approver,
				can_confirm: checklist?.can_confirm as Approver[],
			};
		});

		this.category = {
			...this.category,
			check_list:
				checkListWithCurrentApprover?.filter(item => {
					if (item && item.input_definition) {
						item.input_definition.value = item.input_definition.answer;
					}
					return this.showChecklistItem(item);
				}) || [],
		};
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
				(this.application.jobseeker.nationality?._id || this.application.jobseeker.nationality),
		);
		// check if candidate country of residence matches
		const candidateCountryOfResidenceMatched = item?.countries_of_residence?.some(
			(country: any) =>
				country._id ===
				(this.application.jobseeker.current_country_of_residence?._id ||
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
				this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS)
			) {
				return true;
			}
			// check for agency
			if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				return (
					item?.incharge?.includes(USER_TYPES.AGENCY) ||
					item?.current_approver?.approvers?.includes(IN_CHARGE.AGENCY)
				);
			}
			// check for jobseeker
			if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
				return (
					item.available_for_job_seeker ||
					item?.incharge?.some(incharge => incharge === IN_CHARGE.CANDIDATE) ||
					item?.current_approver?.approvers?.some(approver => approver === IN_CHARGE.CANDIDATE)
				);
			}
			// check for officer
			if (this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key)) {
				return (
					(item?.incharge?.includes(IN_CHARGE.OFFICER) &&
						!!item?.incharge_officers?.some(
							officer => officer._id === this.currentUserService.getUserData().user._id,
						)) ||
					(item?.current_approver?.approvers?.includes(IN_CHARGE.OFFICER) &&
						!!item?.current_approver?.officer_approvers?.some(
							officer => officer._id === this.currentUserService.getUserData().user._id,
						))
				);
			}
			// check for hiring manager
			if (this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key)) {
				return (
					item?.incharge?.some(incharge => incharge === IN_CHARGE.HIRING_MANAGER) ||
					item?.current_approver?.approvers?.some(approver => approver === IN_CHARGE.HIRING_MANAGER)
				);
			}
		}
		return false;
	}

	trackById(_: number, item: CheckListItem): string {
		return item._id;
	}
}
