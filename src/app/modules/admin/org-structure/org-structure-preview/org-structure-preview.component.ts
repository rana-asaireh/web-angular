import { OrgStructureService } from './../service/org-structure.service';
import { ToastService } from './../../../../shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { OrgStructureUnitsService } from '../org-structure-units/services/org-structure-units.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { OrgUnitSubmitComponent } from '../org-structure-units/org-unit-submit/org-unit-submit.component';

@Component({
	selector: 'hyr-org-structure-preview',
	templateUrl: './org-structure-preview.component.html',
	styleUrls: ['./org-structure-preview.component.scss'],
})
export class OrgStructurePreviewComponent implements OnInit {
	node = {
		children: [],
	};
	orgId = '';
	orgStructure: any;
	constructor(
		private unitsService: OrgStructureUnitsService,
		private route: ActivatedRoute,
		private translate: TranslateService,
		private modalService: NgbModal,
		private orgUnitsList: OrgStructureUnitsService,
		private toastService: ToastService,
		private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		this.orgId = this.route.snapshot.params.id;
		this.orgStructureService.getItem(this.orgId).subscribe((result: any) => {
			this.orgStructure = result;
		});
		this.loadUnits();
	}

	openDeleteUnit(unit: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_header',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.orgUnitsList.deleteUnit({ _id: unit }).subscribe(() => {
					this.toastService.show(this.translate.instant('settings.org_structure.unit.deleted_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.loadUnits();
				});
			},
			() => {},
		);
	}

	openEditUnit(unit: any): void {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent);
		modalReference.componentInstance.unitId = unit;
		modalReference.componentInstance.organization = this.orgStructure;

		modalReference.result.then(
			() => {
				this.loadUnits();
			},
			() => {},
		);
	}

	loadUnits(): void {
		this.unitsService.get(this.orgId, { limit: 1000 }, true).subscribe(result => {
			this.node.children = result;
		});
	}
}
