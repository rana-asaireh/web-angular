import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { REQUISITION_STRUCTURE_TYPE } from '@shared/models/requisition.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { RequisitionsService } from '@v2/requisition-settings-v2/services/requisitions.service';

@Component({
	selector: 'hyr-requisition-settings',
	templateUrl: './requisition-settings.component.html',
	styleUrls: ['./requisition-settings.component.scss'],
})
export class RequisitionSettingsComponent implements OnInit {
	@Input() pageTitle!: string;
	@Input() type!: string;
	formGroup = new FormGroup({
		org_structure: new FormControl(),
		fixed_structure: new FormControl(),
	});
	structureTypes = Object.values(REQUISITION_STRUCTURE_TYPE);

	constructor(
		private requisitionsService: RequisitionsService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.loadRequisition();
	}

	loadRequisition(): void {
		this.requisitionsService.get(this.type).subscribe(({ org_structure }) => {
			this.formGroup.patchValue({
				org_structure: !!org_structure,
				fixed_structure: !org_structure,
			});
		});
	}

	itemClicked(structureType: string): void {
		if (structureType === REQUISITION_STRUCTURE_TYPE.FIXED) {
			this.viewFixed();
		} else {
			this.orgStructureModal();
		}
	}

	orgStructureModal(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.submitLabel = 'others.yes';
		modal.componentInstance.confirmationType = 'submit';
		modal.componentInstance.closeLabel = 'others.no';
		modal.componentInstance.body = this.translateService.instant('settings.offer_settings.offer_requisition_modal');
		modal.result.then(
			() => {
				this.router.navigate([REQUISITION_STRUCTURE_TYPE.ORG], {
					relativeTo: this.activatedRoute,
				});
			},
			() => {
				this.setToOrgStructure();
			},
		);
	}

	setToOrgStructure(): void {
		this.requisitionsService
			.update(this.type, {
				org_structure: true,
				final_approvers: [],
			})
			.subscribe(() => {
				this.loadRequisition();
				this.toastService.show(this.translateService.instant('settings.requisitions.update_msg'), {
					classname: 'bg-success text-light',
				});
			});
	}

	viewFixed(): void {
		this.router.navigate([REQUISITION_STRUCTURE_TYPE.FIXED], {
			relativeTo: this.activatedRoute,
		});
	}
}
