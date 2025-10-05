import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Admin } from '@shared/models/admin.model';
import { JoinArrayPipe } from '@shared/pipes/join-array.pipe';

@Injectable({
	providedIn: 'root',
})
export class ApprovalService {
	constructor(private joinArrayPipe: JoinArrayPipe, private translateService: TranslateService) {}

	/**
	 * Generates display names for approver and on-behalf-of scenarios.
	 * @param approver The primary approver or list of approvers.
	 * @param approverNameKey The property key for the approver's name.
	 * @param delegatee The delegatee who approved on behalf.
	 * @returns An object containing the approverName and onBehalfName.
	 */
	generateApproverDisplayNames(
		approver: Admin[] | Admin | any,
		approverNameKey: string,
		delegatee?: Admin | any,
	): { approverName: string; onBehalfName?: string } {
		const approversName = this.joinArrayPipe.transform(
			Array.isArray(approver) ? approver : [approver],
			approverNameKey,
			this.translateService.instant('others.comma_v4'),
		);

		if (delegatee) {
			return {
				approverName: delegatee.full_name,
				onBehalfName: approversName,
			};
		} else {
			return {
				approverName: approversName,
			};
		}
	}
}
