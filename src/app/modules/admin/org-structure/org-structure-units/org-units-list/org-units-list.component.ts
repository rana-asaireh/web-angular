import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { combineLatest } from 'rxjs';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { Level, OrgStructure, Unit } from 'src/app/shared/models/org-structure';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { OrgStructureService } from '../../service/org-structure.service';
import { OrgUnitSubmitComponent } from '../org-unit-submit/org-unit-submit.component';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-units-list',
	templateUrl: './org-units-list.component.html',
	styleUrls: ['./org-units-list.component.scss'],
})
export class OrgUnitsListComponent implements OnInit {
	units: Unit[] = [];
	levels: Level[] = [];
	orgStructureId = '';
	orgStructure: OrgStructure | null = null;
	loading = false;
	constructor(
		private orgStructureUnitsService: OrgStructureUnitsService,
		private orgStructureService: OrgStructureService,
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.orgStructureId = this.activatedRoute.snapshot.paramMap.get('id') || '';
		const getItem = this.orgStructureService.getItem(this.orgStructureId);
		const unitsList = this.orgStructureUnitsService.getOrgStructureUnits({ id: this.orgStructureId });

		combineLatest([getItem, unitsList]).subscribe(([orgStructure, units]) => {
			this.units = units;
			this.orgStructure = orgStructure;
			this.levels = orgStructure.levels;
		});
	}

	openCreateOrgUnitPopup(): void {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.organization = this.orgStructure;
		modalReference.result.then(
			() => {
				this.loadUnits();
			},
			() => {},
		);
	}

	openEditUnit(unit: any) {
		const modalReference = this.modalService.open(OrgUnitSubmitComponent);
		modalReference.componentInstance.unitId = unit._id;
		modalReference.componentInstance.organization = this.orgStructure;

		modalReference.result.then(
			() => {
				this.loadUnits();
			},
			() => {},
		);
	}

	openDeleteUnit(unit: any) {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_header',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.loading = true;
				this.orgStructureUnitsService.deleteUnit(unit).subscribe(() => {
					this.loading = false;
					this.toastService.show(this.translate.instant('settings.org_structure.unit.deleted_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.loadUnits();
				});
			},
			error => {
				this.loading = false;
				this.toastService.show(this.translate.instant(error.message), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	loadUnits() {
		this.orgStructureUnitsService.getOrgStructureUnits({ id: this.orgStructureId }).subscribe(results => {
			this.units = results;
		});
	}
}
