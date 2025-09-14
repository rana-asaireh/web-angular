import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FinalApprovers } from '@shared/models/job-post.model';
import { OrgStructure } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../service/org-structure.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-org-struct-approvers',
	templateUrl: './org-struct-approvers.component.html',
	styleUrls: ['./org-struct-approvers.component.scss'],
})
export class OrgUnitExtraApproversComponent {
	formGroup: FormGroup = new FormGroup({});
	currentFinalApprovers: FinalApprovers[] = [];
	orgStructureId: string | '';
	modal: NgbActiveModal;
	modalSchema: ModalWrapper = {
		title: !this.currentFinalApprovers.length
			? 'settings.org_structure.unit.add_extra_approvers'
			: 'settings.org_structure.unit.edit_extra_approvers',
		submitLabel: 'others.add_now',
		scrollable: false,
	};

	constructor(
		public activeModal: NgbActiveModal,
		private orgStructureService: OrgStructureService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {
		this.modal = activeModal;
		this.orgStructureId = '';
	}

	closeModal(): void {
		this.modal.close();
	}

	updateApprovers(approvers: FinalApprovers[]): void {
		this.currentFinalApprovers = approvers;
	}

	submitExtraApprovers(): void {
		console.log(this.formGroup);

		if (!this.formGroup.valid) {
			this.toastService.show(this.translateService.instant('talent_acquisition.fill_required_fields'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		this.orgStructureService
			.patch({ final_approvers: this.currentFinalApprovers }, this.orgStructureId)
			.subscribe((orgStruct: OrgStructure) => {
				this.currentFinalApprovers = orgStruct.final_approvers;
				this.closeModal();
				this.toastService.show(
					this.translateService.instant('settings.org_structure.org_structure_form_updated_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			});
	}
}
