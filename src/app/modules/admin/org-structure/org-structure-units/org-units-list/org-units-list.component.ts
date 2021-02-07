import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
		private orgUnitsList: OrgStructureUnitsService,
		private orgStructureService: OrgStructureService,
		private router: Router,
		private translate: TranslateService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.orgStructureId = this.route.snapshot.params.id;
		const getItem = this.orgStructureService.getItem(this.orgStructureId);
		const unitsList = this.orgUnitsList.get(this.orgStructureId, { limit: 100 });

		combineLatest([getItem, unitsList]).subscribe(([orgStructure, units]) => {
			this.units = units;
			this.orgStructure = orgStructure;
			this.levels = orgStructure.levels;
		});
	}
	onEdit(): void {
		this.router.navigate([`admin/org-structure/update/${this.orgStructureId}`]);
	}
	onPreview(): void {
		this.router.navigate([`admin/org-structure/preview/${this.orgStructureId}`]);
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

	openEditUnit(unit: any): void {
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

	openDeleteUnit(unit: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_header',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'settings.org_structure.delete_unit_confirmation_body',
		);
		modalReference.result.then(() => {
			this.loading = true;
			this.orgUnitsList.deleteUnit(unit).subscribe(() => {
				this.loading = false;
				this.toastService.show(this.translate.instant('settings.org_structure.unit.deleted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.loadUnits();
			});
		});
	}

	loadUnits(): void {
		this.orgUnitsList.get(this.orgStructureId, {}).subscribe(results => {
			this.units = results;
		});
	}
}
