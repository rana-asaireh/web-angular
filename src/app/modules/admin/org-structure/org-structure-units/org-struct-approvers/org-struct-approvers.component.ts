import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FinalApprovers } from '@shared/models/job-post.model';
import { OrgStructure } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../service/org-structure.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-org-struct-approvers',
	templateUrl: './org-struct-approvers.component.html',
	styleUrls: ['./org-struct-approvers.component.scss'],
})
export class OrgUnitExtraApproversComponent implements OnInit {
	currentFinalApprovers: FinalApprovers[] = [];
	orgStructureId: string | '';
	modal: NgbActiveModal;
	modalSchema: ModalWrapper = {
		title: !this.currentFinalApprovers.length
			? 'settings.org_structure.unit.add_extra_approvers'
			: 'settings.org_structure.unit.edit_extra_approvers',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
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

	ngOnInit(): void {}

	closeModal(): void {
		this.modal.close();
	}

	submitExtraApprovers(approvers: FinalApprovers[]): void {
		this.orgStructureService
			.patch({ final_approvers: approvers }, this.orgStructureId)
			.subscribe((orgStruct: OrgStructure) => {
				this.currentFinalApprovers = orgStruct.final_approvers;
				this.toastService.show(
					this.translateService.instant('settings.org_structure.org_structure_form_updated_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
	}
}
