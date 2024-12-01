import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ShareWithClientModalComponent } from '../components/share-with-client-modal/share-with-client-modal.component';
import { HttpClient } from '@angular/common/http';
import { BulkBodyModel } from '@shared/models/applicant';
import { apiPaths } from '@shared/api-paths';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class CompanyService {
	constructor(
		private modalService: NgbModal,
		private http: HttpClient,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	openShareWithClientModal({ jobPostId }: { jobPostId: string }): NgbModalRef {
		const modalReference = this.modalService.open(ShareWithClientModalComponent);
		modalReference.componentInstance.jobPostId = jobPostId;
		return modalReference;
	}

	shareWithClient({
		company_id,
		selectedApplicantsIds,
		allPagesSelected,
		search_query,
		selected_fields,
		selected_check_list,
	}: BulkBodyModel): void {
		const payload = {
			company_id,
			selected_items: selectedApplicantsIds,
			all_applications: allPagesSelected,
			search_query,
			selected_fields,
			selected_check_list,
		};
		this.http.post(apiPaths.admin.talentAcquisition.shareWithClient, payload).subscribe(() => {
			this.toastService.showSuccessMessage({
				toastMessage: this.translateService.instant('man_power_plan.generating_report'),
			});
		});
	}
}
